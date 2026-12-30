// 清理构建产物与生成文件，释放磁盘并保证下次构建从干净状态开始。
// 这些路径均已写入 .gitignore，可由 npm run dev / build / typecheck 的前置脚本重新生成。
import { existsSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const targets = [
  'dist',
  'src/data/articles',
  'src/data/generated-catalog.json',
  'public/sitemap.xml',
]

let removed = 0
for (const target of targets) {
  const abs = resolve(root, target)
  if (!existsSync(abs)) continue
  await rm(abs, { recursive: true, force: true })
  removed += 1
  console.log(`removed ${relative(root, abs)}`)
}
console.log(removed ? `Clean: ${removed} 项已清理。` : 'Clean: 无需清理。')
