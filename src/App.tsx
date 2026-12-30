import {
  createContext,
  lazy,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  Suspense,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
const ArticlePage = lazy(() => import('./components/ArticlePage'))
import { loadSearchIndex, type SearchIndex } from './lib/search'
import Breadcrumbs from './components/Breadcrumbs'
import ErrorBoundary from './components/ErrorBoundary'
import HeroVisual from './components/HeroVisual'
import {
  BookOpen,
  Bookmark,
  Bot,
  Brain,
  CodeXml,
  Cpu,
  Database,
  Eye,
  Fan,
  Heart,
  MapPin,
  Menu,
  MonitorPlay,
  Radio,
  Search,
  Sigma,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import {
  BrowserRouter,
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useOutletContext,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import { getCatalog, loadArticle } from './data/catalog'
import { DIFFICULTY_LABELS, STATUS_LABELS, TYPE_LABELS } from './lib/labels'
import { ERRATA_URL } from './lib/site'
import {
  readFavorites,
  readRecent,
  saveFavorites,
  saveRecent,
  type RecentKnowledge,
} from './lib/storage'
import type {
  Catalog,
  Category,
  KnowledgeItem,
} from './types/catalog'

const CatalogContext = createContext<Catalog | null>(null)
// 与 scripts/prerender.mjs 的 SITE_DESCRIPTION 保持一致：预渲染写进静态页，客户端路由切换用它回写。
const SITE_DESCRIPTION =
  '具知 Embodied Wiki，面向初学者的具身智能通识百科。通过分类、搜索和生活化解释，快速理解机器人技术概念。'
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  mathematics: Sigma,
  mechanics: Bot,
  embedded: Cpu,
  motors: Fan,
  sensors: Radio,
  perception: Eye,
  navigation: MapPin,
  control: SlidersHorizontal,
  ai: Brain,
  'foundation-models': Sparkles,
  'robot-development': CodeXml,
  simulation: MonitorPlay,
  'embodied-data': Database,
  hri: Users,
}

// 搜索索引按需加载：enabled 为 false 时不拉 Fuse.js，首屏只付文章目录的体积。
function usePublishedSearchIndex(enabled = true) {
  const { items } = useCatalog()
  const published = useMemo(() => items.filter((item) => item.published), [items])
  const [fuse, setFuse] = useState<SearchIndex | null>(null)
  useEffect(() => {
    if (!enabled) return
    let active = true
    loadSearchIndex(published).then((index) => {
      if (active) setFuse(index)
    })
    return () => {
      active = false
    }
  }, [enabled, published])
  return { published, fuse }
}

function useCatalog(): Catalog {
  const catalog = useContext(CatalogContext)
  if (!catalog) throw new Error('知识目录上下文未初始化。')
  return catalog
}

function describeRoute(
  pathname: string,
  categories: Category[],
  items: KnowledgeItem[],
): { title: string; description: string } {
  const suffix = ' · 具知 Embodied Wiki'
  const path = pathname.replace(/\/+$/, '') || '/'
  const segments = path.split('/').filter(Boolean)
  const publishedCount = items.filter((item) => item.published).length

  if (path === '/') {
    return { title: '具知 Embodied Wiki · 具身智能通识百科', description: SITE_DESCRIPTION }
  }
  if (segments[0] === 'categories') {
    return {
      title: `知识分类${suffix}`,
      description: `按 ${categories.length} 个知识领域浏览具身智能与机器人技术：${categories.map((entry) => entry.name).join('、')}。`,
    }
  }
  if (segments[0] === 'category' && segments[1]) {
    const category = categories.find((entry) => entry.id === segments[1])
    if (category) {
      const total = items.filter((item) => item.category === category.id).length
      return {
        title: `${category.name} · 知识分类${suffix}`,
        description: `${category.desc} ${category.name}领域共 ${total} 个知识点。`,
      }
    }
  }
  if (segments[0] === 'all') {
    const pendingCount = items.length - publishedCount
    return {
      title: `全部知识${suffix}`,
      description:
        pendingCount > 0
          ? `跨领域浏览全部 ${items.length} 个知识点目录。已发布文章可直接阅读，待发布条目可进入内容占位页。`
          : `跨领域浏览全部 ${items.length} 个知识点目录，全部条目均已发布，可直接阅读完整正文。`,
    }
  }
  if (segments[0] === 'knowledge' && segments[1]) {
    const item = items.find((entry) => entry.id === segments[1])
    if (item) {
      return { title: `${item.title}（${item.english}）${suffix}`, description: item.summary }
    }
  }
  if (segments[0] === 'search') {
    return {
      title: `搜索${suffix}`,
      description: `在 ${publishedCount} 篇已发布知识中按关键词检索，支持标题、英文名、缩写与摘要。`,
    }
  }
  if (segments[0] === 'favorites') {
    return {
      title: `我的收藏${suffix}`,
      description: '保存在本机浏览器中的收藏知识列表，可随时回看或取消收藏。',
    }
  }
  if (segments[0] === 'planned') {
    return {
      title: `待发布目录${suffix}`,
      description: '已收录于目录、尚未正式发布的知识点占位页。',
    }
  }
  return {
    title: `页面未找到${suffix}`,
    description: '这个页面不存在或已移动，可返回首页重新浏览知识领域。',
  }
}

// 客户端路由切换时同步 title / description / OG / canonical；
// 预渲染已为每个静态页写好这些标签，这里保证 SPA 导航后仍与当前页一致。
function useRouteMeta(): void {
  const location = useLocation()
  const { categories, items } = useCatalog()

  useEffect(() => {
    const meta = describeRoute(location.pathname, categories, items)
    document.title = meta.title
    const cleanups = [
      setMeta('name', 'description', meta.description),
      setMeta('property', 'og:title', meta.title),
      setMeta('property', 'og:description', meta.description),
    ]

    const routePath = location.pathname.replace(/^\/+/, '')
    const canonical = `${window.location.origin}${import.meta.env.BASE_URL}${routePath}`
    cleanups.push(setMeta('property', 'og:url', canonical))

    let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    const createdLink = !canonicalLink
    if (!canonicalLink) {
      canonicalLink = document.createElement('link')
      canonicalLink.rel = 'canonical'
      document.head.appendChild(canonicalLink)
    }
    canonicalLink.href = canonical

    return () => {
      for (const cleanup of cleanups) cleanup()
      if (createdLink) canonicalLink?.remove()
    }
  }, [location.pathname, categories, items])
}

function usePublishedIds(): Set<string> {
  const { items } = useCatalog()
  return useMemo(
    () => new Set(items.filter((item) => item.published).map((item) => item.id)),
    [items],
  )
}

export default function App() {
  const catalog = useMemo(() => getCatalog(), [])

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <CatalogContext.Provider value={catalog}>
        <ErrorBoundary>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<HomePage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="category/:categoryId" element={<CategoryPage />} />
            <Route path="all" element={<AllKnowledgePage />} />
            <Route path="knowledge/:id" element={<KnowledgePage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="favorites" element={<FavoritesPage />} />
            <Route path="planned" element={<PlannedIndexPage />} />
            <Route path="404" element={<NotFoundPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
        </ErrorBoundary>
      </CatalogContext.Provider>
    </BrowserRouter>
  )
}

function SiteLayout() {
  const { categories, items } = useCatalog()
  const publishedIds = usePublishedIds()
  const favorites = useFavorites(publishedIds)
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  useRouteMeta()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [location.pathname])

  const activePage = location.pathname.startsWith('/knowledge/')
    ? ''
    : location.pathname.startsWith('/category/')
      ? 'categories'
      : location.pathname.replace(/^\/|\/$/g, '') || 'home'

  return (
    <div
      className="site-shell"
      onClickCapture={(event) => {
        if (event.target instanceof Element && event.target.closest('a')) {
          setMenuOpen(false)
        }
      }}
    >
      <header className="nav">
        <div className="nav-inner">
          <Link className="brand" to="/" aria-label="具知首页">
            <span className="brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="21" height="21" fill="none">
                <circle cx="12" cy="3.1" r="1.5" fill="#fff" />
                <path d="M12 4.7v2.3" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
                <rect x="4.3" y="7.1" width="15.4" height="12.8" rx="4.4" stroke="#fff" strokeWidth="1.9" />
                <circle cx="9.4" cy="12.9" r="1.6" fill="#fff" />
                <circle cx="14.6" cy="12.9" r="1.6" fill="#fff" />
                <path d="M9.9 16.9h4.2" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
              </svg>
            </span>
            <span className="brand-text">
              <span className="brand-cn nowrap">具知</span>
              <span className="brand-en nowrap">EMBODIED WIKI</span>
            </span>
          </Link>
          <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="主导航">
            <NavLink to="/" end className={activePage === 'home' ? 'on' : ''}>
              首页
            </NavLink>
            <NavLink
              to="/categories"
              className={activePage === 'categories' ? 'on' : ''}
            >
              知识分类
            </NavLink>
            <NavLink to="/all" className={activePage === 'all' ? 'on' : ''}>
              全部知识
            </NavLink>
            <NavLink
              to="/favorites"
              className={activePage === 'favorites' ? 'on' : ''}
            >
              我的收藏
              {favorites.length > 0 && (
                <span className="nav-fav-count">{favorites.length}</span>
              )}
            </NavLink>
          </nav>
          <NavSearch />
          <button
            className="mobile-menu-btn"
            type="button"
            aria-label={menuOpen ? '关闭导航菜单' : '打开导航菜单'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>
      <main>
        <Outlet context={{ favorites, items }} />
      </main>
      <footer className="footer">
        <div className="wrap footer-inner">
          <strong>具知 Embodied Wiki</strong>
          <span>具身智能通识百科 · 让复杂的知识变得简单易懂</span>
          <span className="spacer" />
          <span>
            {categories.length} 个领域 · {items.length} 个知识点 ·{' '}
            {items.filter((item) => item.published).length} 篇已发布
          </span>
          <span>V1.0</span>
          <span className="footer-note">
            内容由 AI 辅助编写，尚未完成领域专家逐篇审校；文中参数与数值请以参考资料为准。
            <a href={ERRATA_URL} target="_blank" rel="noreferrer">
              提交勘误 →
            </a>
          </span>
        </div>
      </footer>
    </div>
  )
}

function NavSearch() {
  const { categories } = useCatalog()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(-1)
  const [open, setOpen] = useState(false)
  const { fuse } = usePublishedSearchIndex(open && query.trim().length > 0)
  const categoryNames = useMemo(
    () => new Map(categories.map((category) => [category.id, category.name])),
    [categories],
  )

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebouncedQuery(query.trim()), 200)
    return () => window.clearTimeout(timeout)
  }, [query])

  const matches =
    fuse && debouncedQuery
      ? fuse.search(debouncedQuery, { limit: 8 }).map((result) => result.item)
      : []

  function submitSearch(searchQuery = query) {
    setOpen(false)
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' && matches.length > 0) {
      event.preventDefault()
      setActiveIndex((index) => Math.min(index + 1, matches.length - 1))
    } else if (event.key === 'ArrowUp' && matches.length > 0) {
      event.preventDefault()
      setActiveIndex((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Escape') {
      setOpen(false)
      setActiveIndex(-1)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const selected = matches[activeIndex]
      if (selected) {
        setOpen(false)
        navigate(`/knowledge/${selected.id}`)
      } else {
        submitSearch()
      }
    }
  }

  return (
    <div className="nav-search">
      <Search className="search-ico" size={16} aria-hidden="true" />
      <input
        type="search"
        value={query}
        placeholder="搜索知识点…"
        aria-label="搜索知识点"
        aria-autocomplete="list"
        aria-expanded={open && query.trim().length > 0}
        aria-controls="search-suggestions"
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onChange={(event) => {
          setQuery(event.target.value)
          setActiveIndex(-1)
          setOpen(true)
        }}
        onKeyDown={onKeyDown}
      />
      {query && (
        <button
          className="search-clear"
          type="button"
          aria-label="清空搜索"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            setQuery('')
            setDebouncedQuery('')
            setActiveIndex(-1)
          }}
        >
          <X size={15} />
        </button>
      )}
      {open && query.trim() && (
        <div className="dropdown" id="search-suggestions" role="listbox">
          <div className="dropdown-head">
            搜索建议 · {matches.length} 条匹配
          </div>
          {matches.length > 0 ? (
            matches.map((item, index) => (
              <Link
                className={`dropdown-item ${index === activeIndex ? 'active' : ''}`}
                key={item.id}
                role="option"
                aria-selected={index === activeIndex}
                to={`/knowledge/${item.id}`}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => setOpen(false)}
              >
                <span className="di-title nowrap">{item.title}</span>
                <span className="di-cat">
                  {categoryNames.get(item.category)}
                </span>
              </Link>
            ))
          ) : (
            <div className="dropdown-item dropdown-empty">
              没有匹配的已发布知识
            </div>
          )}
          <button
            className="dropdown-foot"
            type="button"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => submitSearch()}
          >
            查看全部结果 →
          </button>
        </div>
      )}
    </div>
  )
}

function HomePage() {
  const { categories, items, recommended } = useCatalog()
  const recent = useRecent()
  const recentItems = recent
    .map((entry) => items.find((item) => item.id === entry.id))
    .filter((item): item is KnowledgeItem => Boolean(item?.published))
    .slice(0, 6)
  const recommendedItems = recommended
    .map((id) => items.find((item) => item.id === id))
    .filter((item): item is KnowledgeItem => Boolean(item?.published))
  const beginnerCount = items.filter(
    (item) => item.published && item.difficulty === 'beginner',
  ).length
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    navigate(`/search?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div className="wrap">
      <section className="hero">
        <div className="hero-grid">
        <div className="hero-copy">
        <h1>让复杂的具身智能知识变得简单易懂</h1>
        <p className="hero-sub">
          用<strong>一句话认识、通俗解释、生活实例</strong>，看懂技术概念及其在
          <strong>真实机器人</strong>中的用途。
        </p>
        <form className="search-lg" onSubmit={submit} role="search">
          <Search className="search-ico" size={19} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="搜索知识点、术语或缩写…"
            aria-label="搜索知识"
          />
          <button className="btn btn-primary" type="submit">
            搜索
          </button>
        </form>
        <div className="hero-quick">
          <strong>热门搜索：</strong>
          {['PID', 'VLA', 'SLAM', 'ROS 2', 'MuJoCo'].map((term) => (
            <button
              key={term}
              type="button"
              onClick={() =>
                navigate(`/search?q=${encodeURIComponent(term)}`)
              }
            >
              {term}
            </button>
          ))}
        </div>
        <div className="hero-domains" aria-label="按知识领域浏览">
          {categories.map((category) => (
            <Link
              className="domain-chip"
              key={category.id}
              to={`/category/${category.id}`}
            >
              <span className={`chip-dot ${category.grad}`} aria-hidden="true" />
              {category.name}
            </Link>
          ))}
        </div>
        <div className="hero-stats">
          <Stat value={categories.length} label="知识领域" />
          <Stat value={items.length} label="核心知识点" />
          <Stat value={beginnerCount} label="入门文章" />
        </div>
        </div>
        <HeroVisual items={items} categories={categories} />
        </div>
      </section>

      <section className="section">
        <SectionHeading
          number="01"
          title="知识领域"
          english="Domains"
          more={<Link className="sec-more" to="/categories">浏览全部领域 →</Link>}
        />
        <div className="grid-4">
          {categories.map((category) => (
            <DomainCard category={category} key={category.id} />
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeading
          number="02"
          title="编辑推荐"
          english="Start Here"
          more={<Link className="sec-more" to="/all">查看全部知识 →</Link>}
        />
        <div className="grid-3">
          {recommendedItems.map((item) => (
            <KnowledgeCard item={item} key={item.id} showCategory />
          ))}
        </div>
      </section>

      <section className="section">
        <SectionHeading number="03" title="最近浏览" english="Recently Viewed" />
        {recentItems.length > 0 ? (
          <div className="grid-3">
            {recentItems.map((item) => (
              <KnowledgeCard item={item} key={item.id} showCategory />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="0"
            title="还没有浏览记录"
            description="打开任意一篇知识详情，这里会按访问时间记录最近 10 条。"
            action={
              <Link className="btn btn-primary" to="/knowledge/pid">
                从「PID 控制」开始阅读
              </Link>
            }
          />
        )}
      </section>
    </div>
  )
}

function CategoriesPage() {
  const { categories, items } = useCatalog()
  const beginnerCount = items.filter(
    (item) => item.published && item.difficulty === 'beginner',
  ).length
  return (
    <div className="wrap">
      <Breadcrumbs current="知识分类" />
      <PageHeader
        title="知识分类"
        description={`按 ${categories.length} 个知识领域浏览具身智能与机器人技术：${categories.map((entry) => entry.name).join('、')}。`}
        tags={[
          [`${categories.length} 个领域`, 'tag-brand'],
          [`${items.length} 个知识点`, 'tag-green'],
        ]}
        facts={[
          { value: categories.length, label: '知识领域' },
          { value: items.length, label: '核心知识点' },
          { value: beginnerCount, label: '入门文章' },
        ]}
      />
      <div className="grid-4">
        {categories.map((category) => (
          <DomainCard category={category} key={category.id} />
        ))}
      </div>
    </div>
  )
}

function CategoryPage() {
  const { categoryId = '' } = useParams<{ categoryId: string }>()
  return <CategoryBrowser activeId={categoryId} />
}

function CategoryBrowser({ activeId }: { activeId: string }) {
  const { categories, items } = useCatalog()
  const publishedIds = usePublishedIds()
  const { favorites } = useOutletContext<{
    favorites: string[]
    items: KnowledgeItem[]
  }>()
  const toggleFavorite = useToggleFavorite(publishedIds)
  const category = categories.find((entry) => entry.id === activeId)
  if (!category) return <NotFoundPage />

  const categoryItems = items.filter((item) => item.category === category.id)
  const levels = ['beginner', 'intermediate', 'advanced'] as const
  const levelStats = levels
    .map((level) => ({
      level,
      label: DIFFICULTY_LABELS[level] || level,
      count: categoryItems.filter((item) => item.difficulty === level).length,
    }))
    .filter((entry) => entry.count > 0 || entry.level === 'beginner')
  const barLevels = levelStats.filter((entry) => entry.count > 0)
  const starter =
    categoryItems.find((item) => item.difficulty === 'beginner') ?? categoryItems[0]
  const levelAria = levelStats.map((entry) => `${entry.label} ${entry.count} 篇`).join('，')

  return (
    <div className="wrap">
      <header className="cat-head">
        <h1>知识分类</h1>
        <span className="cat-head-en">Browse by Domain</span>
      </header>
      <div className="cat-layout">
        <nav className="cat-side" aria-label="知识领域">
          {categories.map((entry) => (
            <Link
              className={`cat-side-link ${entry.id === category.id ? 'on' : ''}`}
              key={entry.id}
              to={`/category/${entry.id}`}
              aria-current={entry.id === category.id ? 'page' : undefined}
            >
              <span className="cat-side-icon">
                <CategoryGlyph category={entry} size={16} />
              </span>
              <span className="cat-side-name nowrap">{entry.name}</span>
            </Link>
          ))}
        </nav>
        <div className="cat-main">
          <section className={`card cat-hero ${category.grad}`}>
            <div className="cat-hero-body">
              <div className="cat-hero-main">
                <div className="cat-hero-head">
                  <span className="domain-icon cat-hero-icon">
                    <CategoryGlyph category={category} size={22} />
                  </span>
                  <h2 className="cat-hero-title nowrap">
                    {category.name}
                    <em>{category.en}</em>
                  </h2>
                </div>
                <p className="cat-hero-desc">{category.desc}</p>
              </div>
              <aside className="cat-facts" aria-label="领域速览">
                <div className="cat-facts-stats">
                  <div className="cat-fact">
                    <strong>{categoryItems.length}</strong>
                    <span>个知识点</span>
                  </div>
                  {levelStats.map((entry) => (
                    <div className="cat-fact" key={entry.level}>
                      <strong className={`is-${entry.level}`}>{entry.count}</strong>
                      <span>篇{entry.label}</span>
                    </div>
                  ))}
                </div>
                <div
                  className="cat-facts-bar"
                  role="img"
                  aria-label={`难度分布：${levelAria}`}
                >
                  {barLevels.map((entry) => (
                    <span
                      className={`cat-facts-seg is-${entry.level}`}
                      key={entry.level}
                      style={{
                        width: `${((entry.count / categoryItems.length) * 100).toFixed(1)}%`,
                      }}
                    />
                  ))}
                </div>
                {starter && (
                  <Link
                    className="cat-start"
                    to={`/knowledge/${starter.id}`}
                    aria-label={`从这里开始阅读：${starter.title}`}
                  >
                    <span className="cat-start-kicker">从这里开始</span>
                    <span className="cat-start-title nowrap">{starter.title}</span>
                    <span className="cat-start-go" aria-hidden="true">
                      →
                    </span>
                  </Link>
                )}
              </aside>
            </div>
          </section>
          <div className="know-grid">
            {categoryItems.map((item) => (
              <KnowledgeTile
                item={item}
                key={item.id}
                isFavorite={favorites.includes(item.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function KnowledgeTile({
  item,
  isFavorite,
  onToggleFavorite,
}: {
  item: KnowledgeItem
  isFavorite: boolean
  onToggleFavorite: (id: string) => void
}) {
  return (
    <article
      className={`card know-card click ${item.published ? '' : 'pending-card'}`}
    >
      <Link className="know-body" to={`/knowledge/${item.id}`}>
        <div className="know-head">
          <h3 className="nowrap">{item.title}</h3>
          {item.abbreviation && (
            <span className="know-abbr">{item.abbreviation}</span>
          )}
        </div>
        <div className="know-en nowrap">{item.english}</div>
        <p className="know-sum">{item.summary}</p>
      </Link>
      <div className="know-foot">
        <span className="tag tag-brand">{TYPE_LABELS[item.type] || item.type}</span>
        <span
          className={`tag ${item.difficulty === 'beginner' ? 'tag-green' : 'tag-warm'}`}
        >
          {DIFFICULTY_LABELS[item.difficulty] || item.difficulty}
        </span>
        {!item.published && (
          <span className="tag tag-slate">
            {STATUS_LABELS[item.status] || item.status}
          </span>
        )}
        <button
          className={`know-fav ${isFavorite ? 'on' : ''}`}
          type="button"
          aria-pressed={isFavorite}
          aria-label={
            item.published
              ? `${isFavorite ? '取消收藏' : '收藏'}${item.title}`
              : `${item.title}尚未发布，暂不可收藏`
          }
          disabled={!item.published}
          onClick={() => onToggleFavorite(item.id)}
        >
          <Bookmark size={15} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>
    </article>
  )
}

function AllKnowledgePage() {
  const { categories, items } = useCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = searchParams.get('category') || 'all'
  const list = items.filter(
    (item) => filter === 'all' || item.category === filter,
  )
  const publishedCount = items.filter((item) => item.published).length
  const pendingCount = items.length - publishedCount

  function selectFilter(id: string) {
    if (id === 'all') setSearchParams({})
    else setSearchParams({ category: id })
  }

  return (
    <div className="wrap">
      <Breadcrumbs current="全部知识" />
      <PageHeader
        title="全部知识"
        description={
          pendingCount > 0
            ? `跨领域浏览全部 ${items.length} 个知识点目录。已发布文章可直接阅读，待发布条目可进入内容占位页。`
            : `跨领域浏览全部 ${items.length} 个知识点目录，全部条目均已发布，可直接阅读完整正文。`
        }
        tags={
          pendingCount > 0
            ? [
                [`已发布 ${publishedCount}`, 'tag-green'],
                [`待发布 ${pendingCount}`, 'tag-slate'],
              ]
            : undefined
        }
        facts={[
          { value: items.length, label: '知识点目录' },
          { value: categories.length, label: '知识领域' },
          {
            value: items.filter(
              (item) => item.published && item.difficulty === 'beginner',
            ).length,
            label: '入门文章',
          },
        ]}
        action={
          pendingCount > 0 ? (
            <Link className="btn btn-soft" to="/planned">
              浏览全部待发布占位页 →
            </Link>
          ) : undefined
        }
      />
      <div className="filter-bar" aria-label="按知识领域筛选">
        <button
          className={`filter-pill ${filter === 'all' ? 'on' : ''}`}
          type="button"
          onClick={() => selectFilter('all')}
        >
          全部 {items.length}
        </button>
        {categories.map((category) => (
          <button
            className={`filter-pill ${filter === category.id ? 'on' : ''}`}
            key={category.id}
            type="button"
            onClick={() => selectFilter(category.id)}
          >
            {category.name} · {items.filter((item) => item.category === category.id).length}
          </button>
        ))}
      </div>
      <div className="grid-4">
        {list.map((item) => (
          <KnowledgeCard
            item={item}
            key={item.id}
            categoryName={categories.find((entry) => entry.id === item.category)?.name}
            showCategory
          />
        ))}
      </div>
    </div>
  )
}

function KnowledgePage() {
  const { id = '' } = useParams<{ id: string }>()
  const { categories, items } = useCatalog()
  const item = items.find((entry) => entry.id === id)
  const publishedIds = usePublishedIds()
  const recordRecent = useRecordRecent(publishedIds)
  const category = categories.find((entry) => entry.id === item?.category)
  const [loadedArticle, setLoadedArticle] = useState<{
    id: string
    body: string
  } | null>(null)
  const [articleFailure, setArticleFailure] = useState<{
    id: string
    message: string
  } | null>(null)
  const { favorites } = useOutletContext<{
    favorites: string[]
    items: KnowledgeItem[]
  }>()
  const toggleFavorite = useToggleFavorite(publishedIds)

  useEffect(() => {
    if (!item?.published) return
    let active = true
    loadArticle(item.id)
      .then((body) => {
        if (active) setLoadedArticle({ id: item.id, body })
      })
      .catch((error: unknown) => {
        if (active) {
          setArticleFailure({
            id: item.id,
            message: error instanceof Error ? error.message : '文章加载失败。',
          })
        }
      })
    recordRecent(item.id)
    return () => {
      active = false
    }
  }, [item, recordRecent])

  if (!item || !category) return <NotFoundPage />
  if (!item.published) return <PlannedPage item={item} category={category} />
  const articleError = articleFailure?.id === item.id ? articleFailure.message : null
  const articleBody = loadedArticle?.id === item.id ? loadedArticle.body : null
  if (articleError) {
    return (
      <div className="wrap">
        <Breadcrumbs current={item.title} category={category} />
        <div className="empty-box article-load-error" role="alert">
          <h1>文章暂时无法加载</h1>
          <p>{articleError}</p>
          <Link className="btn btn-primary" to="/all">返回全部知识</Link>
        </div>
      </div>
    )
  }
  if (!articleBody) {
    return (
      <div className="wrap">
        <Breadcrumbs current={item.title} category={category} />
        <div className="empty-box article-loading" role="status">
          正在加载知识内容…
        </div>
      </div>
    )
  }
  return (
    <Suspense
      fallback={
        <div className="wrap">
          <Breadcrumbs current={item.title} category={category} />
          <div className="empty-box article-loading" role="status">
            正在加载文章阅读器…
          </div>
        </div>
      }
    >
      <ArticlePage
        item={item}
        category={category}
        articleBody={articleBody}
        items={items}
        categories={categories}
        favorites={favorites}
        onToggleFavorite={toggleFavorite}
      />
    </Suspense>
  )
}

function SearchPage() {
  const { categories, items } = useCatalog()
  const [searchParams, setSearchParams] = useSearchParams()
  const query = searchParams.get('q') || ''
  const { fuse } = usePublishedSearchIndex(Boolean(query))
  const results = query && fuse ? fuse.search(query).map((result) => result.item) : []
  const searchable = items.filter((item) => item.published)
  const beginnerCount = searchable.filter(
    (item) => item.difficulty === 'beginner',
  ).length

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const input = String(formData.get('q') || '').trim()
    setSearchParams(input ? { q: input } : {})
  }

  return (
    <div className="wrap">
      <Breadcrumbs current="搜索结果" />
      <PageHeader
        title="知识搜索"
        description="支持中文名称、英文名称、缩写、关键词与简介的本地模糊搜索。"
        facts={[
          { value: searchable.length, label: '可搜索文章' },
          { value: categories.length, label: '知识领域' },
          { value: beginnerCount, label: '入门文章' },
        ]}
      >
        <form className="inline-search" onSubmit={submit} role="search">
          <Search className="search-ico" size={17} aria-hidden="true" />
          <input
            type="search"
            key={query}
            name="q"
            defaultValue={query}
            placeholder="输入关键词…"
            aria-label="搜索知识"
          />
        </form>
      </PageHeader>
      {query && (
        <p className="result-meta">
          关键词 <strong>「{query}」</strong> · 匹配{' '}
          <strong>{results.length}</strong> 篇已发布文章
        </p>
      )}
      {query && !fuse ? (
        <p className="result-meta" role="status">
          正在加载搜索索引…
        </p>
      ) : results.length > 0 ? (
        <div className="result-list">
          {results.map((item) => (
            <Link
              className="card result-card"
              key={item.id}
              to={`/knowledge/${item.id}`}
            >
              <h2 className="result-title nowrap">
                {highlightText(item.title, query)}
                <span className="r-en">
                  {highlightText(item.english, query)}
                </span>
              </h2>
              <p>{highlightText(item.summary, query)}</p>
              <div className="r-foot">
                <span className="tag tag-brand">
                  {categories.find((category) => category.id === item.category)?.name}
                </span>
                {item.abbreviation && (
                  <span className="tag tag-warm">{item.abbreviation}</span>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="∅"
          title={query ? '没有找到匹配的知识' : '输入关键词开始搜索'}
          description={
            query
              ? '试试英文名称或常用缩写（如 FOC、SLAM、VLA），也可以浏览知识分类。'
              : '可搜索名称、英文名、缩写和关键词。'
          }
          action={
            <>
              <Link className="btn btn-primary" to="/categories">
                浏览 {categories.length} 个领域
              </Link>
              <Link className="btn btn-soft" to="/">
                返回首页
              </Link>
            </>
          }
        />
      )}
    </div>
  )
}

function FavoritesPage() {
  const { categories, items } = useCatalog()
  const publishedIds = usePublishedIds()
  const favorites = useFavorites(publishedIds)
  const toggleFavorite = useToggleFavorite(publishedIds)
  const favoriteItems = favorites
    .map((id) => items.find((item) => item.id === id))
    .filter((item): item is KnowledgeItem => Boolean(item?.published))

  return (
    <div className="wrap">
      <Breadcrumbs current="我的收藏" />
      <PageHeader
        title="我的收藏"
        description="收藏状态保存在当前浏览器中，无需登录，刷新后仍然保留。"
        facts={[
          { value: favoriteItems.length, label: '已收藏' },
          { value: items.filter((item) => item.published).length, label: '可收藏文章' },
          { value: categories.length, label: '知识领域' },
        ]}
      />
      {favoriteItems.length ? (
        <div className="grid-3">
          {favoriteItems.map((item) => (
            <div className="favorite-wrap" key={item.id}>
              <KnowledgeCard item={item} showCategory />
              <button
                className="btn btn-fav active favorite-remove"
                type="button"
                aria-label={`取消收藏${item.title}`}
                onClick={() => toggleFavorite(item.id)}
              >
                <Heart size={15} fill="currentColor" />
                取消
              </button>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="☆"
          title="还没有收藏任何知识"
          description="在知识详情页点击「收藏」，即可把内容保存到这里。"
          action={
            <Link className="btn btn-primary" to="/knowledge/pid">
              去看看 PID 控制
            </Link>
          }
        />
      )}
    </div>
  )
}

function PlannedIndexPage() {
  const { categories, items } = useCatalog()
  const pendingItems = items.filter((item) => !item.published)
  if (pendingItems.length === 0) {
    return (
      <div className="wrap">
        <Breadcrumbs current="待发布目录" />
        <EmptyState
          icon="✓"
          title="没有待发布的占位页"
          description="目录里的知识点都已正式发布，可直接阅读完整正文。"
          action={
            <Link className="btn btn-primary" to="/all">
              浏览全部知识
            </Link>
          }
        />
      </div>
    )
  }
  return (
    <div className="wrap">
      <Breadcrumbs current="待发布目录" />
      <PageHeader
        title={`待发布目录 · ${pendingItems.length} 个占位页`}
        description="这些知识点已收录于目录，文章正在编写与审核中；正式发布后会自动开放阅读。"
        tags={[
          [`${pendingItems.length} 个占位页`, 'tag-slate'],
          [`${categories.length} 个知识领域`, 'tag-brand'],
        ]}
      />
      <div className="grid-3">
        {categories.map((category) => {
          const pending = pendingItems.filter(
            (item) => item.category === category.id,
          )
          return (
            <section className={`card planned-group ${category.grad}`} key={category.id}>
              <div className="domain-top">
                <DomainIcon category={category} />
                <div className="domain-heading">
                  <h2 className="nowrap">{category.name}</h2>
                  <div className="domain-en nowrap">{category.en}</div>
                </div>
              </div>
              <div className="planned-links">
                {pending.map((item) => (
                  <Link className="planned-link" key={item.id} to={`/knowledge/${item.id}`}>
                    <span className="nowrap">{item.title}</span>
                    <span className="planned-arrow">占位页 →</span>
                  </Link>
                ))}
              </div>
              <div className="domain-foot">
                <span>
                  待发布 <strong>{pending.length}</strong> / 目录{' '}
                  {items.filter((entry) => entry.category === category.id).length}
                </span>
                <Link to={`/category/${category.id}`}>查看领域 →</Link>
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

function PlannedPage({
  item,
  category,
}: {
  item: KnowledgeItem
  category: Category
}) {
  const { items } = useCatalog()
  const pendingItems = items.filter((entry) => !entry.published)
  const currentIndex = pendingItems.findIndex((entry) => entry.id === item.id)
  const previous = pendingItems[currentIndex - 1]
  const next = pendingItems[currentIndex + 1]
  return (
    <div className="wrap">
      <Breadcrumbs current={item.title} category={category} />
      <section className="state-box">
        <div className="state-icon">
          <BookOpen size={30} />
        </div>
        <h1 className="nowrap">{item.title}</h1>
        <p className="article-en">{item.english}</p>
        <div className="planned-tags">
          <span className="tag tag-slate">待发布</span>
          <span className="tag tag-brand">{category.name}</span>
          <span className="tag tag-slate">
            占位页 {String(currentIndex + 1).padStart(2, '0')} / {pendingItems.length}
          </span>
        </div>
        <p>
          <strong>内容整理中。</strong>
          该知识点已收录于目录，完整百科文章正在编写与审核中。
        </p>
        <p className="pending-summary">简介：{item.summary}</p>
        <div className="state-actions">
          <Link className="btn btn-primary" to={`/category/${category.id}`}>
            返回「{category.name}」
          </Link>
          <Link className="btn btn-soft" to="/planned">
            全部待发布目录
          </Link>
        </div>
        <div className="planned-pager">
          {previous ? (
            <Link className="btn btn-soft" to={`/knowledge/${previous.id}`}>
              ← 上一个：{previous.title}
            </Link>
          ) : <span />}
          {next && (
            <Link className="btn btn-soft" to={`/knowledge/${next.id}`}>
              下一个：{next.title} →
            </Link>
          )}
        </div>
      </section>
    </div>
  )
}

function NotFoundPage() {
  return (
    <div className="wrap notfound">
      <section className="state-box">
        <div className="state-code">404</div>
        <h1 className="nowrap">这个页面不存在</h1>
        <p>链接可能有误，或知识点不在当前目录中。可以回到首页重新查找。</p>
        <div className="state-actions">
          <Link className="btn btn-primary" to="/">返回首页</Link>
          <Link className="btn btn-soft" to="/search?q=PID">搜索知识</Link>
        </div>
      </section>
    </div>
  )
}

function KnowledgeCard({
  item,
  showCategory = false,
  categoryName,
}: {
  item: KnowledgeItem
  showCategory?: boolean
  categoryName?: string
}) {
  const { categories } = useCatalog()
  const category = categories.find((entry) => entry.id === item.category)
  return (
    <Link
      className={`card item-card click ${item.published ? '' : 'pending-card'}`}
      to={`/knowledge/${item.id}`}
    >
      <div className="item-head">
        <span className="item-title nowrap">{item.title}</span>
        {item.abbreviation && <span className="tag tag-brand">{item.abbreviation}</span>}
        {!item.published && <span className="tag tag-slate">待发布</span>}
      </div>
      <div className="item-en nowrap">{item.english}</div>
      <div className="item-sum">{item.summary}</div>
      {!item.published && (
        <div className="pending-cue">内容整理中 · 查看占位页 →</div>
      )}
      <div className="item-foot">
        <span className={`tag ${item.type === 'hardware' ? 'tag-warm' : 'tag-brand'}`}>
          {TYPE_LABELS[item.type] || item.type}
        </span>
        <span className={`tag ${item.difficulty === 'beginner' ? 'tag-green' : 'tag-warm'}`}>
          {DIFFICULTY_LABELS[item.difficulty] || item.difficulty}
        </span>
        {showCategory && (
          <span className="cat-name">{categoryName || category?.name}</span>
        )}
      </div>
    </Link>
  )
}

function DomainCard({ category }: { category: Category }) {
  const { items } = useCatalog()
  const total = items.filter((item) => item.category === category.id).length
  return (
    <Link
      className={`card domain-card ${category.grad} click`}
      to={`/category/${category.id}`}
    >
      <div className="domain-top">
        <DomainIcon category={category} />
        <div className="domain-heading">
          <h2 className="nowrap">{category.name}</h2>
          <div className="domain-en nowrap">{category.en}</div>
        </div>
      </div>
      <div className="domain-desc">{category.desc}</div>
      <div className="domain-foot">
        <span>
          <strong>{total} 个知识点</strong>
        </span>
      </div>
    </Link>
  )
}

function CategoryGlyph({
  category,
  size = 16,
}: {
  category: Category
  size?: number
}) {
  const Icon = CATEGORY_ICONS[category.id] || BookOpen
  return <Icon size={size} strokeWidth={2} aria-hidden="true" />
}

function DomainIcon({ category }: { category: Category }) {
  return (
    <span className="domain-icon">
      <CategoryGlyph category={category} size={22} />
    </span>
  )
}

function SectionHeading({
  number,
  title,
  english,
  more,
}: {
  number: string
  title: string
  english?: string
  more?: ReactNode
}) {
  return (
    <div className="section-head">
      <span className="sec-num">{number}</span>
      <h2 className="sec-title nowrap">{title}</h2>
      {english && <span className="sec-en nowrap">{english}</span>}
      {more}
    </div>
  )
}

function PageHeader({
  title,
  description,
  tags = [],
  facts = [],
  action,
  className = '',
  children,
}: {
  title: string
  description: string
  tags?: [string, string][]
  facts?: { value: number | string; label: string }[]
  action?: ReactNode
  className?: string
  children?: ReactNode
}) {
  return (
    <section className={`page-head ${facts.length ? 'has-facts' : ''} ${className}`}>
      <div className="page-head-main">
        <h1 className="nowrap">{title}</h1>
        <p>{description}</p>
        {tags.length > 0 && (
          <div className="head-tags">
            {tags.map(([label, color]) => (
              <span className={`tag ${color}`} key={label}>{label}</span>
            ))}
          </div>
        )}
        {children}
        {action && <div className="head-action">{action}</div>}
      </div>
      {facts.length > 0 && (
        <div className="page-head-facts" aria-label="站点速览">
          {facts.map((fact) => (
            <div className="ph-fact" key={fact.label}>
              <strong>{fact.value}</strong>
              <span>{fact.label}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: string
  title: string
  description: string
  action: ReactNode
}) {
  return (
    <div className="empty-box">
      <div className="big">{icon}</div>
      <h2 className="nowrap">{title}</h2>
      <p>{description}</p>
      <div className="empty-actions">{action}</div>
    </div>
  )
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="stat">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}

function setMeta(
  attr: 'name' | 'property',
  key: string,
  content: string,
): () => void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  let created = false
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
    created = true
  }
  const previous = el.getAttribute('content')
  el.setAttribute('content', content)
  return () => {
    if (created) el.remove()
    else if (previous !== null) el.setAttribute('content', previous)
  }
}

function useFavorites(publishedIds: Set<string>): string[] {
  const [favorites, setFavorites] = useState(() => readFavorites(publishedIds))
  useEffect(() => {
    const update = () => setFavorites(readFavorites(publishedIds))
    window.addEventListener('favorites-change', update)
    window.addEventListener('storage', update)
    return () => {
      window.removeEventListener('favorites-change', update)
      window.removeEventListener('storage', update)
    }
  }, [publishedIds])
  return favorites
}

function useToggleFavorite(publishedIds: Set<string>) {
  return useCallback(
    (id: string) => {
      if (!publishedIds.has(id)) return
      const current = readFavorites(publishedIds)
      const next = current.includes(id)
        ? current.filter((favoriteId) => favoriteId !== id)
        : [id, ...current]
      saveFavorites(next)
      window.dispatchEvent(new Event('favorites-change'))
    },
    [publishedIds],
  )
}

function useRecent(): RecentKnowledge[] {
  const publishedIds = usePublishedIds()
  const [recent, setRecent] = useState(() => readRecent(publishedIds))
  useEffect(() => {
    const update = () => setRecent(readRecent(publishedIds))
    window.addEventListener('recent-change', update)
    window.addEventListener('storage', update)
    return () => {
      window.removeEventListener('recent-change', update)
      window.removeEventListener('storage', update)
    }
  }, [publishedIds])
  return recent
}

function useRecordRecent(publishedIds: Set<string>) {
  return useCallback(
    (id: string) => {
      if (!publishedIds.has(id)) return
      const current = readRecent(publishedIds)
      const next = [
        { id, visitedAt: new Date().toISOString() },
        ...current.filter((entry) => entry.id !== id),
      ].slice(0, 10)
      saveRecent(next)
      window.dispatchEvent(new Event('recent-change'))
    },
    [publishedIds],
  )
}


function highlightText(text: string, query: string): ReactNode {
  const trimmedQuery = query.trim()
  if (!trimmedQuery) return text

  const escapedQuery = trimmedQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = text.split(new RegExp(`(${escapedQuery})`, 'gi'))

  return parts.map((part, index) =>
    part.toLocaleLowerCase() === trimmedQuery.toLocaleLowerCase() ? (
      <mark className="hit" key={`${part}-${index}`}>
        {part}
      </mark>
    ) : (
      part
    ),
  )
}
