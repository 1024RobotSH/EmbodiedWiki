import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const contentRoot = resolve(root, 'content')
const categories = JSON.parse(
  await readFile(resolve(root, 'src/data/categories.json'), 'utf8'),
)
const outputFile = resolve(root, 'docs/待溯源参数清单.md')

// 命中「数字 + 单位」的句子，用于逐条对照参考资料核验参数、数值与量纲。
const UNIT_PATTERN =
  /(?:\d+(?:\.\d+)?)\s*(?:%|‰|ms|μs|us|ns|s|min|h|Hz|kHz|MHz|GHz|N·m|Nm|N\/m|N·s\/m|N|kg|g|t|km|m\/s²|m\/s|m|cm|mm|μm|um|V|mV|kV|A|mA|μA|W|kW|Ω|kΩ|pF|μF|rad|°|deg|rpm|fps|FPS|TOPS|bit|bits|Byte|KB|MB|GB|TB|fps|帧|转|圈|维|轴|个)/
const NUMBER_SENTENCE = /(?:\d+(?:\.\d+)?)/
const PARAMETER_HINT =
  /(?:精度|分辨率|周期|频率|误差|范围|带宽|增益|刚度|阻尼|力矩|扭矩|电压|电流|功率|延时|延迟|速率|帧率|采样|阈值|权重|参数|倍|公里|厘米|毫米|米|秒|毫秒|瓦|伏|安|牛顿|公斤|克|度|百分比|百分之)/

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

const rowsByCategory = new Map()
let totalSentences = 0
let articlesWithNumbers = 0
let articlesWithoutNumbers = 0

for (const file of await collectMarkdown(contentRoot)) {
  const parsed = matter(await readFile(file, 'utf8'))
  const meta = parsed.data
  const category = categories.find((entry) => entry.id === meta.category)
  // 只抽取正文三节（一句话认识 / 通俗解释 / 生活中的例子）：公式与自测题在「进阶」中由 KaTeX 与结构校验覆盖。
  const foldAt = parsed.content.search(/^##\s+进阶\s*$/m)
  const mainBody = foldAt === -1 ? parsed.content : parsed.content.slice(0, foldAt)
  const sentences = mainBody
    .split(/\n+/)
    .flatMap((line) => line.split(/(?<=[。！？])/))
    .map((text) => text.trim())
    .filter((text) => text && !text.startsWith('#') && !text.startsWith('-') && !text.startsWith('---') && !text.startsWith('|'))
  const hits = sentences.filter(
    (text) => UNIT_PATTERN.test(text) || (PARAMETER_HINT.test(text) && NUMBER_SENTENCE.test(text)),
  )
  if (hits.length === 0) {
    articlesWithoutNumbers += 1
    continue
  }
  articlesWithNumbers += 1
  totalSentences += hits.length
  const list = rowsByCategory.get(meta.category) || []
  list.push({
    id: meta.id,
    title: meta.title,
    hits,
    sources: (meta.sources || []).map((source) => `[${source.title}](${source.url})`),
  })
  rowsByCategory.set(meta.category, list)
}

const lines = [
  '# 内容待溯源参数清单',
  '',
  '> 用途：人工技术终审暂时无法完成时，把「判断技术对错」降维为「核对数字与参数是否能在该篇参考资料中找到依据」。',
  '> 本清单由 `npm run traceability:check` 自动生成，请勿手改；核对结论请回填 `docs/内容审核记录 V1.0.md`。',
  '',
  `**统计**：${articlesWithNumbers} 篇含数字/参数断言，共 ${totalSentences} 条待核对句子；${articlesWithoutNumbers} 篇无阿拉伯数字断言。`,
  '',
  '**核对规则**：',
  '',
  '1. 对照该篇 `sources`，确认句子中的具体数值、单位、参数是否有出处；',
  '2. 有出处 → 在审核记录中标记「已溯源」；',
  '3. 找不到出处 → 删掉具体数字、改为定性表述，或明确标注「工程示例值」，并将文章退回 `draft` 修正；',
  '4. 不需要计算或推导公式是否「正确」，只判断「是否可溯源」。',
  '',
  '---',
  '',
]

for (const category of categories) {
  const rows = rowsByCategory.get(category.id) || []
  if (rows.length === 0) continue
  lines.push(`## ${category.order}. ${category.name}（${rows.length} 篇）`, '')
  for (const row of rows) {
    lines.push(`### ${row.title}（\`${row.id}\`）`, '')
    lines.push('参考资料：' + (row.sources.join('、') || '（无）'), '')
    lines.push('| # | 待核对原句 |')
    lines.push('|---|---|')
    row.hits.forEach((hit, index) => {
      lines.push(`| ${index + 1} | ${hit.replaceAll('|', '\\|')} |`)
    })
    lines.push('')
  }
}

await mkdir(dirname(outputFile), { recursive: true })
await writeFile(outputFile, `${lines.join('\n').trimEnd()}\n`, 'utf8')
console.log(
  `待溯源清单已生成：${relative(root, outputFile)}（${articlesWithNumbers} 篇 / ${totalSentences} 条）`,
)
