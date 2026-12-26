import { Link } from 'react-router-dom'
import Header from '../components/Header.jsx'
import Footer from '../components/Footer.jsx'
import PaperCard from '../components/PaperCard.jsx'
import { email, profiles } from '../data/contact.js'
import { papers } from '../data/papers.js'
import { projects } from '../data/projects.js'
import '../styles/home.css'

export default function Home() {
  // The home strip shows only papers with a `selected` rank (1 = top);
  // the full record lives on /research.
  const selected = papers
    .filter((p) => p.selected)
    .sort((a, b) => a.selected - b.selected)

  return (
    <div className="app-shell">
      <Header />

      <main className="home">
        <section className="bio-section">
          <div className="bio-heading">
            <h1 className="brand-name">Siddharth Aphale</h1>
            <p className="brand-subtitle">Senior Data Scientist · London, UK</p>
          </div>

          <div className="bio-text">
            <p>
              Hi! I'm Siddharth, a Senior Data Scientist working on cloud battery analytics at{' '}
              <a className="elysia-link" href="https://elysia.co/" target="_blank" rel="noreferrer">
                Elysia, Battery Intelligence from Fortescue
              </a>.
            </p>
            <p>
              I develop prognostic algorithms for Li-ion batteries, combining
              physics-based modeling, probabilistic machine learning, and Bayesian state
              estimation for calibrated and reliable predictions.
            </p>
            <p>
              My research interests lie in reinforcement learning and test-time reasoning for
              language models and embodied agents. I’m also pursuing a Graduate Certificate in
              Artificial Intelligence at Stanford University.
            </p>

            <div className="social-links">
              <a href={`mailto:${email}`}>
                <img className="soc-ico" src="/assets/images/icons/email.svg" alt="" /> Email
              </a>
              {profiles.map(({ name, shortName, icon, href }) => (
                <a key={href} href={href} target="_blank" rel="noreferrer">
                  <img className="soc-ico" src={`/assets/images/icons/${icon}.svg`} alt="" /> {shortName ?? name}
                </a>
              ))}
            </div>
          </div>

          <div className="bio-portrait">
            <img src="/assets/images/headshot.jpeg" alt="Siddharth Aphale" />
          </div>
        </section>

        <section className="section">
          <h2 className="section-heading">Selected papers</h2>
          <div className="paper-list">
            {selected.map((p) => (
              <PaperCard key={p.id} paper={p} />
            ))}
          </div>

          <p className="see-all">
            <Link to="/research#papers">All publications &rarr;</Link>
          </p>
        </section>

        {projects.length > 0 && (
          <section className="section projects">
            <h2 className="section-heading">Projects</h2>
            <div className="paper-list">
              {projects.map((p) => (
                <PaperCard key={p.id} paper={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}
