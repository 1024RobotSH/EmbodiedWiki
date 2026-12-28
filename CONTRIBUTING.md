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
- 必须包含三个必需章节：`## 一句话认识`、`## 通俗解释`、`## 机器人中的应用`。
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
```

- PR 会自动触发 `.github/workflows/ci.yml` 执行以上四步，全部通过才可合并。
- 站点地址（域名与 base 路径）只在 `scripts/site-config.mjs` 配置一处，
  `vite.config.ts`、sitemap 与预渲染均从该文件读取。

## 许可

贡献即表示同意：代码按 MIT、内容与文档按 CC BY-SA 4.0 授权（见 `LICENSE`）。
