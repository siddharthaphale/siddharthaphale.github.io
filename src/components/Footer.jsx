import { profiles } from '../data/contact.js'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-row">
        {/* The static HTML may have been built in the previous year. */}
        <span suppressHydrationWarning>© {new Date().getFullYear()} Siddharth Aphale</span>
        <nav aria-label="Profiles">
          {profiles.map(({ name, icon, href }) => (
            <a key={href} className="footer-profile" href={href} target="_blank" rel="noreferrer"
              title={`View Siddharth Aphale on ${name}`} aria-label={name}>
              <span aria-hidden="true" style={{ '--icon': `url(/assets/images/icons/${icon}.svg)` }} />
            </a>
          ))}
        </nav>
      </div>
    </footer>
  )
}
