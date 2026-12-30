import { supabase } from '@/lib/supabase'

const MAX_BYTES = 4 * 1024 * 1024 // the browser shrinks photos to well under this
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!UUID.test(id)) return Response.json({ error: 'invalid dish' }, { status: 400 })
  const bytes = new Uint8Array(await request.arrayBuffer())
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (!isJpeg || bytes.length > MAX_BYTES) return Response.json({ error: 'JPEG under 4 MB required' }, { status: 400 })

  const bucket = supabase.storage.from('dish-images')
  const { error } = await bucket.upload(`${id}.jpg`, bytes, { upsert: true, contentType: 'image/jpeg' })
  if (error) return Response.json({ error: error.message }, { status: 500 })
  return Response.json({ url: `${bucket.getPublicUrl(`${id}.jpg`).data.publicUrl}?v=${Date.now()}` })
}
