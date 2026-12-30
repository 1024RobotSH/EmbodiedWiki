import { expect, test } from '@playwright/test'

const HOME_TITLE = '具知 Embodied Wiki · 具身智能通识百科'

test('首页 → 文章（含图解）→ 返回，标题与图解正确恢复', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(HOME_TITLE)

  await page.locator('a.item-card').first().click()
  await expect(page).toHaveURL(/\/knowledge\/[\w-]+\/?$/)
  await expect(page.locator('h1.article-title')).toBeVisible()
  await expect(page).not.toHaveTitle(HOME_TITLE)

  // 图解按文章 id 动态加载；占位与 SVG 都必须出现，图注不为空。
  await expect(page.locator('.article-diagram svg')).toBeVisible({ timeout: 10_000 })
  await expect(page.locator('.article-diagram figcaption')).not.toBeEmpty()

  await page.goBack()
  await expect(page).toHaveURL(/\/$/)
  await expect(page).toHaveTitle(HOME_TITLE)
})

test('导航搜索：输入关键词出现建议并可进入文章', async ({ page }) => {
  await page.goto('/')
  const input = page.locator('.nav-search input')
  await input.click()
  await input.fill('PID')

  const option = page.locator('#search-suggestions .dropdown-item[role="option"]').first()
  await expect(option).toBeVisible({ timeout: 10_000 })
  await option.click()
  await expect(page).toHaveURL(/\/knowledge\//)
  await expect(page.locator('h1.article-title')).toBeVisible()
})

test('搜索页可直接带着关键词打开并出结果', async ({ page }) => {
  await page.goto('/search?q=PID')
  await expect(page).toHaveTitle(/^搜索 · 具知 Embodied Wiki$/)
  await expect(page.locator('.result-card').first()).toBeVisible({ timeout: 10_000 })
  await expect(page.locator('.result-meta')).toContainText('匹配')
})

test('未知路由显示 404 页并更新标题', async ({ page }) => {
  await page.goto('/no-such-page')
  await expect(page.locator('h1')).toContainText('这个页面不存在')
  await expect(page).toHaveTitle('页面未找到 · 具知 Embodied Wiki')

  await page.goto('/categories')
  await expect(page.locator('h1')).toContainText('知识分类')
  await expect(page).toHaveTitle('知识分类 · 具知 Embodied Wiki')
})

test('领域页头部：难度统计、分布条与「从这里开始」链接可用', async ({ page }) => {
  await page.goto('/category/mathematics')
  await expect(page).toHaveTitle('数学基础 · 知识分类 · 具知 Embodied Wiki')
  await expect(page.locator('.cat-facts-stats .cat-fact')).toHaveCount(4)
  await expect(page.locator('.cat-facts-bar')).toHaveAttribute('aria-label', /难度分布：入门 10 篇，进阶 7 篇/)

  const start = page.locator('a.cat-start')
  await expect(start).toContainText('从这里开始')
  await expect(start).toContainText('向量')
  await start.click()
  await expect(page).toHaveURL(/\/knowledge\/vector\/?$/)
  await expect(page.locator('h1.article-title')).toBeVisible()
})
