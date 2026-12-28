import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Category } from '../types/catalog'

interface BreadcrumbsProps {
  current: string
  category?: Category
}

export default function Breadcrumbs({ current, category }: BreadcrumbsProps) {
  return (
    <nav className="crumb" aria-label="面包屑">
      <Link to="/">首页</Link>
      <ChevronRight className="crumb-chevron" size={13} aria-hidden="true" />
      {category ? (
        <>
          <Link to="/categories">知识分类</Link>
          <ChevronRight className="crumb-chevron" size={13} aria-hidden="true" />
          <Link to={`/category/${category.id}`}>{category.name}</Link>
          <ChevronRight className="crumb-chevron" size={13} aria-hidden="true" />
        </>
      ) : null}
      <span className="cur">{current}</span>
    </nav>
  )
}
