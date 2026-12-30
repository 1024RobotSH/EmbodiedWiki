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

export function hasArticleDiagram(id: string): boolean {
  return loaderById.has(id) && Boolean(registry[id])
}

export async function loadArticleDiagram(id: string): Promise<ArticleDiagram | null> {
  const load = loaderById.get(id)
  const entry = registry[id]
  if (!load || !entry) return null
  const svg = await load()
  return {
    svg,
    caption: entry.caption,
    kind: (entry.kind as ArticleDiagram['kind']) ?? 'static',
    alt: entry.alt ?? entry.caption,
  }
}

export function useArticleDiagram(id: string): ArticleDiagram | null {
  const [state, setState] = useState<{ id: string; diagram: ArticleDiagram | null } | null>(null)
  useEffect(() => {
    let active = true
    loadArticleDiagram(id).then((diagram) => {
      if (active) setState({ id, diagram })
    })
    return () => {
      active = false
    }
  }, [id])
  if (!hasArticleDiagram(id)) return null
  if (state?.id === id) return state.diagram
  return null
}
