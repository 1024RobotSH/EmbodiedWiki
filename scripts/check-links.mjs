import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const catalogFile = resolve(root, 'src/data/generated-catalog.json')

let catalog
try {
  catalog = JSON.parse(await readFile(catalogFile, 'utf8'))
} catch {
  console.error('找不到 src/data/generated-catalog.json，请先运行 npm run content:check。')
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
const TIMEOUT_MS = 12000
const queue = [...entries.entries()]
const failed = []
let checked = 0

async function probe(url) {
  try {
    let response = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if ([403, 405, 501].includes(response.status)) {
      response = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
    }
    return response.ok ? null : `HTTP ${response.status}`
  } catch (error) {
    return error?.name === 'TimeoutError' ? '请求超时' : error?.message || '网络错误'
  }
}

async function worker() {
  while (queue.length) {
    const [url, ids] = queue.shift()
    const reason = await probe(url)
    checked += 1
    if (reason) failed.push({ url, ids, reason })
  }
}

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker))

console.log(`参考资料链接检查：${checked} 条唯一 URL，${failed.length} 条异常。`)
for (const { url, ids, reason } of failed) {
  console.warn(`- ${reason} · ${url}（引用：${ids.join(', ')}）`)
}
if (failed.length) process.exitCode = 1
