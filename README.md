# 具知 Embodied Wiki

面向机器人与具身智能初学者的通识百科。覆盖 14 个知识领域（含 2026-12-30 新增的「具身数据」与「人机交互」）、249 个核心知识点，249 篇白话科普文章与 249 张内联 SVG 原理图解已全部发布。

## 本地开发

```bash
npm ci
npm run dev
```

## 校验与构建

```bash
npm run typecheck
npm run lint
npm run build
npm run smoke     # 构建后用 Playwright 跑 5 条冒烟：首页→文章（含图解）→返回、导航搜索、搜索页、404 与标题、领域页头部难度统计
```

生产构建输出到 `dist/`。推送到 `main` 会触发 `.github/workflows/deploy.yml`，依次执行 `npm ci`、`npm run lint`、`npm run build`（含内容校验、图解校验、预渲染 249 篇文章与 14 个领域页、生成 404 回退页），再上传工件并发布到 GitHub Pages；最新部署状态可在仓库 Actions 页面查看（2026-12-30 提交 `b8ed57e` 的部署运行已成功）。仓库需在 Settings → Pages 中选择 GitHub Actions 作为部署源；项目站地址为 `https://1024robotsh.github.io/EmbodiedWiki/`。PR 会触发 `.github/workflows/ci.yml`（内容校验、图解校验、类型检查、lint、构建与冒烟测试）。

## 目录结构

- `src/`：React + TypeScript 页面、组件、路由和本地存储逻辑。
- `content/`：按领域目录存放 Markdown 文章及 YAML Frontmatter；14 个领域共 249 个知识点，文章已全部发布。
- `design/`：视觉设计指南、设计 Token 和交互原型（`assets/design-tokens.css` 同时被产品样式引用；`assets/design-studio.css` 只服务评审预览页，不进应用产物）。
- `docs/`：产品需求与知识内容规范。
- `public/`：静态资源（`favicon.svg`、`robots.txt`、构建生成的 `sitemap.xml`）；知识配图目前以内联 SVG 机制图解为主，见下段。
- `tests/` + `playwright.config.ts`：Playwright 冒烟测试，跑在 `vite preview` 起的构建产物上；本地默认用已安装的 Chrome（`PLAYWRIGHT_CHANNEL` 可覆盖），CI 用 Playwright 自带 chromium。

## 参与贡献与许可

贡献知识文章或代码前请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。知识内容与文档采用 CC BY-SA 4.0，源代码采用 MIT，详见 [LICENSE](LICENSE)。

`content/` 是知识条目的单一事实来源。文章采用双层结构：正文为「一句话认识 / 通俗解释 / 生活中的例子」三节白话科普（合计 ≤ 450 字、不出现公式，核心术语与关键结论按规范加粗，每篇 3~5 处），公式与原理集中在折叠的「进阶」小节。已发布文章需在 Frontmatter 中列出至少一条真实可查的参考资料；开发和构建前会校验 Frontmatter、目录/ID、关联知识点、发布状态、参考资料字段及上述双层结构（正文三节缺失或正文含公式即报错），并生成不提交到 Git 的搜索目录索引（`src/data/generated-catalog.json`）。构建时会把已发布文章正文同步到 `src/data/articles/`（同样不提交），运行时按需加载其中的 Markdown，草稿正文不会进入生产产物；同时生成 `public/sitemap.xml`（不提交，随构建产出发布）。站点地址统一配置在 `scripts/site-config.mjs`（含类型声明 `site-config.d.mts`），`vite.config.ts` 与内容脚本共用该配置。

机制原理图解采用内联自制 SVG，注册在 `src/data/diagrams/`（`<id>.svg` + `registry.json` 图注）；已注册文章的插图会自动出现在「通俗解释」小节之后，前端与预渲染脚本共用同一份文件。目前 **249 张全覆盖**（249 篇已发布文章篇篇有图，覆盖 14 个领域配色，分 11 种版面：流程、闭环、时间轴、网格、竖排步骤、剖视、双栏、对照表、分层、全宽分层、坐标曲线与数据图表；其中 15 张为坐标曲线 / 数据图表版面，含按公式算出的数据驱动专属图；4 张带 CSS 动效，4 张剖视图 `kind=cutaway`）；204 张生成图带 `data-layout` 标注，`diagram:check` 除几何自检外还设版面占比闸门（单一版面 >35% 警告、>50% 报错，当前最大版面 flow 29%）；2026-12-30 统一重排 19 张 `columns` / `table` 对比图的内边距与行距，并将 9 张 `table` 图列内文字改为居中；前端按文章 id 动态加载对应 SVG，不再把全部图解打进文章页主包。

数学公式由 KaTeX 渲染，依赖固定为 `katex 0.16.47`（与 `rehype-katex 7.0.1` 配套，全站单一版本；升级 KaTeX 须确认 CSS 与渲染结构同步，避免类名错配导致公式断行或重叠）。独立公式须独占行并以「`$$` / 公式 / `$$`」三行块书写，单行 `$$...$$` 会被 remark-math 当作行内数学；行内公式避免使用 `\frac`、`\sum` 等重结构，长公式请改为独立公式块。

行文口吻遵循 `docs/知识内容规范文档 V1.0.md` §6.6：默认第二人称「你」带入场景，允许一句成段与短句，句长必须交替；每篇至少给出一个数字、一个真实场景和一个「坑」；不使用「值得注意的是」「综上所述」「赋能」「范式」等套话，也不得以口语化为由删掉参数、单位与适用条件。目前文风样板为 `pid`、`quaternion`、`slam`，14 个领域的 249 篇正文已**全部完成**口语化改写。

`npm run build` 末尾由 `scripts/prerender.mjs` 把全部已发布文章（`dist/knowledge/<id>/index.html`）、首页（`dist/index.html`）、`/categories`、``/all` 与 14 个领域页（`dist/category/<id>/index.html`）预渲染为静态页，各自带独立的标题、description、OG 标签、canonical 与 JSON-LD，搜索引擎和分享爬虫无需执行 JS 即可读取内容；浏览器加载后 React 会用完整交互页面替换静态内容。未预渲染的路由（搜索、收藏、待发布占位页）仍由 `404.html` 回跳脚本接管（回退页只保留空挂载点，不携带首页静态内容）。

单独校验内容（不构建）时运行：

```bash
npm run content:check        # 结构、元数据、KaTeX 公式、站内链接、图片路径（error）；加粗、字数、套话（warn）
npm run diagram:check        # 内联 SVG 图解版面与登记校验
npm run links:check          # 参考资料 URL 在线可达性（需联网；带浏览器 UA，403/429 单列为「需人工复核」，404/超时才判失效）
npm run traceability:check   # 生成 docs/待溯源参数清单.md
npm run clean                # 清理 dist 与生成物（索引、正文副本、sitemap），下次 dev/build 自动重建
```

## 审校状态与勘误

249 篇正文中，首批 121 篇已完成 AI 自检、构建期校验与参数溯源核对（12 章 / 171 条正文参数断言全部核对，累计修正 17 项确定性问题），2026-12-30 新增的 112 篇（含具身数据、人机交互两个新领域）已完成构建期自动校验（`content:check` 零 warning），逐篇审核记录与人工技术终审待补；整体**人工技术终审尚未完成**，站点页脚与文章末尾均有公开披露。不具备领域背景时，可用 `npm run traceability:check` 生成 `docs/待溯源参数清单.md`，把「判断技术对错」降维为「核对数字与参数能否在参考资料中找到依据」，首批核对结果见 [参数溯源核对记录 V1.0](docs/参数溯源核对记录%20V1.0.md)，参与方式见 [CONTRIBUTING.md](CONTRIBUTING.md)。发现错误欢迎通过 GitHub Issues 以「内容勘误：」为题提交。
