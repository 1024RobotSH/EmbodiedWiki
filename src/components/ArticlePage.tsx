import ReactMarkdown from 'react-markdown'
import rehypeKatex from 'rehype-katex'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import 'katex/dist/katex.min.css'
import { Link } from 'react-router-dom'
import Breadcrumbs from './Breadcrumbs'
import { DIFFICULTY_LABELS, TYPE_LABELS } from '../lib/labels'
import { ERRATA_URL } from '../lib/site'
import { useArticleDiagram } from './diagrams'
import type { Category, KnowledgeItem } from '../types/catalog'

interface ArticlePageProps {
  item: KnowledgeItem
  category: Category
  articleBody: string
  items: KnowledgeItem[]
  categories: Category[]
  favorites: string[]
  onToggleFavorite: (id: string) => void
}

export default function ArticlePage({
  item,
  category,
  articleBody,
  items,
  categories,
  favorites,
  onToggleFavorite,
}: ArticlePageProps) {
  const isFavorite = favorites.includes(item.id)
  const sections = splitArticleSections(articleBody).map((section, index) => ({
    ...section,
    id: `section-${index}`,
  }))
  const categoryName = categories.find((entry) => entry.id === item.category)?.name
  const charCount = articleBody.replace(/[#>*_`$~\s]/g, '').length
  const readingMinutes = Math.max(1, Math.ceil(charCount / 500))
  const { state: diagramState, diagram } = useArticleDiagram(item.id)
  const toc = [
    ...sections,
    ...(item.sources.length ? [{ title: '参考资料', id: 'sources' }] : []),
  ]

  return (
    <div className="wrap">
      <Breadcrumbs current={item.title} category={category} />
      <div className="detail-layout">
        <article className={`card article-card ${category.grad}`}>
          <div className="article-title-row">
            <div className="article-title-block">
              <h1 className="article-title">{item.title}</h1>
              <div className="article-en nowrap">
                {item.english}
                {item.abbreviation ? ` · ${item.abbreviation}` : ''}
              </div>
            </div>
            <button
              className={`btn btn-fav ${isFavorite ? 'active' : ''}`}
              type="button"
              onClick={() => onToggleFavorite(item.id)}
              aria-pressed={isFavorite}
            >
              {isFavorite ? '★ 已收藏' : '☆ 收藏'}
            </button>
          </div>
          <div className="article-meta">
            <span className="tag tag-brand">{category.name}</span>
            <span className={`tag ${item.type === 'hardware' ? 'tag-warm' : 'tag-brand'}`}>
              {TYPE_LABELS[item.type] || item.type}
            </span>
            <span className={`tag ${item.difficulty === 'beginner' ? 'tag-green' : 'tag-warm'}`}>
              {DIFFICULTY_LABELS[item.difficulty] || item.difficulty}
            </span>
          </div>
          <div className="article-tagline">
            更新于 {item.updatedAt} · {readingMinutes} 分钟阅读
          </div>
          {sections.map((section) => (
            <section className="article-sec" id={section.id} key={section.id}>
              <h2 className="nowrap">{section.title}</h2>
              {section.title === '一句话认识' ? (
                <div className="callout-intro">
                  <MarkdownContent markdown={section.body} />
                </div>
              ) : section.title === '延伸阅读' ? (
                <RelatedLinks relatedIds={item.related} items={items} />
              ) : section.title === '进阶' ? (
                <details className="advanced-fold">
                  <summary>
                    <span className="advanced-label">进阶 · 原理与细节</span>
                    <span className="advanced-hint">含公式，想深入再看</span>
                  </summary>
                  <MarkdownContent className="principle-content" markdown={section.body} />
                </details>
              ) : section.title === '通俗解释' ? (
                <>
                  <MarkdownContent markdown={section.body} />
                  {diagramState === 'ready' && diagram ? (
                    <figure className="article-diagram">
                      <div className="diagram-svg" dangerouslySetInnerHTML={{ __html: diagram.svg }} />
                      <figcaption>
                        <span className="diagram-swipe" aria-hidden="true">← 左右滑动查看完整图解 →</span>
                        {diagram.caption}
                      </figcaption>
                    </figure>
                  ) : diagramState === 'loading' ? (
                    <figure className="article-diagram" aria-busy="true">
                      <div className="diagram-svg diagram-loading" role="status" aria-label="图解加载中" />
                    </figure>
                  ) : null}
                </>
              ) : (
                <MarkdownContent markdown={section.body} />
              )}
            </section>
          ))}
          {item.sources.length > 0 && (
            <section className="article-sec" id="sources">
              <h2 className="nowrap">参考资料</h2>
              <ul className="source-list">
                {item.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      {source.title}
                    </a>
                    {source.publisher && <span> · {source.publisher}</span>}
                    {source.year && <span> · {source.year}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <div className="review-note" role="note">
            <strong>审校状态说明：</strong>本文由 AI 辅助编写，尚未完成领域专家逐篇技术审校；文中参数与数值为工程示例，请以参考资料与官方文档为准。发现错误欢迎{' '}
            <a href={ERRATA_URL} target="_blank" rel="noreferrer">
              提交勘误
            </a>
            。
          </div>
        </article>
        <aside className="sidebar">
          <div className="card side-card toc-card">
            <div className="side-title">本页目录</div>
            <nav className="toc-list" aria-label="文章目录">
              {toc.map((section) => (
                <a href={`#${section.id}`} key={section.id}>
                  {section.title}
                </a>
              ))}
            </nav>
          </div>
          <div className="card side-card">
            <div className="side-title">知识档案</div>
            <MetaRow label="英文名称" value={item.english} />
            <MetaRow label="常用缩写" value={item.abbreviation || '—'} />
            <MetaRow label="所属领域" value={categoryName || '—'} />
            <MetaRow label="知识类型" value={TYPE_LABELS[item.type] || item.type} />
            <MetaRow
              label="难度等级"
              value={DIFFICULTY_LABELS[item.difficulty] || item.difficulty}
            />
          </div>
        </aside>
      </div>
    </div>
  )
}

function splitArticleSections(
  markdown: string,
): { title: string; body: string }[] {
  const headings = [...markdown.matchAll(/^##\s+(.+?)\s*$/gm)]
  return headings.map((heading, index) => {
    const start = heading.index! + heading[0].length
    const end = headings[index + 1]?.index ?? markdown.length
    return {
      title: heading[1].trim(),
      body: markdown.slice(start, end).trim(),
    }
  })
}

function MarkdownContent({
  markdown,
  className = '',
}: {
  markdown: string
  className?: string
}) {
  return (
    <div className={`markdown-content ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          a: ({ href, children }) => {
            if (href?.startsWith('/knowledge/')) {
              return <Link to={href}>{children}</Link>
            }
            return (
              <a href={href} target="_blank" rel="noreferrer">
                {children}
              </a>
            )
          },
          table: ({ children }) => (
            <div className="markdown-table">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  )
}

function RelatedLinks({
  relatedIds,
  items,
}: {
  relatedIds: string[]
  items: KnowledgeItem[]
}) {
  const related = relatedIds
    .map((id) => items.find((item) => item.id === id))
    .filter((item): item is KnowledgeItem => Boolean(item))

  return (
    <div className="related-links">
      {related.length > 0 ? (
        related.map((item) =>
          item.published ? (
            <Link
              className="related-chip"
              key={item.id}
              to={`/knowledge/${item.id}`}
            >
              {item.title} →
            </Link>
          ) : (
            <span className="related-chip pending" key={item.id}>
              {item.title} · 待发布
            </span>
          ),
        )
      ) : (
        <span className="no-related">暂无</span>
      )}
    </div>
  )
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="meta-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}
