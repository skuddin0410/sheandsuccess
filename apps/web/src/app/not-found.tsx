import { MagazineApp } from '@/design/Magazine'
import { pageBoot } from '@/lib/magazine'

export default async function NotFound() {
  const boot = await pageBoot('doc', '/404/', {
    doc: { title: 'Page not found', html: '<p>Sorry, the page you are looking for doesn’t exist. Try the search at the top, or go back to the <a href="/">homepage</a>.</p>' },
  })
  return <MagazineApp boot={boot} />
}
