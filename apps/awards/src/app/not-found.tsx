import NotFound from '@/design/generated/NotFound'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('NotFound')

export default function NotFoundPage() {
  return <NotFound />
}
