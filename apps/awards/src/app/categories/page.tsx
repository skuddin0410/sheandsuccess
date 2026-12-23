import DesignPage from '@/design/DesignPage'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/categories')

export default function Page() {
  return <DesignPage route="/categories" />
}
