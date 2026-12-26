// Regenerate the static sharing images from the same titles and figures as
// the site. This runs separately so the regular build needs no browser.
import { chromium } from 'playwright-core'
import { readFile } from 'node:fs/promises'
import { pages, metadata } from '../src/site.js'

const browser = await chromium.launch({ channel: 'chrome', chromiumSandbox: true })
try {
  const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } })
  await tab.setContent(`<!doctype html><meta charset="utf-8">
    <style>
      body { margin:0; padding:56px 76px; height:518px; display:grid; grid-template-rows:auto 1fr auto;
             font:26px Arial,sans-serif; color:#56524a; background:white }
      header { display:flex; justify-content:space-between; color:#35618f; font-weight:600 }
      main { display:flex; align-items:center; gap:44px }
      h1 { font:700 74px/1.12 Georgia,serif; color:#211f1b; letter-spacing:-.02em; margin:0 }
      p { font-size:32px; line-height:1.45; max-width:950px; margin:24px 0 0; text-wrap:pretty }
      img { width:398px; max-height:340px; object-fit:contain }
      .article h1 { font-size:44px; line-height:1.18; text-wrap:pretty }
      footer { border-top:2px solid #e7e2d8; padding-top:25px; font-size:23px }
    </style>
    <header><span>Siddharth Aphale</span><span></span></header>
    <main><div><h1></h1><p></p></div><img alt=""></main>
    <footer>siddharthaphale.github.io</footer>`)

  for (const page of pages) {
    const { title, description, post, path } = page
    const cover = post?.cover
    const image = cover && 'data:image/' + (cover.endsWith('.svg') ? 'svg+xml' : cover.split('.').pop())
      + ';base64,' + await readFile('public' + cover, 'base64')
    const section = post ? 'Blog' : path === '/' ? 'Elysia · London, UK' : ''
    const overflow = await tab.evaluate(async ({ title, description, image, section, home }) => {
      document.body.className = image ? 'article' : ''
      document.querySelector('header span:first-child').hidden = home
      document.querySelector('header span:last-child').textContent = section
      document.querySelector('h1').textContent = title.replaceAll('-', '‑').replace(/ (\S+)$/, '\u00a0$1')
      document.querySelector('p').hidden = !!image
      document.querySelector('p').textContent = description
      const img = document.querySelector('img')
      img.hidden = !image
      if (image) {
        img.src = image
        await img.decode()
      }
      return document.querySelector('footer').getBoundingClientRect().bottom > 580
    }, { title, description, image, section, home: path === '/' })
    if (overflow) throw new Error('Preview title too large for ' + path)
    await tab.screenshot({ path: 'public' + new URL(metadata(page).tags['og:image']).pathname })
  }
} finally {
  await browser.close()
}
