import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="wrap not-found">
      <h1>404</h1>
      <h2>Page Not Found!</h2>
      <p>We&rsquo;re sorry, but the page you are looking for doesn&rsquo;t exist.</p>
      <form action="/" method="get" className="nf-search" role="search">
        <input type="search" name="s" placeholder="Type and hit enter..." aria-label="Search" />
      </form>
      <Link href="/" className="btn-gold">
        Back to Homepage
      </Link>
    </div>
  )
}
