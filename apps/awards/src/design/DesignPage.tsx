import { PAGES } from './generated/pages'

/** One page of the design, exactly as delivered (header, content, footer, cookie settings). */
export default function DesignPage({ route }: { route: string }) {
  const p = PAGES[route]
  return <div className="design-page" dangerouslySetInnerHTML={{ __html: p.body }} />
}
