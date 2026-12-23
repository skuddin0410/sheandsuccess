import DesignPage from '@/design/DesignPage'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/terms-of-service')

export default function Page() {
  return <DesignPage route="/terms-of-service" />
}
