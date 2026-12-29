# 具知 Embodied Wiki

面向机器人与具身智能初学者的通识百科。覆盖 12 个知识领域、121 个核心知识点，121 篇白话科普文章已全部发布。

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
```

生产构建输出到 `dist/`。推送到 `main` 会触发 `.github/workflows/deploy.yml`，构建后发布到 GitHub Pages。仓库需在 Settings → Pages 中选择 GitHub Actions 作为部署源；项目站地址为 `https://1024robotsh.github.io/EmbodiedWiki/`。

## 目录结构

- `src/`：React + TypeScript 页面、组件、路由和本地存储逻辑。
- `content/`：按领域目录存放 Markdown 文章及 YAML Frontmatter；12 个领域共 121 个知识点，文章已全部发布。
- `design/`：视觉设计指南、设计 Token 和交互原型。
- `docs/`：产品需求与知识内容规范。
- `public/`：静态资源（`favicon.svg`、`robots.txt`）；知识配图按 PRD 约定存放于 `public/images/<category-id>/`，当前尚无配图。

## 参与贡献与许可

贡献知识文章或代码前请先阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。知识内容与文档采用 CC BY-SA 4.0，源代码采用 MIT，详见 [LICENSE](LICENSE)。

`content/` 是知识条目的单一事实来源。文章采用双层结构：正文为「一句话认识 / 通俗解释 / 生活中的例子」三节白话科普（合计 ≤ 450 字、不出现公式，核心术语与关键结论按规范加粗，每篇 3~5 处），公式与原理集中在折叠的「进阶」小节。已发布文章需在 Frontmatter 中列出至少一条真实可查的参考资料；开发和构建前会校验 Frontmatter、目录/ID、关联知识点、发布状态、参考资料字段及上述双层结构（正文三节缺失或正文含公式即报错），并生成不提交到 Git 的搜索目录索引（`src/data/generated-catalog.json`）。构建时会把已发布文章正文同步到 `src/data/articles/`（同样不提交），运行时按需加载其中的 Markdown，草稿正文不会进入生产产物；同时生成 `public/sitemap.xml`（不提交，随构建产出发布）。站点地址统一配置在 `scripts/site-config.mjs`（含类型声明 `site-config.d.mts`），`vite.config.ts` 与内容脚本共用该配置。

机制原理图解采用内联自制 SVG，注册在 `src/data/diagrams/`（`<id>.svg` + `registry.json` 图注）；已注册文章的插图会自动出现在「通俗解释」小节之后，前端（Vite `?raw` 导入）与预渲染脚本共用同一份文件。首批试点为 PID 与 SLAM 两篇，后续按领域分批扩展。

行文口吻遵循 `docs/知识内容规范文档 V1.0.md` §6.6：默认第二人称「你」带入场景，允许一句成段与短句，句长必须交替；每篇至少给出一个数字、一个真实场景和一个「坑」；不使用「值得注意的是」「综上所述」「赋能」「范式」等套话，也不得以口语化为由删掉参数、单位与适用条件。目前文风样板为 `pid`、`quaternion`、`slam`，`01-mathematics` 12 篇、`02-mechanics` 12 篇、`03-embedded` 9 篇、`04-motors` 9 篇、`05-sensors` 10 篇、`06-perception` 10 篇、`07-navigation` 9 篇、`08-control` 11 篇、`09-ai` 10 篇、`10-foundation-models` 11 篇已完成整批改写（累计 103 篇），其余条目按领域分批推进。

`npm run build` 最后一步由 `scripts/prerender.mjs` 把每篇已发布文章预渲染为 `dist/knowledge/<id>/index.html` 静态页（含标题、description、OG 标签、canonical 与 JSON-LD 正文），搜索引擎和分享爬虫无需执行 JS 即可读取内容；浏览器加载后 React 会用完整交互页面替换静态内容。未预渲染的路由（如收藏页）仍由 `404.html` 回跳脚本接管。

单独校验内容（不构建）时运行：

```bash
npm run content:check
```
