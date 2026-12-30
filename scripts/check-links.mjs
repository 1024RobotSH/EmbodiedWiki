import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const catalogFile = resolve(root, 'src/data/generated-catalog.json')

let catalog
try {
  catalog = JSON.parse(await readFile(catalogFile, 'utf8'))
} catch {
  console.error('找不到 src/data/generated-catalog.json，请先运行 node scripts/build-content.mjs。')
  process.exit(1)
}

const entries = new Map()
for (const item of catalog) {
  for (const source of item.sources || []) {
    if (!entries.has(source.url)) entries.set(source.url, [])
    entries.get(source.url).push(item.id)
  }
}

const CONCURRENCY = 8
const TIMEOUT_MS = 15000
// 不少出版社与文档站对默认 UA 直接返回 403 或断开连接，带上常见浏览器请求头再探。
const HEADERS = {
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36',
  accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'accept-language': 'zh-CN,zh;q=0.9,en;q=0.8',
}
const queue = [...entries.entries()]
const failed = []
const blocked = []
let checked = 0

async function request(url, method) {
  return fetch(url, {
    method,
    redirect: 'follow',
    headers: HEADERS,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
}

async function probe(url) {
  try {
    let response = await request(url, 'HEAD')
    if ([403, 405, 429, 501].includes(response.status)) {
      response = await request(url, 'GET')
    }
    if (response.ok) return null
    // 403 / 429 常见于反爬网关，不等同于链接失效，单独列为「需人工复核」。
    if ([403, 429].includes(response.status)) {
      return { level: 'blocked', reason: `HTTP ${response.status}（疑似反爬，需人工复核）` }
    }
    return { level: 'failed', reason: `HTTP ${response.status}` }
  } catch (error) {
    return {
      level: 'failed',
      reason: error?.name === 'TimeoutError' ? '请求超时' : error?.message || '网络错误',
    }
  }
}

async function worker() {
  while (queue.length) {
    const [url, ids] = queue.shift()
    const result = await probe(url)
    checked += 1
    if (result?.level === 'failed') failed.push({ url, ids, reason: result.reason })
    if (result?.level === 'blocked') blocked.push({ url, ids, reason: result.reason })
  }
}

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker))

console.log(`参考资料链接检查：${checked} 条唯一 URL，${failed.length} 条失效，${blocked.length} 条需人工复核。`)
for (const { url, ids, reason } of failed) {
  console.warn(`- [失效] ${reason} · ${url}（引用：${ids.join(', ')}）`)
}
for (const { url, ids, reason } of blocked) {
  console.warn(`- [复核] ${reason} · ${url}（引用：${ids.join(', ')}）`)
}
if (failed.length) process.exitCode = 1
