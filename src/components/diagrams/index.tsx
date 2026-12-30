import { useEffect, useState } from 'react'
import diagramRegistry from '../../data/diagrams/registry.json'

export interface ArticleDiagram {
  svg: string
  caption: string
  kind: 'static' | 'motion' | 'photo' | 'interactive'
  alt: string
}

interface DiagramRegistryEntry {
  kind?: string
  caption: string
  alt?: string
}

// 图解注册：新增一张 <id>.svg 即自动进入产物，无需改动本文件。
// 图注与无障碍描述统一写在 registry.json，scripts/prerender.mjs 读取同一份文件。
// SVG 按文章 id 动态加载：每张图独立成小块，只有打开对应文章时才拉取，
// 不再让 121 张图全部内联进文章页主包。
const svgLoaders = import.meta.glob('../../data/diagrams/*.svg', {
  query: '?raw',
  import: 'default',
}) as Record<string, () => Promise<string>>

const registry = diagramRegistry as Record<string, DiagramRegistryEntry>

const loaderById = new Map(
  Object.entries(svgLoaders).map(([filePath, load]) => [
    filePath.slice(filePath.lastIndexOf('/') + 1, -'.svg'.length),
    load,
  ]),
)

// 已加载的图解留在内存里：同一次会话内来回切文章不必重新拉取，也不再闪一次占位。
const diagramCache = new Map<string, ArticleDiagram>()

export function hasArticleDiagram(id: string): boolean {
  return loaderById.has(id) && Boolean(registry[id])
}

export async function loadArticleDiagram(id: string): Promise<ArticleDiagram | null> {
  const cached = diagramCache.get(id)
  if (cached) return cached
  const load = loaderById.get(id)
  const entry = registry[id]
  if (!load || !entry) return null
  const svg = await load()
  const diagram: ArticleDiagram = {
    svg,
    caption: entry.caption,
    kind: (entry.kind as ArticleDiagram['kind']) ?? 'static',
    alt: entry.alt ?? entry.caption,
  }
  diagramCache.set(id, diagram)
  return diagram
}

export type ArticleDiagramState = 'none' | 'loading' | 'ready' | 'error'

export function useArticleDiagram(id: string): {
  state: ArticleDiagramState
  diagram: ArticleDiagram | null
} {
  const [entry, setEntry] = useState<{
    id: string
    diagram: ArticleDiagram | null
    failed: boolean
  } | null>(null)

  useEffect(() => {
    if (!hasArticleDiagram(id)) return
    let active = true
    loadArticleDiagram(id)
      .then((diagram) => {
        if (active) setEntry({ id, diagram, failed: false })
      })
      .catch(() => {
        // 单张图解拉取失败不应打断正文阅读，也不抛未处理的 Promise 拒绝。
        if (active) setEntry({ id, diagram: null, failed: true })
      })
    return () => {
      active = false
    }
  }, [id])

  if (!hasArticleDiagram(id)) return { state: 'none', diagram: null }
  if (entry?.id !== id) return { state: 'loading', diagram: null }
  if (entry.diagram) return { state: 'ready', diagram: entry.diagram }
  return { state: 'error', diagram: null }
}
