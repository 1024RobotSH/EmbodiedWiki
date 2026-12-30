import { defineConfig } from '@playwright/test'

// 冒烟测试跑在真实构建产物上（vite preview），覆盖 SPA 路由、按需加载的文章与图解。
// 本地优先使用已装好的 Chrome（channel: chrome），CI 上安装 Playwright 自带的 chromium，避免依赖具体发行版。
export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    channel: process.env.PLAYWRIGHT_CHANNEL ?? (process.env.CI ? undefined : 'chrome'),
    headless: true,
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
