import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { SITE_BASE, SITE_ORIGIN } from './site-config.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = resolve(root, 'dist')
const articlesDir = resolve(root, 'src/data/articles')
const diagramsDir = resolve(root, 'src/data/diagrams')

const diagramCaptions = JSON.parse(
  await readFile(join(diagramsDir, 'registry.json'), 'utf8'),
)
async function diagramFigure(id) {
  const entry = diagramCaptions[id]
  if (!entry) return ''
  try {
    const svg = await readFile(join(diagramsDir, `${id}.svg`), 'utf8')
    return `<figure class="article-diagram"><div class="diagram-svg">${svg}</div><figcaption>${escapeHtml(entry.caption)}</figcaption></figure>`
  } catch {
    return ''
  }
}

const indexHtml = await readFile(join(dist, 'index.html'), 'utf8')
const catalog = JSON.parse(
  await readFile(resolve(root, 'src/data/generated-catalog.json'), 'utf8'),
)
const categories = JSON.parse(
  await readFile(resolve(root, 'src/data/categories.json'), 'utf8'),
)

const moduleScript = indexHtml.match(/<script\b[^>]*\bsrc="([^"]+)"/i)
const assetsPathIndex = moduleScript
  ? new URL(moduleScript[1], 'https://example.invalid').pathname.lastIndexOf('/assets/')
  : -1
if (assetsPathIndex < 0) {
  throw new Error('Cannot determine the site base path from dist/index.html')
}
const base = new URL(moduleScript[1], 'https://example.invalid').pathname.slice(
  0,
  assetsPathIndex + 1,
)

const published = catalog.filter((item) => item.published)
if (published.length === 0) throw new Error('No published articles to prerender.')

const itemById = new Map(catalog.map((item) => [item.id, item]))
const categoryById = new Map(categories.map((category) => [category.id, category]))

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function splitSections(markdown) {
  const headings = [...markdown.matchAll(/^##\s+(.+?)\s*$/gm)]
  return headings.map((heading, index) => ({
    title: heading[1].trim(),
    body: markdown
      .slice(heading.index + heading[0].length, headings[index + 1]?.index ?? markdown.length)
      .trim(),
  }))
}

function renderMarkdown(markdown) {
  return renderToStaticMarkup(
    createElement(
      ReactMarkdown,
      {
        remarkPlugins: [remarkGfm, remarkMath],
        rehypePlugins: [rehypeKatex],
        components: {
          a: ({ href, children }) =>
            createElement(
              'a',
              {
                href: href?.startsWith('/')
                  ? base + href.slice(1)
                  : href,
                target: href?.startsWith('http') ? '_blank' : undefined,
                rel: href?.startsWith('http') ? 'noreferrer' : undefined,
              },
              children,
            ),
        },
      },
      markdown,
    ),
  )
}

function relatedHtml(item) {
  const related = (item.related || [])
    .map((id) => itemById.get(id))
    .filter(Boolean)
  if (related.length === 0) return '<p>暂无</p>'
  return `<ul>${related
    .map(
      (entry) =>
        `<li><a href="${base}knowledge/${entry.id}">${escapeHtml(entry.title)}</a> — ${escapeHtml(entry.summary)}</li>`,
    )
    .join('')}</ul>`
}

function sourcesHtml(item) {
  if (!item.sources?.length) return ''
  return `<section><h2>参考资料</h2><ul>${item.sources
    .map(
      (source) =>
        `<li><a href="${escapeHtml(source.url)}" target="_blank" rel="noreferrer">${escapeHtml(source.title)}</a>${source.publisher ? ` · ${escapeHtml(source.publisher)}` : ''}${source.year ? ` · ${source.year}` : ''}</li>`,
    )
    .join('')}</ul></section>`
}

async function staticArticleHtml(item) {
  const markdown = await readFile(join(articlesDir, `${item.id}.md`), 'utf8')
  const category = categoryById.get(item.category)
  const sections = (
    await Promise.all(
      splitSections(markdown).map(async (section) => {
        const body =
          section.title === '延伸阅读' ? relatedHtml(item) : renderMarkdown(section.body)
        const figure = section.title === '通俗解释' ? await diagramFigure(item.id) : ''
        return `<section><h2>${escapeHtml(section.title)}</h2>${body}${figure}</section>`
      }),
    )
  ).join('\n')
  return `<div class="wrap"><article class="card article-card">
<h1>${escapeHtml(item.title)}</h1>
<p>${escapeHtml(item.english)}${item.abbreviation ? ` · ${escapeHtml(item.abbreviation)}` : ''}${category ? ` — ${escapeHtml(category.name)}` : ''}</p>
<p>${escapeHtml(item.summary)}</p>
${sections}
${sourcesHtml(item)}
<p>更新于 ${escapeHtml(item.updatedAt)}</p>
</article></div>`
}

function applyHead(html, item) {
  // Canonical URLs always point at the published Pages site, even for local builds.
  const canonical = `${SITE_ORIGIN}${SITE_BASE}knowledge/${item.id}`
  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${item.title}（${item.english}）`,
    description: item.summary,
    inLanguage: 'zh-CN',
    dateModified: item.updatedAt,
    url: canonical,
    isPartOf: { '@type': 'WebSite', name: '具知 Embodied Wiki', url: `${SITE_ORIGIN}${base}` },
  })
  return (
    html
      .replace(
        /<title>[\s\S]*?<\/title>/,
        () => `<title>${escapeHtml(`${item.title}（${item.english}） · 具知 Embodied Wiki`)}</title>`,
      )
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"/,
        () => `<meta name="description" content="${escapeHtml(item.summary)}"`,
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"/,
        () => `<meta property="og:title" content="${escapeHtml(item.title)}"`,
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[^"]*"/,
        () => `<meta property="og:description" content="${escapeHtml(item.summary)}"`,
      )
      .replace(
        /<meta\s+property="og:type"\s+content="website"/,
        () => '<meta property="og:type" content="article"',
      )
      .replace(
        '</head>',
        () => `<meta property="og:url" content="${canonical}" />\n    <meta name="twitter:card" content="summary" />\n    <link rel="canonical" href="${canonical}" />\n    <script type="application/ld+json">${jsonLd.replaceAll('<', '\\u003c')}</script>\n  </head>`,
      )
  )
}

await rm(resolve(dist, 'knowledge'), { recursive: true, force: true })
for (const item of published) {
  const staticHtml = await staticArticleHtml(item)
  const html = applyHead(indexHtml, item).replace(
    '<div id="root"></div>',
    () => `<div id="root">${staticHtml}</div>`,
  )
  const outputDir = resolve(dist, 'knowledge', item.id)
  await mkdir(outputDir, { recursive: true })
  await writeFile(join(outputDir, 'index.html'), html, 'utf8')
}
console.log(`Prerendered ${published.length} article pages into dist/knowledge/.`)
