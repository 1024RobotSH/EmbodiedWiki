import diagramRegistry from '../../data/diagrams/registry.json'

export interface ArticleDiagram {
  svg: string
  caption: string
  kind: 'static' | 'motion' | 'photo' | 'interactive'
  alt: string
}

// 图解注册：新增一张 <id>.svg 即自动进入产物，无需改动本文件。
// 图注与无障碍描述统一写在 registry.json，scripts/prerender.mjs 读取同一份文件。
const svgModules = import.meta.glob('../../data/diagrams/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const svgById: Record<string, string> = Object.fromEntries(
  Object.entries(svgModules).map(([filePath, svg]) => [
    filePath.slice(filePath.lastIndexOf('/') + 1, -'.svg'.length),
    svg,
  ]),
)

export const articleDiagrams: Record<string, ArticleDiagram> = Object.fromEntries(
  Object.entries(diagramRegistry)
    .filter(([id]) => Boolean(svgById[id]))
    .map(([id, entry]) => [
      id,
      {
        svg: svgById[id],
        caption: entry.caption,
        kind: (entry.kind as ArticleDiagram['kind']) ?? 'static',
        alt: entry.alt ?? entry.caption,
      },
    ]),
)
