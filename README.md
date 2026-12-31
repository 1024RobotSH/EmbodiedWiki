# 具知 Embodied Wiki

面向机器人与具身智能初学者的通识百科：**14 个知识领域、249 个核心知识点**。每篇都是「一句话认识 / 通俗解释 / 生活中的例子」三节白话 + 折叠「进阶」的双层结构，配 1 张内联 SVG 机制图解与 2 道自测题。

- 线上站点：<https://1024robotsh.github.io/EmbodiedWiki/>
- 知识体系与写作规范：[知识内容规范文档 V1.0](docs/知识内容规范文档%20V1.0.md)
- 产品需求：[PRD V1.0](docs/具知%20Embodied%20Wiki%20PRD%20V1.0.md)

## 核心能力

| 模块 | 说明 |
|---|---|
| 内容 | 249 篇 Markdown 文章，Frontmatter 含中英文名、缩写、领域、难度、关联与参考资料；正文 ≤ 450 字且不写公式；每篇 2 道自测题（全站 498 道） |
| 图解 | 249 张内联 SVG（230 张模板生成 + 19 张手工精修；模板在用 24 个 / 定义 26 个，按主题变体绘制），「图形讲因果、文字退到图注」，按文章 id 动态加载 |
| 检索 | Fuse.js 模糊搜索（标题 / 英文 / 缩写 / 关键词 / 摘要），导航下拉建议 + `/search` 页，按需加载 |
| 阅读 | KaTeX 0.16.47 公式、GFM、延伸阅读（标签仅显示标题）、参考资料、自测题（问题一行、答案另起一行加粗） |
| 个性化 | 收藏与最近浏览，仅存 `localStorage`，无需登录 |
| SEO | 249 篇文章页、首页、`/categories`、`/all` 与 14 个领域页预渲染为静态 HTML（title / description / canonical / OG / JSON-LD），其余路由由 `404.html` 回跳 |
| 质量保障 | 内容与图解双校验、TypeScript、oxlint、Playwright 冒烟 5 条，GitHub Actions CI + Pages 部署 |

## 本地开发

```bash
npm ci
npm run dev
```

## 构建与校验

```bash
npm run build          # 内容校验 → 图解校验 → tsc + vite build → 预渲染 249 篇 → 404
npm run preview        # 预览构建产物
npm run typecheck
npm run lint
npm run smoke          # 构建后跑 Playwright 冒烟（本地默认用已装 Chrome）

npm run content:check      # 文章结构、Frontmatter、KaTeX、站内链接
npm run diagram:check      # 图解版面、占比闸门与文字密度
npm run links:check        # 参考资料 URL 可达性（需联网）
npm run traceability:check # 生成 docs/待溯源参数清单.md
npm run clean              # 清理 dist 与生成物（下次 dev/build 自动重建）
```

推送到 `main` 触发 `.github/workflows/deploy.yml`（lint → build → 上传 `dist` → GitHub Pages），PR 触发 `ci.yml`（内容校验、图解校验、类型检查、lint、构建、冒烟）。站点地址只在 `scripts/site-config.mjs` 一处配置。

## 目录结构

```
content/            249 篇文章（14 个领域目录），唯一事实来源
src/                React 19 + TypeScript + Vite 8 前端（路由、组件、搜索、本地存储）
src/data/diagrams/  249 张内联 SVG + registry.json（kind / alt / caption）
scripts/            构建与校验脚本；diagram-kit/ 为图解批量重绘工具链
design/             视觉设计稿、设计 Token 与 40 个 Figma SVG 组件
docs/               PRD、知识内容规范、审核记录与参数溯源记录
public/             favicon.svg、robots.txt（sitemap.xml 由构建生成）
tests/              Playwright 冒烟测试
```

## 内容与图解约定

- **写作**：第二人称「你」、句长交替、每篇至少一个数字、一个真实场景和一个「坑」，禁用套话；见规范 §6.6，样板 `pid`、`quaternion`、`slam`。
- **公式**：独立公式写成 `$$` / 公式 / `$$` 三行块，行内避免 `\frac`、`\sum`；搜索索引、正文副本与 `sitemap.xml` 均为构建生成物，不入库。
- **图解**：遮住文字仍应看出机制；图内只留 ≤9 字结构标签与真实参数，解释写进 `registry.json` 的 `caption`；单一版面占比 ≤ 35%、图内总字数 ≤ 195。
- **改图**：跑 `node scripts/diagram-kit/generate.mjs`；手工样本放 `samples/` 并在 `mapping.mjs` 标 `__SAMPLE__`，直接手改 `src/data/diagrams/*.svg` 会被覆盖。
- **贡献流程**：见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 近期更新

- **2026-12-31 图解语义重画**：`waveform` / `scene` / `mechanism` / `compare` / `distribution` / `curve` / `map` / `quadrant` / `timeline` / `quantize` / `trajectory` 等模板按主题变体绘制，新增 `vector` 模板；修正事件相机事件点画反、代价地图缺膨胀梯度、卡尔曼先验 / 观测 / 后验错位等语义错配；`iconForText` 改为按语义选图元并新增 7 个图标。
- **2026-12-31 图注与可访问性**：230 条模板图 `alt` 按新映射重新生成并同步 SVG `aria-label`，`caption` 逐条核对。
- **2026-12-31 排版与交互**：统一卡片 / 折叠区 / 侧栏 / 知识卡上下留白，删除 `app.css` 重复导航样式块；「延伸阅读」已发布标签去掉「→」，仅保留标题。
- **2026-12-31 内容与仓库**：`vector` 重写「一句话认识」「通俗解释」；清理构建产物与测试残留（约 13 MB），工作区约 5.5 MB，均可由 `npm run dev/build/clean` 重建。
- **2026-12-30 体系扩充**：知识体系扩至 14 个领域 249 个知识点，全站 249 张图解、498 道自测题，公式统一 KaTeX 0.16.47。

## 审校与许可

首批 121 篇已完成 AI 自检与参数溯源核对（12 章 / 171 条，修正 17 项），新增 128 篇通过构建期校验；**人工技术终审尚未完成**，站点页脚与文末已公开披露，欢迎以「内容勘误：…」为题提 Issue。

知识内容与文档采用 CC BY-SA 4.0，代码采用 MIT，详见 [LICENSE](LICENSE)。
