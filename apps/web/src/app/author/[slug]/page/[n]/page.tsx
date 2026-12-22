import { permanentRedirect } from 'next/navigation'

/** Old WordPress page 2, 3… addresses: everything is on the first page now. */
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  permanentRedirect(`/author/${(await params).slug}/`)
}
