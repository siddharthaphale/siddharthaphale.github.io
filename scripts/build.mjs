import { build } from 'vite'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

process.env.NODE_ENV = 'production'

await build({ build: { manifest: true } })

// Compile the same JSX and MDX for Node. Keep server code out of the Pages artifact.
const outDir = 'node_modules/.vite/site-renderer'
await build({
  logLevel: 'warn',
  build: { ssr: 'scripts/prerender.jsx', outDir, copyPublicDir: false },
})
const { prerender } = await import(pathToFileURL(resolve(outDir, 'prerender.js')))
await prerender()
