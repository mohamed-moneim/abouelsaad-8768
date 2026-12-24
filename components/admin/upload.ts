const MAX_SIDE = 1600
const MAX_BYTES = 4 * 1024 * 1024

/** Shrinks photos in the browser so pages stay fast and the database stays small. GIFs keep their animation. */
async function shrink(file: File): Promise<Blob> {
  if (file.type === 'image/gif') return file
  const bitmap = await createImageBitmap(file).catch(() => null)
  if (!bitmap) return file
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.85))
  let result = await encode('image/webp') // some browsers return PNG here instead
  if (result && result.type !== 'image/webp' && file.type === 'image/jpeg') result = await encode('image/jpeg')
  return result && result.size < file.size ? result : scale < 1 && result ? result : file
}

export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file')
  const image = await shrink(file)
  if (image.size > MAX_BYTES) throw new Error('This image is too large. Use one under 4 MB.')
  const form = new FormData()
  form.append('file', image, 'image')
  const response = await fetch('/api/admin/upload', { method: 'POST', body: form })
  const body = await response.json().catch(() => null)
  if (!response.ok || !body?.url) throw new Error(body?.error ?? 'The image could not be uploaded. Please try again.')
  return body.url
}
