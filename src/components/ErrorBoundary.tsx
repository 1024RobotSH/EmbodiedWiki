import { Component, type ErrorInfo, type ReactNode } from 'react'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

// 渲染异常兜底：Markdown / KaTeX / 图解渲染出错时不至于整页白屏。
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('页面渲染出错：', error, info.componentStack)
  }

  render(): ReactNode {
    if (!this.state.error) return this.props.children

    return (
      <div className="wrap">
        <section className="state-box" role="alert">
          <div className="state-code">!</div>
          <h1 className="nowrap">页面出了点问题</h1>
          <p>很抱歉，当前页面渲染失败。可以刷新重试，或先回到首页继续浏览。</p>
          <div className="state-actions">
            <button className="btn btn-primary" type="button" onClick={() => window.location.reload()}>
              刷新页面
            </button>
            <a className="btn btn-soft" href={import.meta.env.BASE_URL}>
              返回首页
            </a>
          </div>
        </section>
      </div>
    )
  }
}
