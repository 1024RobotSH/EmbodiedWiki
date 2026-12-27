const FAVORITES_KEY = 'embodied-wiki-favorites'
const RECENT_KEY = 'embodied-wiki-recent'

export interface RecentKnowledge {
  id: string
  visitedAt: string
}

function readJson(key: string): unknown {
  try {
    const value = window.localStorage.getItem(key)
    return value ? JSON.parse(value) : []
  } catch {
    return []
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Local-only enhancements must not prevent reading knowledge.
  }
}

export function readFavorites(publishedIds: Set<string>): string[] {
  const value = readJson(FAVORITES_KEY)
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((id): id is string => typeof id === 'string' && publishedIds.has(id)))]
}

export function saveFavorites(ids: string[]): void {
  writeJson(FAVORITES_KEY, ids)
}

export function readRecent(publishedIds: Set<string>): RecentKnowledge[] {
  const value = readJson(RECENT_KEY)
  if (!Array.isArray(value)) return []

  return value
    .filter(
      (entry): entry is RecentKnowledge =>
        typeof entry === 'object' &&
        entry !== null &&
        'id' in entry &&
        typeof entry.id === 'string' &&
        publishedIds.has(entry.id) &&
        'visitedAt' in entry &&
        typeof entry.visitedAt === 'string' &&
        !Number.isNaN(Date.parse(entry.visitedAt)),
    )
    .sort((a, b) => Date.parse(b.visitedAt) - Date.parse(a.visitedAt))
    .slice(0, 10)
}

export function saveRecent(entries: RecentKnowledge[]): void {
  writeJson(RECENT_KEY, entries)
}
