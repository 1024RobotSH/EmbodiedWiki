import catalogIndex from './generated-catalog.json'
import categories from './categories.json'
import recommended from './recommended.json'
import type { Catalog, KnowledgeItem } from '../types/catalog'

type RawMarkdownModule = () => Promise<string>

const markdownFiles = import.meta.glob('../../content/**/*.md', {
  query: '?raw',
  import: 'default',
}) as Record<string, RawMarkdownModule>

export function getCatalog(): Catalog {
  return {
    categories,
    items: catalogIndex as KnowledgeItem[],
    recommended,
  }
}

export async function loadArticle(id: string): Promise<string> {
  const item = catalogIndex.find((entry) => entry.id === id)
  if (!item || item.status !== 'published') {
    throw new Error(`Knowledge article "${id}" is not published.`)
  }

  const category = categories.find((entry) => entry.id === item.category)
  if (!category) {
    throw new Error(`Knowledge article "${id}" has an unknown category.`)
  }

  const path = `../../content/${category.directory}/${id}.md`
  const loadMarkdown = markdownFiles[path]
  if (!loadMarkdown) {
    throw new Error(`Markdown article "${path}" was not found.`)
  }

  const raw = await loadMarkdown()
  const body = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\s*(?:\r?\n|$)/, '').trim()
  if (!body) throw new Error(`Markdown article "${path}" has no body.`)
  return body
}
