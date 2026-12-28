import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DIFFICULTY_LABELS } from '../lib/labels'
import type { Category, KnowledgeItem } from '../types/catalog'

interface HeroVisualProps {
  items: KnowledgeItem[]
  categories: Category[]
}

function pickIndex(length: number, exclude?: number): number {
  if (length <= 1) return 0
  let next = Math.floor(Math.random() * length)
  while (next === exclude) next = Math.floor(Math.random() * length)
  return next
}

export default function HeroVisual({ items, categories }: HeroVisualProps) {
  const pool = items.filter((item) => item.published && item.summary)
  const [index, setIndex] = useState(() => pickIndex(pool.length))
  if (pool.length === 0) return null
  const item = pool[Math.min(index, pool.length - 1)]
  const category = categories.find((entry) => entry.id === item.category)

  return (
    <div className="hero-visual">
      <svg
        className="hero-pipeline"
        viewBox="0 0 560 250"
        role="img"
        aria-label="具身智能闭环示意：感知、决策、执行三个环节首尾相连"
      >
        <defs>
          <linearGradient id="hero-line" gradientUnits="userSpaceOnUse" x1="136" y1="0" x2="404" y2="0">
            <stop offset="0" stopColor="#4558e8" />
            <stop offset="1" stopColor="#7356e6" />
          </linearGradient>
          <linearGradient id="hero-node" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f7f9ff" />
            <stop offset="1" stopColor="#e9effc" />
          </linearGradient>
          <marker
            id="hero-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10 z" fill="#7356e6" />
          </marker>
        </defs>

        <g fontSize="12" fontWeight="500" fill="#161d2e">
          <text x="18" y="16" fontSize="11" fill="#4558e8" fontWeight="500">
            感知 · Perception
          </text>
          <rect x="18" y="26" width="118" height="40" rx="12" fill="url(#hero-node)" stroke="#c9d4f5" />
          <circle cx="40" cy="46" r="8" fill="none" stroke="#4558e8" strokeWidth="2" />
          <circle cx="40" cy="46" r="3" fill="#4558e8" />
          <text x="56" y="43">相机</text>
          <text x="56" y="57" fontSize="10" fill="#7c879d" fontWeight="400">
            Camera
          </text>
          <rect x="18" y="80" width="118" height="40" rx="12" fill="url(#hero-node)" stroke="#c9d4f5" />
          <path d="M34 108 l6-14 6 14" fill="none" stroke="#4558e8" strokeWidth="2" strokeLinejoin="round" />
          <text x="56" y="97">LiDAR</text>
          <text x="56" y="111" fontSize="10" fill="#7c879d" fontWeight="400">
            激光雷达
          </text>
          <rect x="18" y="134" width="118" height="40" rx="12" fill="url(#hero-node)" stroke="#c9d4f5" />
          <rect x="32" y="146" width="16" height="16" rx="4" fill="none" stroke="#4558e8" strokeWidth="2" />
          <text x="56" y="151">IMU</text>
          <text x="56" y="165" fontSize="10" fill="#7c879d" fontWeight="400">
            惯性测量
          </text>
        </g>

        <g>
          <text x="222" y="16" fontSize="11" fill="#4558e8" fontWeight="500" textAnchor="middle">
            决策 · Planning
          </text>
          <rect x="160" y="52" width="124" height="120" rx="16" fill="url(#hero-node)" stroke="#c9d4f5" />
          <rect x="196" y="72" width="52" height="38" rx="10" fill="#e6eaff" stroke="#4558e8" strokeWidth="1.5" />
          <path
            d="M204 91 h10 l4-8 6 16 4-8 h8"
            fill="none"
            stroke="#4558e8"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <text x="222" y="132" fontSize="13" fontWeight="700" fill="#161d2e" textAnchor="middle">
            大模型 · 规划
          </text>
          <text x="222" y="150" fontSize="10" fill="#7c879d" textAnchor="middle">
            VLA / MPC / 路径搜索
          </text>
        </g>

        <g>
          <text x="470" y="16" fontSize="11" fill="#4558e8" fontWeight="500" textAnchor="middle">
            执行 · Action
          </text>
          <rect x="404" y="52" width="132" height="120" rx="16" fill="url(#hero-node)" stroke="#c9d4f5" />
          <path
            d="M430 138 l0-26 16-18 20 6"
            fill="none"
            stroke="#4558e8"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="430" cy="138" r="6" fill="#e6eaff" stroke="#4558e8" strokeWidth="2" />
          <circle cx="466" cy="100" r="5" fill="#7356e6" />
          <rect x="480" y="118" width="40" height="26" rx="8" fill="#e6eaff" stroke="#4558e8" strokeWidth="1.5" />
          <text x="470" y="162" fontSize="13" fontWeight="700" fill="#161d2e" textAnchor="middle">
            机械臂 / 底盘
          </text>
        </g>

        <g fill="none" stroke="url(#hero-line)" strokeWidth="2">
          <path className="hero-flow" d="M136 46 C 154 46, 146 76, 158 82" markerEnd="url(#hero-arrow)" />
          <path className="hero-flow" d="M136 100 C 154 100, 146 108, 158 110" markerEnd="url(#hero-arrow)" />
          <path className="hero-flow" d="M136 154 C 154 154, 146 130, 158 126" markerEnd="url(#hero-arrow)" />
          <path className="hero-flow" d="M284 104 C 320 104, 360 104, 398 104" markerEnd="url(#hero-arrow)" />
        </g>

        <path
          className="hero-flow-loop"
          d="M470 172 C 470 226, 330 236, 222 236 C 120 236, 77 220, 77 178"
          fill="none"
          stroke="#b8a6f0"
          strokeWidth="1.8"
          strokeDasharray="3 5"
          markerEnd="url(#hero-arrow)"
        />
        <text x="278" y="228" fontSize="10" fill="#7c879d" textAnchor="middle">
          状态反馈 · 闭环
        </text>
      </svg>

      <div className="hero-capsule" aria-live="polite">
        <div className="capsule-tags">
          {category && <span className="tag tag-brand">{category.name}</span>}
          <span className={`tag ${item.difficulty === 'beginner' ? 'tag-green' : 'tag-warm'}`}>
            {DIFFICULTY_LABELS[item.difficulty] || item.difficulty}
          </span>
        </div>
        <div className="capsule-title">
          {item.title}
          <em>{item.abbreviation || item.english}</em>
        </div>
        <p className="capsule-line">{item.summary}</p>
        <div className="capsule-actions">
          <button
            className="btn btn-soft"
            type="button"
            onClick={() => setIndex((prev) => pickIndex(pool.length, prev))}
          >
            换一个
          </button>
          <Link className="btn btn-primary" to={`/knowledge/${item.id}`}>
            直接阅读 →
          </Link>
        </div>
      </div>
    </div>
  )
}
