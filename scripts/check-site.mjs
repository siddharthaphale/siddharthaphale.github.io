// Exercise the built files. The dev server's history fallback would hide missing pages.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { pages, metadata } from '../src/site.js'
import { email, profiles } from '../src/data/contact.js'
import { papers, publications } from '../src/data/papers.js'

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
let browser

try {
  browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true })
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const tab = await context.newPage()
  const errors = []
  // Keep CI independent of the availability of the external font service.
  await tab.route('https://fonts.googleapis.com/**', route => route.abort())
  tab.on('pageerror', error => errors.push(error.message))
  tab.on('console', message => {
    if (message.type() === 'error' && /React|hydrati/i.test(message.text())) errors.push(message.text())
  })
  tab.setDefaultTimeout(8000)

  async function size(width, height = 844) {
    await tab.setViewportSize({ width, height })
    await tab.evaluate(async () => {
      await document.fonts.ready
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
    })
    const overflow = await tab.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    assert.ok(overflow <= 1, `${tab.url()} overflows by ${overflow}px at ${width}px`)
  }

  // Inspect the raw responses before React runs. A successful SPA navigation
  // by itself says nothing about how a crawler or a shared URL will fare.
  const titles = new Set()
  for (const page of pages) {
    const { canonical, title, tags } = metadata(page)
    const path = new URL(canonical).pathname
    for (const url of new Set([path, page.path])) {
      const response = await fetch(origin + url)
      assert.equal(response.status, 200, url)
      const html = await response.text()
      assert.ok(html.includes(`rel="canonical" href="${canonical}"`), url)
      assert.ok(html.includes('<h1') && html.includes('property="og:title"'), url)
      if (page.post) assert.ok(html.includes('class="post-content"'), url)
    }
    assert.ok(!titles.has(title), 'Duplicate title ' + title)
    titles.add(title)
    const card = await fetch(origin + new URL(tags['og:image']).pathname, { method: 'HEAD' })
    assert.equal(card.headers.get('content-type')?.split(';')[0], 'image/png', path)
    await tab.goto(origin + path)
    await tab.waitForSelector('html[data-ready]')
    assert.equal(await tab.title(), title)
    if (!page.post) {
      const footer = tab.getByRole('contentinfo')
      assert.ok((await footer.innerText()).includes(`© ${new Date().getFullYear()} Siddharth Aphale`))
      assert.equal(await footer.getByRole('link').count(), profiles.length)
      assert.ok(!(await footer.innerText()).includes(email))
      if (page.path === '/') {
        assert.equal(await tab.locator('.social-links a[href^="mailto:"]').getAttribute('href'), `mailto:${email}`)
      }
      for (const { name, href } of profiles) {
        const profile = footer.getByRole('link', { name, exact: true })
        assert.equal(await profile.getAttribute('href'), href)
        assert.ok((await profile.getAttribute('title')).includes(name))
      }
    }
    // Verify that the statically rendered page is interactive after hydration.
    const theme = tab.locator('.theme-toggle')
    const label = await theme.getAttribute('aria-label')
    await theme.click()
    assert.notEqual(await theme.getAttribute('aria-label'), label, path)
    const widths = page.post ? [320, 390, 768, 1279, 1280] : [320, 390, 560, 561, 600, 601, 640, 641, 768, 769, 900, 1366]
    let lastLayout
    for (const width of widths) {
      await size(width)
      const layout = await tab.evaluate(() => ({
        nav: document.querySelector('.nav-links').getBoundingClientRect().x,
        portrait: document.querySelector('.bio-portrait')?.getBoundingClientRect().width,
        heading: document.querySelector('.post-card .post-title')?.getBoundingClientRect().height,
      }))
      if (lastLayout && [601, 641, 769].includes(width)) {
        for (const [name, value] of Object.entries(layout)) {
          if (value === undefined) continue
          assert.ok(Math.abs(value - lastLayout[name]) < 5, `${name} jumps on ${path} at ${width}px`)
        }
      }
      lastLayout = layout
      if (page.path === '/research') {
        const overlaps = await tab.locator('.atlas-label').evaluateAll(els => {
          const boxes = els.map(el => el.getBoundingClientRect())
          return boxes.some((a, i) => boxes.slice(i + 1).some(b =>
            a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top))
        })
        assert.ok(!overlaps, `Overlapping map labels at ${width}px`)
      }
      if (page.post) {
        await tab.locator('details.derivation').evaluateAll(panels => {
          for (const panel of panels) panel.open = true
        })
        const wide = await tab.locator('.katex-display').evaluateAll(nodes =>
          nodes.filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1).length)
        assert.equal(wide, 0, `Wide equation on ${path} at ${width}px`)
      }
    }
  }
  const missing = await fetch(origin + '/missing-page-for-test')
  assert.equal(missing.status, 404)
  assert.match(await missing.text(), /noindex/)

  await size(390)
  await tab.emulateMedia({ reducedMotion: 'no-preference' })
  for (const id of ['papers', 'thesis']) {
    await tab.goto(origin + '/research#' + id)
    await tab.waitForFunction(id => {
      const el = document.getElementById(id)
      return document.activeElement === el && Math.abs(el.getBoundingClientRect().top - 32) < 3
    }, id)
  }
  await tab.emulateMedia({ reducedMotion: 'reduce' })
  const catalog = [...papers, ...publications]
  async function checkYears(entries) {
    const years = [...new Set(entries.map(p => p.year))].sort((a, b) => b - a)
    assert.deepEqual(await tab.locator('.paper-year').allTextContents(), years.map(String))
    for (const year of years) {
      const group = tab.locator('.paper-year-group').filter({ has: tab.getByRole('heading', { name: String(year) }) })
      const items = entries.filter(p => p.year === year)
      const drafts = items.filter(p => p.venue === 'In preparation')
      const titles = await group.locator('.paper-entry-title').allTextContents()
      assert.equal(titles.length, items.length)
      assert.deepEqual(titles.slice(0, drafts.length), drafts.map(p => p.title))
      assert.equal(await group.getByText('In preparation', { exact: true }).count(), drafts.length)
    }
  }
  await checkYears(catalog)
  const resourceRows = await tab.locator('.paper-entry').evaluateAll(rows => rows.map(row => [
    row.querySelector('.paper-entry-title').textContent,
    [...row.querySelectorAll('.paper-entry-links a')].map(link => link.getAttribute('href')),
  ]))
  const resourcesByTitle = new Map(resourceRows)
  for (const { title, links = [] } of catalog) {
    const urls = Object.fromEntries(links.map(link => [link.label, link.href]))
    assert.deepEqual(resourcesByTitle.get(title), [urls.arXiv ?? urls.DOI, urls.code, urls.blog].filter(Boolean), title)
  }
  for (const { workshop, year, venue } of catalog.filter(p => p.workshop)) {
    const label = `${workshop.conference} ${year} Workshop · ${venue} (${workshop.acronym})`
    assert.equal(await tab.locator('.paper-entry-venue').getByText(label, { exact: true }).count(), 1)
  }
  await size(845)
  const aligned = await tab.locator('.paper-entry-links').evaluateAll(groups => groups.every(group => {
    const row = group.parentElement
    const title = row.querySelector('.paper-entry-title')
    const firstLine = title.getBoundingClientRect().top + parseFloat(getComputedStyle(title).lineHeight) / 2
    const icon = group.querySelector('.paper-resource-icon').getBoundingClientRect()
    return Math.abs(group.getBoundingClientRect().right - row.getBoundingClientRect().right) < 1 &&
      Math.abs(icon.top + icon.height / 2 - firstLine) < 1
  }))
  assert.ok(aligned, 'Publication icons should align with the first title line and the right edge')
  await size(390)
  const belowVenue = await tab.locator('.paper-entry-links').evaluateAll(groups => groups.every(group =>
    group.querySelector('.paper-resource-icon').getBoundingClientRect().top >=
      group.parentElement.querySelector('.paper-entry-venue').getBoundingClientRect().bottom))
  assert.ok(belowVenue, 'Publication icons should follow the venue on mobile')
  assert.ok((await tab.locator('#thesis').textContent()).includes(catalog.find(p => p.thesis).title))
  await tab.locator('.research-topic-picker select').selectOption('graph-ml')
  assert.equal(await tab.locator('.paper-entry').count(), 1)
  await checkYears(catalog.filter(p => p.tags?.includes('graph-ml')))
  await size(1366, 768)
  assert.equal(await tab.locator('.research-topic[aria-pressed=true]').count(), 1)
  await tab.goto(origin + '/research/')
  await size(1366, 768)
  const key = await tab.locator('.atlas-key').boundingBox()
  assert.ok(key.y + key.height <= 768, 'Landscape key below the viewport')
  await tab.evaluate(() => scrollTo(0, 500))
  await tab.locator('.atlas-label').filter({ hasText: 'Self-Repair' }).hover()
  const previewCard = tab.locator('.atlas-preview')
  const box = await previewCard.boundingBox()
  assert.ok(box.y >= 0 && box.y + box.height <= 768, 'Clipped preview')
  assert.equal(await previewCard.locator('p').textContent(), papers.find(p => p.id === 'roborepair').takeaway)
  const action = previewCard.getByRole('link', { name: 'Read post', exact: true })
  const linkBox = await action.boundingBox()
  await tab.mouse.move(linkBox.x + linkBox.width / 2, linkBox.y + linkBox.height / 2, { steps: 12 })
  assert.ok(await action.isVisible(), 'Preview closed on the way to its link')
  await tab.keyboard.press('Escape')
  await previewCard.waitFor({ state: 'hidden' })
  for (const upcoming of await tab.locator('.atlas-upcoming .atlas-label').all()) {
    await upcoming.hover()
    await previewCard.waitFor()
    assert.equal(await previewCard.locator('p, a').count(), 0, 'Unreleased work should only show its title and status')
    await tab.keyboard.press('Escape')
  }

  await size(390)
  await tab.goto(origin + '/blog/')
  await tab.waitForSelector('html[data-ready]')
  await tab.locator('.post-cover').first().click()
  await tab.locator('dialog[open] img').first().evaluate(img => img.decode())
  await tab.getByRole('button', { name: 'Zoom in' }).click()
  assert.equal(await tab.locator('.chart-scroll').getAttribute('data-zoom'), 'true')
  await tab.keyboard.press('Escape')
  await tab.getByRole('button', { name: 'my publications', exact: true }).click()
  await tab.locator('.post-title a').first().click()
  await tab.locator('.lilian-post').waitFor()
  assert.equal(await tab.locator('meta[property="og:type"]').getAttribute('content'), 'article')
  await tab.locator('.paper-back a').click()
  assert.equal(await tab.locator('.writing-tag[aria-pressed=true]').innerText(), 'my publications')
  const scout = pages.find(p => p.post?.slug === 'scout-per-context-scaffolds')
  await tab.goto(origin + scout.path + '/#100%')
  await tab.waitForSelector('html[data-ready]')
  await tab.locator('.toc summary').click()
  await tab.locator('.toc a[href="#takeaways"]').click()
  await tab.waitForFunction(() => Math.abs(document.getElementById('takeaways').getBoundingClientRect().top) < 50)

  assert.deepEqual(errors, [])
  console.log(`Checked ${pages.length} static pages, metadata, 404, layout, navigation and figure zoom.`)
} finally {
  await browser?.close()
  server.httpServer.close()
}
