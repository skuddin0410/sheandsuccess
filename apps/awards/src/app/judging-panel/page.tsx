import DesignPage from '@/design/DesignPage'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/judging-panel')

export default function Page() {
  return <DesignPage route="/judging-panel" />
}
