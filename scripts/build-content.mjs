import { access, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import katex from 'katex'
import matter from 'gray-matter'
import { SITE_BASE, SITE_ORIGIN } from './site-config.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const contentRoot = resolve(root, 'content')
const generatedFile = resolve(root, 'src/data/generated-catalog.json')
const articlesDir = resolve(root, 'src/data/articles')
const sitemapFile = resolve(root, 'public/sitemap.xml')
// Keep in sync with the `base` in vite.config.ts; vite.config.ts reads the same values.
const siteUrl = SITE_ORIGIN + SITE_BASE.slice(0, -1)
const categories = JSON.parse(
  await readFile(resolve(root, 'src/data/categories.json'), 'utf8'),
)
const recommended = JSON.parse(
  await readFile(resolve(root, 'src/data/recommended.json'), 'utf8'),
)
const errors = []
const warnings = []
const articles = []
const expectedCategoryIds = new Set(categories.map((category) => category.id))
const categoryById = new Map(categories.map((category) => [category.id, category]))
const CLICHE_TERMS = ['值得注意的是', '综上所述', '赋能', '范式']

function fail(file, message) {
  errors.push(`${relative(root, file)}: ${message}`)
}

function warn(file, message) {
  warnings.push({ file: relative(root, file), message })
}

function hanCount(text) {
  return (text.match(/[\u4e00-\u9fff]/g) || []).length
}

function isString(value) {
  return typeof value === 'string' && value.trim().length > 0
}

async function collectMarkdown(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) files.push(...await collectMarkdown(path))
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(path)
  }
  return files
}

for (const file of await collectMarkdown(contentRoot)) {
  let parsed
  try {
    parsed = matter(await readFile(file, 'utf8'))
  } catch (error) {
    fail(file, `invalid YAML frontmatter (${error.message})`)
    continue
  }

  const metadata = parsed.data
  const requiredStrings = [
    'id',
    'title',
    'english',
    'category',
    'type',
    'difficulty',
    'summary',
    'status',
    'updatedAt',
  ]
  for (const field of requiredStrings) {
    if (!isString(metadata[field])) fail(file, `missing required string field "${field}"`)
  }
  if (typeof metadata.abbreviation !== 'string') {
    fail(file, 'field "abbreviation" must be a string (use "" when absent)')
  }
  if (!Array.isArray(metadata.keywords) || metadata.keywords.some((keyword) => !isString(keyword))) {
    fail(file, 'field "keywords" must be an array of non-empty strings')
  }
  if (!Array.isArray(metadata.related) || metadata.related.some((id) => !isString(id))) {
    fail(file, 'field "related" must be an array of knowledge IDs')
  }
  if (!Array.isArray(metadata.sources)) {
    fail(file, 'field "sources" must be an array')
  } else {
    if (metadata.status === 'published' && metadata.sources.length === 0) {
      fail(file, 'published articles must include at least one source')
    }
    metadata.sources.forEach((source, index) => {
      if (!source || !isString(source.title) || !isString(source.url)) {
        fail(file, `sources[${index}] requires a title and URL`)
      } else {
        try {
          const url = new URL(source.url)
          if (!['http:', 'https:'].includes(url.protocol)) {
            fail(file, `sources[${index}].url must use http or https`)
          }
        } catch {
          fail(file, `sources[${index}].url must be a valid URL`)
        }
        if (source.publisher !== undefined && typeof source.publisher !== 'string') {
          fail(file, `sources[${index}].publisher must be a string`)
        }
        if (source.year !== undefined && !Number.isInteger(source.year)) {
          fail(file, `sources[${index}].year must be an integer`)
        }
      }
    })
  }

  const category = categoryById.get(metadata.category)
  if (!expectedCategoryIds.has(metadata.category)) {
    fail(file, `unknown category "${metadata.category}"`)
  }
  if (!['basic-concept', 'algorithm', 'technology', 'hardware', 'framework', 'platform'].includes(metadata.type)) {
    fail(file, `unsupported type "${metadata.type}"`)
  }
  if (!['beginner', 'intermediate', 'advanced'].includes(metadata.difficulty)) {
    fail(file, `unsupported difficulty "${metadata.difficulty}"`)
  }
  if (!['draft', 'reviewing', 'reviewed', 'published'].includes(metadata.status)) {
    fail(file, `unsupported status "${metadata.status}"`)
  }
  if (isString(metadata.updatedAt)) {
    const date = new Date(`${metadata.updatedAt}T00:00:00Z`)
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(metadata.updatedAt) ||
      Number.isNaN(date.valueOf()) ||
      date.toISOString().slice(0, 10) !== metadata.updatedAt
    ) {
      fail(file, 'updatedAt must be a valid date in YYYY-MM-DD format')
    }
  }
  if (isString(metadata.id) && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(metadata.id)) {
    fail(file, `invalid knowledge ID "${metadata.id}"`)
  }
  if (category) {
    const expectedPath = join(contentRoot, category.directory, `${metadata.id}.md`)
    if (resolve(file) !== resolve(expectedPath)) {
      fail(file, `file path must be content/${category.directory}/${metadata.id}.md`)
    }
  }
  if (metadata.status === 'published') {
    for (const heading of ['一句话认识', '通俗解释', '生活中的例子']) {
      if (!new RegExp(`^##\\s+${heading}\\s*$`, 'm').test(parsed.content)) {
        fail(file, `published article requires the "## ${heading}" section`)
      }
    }
    const firstHeading = parsed.content.search(/^##\s/m)
    const preamble = firstHeading === -1 ? parsed.content : parsed.content.slice(0, firstHeading)
    if (preamble.trim()) {
      fail(file, 'published article body must start with a "## " section (text before the first heading is not rendered)')
    }
    const foldAt = parsed.content.search(/^##\s+进阶\s*$/m)
    const mainBody = foldAt === -1 ? parsed.content : parsed.content.slice(0, foldAt)
    if (/\$/.test(mainBody)) {
      fail(file, '正文（## 进阶 之前）不得出现公式，公式请移入「进阶」小节')
    }

    for (const formula of parsed.content.matchAll(/\$\$([\s\S]*?)\$\$|\$([^$\n]+)\$/g)) {
      const expression = (formula[1] ?? formula[2]).trim()
      try {
        katex.renderToString(expression, {
          throwOnError: true,
          displayMode: Boolean(formula[1]),
        })
      } catch (error) {
        fail(file, `invalid LaTeX expression "${expression.slice(0, 60)}": ${error.message}`)
      }
    }

    const boldCount = (mainBody.match(/\*\*[^*\n]+\*\*/g) || []).length
    if (boldCount < 3 || boldCount > 5) {
      warn(file, `正文重点加粗 ${boldCount} 处，规范要求 3~5 处`)
    }
    const mainChars = hanCount(mainBody)
    if (mainChars > 450) {
      warn(file, `正文科普 ${mainChars} 汉字，超过 450 字上限`)
    }
    const totalChars = hanCount(parsed.content)
    if (totalChars < 880 || totalChars > 1600) {
      warn(file, `全文 ${totalChars} 汉字，超出 880~1600 字参考区间`)
    }
    for (const term of CLICHE_TERMS) {
      if (mainBody.includes(term)) {
        warn(file, `正文含套话「${term}」`)
      }
    }
  }
  articles.push({ ...metadata, body: parsed.content, published: metadata.status === 'published' })
}

const ids = new Set()
for (const article of articles) {
  if (ids.has(article.id)) fail(resolve(contentRoot, `${article.id}.md`), `duplicate ID "${article.id}"`)
  ids.add(article.id)
}
const expectedTotal = categories.reduce(
  (sum, category) => sum + (Array.isArray(category.knowledgeIds) ? category.knowledgeIds.length : 0),
  0,
)
if (articles.length !== expectedTotal) {
  errors.push(`content/: expected ${expectedTotal} Markdown entries (sum of category knowledgeIds), found ${articles.length}`)
}
for (const category of categories) {
  const categoryArticles = articles.filter((article) => article.category === category.id)
  const count = categoryArticles.length
  if (!Array.isArray(category.knowledgeIds) || category.knowledgeIds.length === 0) {
    errors.push(`${category.id}: category config must define at least one knowledge ID`)
    continue
  }
  if (count !== category.knowledgeIds.length) {
    errors.push(`${category.id}: expected ${category.knowledgeIds.length} entries, found ${count}`)
  }
  for (const id of category.knowledgeIds) {
    if (!categoryArticles.some((article) => article.id === id)) {
      errors.push(`${category.id}: configured knowledge ID "${id}" is missing or belongs to another category`)
    }
  }
}
const published = articles.filter((article) => article.published)
if (published.length < 12) errors.push(`content/: expected at least 12 published articles, found ${published.length}`)
for (const article of articles) {
  const sourceFile = resolve(
    contentRoot,
    categoryById.get(article.category)?.directory || '',
    `${article.id}.md`,
  )
  for (const relatedId of article.related || []) {
    if (relatedId === article.id) {
      fail(sourceFile, 'related must not include the article itself')
    }
    if (!ids.has(relatedId)) {
      fail(sourceFile, `related ID "${relatedId}" does not exist`)
    }
  }
  for (const link of article.body.matchAll(/\]\((\/knowledge\/([a-z0-9-]+)(?:#[^)]*)?)\)/g)) {
    if (!ids.has(link[2])) {
      fail(sourceFile, `正文站内链接指向不存在的知识点 "${link[2]}"`)
    }
  }
  for (const image of article.body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
    const href = image[1].trim()
    if (/^https?:\/\//.test(href)) continue
    try {
      await access(resolve(root, 'public', href.replace(/^\/+/, '')))
    } catch {
      fail(sourceFile, `正文图片不存在于 public/: ${href}`)
    }
  }
}
for (const id of recommended) {
  if (!published.some((article) => article.id === id)) {
    errors.push(`recommended.json: "${id}" is not a published knowledge ID`)
  }
}

function reportWarnings() {
  if (warnings.length === 0) return
  const byCategory = new Map()
  for (const { message } of warnings) {
    const key = message.match(/^(正文重点加粗|正文科普|全文|正文含套话)/)?.[0] || '其他'
    byCategory.set(key, (byCategory.get(key) || 0) + 1)
  }
  console.warn(
    `Content warnings (${warnings.length}): ${[...byCategory].map(([key, count]) => `${key} ${count}`).join('；')}`,
  )
  const shown = process.argv.includes('--verbose') ? warnings : warnings.slice(0, 5)
  for (const { file: path, message } of shown) console.warn(`- ${path}: ${message}`)
  if (shown.length < warnings.length) {
    console.warn(`- ... 其余 ${warnings.length - shown.length} 条可用 npm run content:check -- --verbose 查看`)
  }
}

function reportSuccess() {
  console.log(`Content validation passed: ${articles.length} entries, ${published.length} published.`)
  reportWarnings()
}

if (errors.length) {
  console.error(`Content validation failed (${errors.length} issue${errors.length === 1 ? '' : 's'}):`)
  for (const error of errors) console.error(`- ${error}`)
  process.exitCode = 1
} else if (process.argv.includes('--check')) {
  reportSuccess()
} else {
  const articleById = new Map(articles.map((article) => [article.id, article]))
  const orderedArticles = categories.flatMap((category) =>
    category.knowledgeIds.map((id) => articleById.get(id)).filter(Boolean),
  )
  const metadata = orderedArticles.map(({ id, title, english, abbreviation, category, type, difficulty, summary, keywords, related, status, updatedAt, sources, published: isPublished }) => ({
    id,
    title,
    english,
    abbreviation,
    category,
    type,
    difficulty,
    summary,
    keywords,
    related,
    status,
    updatedAt,
    sources,
    published: isPublished,
  }))
  await writeFile(generatedFile, `${JSON.stringify(metadata, null, 2)}\n`, 'utf8')

  // Ship only published bodies to the client so draft content never enters the bundle.
  await rm(articlesDir, { recursive: true, force: true })
  await mkdir(articlesDir, { recursive: true })
  for (const article of published) {
    await writeFile(join(articlesDir, `${article.id}.md`), article.body.trimStart(), 'utf8')
  }

  const staticRoutes = ['', 'categories', 'all', 'planned']
  const urls = [
    ...staticRoutes.map((route) => `  <url><loc>${siteUrl}/${route}</loc></url>`),
    ...categories.map((category) => `  <url><loc>${siteUrl}/category/${category.id}</loc></url>`),
    ...published.map(
      (article) =>
        `  <url><loc>${siteUrl}/knowledge/${article.id}</loc><lastmod>${article.updatedAt}</lastmod></url>`,
    ),
  ]
  await writeFile(
    sitemapFile,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    'utf8',
  )
  reportSuccess()
}
