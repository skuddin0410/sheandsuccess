import DesignPage from '@/design/DesignPage'
import { pageMeta } from '@/lib/seo'

export const metadata = pageMeta('/finalists')

export default function Page() {
  return <DesignPage route="/finalists" />
}
