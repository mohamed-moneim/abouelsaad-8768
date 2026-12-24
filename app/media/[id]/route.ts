import { isUuid } from '@/lib/content'
import { query } from '@/lib/db'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const [row] = isUuid(id) ? await query<{ mime_type: string; data: Buffer }>('SELECT mime_type, data FROM media WHERE id = $1', [id]) : []
  if (!row) return new Response('Not found', { status: 404 })
  return new Response(new Uint8Array(row.data), {
    headers: {
      'Content-Type': row.mime_type,
      // An upload never changes, so browsers and Vercel's CDN can keep it and spare the database.
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  })
}
