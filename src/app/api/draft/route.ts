import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const secret = searchParams.get('secret')
  const slug = searchParams.get('slug')

  const expectedSecret = process.env.SANITY_PREVIEW_SECRET;
  if (!expectedSecret || secret !== expectedSecret) {
    return new Response('Invalid token', { status: 401 })
  }

  const requestUrl = new URL(request.url)
  const previewPath = slug || '/'
  if (!previewPath.startsWith('/') || !URL.canParse(previewPath, requestUrl)) {
    return new Response('Invalid preview path', { status: 400 })
  }
  const destination = new URL(previewPath, requestUrl)
  if (destination.origin !== requestUrl.origin) {
    return new Response('Invalid preview path', { status: 400 })
  }

  const draft = await draftMode();
  draft.enable()
  redirect(destination.href)
}
