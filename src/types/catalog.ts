export interface Category {
  id: string
  order: number
  name: string
  en: string
  icon: string
  grad: string
  desc: string
  knowledgeIds: string[]
}

export interface KnowledgeItem {
  id: string
  title: string
  english: string
  abbreviation: string
  category: string
  type: string
  difficulty: string
  summary: string
  published: boolean
  keywords: string[]
  related: string[]
  status: 'draft' | 'reviewing' | 'reviewed' | 'published'
  updatedAt: string
  sources: ArticleSource[]
}

export interface ArticleSource {
  title: string
  url: string
  publisher?: string
  year?: number
}

export interface Catalog {
  categories: Category[]
  items: KnowledgeItem[]
  recommended: string[]
}
