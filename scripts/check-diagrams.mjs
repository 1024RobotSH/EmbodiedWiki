import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// 图解校验：registry.json 与 <id>.svg 必须一一对应，且 SVG 满足内联图解的硬性约束。
// 约束来源：PRD 6.4（内联 SVG、无外链、可预渲染）与 13.3（图注、无障碍描述）。

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const diagramsDir = path.join(root, 'src/data/diagrams')
const registryPath = path.join(diagramsDir, 'registry.json')
const contentDir = path.join(root, 'content')
const MAX_BYTES = 20 * 1024
const KINDS = new Set(['static', 'motion', 'photo', 'interactive'])

const errors = []
const warnings = []

const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'))

function collectIds(dir) {
  const ids = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) ids.push(...collectIds(full))
    else if (entry.name.endsWith('.md')) ids.push(entry.name.slice(0, -3))
  }
  return ids
}
const catalogIds = new Set(collectIds(contentDir))
const svgFiles = new Set(
  fs.readdirSync(diagramsDir).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)),
)

for (const [id, entry] of Object.entries(registry)) {
  if (!catalogIds.has(id)) errors.push(`${id}: registry 中的 id 在 content/ 里不存在`)
  if (!svgFiles.has(id)) errors.push(`${id}: 缺少 src/data/diagrams/${id}.svg`)

  if (!KINDS.has(entry.kind)) errors.push(`${id}: kind 必须是 ${[...KINDS].join(' / ')}`)
  const caption = (entry.caption || '').trim()
  if (caption.length < 40) errors.push(`${id}: caption 太短（${caption.length} 字），至少 40 字`)
  if (caption.length > 220) warnings.push(`${id}: caption ${caption.length} 字，偏长，建议拆成两句`)
  const alt = (entry.alt || '').trim()
  if (alt.length < 20) errors.push(`${id}: 缺少 alt（无障碍描述），至少 20 字`)
}

for (const id of svgFiles) {
  if (!registry[id]) errors.push(`${id}.svg 已存在但未在 registry.json 登记（不会显示，也没有图注）`)

  const file = path.join(diagramsDir, `${id}.svg`)
  const svg = fs.readFileSync(file, 'utf8')
  const bytes = Buffer.byteLength(svg)

  if (bytes > MAX_BYTES) errors.push(`${id}.svg 体积 ${(bytes / 1024).toFixed(1)} KB，超过 20 KB 上限`)
  if (!/viewBox="0 0 560 250"/.test(svg)) errors.push(`${id}.svg 必须使用 viewBox="0 0 560 250"（统一画布）`)
  if (!/role="img"/.test(svg)) errors.push(`${id}.svg 缺少 role="img"`)
  if (!/aria-label="[^"]{10,}"/.test(svg)) errors.push(`${id}.svg 缺少有意义的 aria-label（≥10 字）`)
  if (/https?:\/\/(?!www\.w3\.org)/.test(svg)) errors.push(`${id}.svg 含外链，预渲染页会加载失败`)
  if (/<image\b/.test(svg)) errors.push(`${id}.svg 使用了 <image>，位图请走 public/images 与 <img>`)
  if (/<script\b/.test(svg)) errors.push(`${id}.svg 含 <script>，内联注入存在风险`)

  for (const m of svg.matchAll(/\bclass="([^"]+)"/g)) {
    for (const cls of m[1].split(/\s+/).filter(Boolean)) {
      if (!/^(anim-|diagram-|hero-)/.test(cls)) {
        warnings.push(`${id}.svg 使用了未约定的 class「${cls}」（动画类请以 anim- / diagram- 开头）`)
      }
    }
  }
}

const covered = Object.keys(registry).length
console.log(
  `图解校验：${covered} 张已登记 / ${catalogIds.size} 篇文章；SVG 文件 ${svgFiles.size} 个。`,
)

for (const w of warnings) console.warn(`警告：${w}`)
if (errors.length) {
  for (const e of errors) console.error(`错误：${e}`)
  process.exit(1)
}
console.log('图解校验通过。')
