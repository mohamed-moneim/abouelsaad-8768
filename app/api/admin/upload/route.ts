import { NextResponse } from 'next/server'
import { getAdmin } from '@/lib/auth'
import { query } from '@/lib/db'

const MAX_BYTES = 4 * 1024 * 1024 // Vercel functions accept bodies up to 4.5 MB

// Trust the file's own bytes, not the type the browser claims.
function detectType(bytes: Buffer) {
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg'
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png'
  if (/^GIF8[79]a$/.test(bytes.toString('latin1', 0, 6))) return 'image/gif'
  if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') return 'image/webp'
  return null
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  if (!origin || new URL(origin).host !== host) return NextResponse.json({ error: 'Request blocked' }, { status: 403 })

  const user = await getAdmin()
  if (!user) return NextResponse.json({ error: 'Your session has expired. Sign in again.' }, { status: 401 })
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES + 10_000) return NextResponse.json({ error: 'Images can be up to 4 MB' }, { status: 413 })

  const file = (await request.formData().catch(() => null))?.get('file')
  if (!(file instanceof File)) return NextResponse.json({ error: 'Choose an image to upload' }, { status: 400 })
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'Images can be up to 4 MB' }, { status: 413 })

  const bytes = Buffer.from(await file.arrayBuffer())
  const type = detectType(bytes)
  if (!type) return NextResponse.json({ error: 'Use a JPG, PNG, WebP or GIF image' }, { status: 415 })

  const [row] = await query<{ id: string }>('INSERT INTO media (mime_type, data, uploaded_by) VALUES ($1, $2, $3) RETURNING id', [type, bytes, user.id])
  return NextResponse.json({ url: `/media/${row.id}` }, { status: 201 })
}
