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

// Keep in sync with src/lib/site.ts (ERRATA_URL).
const ERRATA_URL = 'https://github.com/1024robotsh/EmbodiedWiki/issues/new?title=' +
  encodeURIComponent('内容勘误：')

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
    return `<figure class="article-diagram"><div class="diagram-svg">${svg}</div><figcaption><span class="diagram-swipe" aria-hidden="true">← 左右滑动查看完整图解 →</span>${escapeHtml(entry.caption)}</figcaption></figure>`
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
const recommended = JSON.parse(
  await readFile(resolve(root, 'src/data/recommended.json'), 'utf8'),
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

const TYPE_LABELS = {
  'basic-concept': '基础概念',
  algorithm: '算法',
  technology: '技术',
  hardware: '硬件',
  framework: '开发框架',
  platform: '软件平台',
}
const DIFFICULTY_LABELS = {
  beginner: '入门',
  intermediate: '进阶',
  advanced: '高级',
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

function href(route) {
  return base + route.replace(/^\/+/, '')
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
<div class="review-note" role="note"><strong>审校状态说明：</strong>本文由 AI 辅助编写，尚未完成领域专家逐篇技术审校；文中参数与数值为工程示例，请以参考资料与官方文档为准。发现错误欢迎 <a href="${ERRATA_URL}" target="_blank" rel="noreferrer">提交勘误</a>。</div>
<p>更新于 ${escapeHtml(item.updatedAt)}</p>
</article></div>`
}

/* ---------------- 列表页静态骨架（样式类与前端组件保持一致） ---------------- */

function tagHtml(item) {
  const category = categoryById.get(item.category)
  return `<span class="tag ${item.type === 'hardware' ? 'tag-warm' : 'tag-brand'}">${escapeHtml(TYPE_LABELS[item.type] || item.type)}</span><span class="tag ${item.difficulty === 'beginner' ? 'tag-green' : 'tag-warm'}">${escapeHtml(DIFFICULTY_LABELS[item.difficulty] || item.difficulty)}</span>${category ? `<span class="cat-name">${escapeHtml(category.name)}</span>` : ''}`
}

function knowledgeCardHtml(item) {
  return `<a class="card item-card click" href="${href(`knowledge/${item.id}`)}">
<div class="item-head"><span class="item-title nowrap">${escapeHtml(item.title)}</span>${item.abbreviation ? `<span class="tag tag-brand">${escapeHtml(item.abbreviation)}</span>` : ''}</div>
<div class="item-en nowrap">${escapeHtml(item.english)}</div>
<div class="item-sum">${escapeHtml(item.summary)}</div>
<div class="item-foot">${tagHtml(item)}</div>
</a>`
}

function knowledgeTileHtml(item) {
  return `<article class="card know-card click">
<a class="know-body" href="${href(`knowledge/${item.id}`)}">
<div class="know-head"><h3 class="nowrap">${escapeHtml(item.title)}</h3>${item.abbreviation ? `<span class="know-abbr">${escapeHtml(item.abbreviation)}</span>` : ''}</div>
<div class="know-en nowrap">${escapeHtml(item.english)}</div>
<p class="know-sum">${escapeHtml(item.summary)}</p>
</a>
<div class="know-foot">${tagHtml(item)}</div>
</article>`
}

function domainCardHtml(category) {
  const total = catalog.filter((item) => item.category === category.id).length
  return `<a class="card domain-card ${category.grad} click" href="${href(`category/${category.id}`)}">
<div class="domain-top"><div class="domain-heading"><h2 class="nowrap">${escapeHtml(category.name)}</h2><div class="domain-en nowrap">${escapeHtml(category.en)}</div></div></div>
<div class="domain-desc">${escapeHtml(category.desc)}</div>
<div class="domain-foot"><span><strong>${total} 个知识点</strong></span></div>
</a>`
}

function homeStaticHtml() {
  const recommendedItems = recommended
    .map((id) => itemById.get(id))
    .filter((item) => item?.published)
  return `<div class="wrap">
<section class="hero">
<div class="hero-grid">
<div class="hero-copy">
<h1>让复杂的具身智能知识变得简单易懂</h1>
<p class="hero-sub">用<strong>一句话认识、通俗解释、生活实例</strong>，看懂技术概念及其在<strong>真实机器人</strong>中的用途。</p>
<p><a class="btn btn-primary" href="${href('search')}">搜索知识点</a> <a class="btn btn-soft" href="${href('categories')}">按领域浏览</a></p>
<div class="hero-domains" aria-label="按知识领域浏览">${categories
    .map(
      (category) =>
        `<a class="domain-chip" href="${href(`category/${category.id}`)}"><span class="chip-dot ${category.grad}" aria-hidden="true"></span>${escapeHtml(category.name)}</a>`,
    )
    .join('')}</div>
<div class="hero-stats">
<div class="stat"><strong>${categories.length}</strong><span>知识领域</span></div>
<div class="stat"><strong>${catalog.length}</strong><span>核心知识点</span></div>
<div class="stat"><strong>${catalog.filter((item) => item.published && item.difficulty === 'beginner').length}</strong><span>入门文章</span></div>
</div>
</div>
</div>
</section>
<section class="section">
<div class="section-head"><span class="sec-num">01</span><h2 class="sec-title nowrap">知识领域</h2><span class="sec-en nowrap">Domains</span><a class="sec-more" href="${href('categories')}">浏览全部领域 →</a></div>
<div class="grid-4">${categories.map(domainCardHtml).join('')}</div>
</section>
<section class="section">
<div class="section-head"><span class="sec-num">02</span><h2 class="sec-title nowrap">编辑推荐</h2><span class="sec-en nowrap">Start Here</span><a class="sec-more" href="${href('all')}">查看全部知识 →</a></div>
<div class="grid-3">${recommendedItems.map(knowledgeCardHtml).join('')}</div>
</section>
</div>`
}

function categoryStaticHtml(category) {
  const categoryItems = catalog.filter((item) => item.category === category.id)
  const levels = ['beginner', 'intermediate', 'advanced']
  const levelStats = levels
    .map((level) => ({
      level,
      label: DIFFICULTY_LABELS[level] || level,
      count: categoryItems.filter((item) => item.difficulty === level).length,
    }))
    .filter((entry) => entry.count > 0 || entry.level === 'beginner')
  const barLevels = levelStats.filter((entry) => entry.count > 0)
  const starter =
    categoryItems.find((item) => item.difficulty === 'beginner') ?? categoryItems[0]
  const levelAria = levelStats.map((entry) => `${entry.label} ${entry.count} 篇`).join('，')
  return `<div class="wrap">
<header class="cat-head"><h1>知识分类</h1><span class="cat-head-en">Browse by Domain</span></header>
<div class="cat-layout">
<nav class="cat-side" aria-label="知识领域">${categories
    .map(
      (entry) =>
        `<a class="cat-side-link ${entry.id === category.id ? 'on' : ''}" href="${href(`category/${entry.id}`)}"${entry.id === category.id ? ' aria-current="page"' : ''}><span class="cat-side-name nowrap">${escapeHtml(entry.name)}</span></a>`,
    )
    .join('')}</nav>
<div class="cat-main">
<section class="card cat-hero ${category.grad}">
<div class="cat-hero-body">
<div class="cat-hero-main">
<div class="cat-hero-head"><h2 class="cat-hero-title nowrap">${escapeHtml(category.name)}<em>${escapeHtml(category.en)}</em></h2></div>
<p class="cat-hero-desc">${escapeHtml(category.desc)}</p>
</div>
<aside class="cat-facts" aria-label="领域速览">
<div class="cat-facts-stats">
<div class="cat-fact"><strong>${categoryItems.length}</strong><span>个知识点</span></div>
${levelStats
    .map(
      (entry) =>
        `<div class="cat-fact"><strong class="is-${entry.level}">${entry.count}</strong><span>篇${escapeHtml(entry.label)}</span></div>`,
    )
    .join('\n')}
</div>
<div class="cat-facts-bar" role="img" aria-label="难度分布：${escapeHtml(levelAria)}">${barLevels
    .map(
      (entry) =>
        `<span class="cat-facts-seg is-${entry.level}" style="width:${((entry.count / categoryItems.length) * 100).toFixed(1)}%"></span>`,
    )
    .join('')}</div>
${starter ? `<a class="cat-start" href="${href(`knowledge/${starter.id}`)}" aria-label="从这里开始阅读：${escapeHtml(starter.title)}"><span class="cat-start-kicker">从这里开始</span><span class="cat-start-title nowrap">${escapeHtml(starter.title)}</span><span class="cat-start-go" aria-hidden="true">→</span></a>` : ''}
</aside>
</div>
</section>
<div class="know-grid">${categoryItems.map(knowledgeTileHtml).join('')}</div>
</div>
</div>
</div>`
}

function categoriesStaticHtml() {
  const description = `按 ${categories.length} 个知识领域浏览具身智能与机器人技术：${categories.map((category) => category.name).join('、')}。`
  const beginnerCount = catalog.filter((item) => item.published && item.difficulty === 'beginner').length
  return `<div class="wrap">
<nav class="crumb" aria-label="面包屑"><a href="${href('')}">首页</a><span class="cur">知识分类</span></nav>
<section class="page-head has-facts">
<div class="page-head-main">
<h1 class="nowrap">知识分类</h1>
<p>${escapeHtml(description)}</p>
<div class="head-tags"><span class="tag tag-brand">${categories.length} 个领域</span><span class="tag tag-green">${catalog.length} 个知识点</span></div>
</div>
<div class="page-head-facts" aria-label="站点速览">
<div class="ph-fact"><strong>${categories.length}</strong><span>知识领域</span></div>
<div class="ph-fact"><strong>${catalog.length}</strong><span>核心知识点</span></div>
<div class="ph-fact"><strong>${beginnerCount}</strong><span>入门文章</span></div>
</div>
</section>
<div class="grid-4">${categories.map(domainCardHtml).join('')}</div>
</div>`
}

function allStaticHtml() {
  const pendingCount = catalog.length - published.length
  const description =
    pendingCount > 0
      ? `跨领域浏览全部 ${catalog.length} 个知识点目录。已发布文章可直接阅读，待发布条目可进入内容占位页。`
      : `跨领域浏览全部 ${catalog.length} 个知识点目录，全部条目均已发布，可直接阅读完整正文。`
  const tags =
    pendingCount > 0
      ? `<div class="head-tags"><span class="tag tag-green">已发布 ${published.length}</span><span class="tag tag-slate">待发布 ${pendingCount}</span></div>`
      : ''
  const beginnerCount = catalog.filter((item) => item.published && item.difficulty === 'beginner').length
  return `<div class="wrap">
<nav class="crumb" aria-label="面包屑"><a href="${href('')}">首页</a><span class="cur">全部知识</span></nav>
<section class="page-head has-facts">
<div class="page-head-main">
<h1 class="nowrap">全部知识</h1>
<p>${escapeHtml(description)}</p>
${tags}
</div>
<div class="page-head-facts" aria-label="站点速览">
<div class="ph-fact"><strong>${catalog.length}</strong><span>知识点目录</span></div>
<div class="ph-fact"><strong>${categories.length}</strong><span>知识领域</span></div>
<div class="ph-fact"><strong>${beginnerCount}</strong><span>入门文章</span></div>
</div>
</section>
<div class="grid-4">${catalog.map(knowledgeCardHtml).join('')}</div>
</div>`
}

function applyHead(html, { title, description, route, type = 'website', jsonLd }) {
  // Canonical URLs always point at the published Pages site, even for local builds.
  const canonical = `${SITE_ORIGIN}${SITE_BASE}${route.replace(/^\/+/, '')}`
  const data = jsonLd || {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    inLanguage: 'zh-CN',
    url: canonical,
    isPartOf: { '@type': 'WebSite', name: '具知 Embodied Wiki', url: `${SITE_ORIGIN}${SITE_BASE}` },
  }
  return html
    .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeHtml(title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"/,
      () => `<meta name="description" content="${escapeHtml(description)}"`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"/,
      () => `<meta property="og:title" content="${escapeHtml(title)}"`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"/,
      () => `<meta property="og:description" content="${escapeHtml(description)}"`,
    )
    .replace(
      /<meta\s+property="og:type"\s+content="website"/,
      () => `<meta property="og:type" content="${type}"`,
    )
    .replace(
      '</head>',
      () => `<meta property="og:url" content="${canonical}" />\n    <meta name="twitter:card" content="summary" />\n    <link rel="canonical" href="${canonical}" />\n    <script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>\n  </head>`,
    )
}

function staticPageHtml(body) {
  return indexHtml.replace(
    '<div id="root"></div>',
    () => `<div id="root">${body}</div>`,
  )
}

/* ---------------- 文章页 ---------------- */

await rm(resolve(dist, 'knowledge'), { recursive: true, force: true })
for (const item of published) {
  const staticHtml = await staticArticleHtml(item)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: `${item.title}（${item.english}）`,
    description: item.summary,
    inLanguage: 'zh-CN',
    dateModified: item.updatedAt,
    url: `${SITE_ORIGIN}${SITE_BASE}knowledge/${item.id}`,
    isPartOf: { '@type': 'WebSite', name: '具知 Embodied Wiki', url: `${SITE_ORIGIN}${SITE_BASE}` },
  }
  const html = applyHead(staticPageHtml(staticHtml), {
    title: `${item.title}（${item.english}） · 具知 Embodied Wiki`,
    description: item.summary,
    route: `knowledge/${item.id}`,
    type: 'article',
    jsonLd,
  })
  const outputDir = resolve(dist, 'knowledge', item.id)
  await mkdir(outputDir, { recursive: true })
  await writeFile(join(outputDir, 'index.html'), html, 'utf8')
}
console.log(`Prerendered ${published.length} article pages into dist/knowledge/.`)

/* ---------------- 首页、领域页与全部知识页 ---------------- */

const SITE_DESCRIPTION =
  '具知 Embodied Wiki，面向初学者的具身智能通识百科。通过分类、搜索和生活化解释，快速理解机器人技术概念。'

async function writePage(routeDir, body, head) {
  const outputDir = routeDir ? resolve(dist, routeDir) : dist
  await mkdir(outputDir, { recursive: true })
  await writeFile(join(outputDir, 'index.html'), applyHead(staticPageHtml(body), head), 'utf8')
}

await writePage('', homeStaticHtml(), {
  title: '具知 Embodied Wiki · 具身智能通识百科',
  description: SITE_DESCRIPTION,
  route: '',
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: '具知 Embodied Wiki',
    description: SITE_DESCRIPTION,
    inLanguage: 'zh-CN',
    url: `${SITE_ORIGIN}${SITE_BASE}`,
  },
})

const listPages = [
  {
    dir: 'categories',
    body: categoriesStaticHtml(),
    title: '知识分类 · 具知 Embodied Wiki',
    description: `按 ${categories.length} 个知识领域浏览具身智能与机器人技术：${categories.map((category) => category.name).join('、')}。`,
  },
  {
    dir: 'all',
    body: allStaticHtml(),
    title: '全部知识 · 具知 Embodied Wiki',
    description: `跨领域浏览全部 ${catalog.length} 个知识点目录，已发布 ${published.length} 篇，覆盖 ${categories.length} 个知识领域。`,
  },
  ...categories.map((category) => {
    const total = catalog.filter((item) => item.category === category.id).length
    return {
      dir: `category/${category.id}`,
      body: categoryStaticHtml(category),
      title: `${category.name} · 知识分类 · 具知 Embodied Wiki`,
      description: `${category.desc} ${category.name}领域共 ${total} 个知识点。`,
    }
  }),
]

for (const page of listPages) {
  await writePage(page.dir, page.body, {
    title: page.title,
    description: page.description,
    route: page.dir,
  })
}
console.log(`Prerendered home, /categories, /all and ${categories.length} category pages.`)
