import type Fuse from 'fuse.js'
import type { IFuseOptions } from 'fuse.js'
import type { KnowledgeItem } from '../types/catalog'

const SEARCH_FUSE_OPTIONS: IFuseOptions<KnowledgeItem> = {
  ignoreLocation: true,
  threshold: 0.38,
  keys: [
    { name: 'title', weight: 0.35 },
    { name: 'english', weight: 0.25 },
    { name: 'abbreviation', weight: 0.2 },
    { name: 'keywords', weight: 0.15 },
    { name: 'summary', weight: 0.05 },
  ],
}

export type SearchIndex = Fuse<KnowledgeItem>

let indexedItems: KnowledgeItem[] | null = null
let indexPromise: Promise<SearchIndex> | null = null

// Fuse.js 走动态 import：只有用户真正开始搜索时才加载，首屏不背这包体积。
export function loadSearchIndex(items: KnowledgeItem[]): Promise<SearchIndex> {
  if (!indexPromise || indexedItems !== items) {
    indexedItems = items
    indexPromise = import('fuse.js').then(
      ({ default: FuseCtor }) => new FuseCtor(items, SEARCH_FUSE_OPTIONS),
    )
  }
  return indexPromise
}
