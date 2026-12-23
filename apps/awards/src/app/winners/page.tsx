import DesignPage from '@/design/DesignPage'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/winners')

export default function Page() {
  return <DesignPage route="/winners" />
}
