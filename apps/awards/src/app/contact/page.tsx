import DesignPage from '@/design/DesignPage'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/contact')

export default function Page() {
  return <DesignPage route="/contact" />
}
