// 检测：各模板生成时是否真正落到兜底值（L/V 的 fallback 或空标签/空数值）
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../..')

let src = fs.readFileSync(path.join(here, 'templates.mjs'), 'utf8')
src = src.replace(
  "const L = (d, i, fallback = '') => short(d.labels?.[i] ?? fallback, 9)",
  "const L = (d, i, fallback = '') => { const v = d.labels?.[i]; if (v == null || v === '') { (globalThis.__hits ||= []).push([d.id, d.template, 'L', i, String(fallback), d.labels?.length || 0]) } return short(v ?? fallback, 9) }"
).replace(
  "const V = (d, i, fallback = '') => short(d.values?.[i] ?? fallback, 14)",
  "const V = (d, i, fallback = '') => { const v = d.values?.[i]; if (v == null || v === '') { (globalThis.__hits ||= []).push([d.id, d.template, 'V', i, String(fallback), d.values?.length || 0]) } return short(v ?? fallback, 14) }"
)
if (!src.includes('globalThis.__hits')) throw new Error('patch 失败')
fs.writeFileSync(path.join(here, '_probe.mjs'), src, 'utf8')

const { MAPPING } = await import('./mapping.mjs')
const { render } = await import('./_probe.mjs')
const { CAT_COLOR, GOLD, RED, GREEN } = await import('./common.mjs')
const inv = JSON.parse(fs.readFileSync(path.join(here, 'inventory.json'), 'utf8'))

function pickAccent(text, color) {
  if (/安全|约束|限位|碰撞|风险|故障|异常|报警|漂移|死锁|丢步|超调|盲区|噪声|干扰|穿透/.test(text)) return RED
  if (/最优|完成|通过|校正|融合|匹配|闭环|收益|稳定|收敛|真实|可行|打勾/.test(text)) return GREEN
  return color === GOLD ? RED : GOLD
}

const byTpl = new Map()
let emptyFallbackHits = 0, nonEmptyFallbackHits = 0
const rows = []
for (const id of Object.keys(inv).sort()) {
  const entry = MAPPING[id]
  if (!entry || entry[0] === '__SAMPLE__') continue
  const [template, labelsStr = '', valuesStr = '', highlightStr, extraStr = ''] = entry
  const labels = labelsStr.split('|').filter(Boolean)
  const values = valuesStr.split('|').filter(Boolean)
  const info = inv[id]
  const color = CAT_COLOR[info.category] || '#2f5fd0'
  const accent = pickAccent(`${info.title} ${labelsStr} ${valuesStr}`, color)
  const d = {
    id, template, color, accent, labels, values, extra: extraStr,
    highlight: highlightStr === undefined || highlightStr === '' ? undefined : Number(highlightStr),
    title: info.title, subtitle: '', footer: '', alt: info.title, notes: values,
  }
  globalThis.__hits = []
  render(d)
  for (const h of globalThis.__hits) {
    const nonEmpty = h[4] !== ''
    if (nonEmpty) nonEmptyFallbackHits++; else emptyFallbackHits++
    if (!byTpl.has(template)) byTpl.set(template, new Map())
    const key = `${h[2]}[${h[3]}] → ${nonEmpty ? JSON.stringify(h[4]) : '<空>'}`
    const m = byTpl.get(template)
    if (!m.has(key)) m.set(key, new Set())
    m.get(key).add(id)
  }
  rows.push([id, template, labels.length, values.length])
}

console.log('非空兜底命中次数:', nonEmptyFallbackHits, '| 空兜底命中次数:', emptyFallbackHits)
console.log('--- 按模板汇总 ---')
for (const [tpl, m] of [...byTpl].sort((a, b) => b[1].size - a[1].size)) {
  console.log(`== ${tpl}`)
  for (const [k, ids] of [...m].sort((a, b) => b[1].size - a[1].size)) {
    console.log(`   ${k}  ×${ids.size}  ${ids.size <= 8 ? '[' + [...ids].join(', ') + ']' : ''}`)
  }
}

// 探针生成的临时模板文件用完即删，避免残留
try { fs.unlinkSync(path.join(here, '_probe.mjs')) } catch {}
