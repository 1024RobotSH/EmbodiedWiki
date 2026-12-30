// 复审审计器：连线完整性、箭头、模块等间距、同质化签名
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MAPPING } from './mapping.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../..')
const dir = path.join(root, 'src/data/diagrams')

const attr = (raw, name) => raw.match(new RegExp(`${name}="([^"]*)"`))?.[1]
const num = (raw, name, d = NaN) => {
  const v = attr(raw, name)
  const n = v === undefined ? NaN : Number.parseFloat(v)
  return Number.isFinite(n) ? n : d
}

function parseSvg(svg) {
  const clean = svg.replace(/<defs[\s\S]*?<\/defs>/g, '')
  const rects = [], circles = [], lines = [], paths = [], texts = []
  for (const m of clean.matchAll(/<(rect|circle|line|path|text)\b([^>]*?)(\/?)>/g)) {
    const [, tag, raw, selfClose] = m
    const body = selfClose ? '' : (clean.slice(m.index + m[0].length).match(new RegExp(`^([\\s\\S]*?)</${tag}>`))?.[1] || '')
    if (tag === 'rect') rects.push({ x: num(raw, 'x'), y: num(raw, 'y'), w: num(raw, 'width'), h: num(raw, 'height'), raw })
    else if (tag === 'circle') circles.push({ x: num(raw, 'cx'), y: num(raw, 'cy'), r: num(raw, 'r'), raw })
    else if (tag === 'line') lines.push({ x1: num(raw, 'x1'), y1: num(raw, 'y1'), x2: num(raw, 'x2'), y2: num(raw, 'y2'), arrow: /marker-end/.test(raw), raw })
    else if (tag === 'path') paths.push({ d: attr(raw, 'd') || '', arrow: /marker-end/.test(raw), raw })
    else if (tag === 'text') texts.push({ x: num(raw, 'x'), y: num(raw, 'y'), str: body.replace(/<[^>]+>/g, '').trim() })
  }
  return { rects, circles, lines, paths, texts }
}

const near = (x, y, p, tol = 6) => Math.hypot(x - p[0], y - p[1]) <= tol
function endpointConnected(x, y, g) {
  for (const r of g.rects) {
    if (x >= r.x - 6 && x <= r.x + r.w + 6 && y >= r.y - 6 && y <= r.y + r.h + 6) {
      const edge = Math.min(Math.abs(x - r.x), Math.abs(x - (r.x + r.w)), Math.abs(y - r.y), Math.abs(y - (r.y + r.h)))
      if (edge <= 6) return true
    }
  }
  for (const c of g.circles) if (Math.abs(Math.hypot(x - c.x, y - c.y) - c.r) <= 6) return true
  return false
}

function gaps(vals) {
  const s = vals.slice().sort((a, b) => a - b)
  return s.slice(1).map((v, i) => +(v - s[i]).toFixed(1))
}

export function auditStructure(id, svg) {
  const g = parseSvg(svg)
  const issues = []
  // 1) 悬空连线端点（排除坐标轴及装饰短线）
  let dangling = 0
  for (const l of g.lines) {
    const len = Math.hypot(l.x2 - l.x1, l.y2 - l.y1)
    if (len < 22) continue
    if (/stroke="#(98a3b8|e4e9f2|e2e8f2|c8d1e2)"/.test(l.raw)) continue
    for (const [x, y] of [[l.x1, l.y1], [l.x2, l.y2]]) {
      if (!endpointConnected(x, y, g)) dangling++
    }
  }
  if (dangling) issues.push(`悬空连线端点 ${dangling} 处`)
  // 2) 流程类模板缺少箭头
  const tpl = MAPPING[id]?.[0]
  if (['pipeline', 'tree', 'network', 'hierarchy', 'layers', 'state', 'signalflow', 'loop'].includes(tpl)) {
    const arrows = g.lines.filter(l => l.arrow).length + g.paths.filter(p => p.arrow).length
    const hasMarker = /marker-end="url\(#/.test(svg)
    if (!hasMarker || arrows < 2) issues.push(`流程箭头不足（${arrows} 条）`)
  }
  // 3) 模块等间距：同宽矩形的水平/垂直 gap 一致性
  const byH = new Map()
  for (const r of g.rects) {
    if (r.w < 24 || r.w > 340 || r.h < 14 || r.h > 160 || /data-bg/.test(r.raw)) continue
    const k = `${Math.round(r.w)}x${Math.round(r.h)}`
    if (!byH.has(k)) byH.set(k, [])
    byH.get(k).push(r)
  }
  for (const [k, rs] of byH) {
    if (rs.length < 3) continue
    const row = rs.filter(r => Math.abs(r.y - rs[0].y) < 2)
    if (row.length >= 3) {
      const gs = gaps(row.map(r => r.x))
      if (gs.length && Math.max(...gs) - Math.min(...gs) > 2) issues.push(`同行模块不等距 ${k}: ${gs.join('/')}`)
    }
    const col = rs.filter(r => Math.abs(r.x - rs[0].x) < 2)
    if (col.length >= 3) {
      const gs = gaps(col.map(r => r.y))
      if (gs.length && Math.max(...gs) - Math.min(...gs) > 2) issues.push(`同列模块不等距 ${k}: ${gs.join('/')}`)
    }
  }
  return issues
}

function signature(svg) {
  const g = parseSvg(svg)
  const layout = svg.match(/data-layout="([^"]+)"/)?.[1] || ''
  const shape = `${g.rects.length}r${g.circles.length}c${g.lines.length}l${g.paths.length}p`
  const tpl = MAPPING[signature.curId]?.[0] || ''
  return `${tpl}|${layout}|${shape}`
}

if (process.argv[1] && process.argv[1].endsWith('audit-v2.mjs')) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.svg')).sort()
  const issuesAll = [], sigs = new Map()
  for (const f of files) {
    const id = f.slice(0, -4)
    const svg = fs.readFileSync(path.join(dir, f), 'utf8')
    const issues = auditStructure(id, svg)
    if (issues.length) issuesAll.push([id, issues])
    signature.curId = id
    const sig = signature(svg)
    if (!sigs.has(sig)) sigs.set(sig, [])
    sigs.get(sig).push(id)
  }
  console.log(`结构审查：${files.length - issuesAll.length}/${files.length} 通过`)
  for (const [id, iss] of issuesAll.slice(0, 40)) console.log(' ', id, '|', iss.join(' ; '))
  if (issuesAll.length > 40) console.log(`... 另有 ${issuesAll.length - 40} 张`)
  const dup = [...sigs.entries()].filter(([, ids]) => ids.length >= 3).sort((a, b) => b[1].length - a[1].length)
  console.log(`\n同质化签名组（≥3 张相同结构）：${dup.length} 组，涉及 ${dup.reduce((s, [, v]) => s + v.length, 0)} 张`)
  for (const [sig, ids] of dup.slice(0, 15)) console.log(' ', sig, '→', ids.length, ids.slice(0, 6).join(','))
}
