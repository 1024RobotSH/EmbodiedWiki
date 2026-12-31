// 批量生成 249 张图形化图解
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MAPPING } from './mapping.mjs'
import { render } from './templates.mjs'
import { CAT_COLOR, GOLD, RED, GREEN, hex2rgb } from './common.mjs'
import { auditSvgStrict } from './audit.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../..')
const diagramsDir = path.join(root, 'src/data/diagrams')
const samplesDir = path.join(here, 'samples')
const inv = JSON.parse(fs.readFileSync(path.join(here, 'inventory.json'), 'utf8'))
const registry = JSON.parse(fs.readFileSync(path.join(diagramsDir, 'registry.json'), 'utf8'))

function pickAccent(text, color) {
  if (/安全|约束|限位|碰撞|风险|故障|异常|报警|漂移|死锁|丢步|超调|盲区|噪声|干扰|穿透/.test(text)) return RED
  if (/最优|完成|通过|校正|融合|匹配|闭环|收益|稳定|收敛|真实|可行|打勾/.test(text)) return GREEN
  return color === GOLD ? RED : GOLD
}

// 样板图：给浅色大背景矩形补 data-bg="1"，便于严格审计排除背景板
function markBackgrounds(svg) {
  return svg.replace(/<rect\b([^>]*)\/>/g, (all, raw) => {
    if (/data-bg=/.test(raw)) return all
    const fill = raw.match(/fill="#([0-9a-fA-F]{6})"/)?.[1]
    const x = +raw.match(/\bx="([0-9.]+)"/)?.[1] || 0
    const y = +raw.match(/\by="([0-9.]+)"/)?.[1] || 0
    const w = +raw.match(/\bwidth="([0-9.]+)"/)?.[1] || 0
    const h = +raw.match(/\bheight="([0-9.]+)"/)?.[1] || 0
    if (!fill || w * h < 260) return all
    const [r, g, b] = hex2rgb('#' + fill)
    const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255
    if (lum > 0.90) return `<rect${raw} data-bg="1"/>`
    return all
  })
}

const ids = Object.keys(inv).sort()
let sampleCount = 0, generated = 0
const auditFails = []

for (const id of ids) {
  const entry = MAPPING[id]
  const info = inv[id]
  if (!entry) throw new Error('缺少映射: ' + id)
  let svg
  if (entry[0] === '__SAMPLE__') {
    svg = markBackgrounds(fs.readFileSync(path.join(samplesDir, `${id}.svg`), 'utf8'))
    sampleCount++
  } else {
    const [template, labelsStr = '', valuesStr = '', highlightStr, extraStr = '', variantStr = ''] = entry
    const labels = labelsStr.split('|').filter(Boolean)
    const values = valuesStr.split('|').filter(Boolean)
    const highlight = highlightStr === undefined || highlightStr === '' ? undefined : Number(highlightStr)
    const texts = info.texts
    const subtitleRaw = texts[1] || ''
    const subtitle = subtitleRaw.length >= 8 && subtitleRaw.length <= 40 ? subtitleRaw : ''
    const footerRaw = texts[texts.length - 1] || ''
    const footer = footerRaw.length >= 12 && footerRaw.length <= 52 && !/^关键步骤：/.test(footerRaw) ? footerRaw : ''
    const color = CAT_COLOR[info.category] || '#2f5fd0'
    const accent = pickAccent(`${info.title} ${labelsStr} ${valuesStr}`, color)
    const d = {
      id, template, color, accent, labels, values, highlight, extra: extraStr, variant: variantStr,
      title: info.title,
      subtitle,
      footer,
      alt: registry[id]?.alt || `${info.title}图解`,
      notes: values,
    }
    svg = render(d)
    generated++
  }
  const issues = auditSvgStrict(id, svg)
  if (issues.length) auditFails.push([id, issues.length, issues.slice(0, 4)])
  fs.writeFileSync(path.join(diagramsDir, `${id}.svg`), svg, 'utf8')
}

console.log({ total: ids.length, samples: sampleCount, generated, auditFailCount: auditFails.length })
for (const row of auditFails.slice(0, 30)) console.log(row.join(' | '))
