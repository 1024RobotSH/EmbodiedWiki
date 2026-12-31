# 参与贡献

欢迎为「具知 Embodied Wiki」贡献知识文章或改进代码。贡献前请先阅读：

- 产品需求：`docs/具知 Embodied Wiki PRD V1.0.md`
- 写作规范：`docs/知识内容规范文档 V1.0.md`
- 审核流程：`docs/内容审核记录 V1.0.md`

## 环境准备

```bash
npm ci
npm run dev        # 本地预览（自动先执行内容校验与索引生成）
```

## 贡献知识文章

`content/` 是知识条目的单一事实来源。所有约束由 `scripts/build-content.mjs`
在 dev / build / `npm run content:check` 时强制校验，违反任何一条都会构建失败。

### 文件位置与 ID

- 路径必须为 `content/<领域目录>/<id>.md`（如 `content/08-control/pid.md`），
  领域目录见 `src/data/categories.json`。
- `id` 只允许小写字母、数字和连字符（kebab-case），全局唯一。
- 领域和知识点总量需与 `src/data/categories.json` 中各领域的 `knowledgeIds` 一致。

### Frontmatter 必填字段

| 字段 | 要求 |
| --- | --- |
| `id` / `title` / `english` / `category` / `type` / `difficulty` / `summary` / `status` / `updatedAt` | 非空字符串 |
| `abbreviation` | 字符串，无缩写时写 `""` |
| `keywords` | 非空字符串数组 |
| `related` | 知识点 ID 数组，不得包含自身，ID 必须已存在于目录 |
| `sources` | 数组；`published` 状态至少 1 条，每条须有 `title` 和 http(s) `url`，可选 `publisher`（字符串）、`year`（整数） |
| `type` | `basic-concept` \| `algorithm` \| `technology` \| `hardware` \| `framework` \| `platform` |
| `difficulty` | `beginner` \| `intermediate` \| `advanced` |
| `status` | `draft` \| `reviewing` \| `reviewed` \| `published` |
| `updatedAt` | 真实日期，`YYYY-MM-DD` |

### 正文结构（published 文章）

- 正文必须直接以 `## ` 分节开始，第一个标题前不能有内容（渲染时会被丢弃，校验会报错）。
- 必须包含三个必需章节：`## 一句话认识`、`## 通俗解释`、`## 生活中的例子`；公式与原理放在折叠的 `## 进阶` 小节，延伸阅读放在 `## 延伸阅读`。
- 支持 GFM 表格与 `$...$` / `$$...$$` 数学公式（KaTeX 渲染）。
- 站内跳转使用绝对路径链接 `/knowledge/<id>`，会自动渲染为 SPA 路由。
- 配图放在 `public/images/<category-id>/`（见 PRD Q08），Markdown 中以
  `import.meta.env.BASE_URL` 拼接的相对站点根路径引用。

### 状态流转

`draft → reviewing → reviewed → published`。推进到 `published` 前需按
`docs/内容审核记录 V1.0.md` 完成审核登记，并确认参考资料真实可查。
`published` 文章的正文会被构建设入站点（`src/data/articles/`，不提交 Git）；
非 `published` 内容不会进入生产产物。

## 贡献代码

- 提交前本地跑全部门禁：

```bash
npm run content:check
npm run typecheck
npm run lint
npm run build
npm run smoke
```

- PR 会自动触发 `.github/workflows/ci.yml` 执行内容校验、图解校验、类型检查、lint、构建与 Playwright 冒烟，全部通过才可合并；推送到 `main` 会触发 `.github/workflows/deploy.yml` 执行 lint、构建并部署到 GitHub Pages。
- 站点地址（域名与 base 路径）只在 `scripts/site-config.mjs` 配置一处，
  `vite.config.ts`、sitemap 与预渲染均从该文件读取。

## 内容质量与技术审校

当前 249 篇文章已完成 AI 自检与构建期校验，但**人工技术终审尚未完成**，站点页脚与每篇文章末尾已作公开披露。若你不具备领域背景，也可以通过以下可机械核对的方式参与降风险：

```bash
npm run content:check        # 结构 / 元数据 / KaTeX 公式 / 站内链接 / 图片路径（error），加粗与套话（warn）
npm run diagram:check        # 内联 SVG 图解版面与登记校验
npm run links:check          # 参考资料 URL 在线可达性（403/429 记为「需人工复核」，404/超时才判失效）
npm run traceability:check   # 生成 docs/待溯源参数清单.md，逐条核对数字与参数出处
npm run smoke                # 构建后跑 Playwright 冒烟（首页→文章→返回、导航搜索、搜索页、404 与标题）
npm run clean                # 清理 dist 与生成物（索引、正文副本、sitemap），下次 dev/build 自动重建
```

### 图解批量重绘工具链

249 张内联 SVG 图解中，230 张由模板 + 逐图语义映射生成，19 张为手工精修样本，工具链收在 `scripts/diagram-kit/`（不参与构建，仅维护图解时使用）：

```bash
node scripts/diagram-kit/generate.mjs        # 按 mapping.mjs 重生成全部图解并跑严格布局审计
node scripts/diagram-kit/audit.mjs           # 单独跑严格布局审计（遮挡 / 压线 / 越界 / 间距）
node scripts/diagram-kit/audit-v2.mjs        # 复审箭头连通、悬空端点、等距与结构同质化
node scripts/diagram-kit/probe-fallback.mjs  # 检测模板兜底文案是否被命中（应恒为 0）
```

- `templates.mjs`：24 个在用图形化模板（共定义 26 个，`matrix` / `network` 暂未使用）与按主题的几何变体；`mapping.mjs`：249 张图的模板 / 标签 / 参数 / 补充语义 / 变体；`common.mjs`：基础图元与图标库；`samples/`：手工精修样本；`inventory.json`：标题、分类、图注来源。
- 注意：`generate.mjs` 会**覆盖** `src/data/diagrams/*.svg`，手改过某张图请同时落到 `samples/` 并在 `mapping.mjs` 标为 `__SAMPLE__`，否则会被覆盖。

### 审校认领（按领域）

1. 在 `docs/内容审核记录 V1.0.md` 中认领一个领域，逐篇核对 **B 项（技术准确性：定义、原理、公式、术语、参数、单位、无编造）**；
2. 不具备专业背景时，把「判断对错」降维为「查出处」：对照 `docs/待溯源参数清单.md` 与每篇 `sources`，先做算术/量纲自洽核对，再确认具体数值、单位、参数是否有依据；`docs/待溯源参数清单.md` 的 **12 章 / 171 条已分 12 批全量核对完毕**，累计直接修正 17 项确定性问题，另留 30 余处「待专家确认 / 表述建议」未擅改正文，逐批明细见 `docs/参数溯源核对记录 V1.0.md`；
3. 有出处 → 在审核记录中标记「已溯源 / 已审校」；找不到出处 → 删掉具体数字、改为定性表述或标注「工程示例值」，并将文章退回 `draft` 修正后重新发布；
4. 不要把 AI 自检或自动脚本通过记为人工审核「通过」。

### 提交勘误

读者和贡献者可通过 GitHub Issues 提交勘误，标题格式：`内容勘误：<知识点名称>`，请写明原文位置、问题与参考依据。维护者核实后回写审核记录并修正文章。

## 许可

贡献即表示同意：代码按 MIT、内容与文档按 CC BY-SA 4.0 授权（见 `LICENSE`）。
