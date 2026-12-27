# 具知 Embodied Wiki

面向机器人与具身智能初学者的通识百科。V1.0 规划 12 个知识领域和 60 个核心知识点。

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
- `content/`：按领域目录存放 Markdown 文章及 YAML Frontmatter；目前包括 12 篇已发布样板文章和 48 个草稿目录。
- `design/`：视觉设计指南、设计 Token 和交互原型。
- `docs/`：产品需求与知识内容规范。
- `prototype/`：设计评审用的静态原型入口。
- `public/`：静态资源。

`content/` 是知识条目的单一事实来源。已发布文章需在 Frontmatter 中列出至少一条真实可查的参考资料；开发和构建前会校验 Frontmatter、目录/ID、关联知识点、发布状态、参考资料字段及首批文章结构，并生成不提交到 Git 的搜索目录索引。运行时按需加载已发布文章 Markdown。

```bash
npm run content:check
```
