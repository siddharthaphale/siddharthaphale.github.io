import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App, { loadArticle } from './App.jsx'
import { findPage } from './site.js'
import './index.css'

async function start() {
  const root = document.getElementById('root')
  const page = findPage(window.location.pathname)
  // Filters and the return link from a filtered blog can differ from the
  // unfiltered HTML generated at build time.
  const params = new URLSearchParams(location.search)
  const filtered = params.has('topic') || params.has('tag') || history.state?.usr?.backTo
  const hydrate = root.hasChildNodes() && page && !filtered
  const initialArticle = hydrate ? await loadArticle(page.post) : null
  const app = (
    <StrictMode>
      <BrowserRouter>
        <App initialArticle={initialArticle} />
      </BrowserRouter>
    </StrictMode>
  )
  if (hydrate) hydrateRoot(root, app)
  else createRoot(root).render(app)
}

start()
