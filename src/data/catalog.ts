import catalogIndex from './generated-catalog.json'
import categories from './categories.json'
import recommended from './recommended.json'
import type { Catalog, KnowledgeItem } from '../types/catalog'

type RawMarkdownModule = () => Promise<string>

// scripts/build-content.mjs copies published article bodies here at build time,
// so unpublished drafts never become bundle chunks.
const articleFiles = import.meta.glob('./articles/*.md', {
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

  const path = `./articles/${id}.md`
  const loadMarkdown = articleFiles[path]
  if (!loadMarkdown) {
    throw new Error(
      `Markdown article "${path}" was not found. Run "npm run content:check" to regenerate it.`,
    )
  }

  const body = (await loadMarkdown()).trim()
  if (!body) throw new Error(`Markdown article "${path}" has no body.`)
  return body
}
