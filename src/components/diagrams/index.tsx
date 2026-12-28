import pidSvg from '../../data/diagrams/pid.svg?raw'
import slamSvg from '../../data/diagrams/slam.svg?raw'
import diagramCaptions from '../../data/diagrams/registry.json'

export interface ArticleDiagram {
  svg: string
  caption: string
}

// 文章原理图试点注册表：SVG 与说明文字为单一事实来源，
// scripts/prerender.mjs 从 src/data/diagrams/ 读同一份文件。
const svgById: Record<string, string> = {
  pid: pidSvg,
  slam: slamSvg,
}

export const articleDiagrams: Record<string, ArticleDiagram> = Object.fromEntries(
  Object.entries(diagramCaptions).map(([id, entry]) => [id, { svg: svgById[id], caption: entry.caption }]),
)
