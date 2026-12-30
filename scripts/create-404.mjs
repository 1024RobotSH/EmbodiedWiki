import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const output = resolve(projectRoot, 'dist')
const indexPath = resolve(output, 'index.html')
const sourceHtml = await readFile(indexPath, 'utf8')
// 首页已预渲染出静态内容；404 回退页只保留空挂载点，由前端路由渲染未找到页。
const html = sourceHtml.replace(
  /<div id="root">[\s\S]*<\/div>(\s*)(?=<\/body>)/,
  '<div id="root"></div>$1',
)
const moduleScript = html.match(/<script\b[^>]*\bsrc="([^"]+)"/i)

if (!moduleScript) {
  throw new Error('Cannot determine the site base path from dist/index.html')
}

const modulePath = new URL(moduleScript[1], 'https://github-pages.invalid').pathname
const assetsPathIndex = modulePath.lastIndexOf('/assets/')

if (assetsPathIndex < 0) {
  throw new Error('Cannot determine the site base path from the built asset URL')
}

const baseUrl = modulePath.slice(0, assetsPathIndex + 1)
const fallbackScript = `<script>
  (() => {
    const baseUrl = ${JSON.stringify(baseUrl)}
    const currentPath = window.location.pathname
    let routePath

    if (currentPath === baseUrl || currentPath === baseUrl.slice(0, -1)) {
      routePath = ''
    } else if (currentPath.startsWith(baseUrl)) {
      routePath = currentPath.slice(baseUrl.length)
    } else {
      routePath = currentPath.replace(/^\\/+/, '')
    }

    const route = \`/\${routePath}\${window.location.search}\${window.location.hash}\`
    window.sessionStorage.setItem('embodied-wiki-pages-redirect', route)
    window.location.replace(baseUrl)
  })()
</script>`
const headEnd = '</head>'

if (!html.includes(headEnd)) {
  throw new Error('Cannot inject the GitHub Pages fallback into dist/index.html')
}

await writeFile(
  resolve(output, '404.html'),
  html.replace(headEnd, `${fallbackScript}\n  ${headEnd}`),
)
