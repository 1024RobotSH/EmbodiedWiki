import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// 图解校验：注册表一致性 + 版面几何自检。
// 几何自检解决的是「文字压线、文字互相重叠、元素出画布、字号过小、线太细」这几类问题。

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const diagramsDir = path.join(root, 'src/data/diagrams')
const registryPath = path.join(diagramsDir, 'registry.json')
const contentDir = path.join(root, 'content')
const MAX_BYTES = 20 * 1024
const KINDS = new Set(['static', 'motion', 'cutaway', 'interactive'])
const VIEW_W = 560
const VIEW_H = 250
const MIN_FONT = 10.5
const MIN_STROKE = 1
const WARN_STROKE = 1.5
const PAD = 2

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
  if (!registry[id]) errors.push(`${id}.svg 未在 registry.json 登记（不会显示，也没有图注）`)
}

/* ---------------- 几何版面自检 ---------------- */

const attr = (raw, name) => {
  const m = raw.match(new RegExp(`${name}="([^"]*)"`))
  return m ? m[1] : undefined
}
const num = (raw, name, fallback = 0) => {
  const v = attr(raw, name)
  if (v === undefined) return fallback
  const n = Number.parseFloat(v)
  return Number.isFinite(n) ? n : fallback
}

// 统一估算文字宽度：中日韩字符按 1 个字号宽，其余按 0.56
function textWidth(str, fontSize) {
  let w = 0
  for (const ch of str) {
    if (/[\u3000-\u9fff\uff00-\uffef]/.test(ch)) w += fontSize
    else if (/\s/.test(ch)) w += fontSize * 0.3
    else w += fontSize * 0.56
  }
  return w
}

// 只解析纯直线路径（M/L/H/V）；含曲线或相对坐标的路径整体跳过，避免误判
function pathSegments(d) {
  if (!/^[\sMLHVZmlhvz0-9.,-]*$/.test(d)) return []
  if (/[mlhvz]/.test(d)) return []
  const segs = []
  let cx = 0
  let cy = 0
  let startX = 0
  let startY = 0
  const tokens = d.match(/[MLHVmlhvZz]|-?\d*\.?\d+/g) || []
  let cmd = null
  let i = 0
  const next = () => Number.parseFloat(tokens[i++])
  while (i < tokens.length) {
    if (/^[MLHVmlhvZz]$/.test(tokens[i])) {
      cmd = tokens[i++]
      if (cmd === 'Z' || cmd === 'z') {
        segs.push([cx, cy, startX, startY])
        cx = startX
        cy = startY
        continue
      }
    }
    if (i >= tokens.length) break
    if (cmd === 'M' || cmd === 'L') {
      const x = next()
      const y = next()
      if (cmd === 'M') {
        startX = x
        startY = y
      } else segs.push([cx, cy, x, y])
      cx = x
      cy = y
      if (cmd === 'M') cmd = 'L'
    } else if (cmd === 'H') {
      const x = next()
      segs.push([cx, cy, x, cy])
      cx = x
    } else if (cmd === 'V') {
      const y = next()
      segs.push([cx, cy, cx, y])
      cy = y
    } else break
  }
  return segs
}

const rectIntersectsSegment = (bx, by, bw, bh, seg) => {
  const [x1, y1, x2, y2] = seg
  // 端点落在框内
  const inside = (x, y) => x > bx && x < bx + bw && y > by && y < by + bh
  if (inside(x1, y1) || inside(x2, y2)) return true
  // 线段与矩形四条边相交
  const edges = [
    [bx, by, bx + bw, by],
    [bx, by + bh, bx + bw, by + bh],
    [bx, by, bx, by + bh],
    [bx + bw, by, bx + bw, by + bh],
  ]
  const ccw = (ax, ay, bx2, by2, cx2, cy2) => (cy2 - ay) * (bx2 - ax) > (by2 - ay) * (cx2 - ax)
  for (const [ex1, ey1, ex2, ey2] of edges) {
    if (ccw(x1, y1, ex1, ey1, ex2, ey2) !== ccw(x2, y2, ex1, ey1, ex2, ey2)) {
      if (ccw(x1, y1, x2, y2, ex1, ey1) !== ccw(x1, y1, x2, y2, ex2, ey2)) return true
    }
  }
  return false
}

function auditSvg(id, rawSvg) {
  // <defs> 里的渐变、箭头 marker 不参与版面判定
  const svg = rawSvg.replace(/<defs[\s\S]*?<\/defs>/g, '')
  const texts = []
  const boxes = []
  const rects = []
  const segs = []
  const fontSizeStack = []
  const strokeStack = []
  const inheritedStroke = (raw) => {
    const v = attr(raw, 'stroke-width')
    if (v !== undefined) return Number.parseFloat(v)
    return [...strokeStack].reverse().find((x) => Number.isFinite(x)) ?? 1
  }

  const strokeWarn = (width, stroke) => {
    if (width > 0 && width < MIN_STROKE) return `描边 ${width} 太细（小于 ${MIN_STROKE}），在移动端几乎看不见`
    if (width > 0 && width < WARN_STROKE && !/^#(d|e|f)/i.test(stroke || '')) {
      return `描边 ${width} 偏细，主结构线建议 ≥1.6`
    }
    return ''
  }

  const tagRe = /<(\/?)(g|text|rect|circle|line|path|polygon)\b([^>]*?)(\/?)>/g
  let m
  while ((m = tagRe.exec(svg))) {
    const [, close, tag, raw, selfClose] = m
    if (tag === 'g') {
      if (close) {
        fontSizeStack.pop()
        strokeStack.pop()
      } else {
        const fs2 = attr(raw, 'font-size')
        fontSizeStack.push(fs2 ? Number.parseFloat(fs2) : null)
        const sw2 = attr(raw, 'stroke-width')
        strokeStack.push(sw2 ? Number.parseFloat(sw2) : null)
      }
      continue
    }
    if (close) continue
    const inherited = [...fontSizeStack].reverse().find((v) => Number.isFinite(v))
    const fontSize = Number.isFinite(Number.parseFloat(attr(raw, 'font-size') ?? ''))
      ? Number.parseFloat(attr(raw, 'font-size'))
      : (inherited ?? 12)

    if (tag === 'text') {
      const str = (svg.slice(m.index + m[0].length).match(/^([^<]*)/) || ['', ''])[1].trim()
      if (!str) continue
      const x = num(raw, 'x')
      const y = num(raw, 'y')
      const anchor = attr(raw, 'text-anchor') || 'start'
      const w = textWidth(str, fontSize)
      const left = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
      texts.push({
        id,
        str,
        fontSize,
        box: [left, y - fontSize * 0.78, w, fontSize * 1.0],
      })
      if (fontSize < MIN_FONT) {
        errors.push(`${id}: 文字「${str.slice(0, 12)}」字号 ${fontSize}，小于 ${MIN_FONT}px`)
      }
    } else if (tag === 'rect') {
      const box = [num(raw, 'x'), num(raw, 'y'), num(raw, 'width'), num(raw, 'height')]
      boxes.push(box)
      rects.push(box)
      const msg = strokeWarn(num(raw, 'stroke-width', 0), attr(raw, 'stroke'))
      if (msg) warnings.push(`${id}: 矩形${msg}（${box.join(',')}）`)
    } else if (tag === 'circle') {
      const r = num(raw, 'r')
      boxes.push([num(raw, 'cx') - r, num(raw, 'cy') - r, r * 2, r * 2])
    } else if (tag === 'polygon') {
      const pts = (attr(raw, 'points') || '').trim().split(/\s+/).map((p) => p.split(',').map(Number))
      const xs = pts.map((p) => p[0])
      const ys = pts.map((p) => p[1])
      boxes.push([Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)])
    } else if (tag === 'line') {
      const msg = strokeWarn(inheritedStroke(raw), attr(raw, 'stroke'))
      if (msg) warnings.push(`${id}: 直线${msg}`)
      segs.push([num(raw, 'x1'), num(raw, 'y1'), num(raw, 'x2'), num(raw, 'y2')])
    } else if (tag === 'path') {
      const d = attr(raw, 'd') || ''
      const msg = strokeWarn(inheritedStroke(raw), attr(raw, 'stroke'))
      if (msg && /stroke="(?!none)/.test(raw)) warnings.push(`${id}: 路径${msg}`)
      for (const seg of pathSegments(d)) segs.push(seg)
    }
  }

  // 出画布
  for (const box of boxes) {
    const [x, y, w, h] = box
    if (x < -PAD || y < -PAD || x + w > VIEW_W + PAD || y + h > VIEW_H + PAD) {
      errors.push(`${id}: 元素超出画布 ${VIEW_W}×${VIEW_H}（x=${x}, y=${y}, w=${w}, h=${h}）`)
    }
  }
  for (const t of texts) {
    const [x, y, w, h] = t.box
    if (x < -PAD || y < -PAD || x + w > VIEW_W + PAD || y + h > VIEW_H + PAD) {
      errors.push(`${id}: 文字「${t.str.slice(0, 14)}」超出画布（right=${(x + w).toFixed(1)}）`)
    }
  }

  // 文字之间重叠
  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const [ax, ay, aw, ah] = texts[i].box
      const [bx, by, bw, bh] = texts[j].box
      const ix = Math.min(ax + aw, bx + bw) - Math.max(ax, bx)
      const iy = Math.min(ay + ah, by + bh) - Math.max(ay, by)
      if (ix > 0.5 && iy > 1) {
        errors.push(`${id}: 文字重叠「${texts[i].str.slice(0, 10)}」×「${texts[j].str.slice(0, 10)}」`)
      }
    }
  }

  // 线条穿过文字
  for (const t of texts) {
    const [x, y, w, h] = t.box
    const inset = 1.2
    for (const seg of segs) {
      if (rectIntersectsSegment(x + inset, y + inset, w - inset * 2, h - inset * 2, seg)) {
        errors.push(
          `${id}: 线条穿过文字「${t.str.slice(0, 12)}」（线段 ${seg.map((v) => +v.toFixed(1)).join(',')}）`,
        )
      }
    }
  }

  // 同列等距：同一 x、同一宽度的矩形，相邻纵向间隔应一致
  const cols = new Map()
  for (const [x, y, w, h] of rects) {
    const key = `${x.toFixed(1)}|${w.toFixed(1)}`
    if (!cols.has(key)) cols.set(key, [])
    cols.get(key).push([y, h])
  }
  for (const [key, list] of cols) {
    if (list.length < 3) continue
    list.sort((a, b) => a[0] - b[0])
    const gaps = []
    for (let i = 1; i < list.length; i++) gaps.push(list[i][0] - (list[i - 1][0] + list[i - 1][1]))
    const max = Math.max(...gaps)
    const min = Math.min(...gaps)
    if (max - min > 0.6) {
      warnings.push(`${id}: 同列矩形（${key}）纵向间距不一致：${gaps.map((g) => +g.toFixed(1)).join(' / ')}`)
    }
  }

  // 图形化导向：解释性长句与文字总量软闸门，防止图解退回「文字总结卡」
  const bodySentences = texts.filter(
    (t) =>
      t.box[1] > 46 &&
      t.box[1] + t.box[3] < 224 &&
      t.str.length >= 14 &&
      !/[=:→·+]|\d/.test(t.str),
  )
  if (bodySentences.length > 2) {
    warnings.push(`${id}: 图内解释性长句 ${bodySentences.length} 条，建议 ≤2 条，其余解释移入 registry.caption`)
  }
  const totalChars = texts.reduce((sum, t) => sum + t.str.length, 0)
  if (totalChars > 195) {
    warnings.push(`${id}: 图内文字共 ${totalChars} 字，超过 195 字预算，优先用图形或图注承接`)
  }
}

for (const id of svgFiles) {
  const svg = fs.readFileSync(path.join(diagramsDir, `${id}.svg`), 'utf8')
  const bytes = Buffer.byteLength(svg)
  if (bytes > MAX_BYTES) errors.push(`${id}.svg 体积 ${(bytes / 1024).toFixed(1)} KB，超过 20 KB 上限`)
  if (!/viewBox="0 0 560 250"/.test(svg)) errors.push(`${id}.svg 必须使用 viewBox="0 0 560 250"（统一画布）`)
  if (!/role="img"/.test(svg)) errors.push(`${id}.svg 缺少 role="img"`)
  if (!/aria-label="[^"]{10,}"/.test(svg)) errors.push(`${id}.svg 缺少有意义的 aria-label（≥10 字）`)
  if (/https?:\/\/(?!www\.w3\.org)/.test(svg)) errors.push(`${id}.svg 含外链，预渲染页会加载失败`)
  if (/<image\b/.test(svg)) errors.push(`${id}.svg 使用了 <image>，位图请走 public/images 与 <img>`)
  if (/<script\b/.test(svg)) errors.push(`${id}.svg 含 <script>，内联注入存在风险`)
  if (/<g[^>]*\stransform=/.test(svg)) {
    errors.push(`${id}.svg 使用了 <g transform>，请改写为绝对坐标，否则版面自检无法校验重叠`)
  }
  for (const mm of svg.matchAll(/\bclass="([^"]+)"/g)) {
    for (const cls of mm[1].split(/\s+/).filter(Boolean)) {
      if (!/^(anim-|diagram-)/.test(cls)) {
        warnings.push(`${id}.svg 使用了未约定的 class「${cls}」（动画类请以 anim- / diagram- 开头）`)
      }
    }
  }
  auditSvg(id, svg)
}

/* ---------------- 版面分布（防同质化闸门） ---------------- */
const LAYOUTS = new Set([
  'flow',
  'loop',
  'timeline',
  'grid',
  'steps',
  'cutaway',
  'columns',
  'table',
  'stack',
  'tiers',
  'curve',
  'chart',
])
const SHARE_WARN = 0.35
const SHARE_FAIL = 0.5
const layoutCounts = new Map()
let labeled = 0
for (const id of svgFiles) {
  const svg = fs.readFileSync(path.join(diagramsDir, `${id}.svg`), 'utf8')
  const m = svg.match(/\bdata-layout="([^"]+)"/)
  if (!m) continue
  if (!LAYOUTS.has(m[1])) errors.push(`${id}.svg 的 data-layout="${m[1]}" 不在约定版面列表内`)
  labeled++
  layoutCounts.set(m[1], (layoutCounts.get(m[1]) || 0) + 1)
}
if (labeled > 0) {
  const ranked = [...layoutCounts].sort((a, b) => b[1] - a[1])
  console.log(
    `版面分布（${labeled} 张标注 / 共 ${svgFiles.size} 张）：` +
      ranked.map(([k, v]) => `${k} ${v}（${((v / labeled) * 100).toFixed(0)}%）`).join('、'),
  )
  for (const [k, v] of ranked) {
    const share = v / labeled
    if (share > SHARE_FAIL) {
      errors.push(`版面「${k}」占已标注图解的 ${(share * 100).toFixed(0)}%，超过 ${SHARE_FAIL * 100}%，同质化严重`)
    } else if (share > SHARE_WARN) {
      warnings.push(`版面「${k}」占已标注图解的 ${(share * 100).toFixed(0)}%，超过 ${SHARE_WARN * 100}%，建议分流到其他版面`)
    }
  }
}

console.log(`图解校验：${Object.keys(registry).length} 张已登记 / ${catalogIds.size} 篇文章；SVG ${svgFiles.size} 个。`)
for (const w of warnings) console.warn(`警告：${w}`)
if (errors.length) {
  for (const e of errors) console.error(`错误：${e}`)
  process.exit(1)
}
console.log('图解校验通过。')
