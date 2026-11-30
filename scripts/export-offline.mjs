// Package this app's single Vite entry and its local assets into a classroom handout.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const project = fileURLToPath(new URL('../', import.meta.url))
const dist = resolve(project, 'dist')
const types = { '.woff': 'font/woff', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' }

function asDataUrl(file) {
  const type = types[extname(file)]
  if (!type) throw new Error(`ชนิดไฟล์ที่ยังไม่รองรับ: ${file}`)
  return `data:${type};base64,${readFileSync(file).toString('base64')}`
}

function embedStylesheet(file) {
  const css = readFileSync(file, 'utf8')
  return css.replace(/url\((['"]?)([^)'"]+)\1\)/g, (match, _quote, url) => {
    if (url.startsWith('data:') || url.startsWith('#')) return match
    return `url("${asDataUrl(resolve(dirname(file), url))}")`
  })
}

const entry = readFileSync(resolve(dist, 'index.html'), 'utf8')
const scripts = []
const html = entry
  .replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g, (_tag, src) => {
    scripts.push(readFileSync(resolve(dist, src), 'utf8').replace(/<\/script/gi, '<\\/script'))
    return ''
  })
  .replace(/<link\b[^>]*>/g, tag => {
    const href = tag.match(/href="([^"]+)"/)?.[1]
    if (!href) return tag
    if (tag.includes('rel="stylesheet"')) return `<style>${embedStylesheet(resolve(dist, href))}</style>`
    if (tag.includes('rel="icon"')) return tag.replace(href, asDataUrl(resolve(dist, href)))
    return tag
  })
  .replace('</body>', () => `<script type="module">\n${scripts.join('\n')}\n</script>\n</body>`)

if (scripts.length !== 1) throw new Error('คาดว่าเว็บนี้จะมีไฟล์ JavaScript หลักหนึ่งไฟล์')
const licenses = ['react', 'react-dom', 'scheduler']
  .map(name => readFileSync(resolve(project, 'node_modules', name, 'LICENSE'), 'utf8'))
licenses.push(readFileSync(resolve(dist, 'FONT-LICENSE.txt'), 'utf8'))
writeFileSync(resolve(project, 'statlab.html'), html + '\n<!--\n' + licenses.join('\n').replaceAll('-->', '-- >') + '\n-->\n')
console.log('สร้าง statlab.html แล้ว')
