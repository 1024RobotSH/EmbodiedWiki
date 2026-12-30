// 严格布局审计：在 check-diagrams.mjs 基础上补充文字/图形冲突、留白、文字预算与居中检查
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../..')
const dir = path.join(root, 'src/data/diagrams')

const attr = (raw, name) => raw.match(new RegExp(`${name}="([^"]*)"`))?.[1]
const num = (raw, name, d = 0) => {
  const v = attr(raw, name)
  const n = v === undefined ? NaN : Number.parseFloat(v)
  return Number.isFinite(n) ? n : d
}
function textWidth(str, fs) {
  let w = 0
  for (const ch of str) {
    if (/[\u3000-\u9fff\uff00-\uffef]/.test(ch)) w += fs
    else if (/\s/.test(ch)) w += fs * 0.3
    else w += fs * 0.56
  }
  return w
}
function intersects(a, b, pad = 0) {
  return Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0]) > pad &&
    Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]) > pad
}
function rectSeg(bx, by, bw, bh, seg) {
  const [x1, y1, x2, y2] = seg
  const inside = (x, y) => x > bx && x < bx + bw && y > by && y < by + bh
  if (inside(x1, y1) || inside(x2, y2)) return true
  const ccw = (ax, ay, bx, by, cx, cy) => (cy - ay) * (bx - ax) > (by - ay) * (cx - ax)
  for (const [ex1, ey1, ex2, ey2] of [
    [bx, by, bx + bw, by], [bx, by + bh, bx + bw, by + bh],
    [bx, by, bx, by + bh], [bx + bw, by, bx + bw, by + bh],
  ]) {
    if (ccw(x1, y1, ex1, ey1, ex2, ey2) !== ccw(x2, y2, ex1, ey1, ex2, ey2)) {
      if (ccw(x1, y1, x2, y2, ex1, ey1) !== ccw(x1, y1, x2, y2, ex2, ey2)) return true
    }
  }
  return false
}
function pathSegs(d) {
  if (!/^[\sMLHVZ0-9.,-]*$/.test(d)) return []
  const tokens = d.match(/[MLHVZ]|-?\d*\.?\d+/g) || []
  const segs = []
  let cx = 0, cy = 0, sx = 0, sy = 0, cmd = null, i = 0
  const next = () => Number.parseFloat(tokens[i++])
  while (i < tokens.length) {
    if (/^[MLHVZ]$/.test(tokens[i])) cmd = tokens[i++]
    if (cmd === 'Z') { segs.push([cx, cy, sx, sy]); cx = sx; cy = sy; cmd = null; continue }
    if (i >= tokens.length) break
    if (cmd === 'M' || cmd === 'L') {
      const x = next(), y = next()
      if (cmd === 'M') { sx = x; sy = y; cmd = 'L' } else segs.push([cx, cy, x, y])
      cx = x; cy = y
    } else if (cmd === 'H') { const x = next(); segs.push([cx, cy, x, cy]); cx = x }
    else if (cmd === 'V') { const y = next(); segs.push([cx, cy, cx, y]); cy = y }
    else break
  }
  return segs
}

export function auditSvgStrict(id, svg) {
  const clean = svg.replace(/<defs[\s\S]*?<\/defs>/g, '')
  const texts = [], shapes = [], segs = []
  const fsStack = [], swStack = []
  const tagRe = /<(\/?)(g|text|rect|circle|line|path|polygon)\b([^>]*?)(\/?)>/g
  let m
  while ((m = tagRe.exec(clean))) {
    const [, close, tag, raw] = m
    if (tag === 'g') {
      if (close) { fsStack.pop(); swStack.pop() }
      else { fsStack.push(num(raw, 'font-size', NaN)); swStack.push(num(raw, 'stroke-width', NaN)) }
      continue
    }
    if (close) continue
    const fs = num(raw, 'font-size', [...fsStack].reverse().find(Number.isFinite) ?? 12)
    if (tag === 'text') {
      const str = (clean.slice(m.index + m[0].length).match(/^([^<]*)/) || ['', ''])[1].trim()
      if (!str) continue
      const x = num(raw, 'x'), y = num(raw, 'y'), a = attr(raw, 'text-anchor') || 'start'
      const w = textWidth(str, fs)
      const left = a === 'middle' ? x - w / 2 : a === 'end' ? x - w : x
      texts.push({ str, fs, box: [left, y - fs * 0.78, w, fs], x, anchor: a })
    } else if (tag === 'rect' && !/data-bg="1"/.test(raw)) {
      shapes.push({ kind: 'rect', box: [num(raw, 'x'), num(raw, 'y'), num(raw, 'width'), num(raw, 'height')] })
    } else if (tag === 'circle' && !/data-bg="1"/.test(raw)) {
      const r = num(raw, 'r'), cx = num(raw, 'cx'), cy = num(raw, 'cy')
      shapes.push({ kind: 'circle', box: [cx - r, cy - r, r * 2, r * 2] })
    } else if (tag === 'polygon' && !/data-bg="1"/.test(raw)) {
      const pts = (attr(raw, 'points') || '').trim().split(/\s+/).map(p => p.split(',').map(Number))
      const xs = pts.map(p => p[0]), ys = pts.map(p => p[1])
      shapes.push({ kind: 'polygon', box: [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)] })
    } else if (tag === 'line') {
      segs.push([num(raw, 'x1'), num(raw, 'y1'), num(raw, 'x2'), num(raw, 'y2')])
    } else if (tag === 'path') {
      segs.push(...pathSegs(attr(raw, 'd') || ''))
    }
  }
  const issues = []
  // 留白：所有文字与形状距边缘 ≥ 10
  for (const t of texts) {
    const [x, y, w, h] = t.box
    if (x < 10 || y < 10 || x + w > 550 || y + h > 240) issues.push(`文字越出安全边距「${t.str.slice(0, 12)}」`)
  }
  for (const s of shapes) {
    const [x, y, w, h] = s.box
    if (x < 10 || y < 10 || x + w > 550 || y + h > 240) issues.push(`图形越出安全边距 ${s.kind}`)
  }
  // 文字互相间距
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i].box, b = texts[j].box
    const ix = Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])
    const iy = Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1])
    if (ix > -2 && iy > -2) issues.push(`文字间距不足「${texts[i].str.slice(0, 8)}」×「${texts[j].str.slice(0, 8)}」`)
  }
  // 文字压非背景图形（含填充图形）
  for (const t of texts) {
    const [x, y, w, h] = t.box
    const inset = 1.5
    for (const s of shapes) {
      if (intersects([x + inset, y + inset, w - inset * 2, h - inset * 2], s.box, 0)) {
        issues.push(`文字压图形「${t.str.slice(0, 10)}」×${s.kind}`)
      }
    }
    for (const seg of segs) {
      if (rectSeg(x + inset, y + inset, w - inset * 2, h - inset * 2, seg)) {
        issues.push(`线条穿字「${t.str.slice(0, 10)}」`)
      }
    }
  }
  // 解释性文字预算：排除标题(y<=28)、副标题(y<=46)、脚注(y>=224)
  const bodyLong = texts.filter(t => t.box[1] > 46 && t.box[1] + t.box[3] < 224 && t.str.length >= 14 && !/[=:→·+]|\d/.test(t.str))
  if (bodyLong.length > 2) issues.push(`图内解释性长句 ${bodyLong.length} 条（应 ≤2）`)
  return issues
}

if (process.argv[1] && process.argv[1].endsWith('audit.mjs')) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.svg')).sort()
  let bad = 0
  const summary = []
  for (const f of files) {
    const issues = auditSvgStrict(f.slice(0, -4), fs.readFileSync(path.join(dir, f), 'utf8'))
    if (issues.length) { bad++; summary.push([f.slice(0, -4), issues.length, issues.slice(0, 4)]) }
  }
  console.log(`严格审计：${files.length - bad}/${files.length} 通过`)
  for (const row of summary.slice(0, 25)) console.log(row.join(' | '))
  if (summary.length > 25) console.log(`... 另有 ${summary.length - 25} 张未通过`)
}
