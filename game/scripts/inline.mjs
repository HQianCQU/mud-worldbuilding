import fs from 'node:fs'
import path from 'node:path'

const dist = path.resolve('dist')
const out = path.resolve('dist-single')

let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')

html = html.replace(/<link[^>]+rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, href) => {
  const file = path.join(dist, href.replace(/^\.?\//, ''))
  return `<style>\n${fs.readFileSync(file, 'utf8')}\n</style>`
})

html = html.replace(/<script[^>]*type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, src) => {
  const file = path.join(dist, src.replace(/^\.?\//, ''))
  const code = fs.readFileSync(file, 'utf8').replace(/<\/script/gi, '<\\/script')
  return `<script type="module">\n${code}\n</script>`
})

fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(path.join(out, 'index.html'), html)
console.log('single-file:', (html.length / 1024).toFixed(0) + 'KB')
