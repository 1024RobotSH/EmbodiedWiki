window.FIGMA_MANIFEST = {
  "version": "1.0",
  "source": "design/EmbodiedWiki-UI-Design.html",
  "groups": [
    {
      "id": "Foundations",
      "label": "00 · 设计基础 Tokens",
      "desc": "色板、渐变、字号、圆角与间距阴影"
    },
    {
      "id": "Atoms",
      "label": "01 · 基础组件 Atoms",
      "desc": "Logo、图标、按钮、标签、输入框、面包屑"
    },
    {
      "id": "Molecules",
      "label": "02 · 卡片与内容块 Molecules",
      "desc": "领域卡、知识点卡、Callout、公式、侧栏、空状态"
    },
    {
      "id": "Organisms",
      "label": "03 · 区块 Organisms",
      "desc": "导航、Hero、页头、页脚、全站跳转图"
    },
    {
      "id": "Screens",
      "label": "04 · 完整页面 Screens",
      "desc": "桌面与移动端整页 Frame"
    }
  ],
  "items": [
    {
      "id": "F-01",
      "group": "Foundations",
      "name": "色板与渐变 Token",
      "file": "00-01-color-tokens.svg",
      "w": 1120,
      "h": 470,
      "note": "11 个语义色 + 8 组渐变；Figma 中建为 Color Styles / Paint Styles。",
      "effects": "",
      "svgBytes": 11856
    },
    {
      "id": "F-02",
      "group": "Foundations",
      "name": "字号层级规范",
      "file": "00-02-type-scale.svg",
      "w": 1120,
      "h": 410,
      "note": "字体：中文 Microsoft YaHei，英文与数字 Inter；正文段落行高 1.85。",
      "effects": "",
      "svgBytes": 5857
    },
    {
      "id": "F-03",
      "group": "Foundations",
      "name": "圆角 / 间距 / 阴影",
      "file": "00-03-radius-spacing-shadow.svg",
      "w": 1120,
      "h": 300,
      "note": "Figma 阴影参数见备注：sm 0 2 6 / 5%，md 0 10 26 -10 / 16%，lg 0 22 48 -18 / 22%，颜色 #29376E。",
      "effects": "Drop Shadow sm: X0 Y2 B6 S0 #29376E 5% · md: X0 Y10 B26 S-10 16% · lg: X0 Y22 B48 S-18 22%",
      "svgBytes": 4824
    },
    {
      "id": "A-01",
      "group": "Atoms",
      "name": "品牌标识 Logo",
      "file": "01-01-brand-logo.svg",
      "w": 200,
      "h": 40,
      "note": "30×30 蓝紫渐变圆角方块 + 「知」+ 中英文名称；标题单行。",
      "effects": "",
      "svgBytes": 953
    },
    {
      "id": "A-02",
      "group": "Atoms",
      "name": "界面图标集（12 枚）",
      "file": "01-02-icon-set-ui.svg",
      "w": 660,
      "h": 176,
      "note": "24×24 网格纯矢量线性图标，stroke #2F3FC4 / 1.8px；Figma 中建为 Icon 组件集。",
      "effects": "",
      "svgBytes": 6717
    },
    {
      "id": "A-03",
      "group": "Atoms",
      "name": "12 领域图标（渐变方块）",
      "file": "01-03-icon-set-domains.svg",
      "w": 720,
      "h": 208,
      "note": "36×36 蓝紫渐变圆角 10px + Lucide 0.468.0 标准白色线性图标（24×24 / 2px 描边），与 PRD 技术栈 lucide-react 一一对应。",
      "effects": "",
      "svgBytes": 12245
    },
    {
      "id": "A-04",
      "group": "Atoms",
      "name": "主按钮 Primary",
      "file": "01-04-button-primary.svg",
      "w": 132,
      "h": 48,
      "note": "116×40，圆角 10，135° 品牌渐变 + 投影；所有按钮文字单行 14px Bold。",
      "effects": "Drop Shadow: X0 Y6 B16 S0 #4558E8 26%",
      "svgBytes": 639
    },
    {
      "id": "A-05",
      "group": "Atoms",
      "name": "次级按钮 Soft",
      "file": "01-05-button-soft.svg",
      "w": 132,
      "h": 48,
      "note": "116×40，浅蓝紫渐变底 + 1px 品牌淡边框。",
      "effects": "",
      "svgBytes": 623
    },
    {
      "id": "A-06",
      "group": "Atoms",
      "name": "幽灵按钮 / 收藏按钮",
      "file": "01-06-button-ghost-fav.svg",
      "w": 310,
      "h": 48,
      "note": "收藏激活态用 #FFE8EB 底 + #C13C4A 心形填充，与语义色一致。",
      "effects": "",
      "svgBytes": 1644
    },
    {
      "id": "A-07",
      "group": "Atoms",
      "name": "语义标签组（5 种）",
      "file": "01-07-tag-semantic.svg",
      "w": 660,
      "h": 84,
      "note": "11.5px Bold，圆角 7px，单行不换行；Tag 组件 5 个 Variant（brand / green / warm / slate / red）。",
      "effects": "",
      "svgBytes": 2493
    },
    {
      "id": "A-08",
      "group": "Atoms",
      "name": "导航搜索输入框",
      "file": "01-08-search-nav.svg",
      "w": 236,
      "h": 42,
      "note": "220×38，圆角 10；Focus 态边框 #4558E8 + 3px rgba(69,88,232,.12) 外发光。",
      "effects": "Focus: Stroke #4558E8 1px + Outer Glow #4558E8 12% B3",
      "svgBytes": 774
    },
    {
      "id": "A-09",
      "group": "Atoms",
      "name": "Hero 大搜索框",
      "file": "01-09-search-hero.svg",
      "w": 656,
      "h": 58,
      "note": "640×50，圆角 12，内嵌 110×40 主按钮；输入文本单行省略。",
      "effects": "",
      "svgBytes": 1364
    },
    {
      "id": "A-10",
      "group": "Atoms",
      "name": "面包屑 Breadcrumb",
      "file": "01-10-breadcrumb.svg",
      "w": 520,
      "h": 28,
      "note": "非末级可点击态 #7C879D，当前页 700 #161D2E，分隔符 #B7C1D6。",
      "effects": "",
      "svgBytes": 1083
    },
    {
      "id": "A-11",
      "group": "Atoms",
      "name": "区块标题 Section Head",
      "file": "01-11-section-head.svg",
      "w": 720,
      "h": 44,
      "note": "序号徽标 + 22px Bold 中文标题 + 英文副标 + 右侧更多链接，全部单行。",
      "effects": "",
      "svgBytes": 1110
    },
    {
      "id": "A-12",
      "group": "Atoms",
      "name": "筛选胶囊 Filter Pills",
      "file": "01-12-filter-pills.svg",
      "w": 620,
      "h": 40,
      "note": "选中态：135° 品牌渐变 + 白字；默认态：浅渐变 + 1px #D8E0EE 边框。",
      "effects": "",
      "svgBytes": 2274
    },
    {
      "id": "M-01",
      "group": "Molecules",
      "name": "领域卡片 Domain Card",
      "file": "02-01-card-domain.svg",
      "w": 292,
      "h": 164,
      "note": "288×156 主体（含 4px 阴影留白共 292×164），圆角 16，渐变 g1；标题单行，描述最多两行省略，底部数量强调加粗。",
      "effects": "卡片 Hover: Y-3 + Drop Shadow md + Stroke #4558E8 42%",
      "svgBytes": 2391
    },
    {
      "id": "M-02",
      "group": "Molecules",
      "name": "领域卡 6 组渐变变体",
      "file": "02-02-domain-variants.svg",
      "w": 1120,
      "h": 372,
      "note": "12 个领域按 6 组渐变循环复用；Figma 中建 Domain Card 的 6 个渐变 Variant。",
      "effects": "",
      "svgBytes": 9898
    },
    {
      "id": "M-03",
      "group": "Molecules",
      "name": "知识点卡片（已发布）",
      "file": "02-03-card-item-published.svg",
      "w": 392,
      "h": 154,
      "note": "388×146 主体（含 4px 阴影留白共 392×154），渐变按 ID 分配；标题/英文名单行，简介两行，底部标签+所属领域。",
      "effects": "Hover: Y-3 + Drop Shadow md + Stroke #4558E8 42%",
      "svgBytes": 2590
    },
    {
      "id": "M-04",
      "group": "Molecules",
      "name": "知识点卡片（待发布）",
      "file": "02-04-card-item-pending.svg",
      "w": 392,
      "h": 168,
      "note": "388×160 主体（含 4px 阴影留白共 392×168），92% 不透明度 + 「待发布」灰标签 + 「查看占位页 →」提示，点击进入对应占位页。",
      "effects": "",
      "svgBytes": 2463
    },
    {
      "id": "M-05",
      "group": "Molecules",
      "name": "搜索结果卡片",
      "file": "02-05-card-result.svg",
      "w": 1132,
      "h": 142,
      "note": "命中词用 #FFE7A8 高亮 + #7A4700 加粗；显示匹配字段与所属领域，按相关性排序。",
      "effects": "",
      "svgBytes": 2325
    },
    {
      "id": "M-06",
      "group": "Molecules",
      "name": "搜索下拉建议面板",
      "file": "02-06-dropdown-panel.svg",
      "w": 376,
      "h": 236,
      "note": "368×228 主体（含 4px 阴影留白共 376×236）；200ms 防抖，仅索引已发布文章，最多 8 条，↑↓ 选中态为渐变 g1 底；底部「查看全部结果」。",
      "effects": "",
      "svgBytes": 3331
    },
    {
      "id": "M-07",
      "group": "Molecules",
      "name": "一句话认识 Callout",
      "file": "02-07-callout-intro.svg",
      "w": 1132,
      "h": 118,
      "note": "16px Bold + 4px 蓝紫渐变左竖条 + #ECEFFF→#F3ECFF 渐变底；核心术语 #2F3FC4 加粗。",
      "effects": "",
      "svgBytes": 1297
    },
    {
      "id": "M-08",
      "group": "Molecules",
      "name": "提示 / 注意块",
      "file": "02-08-callout-tip.svg",
      "w": 1052,
      "h": 84,
      "note": "暖橙渐变 g6 + 1px 橙边框；标签 #B8651B Bold，正文 #6B4216。",
      "effects": "",
      "svgBytes": 830
    },
    {
      "id": "M-09",
      "group": "Molecules",
      "name": "公式与变量解释块",
      "file": "02-09-formula-box.svg",
      "w": 1052,
      "h": 108,
      "note": "LaTeX / KaTeX 渲染区；居中 17px #2F3FC4，下方变量 chips 为 #E6EAFF 底粗体。",
      "effects": "",
      "svgBytes": 1278
    },
    {
      "id": "M-10",
      "group": "Molecules",
      "name": "易混淆概念对比块",
      "file": "02-10-compare-box.svg",
      "w": 1052,
      "h": 128,
      "note": "章节题 19px + 4px 渐变竖条；对比项浅渐变底，概念名 #2F3FC4 Bold。",
      "effects": "",
      "svgBytes": 1875
    },
    {
      "id": "M-11",
      "group": "Molecules",
      "name": "相关知识点 Chips",
      "file": "02-11-related-chips.svg",
      "w": 640,
      "h": 78,
      "note": "已发布为蓝紫渐变 g1 + #2F3FC4；待发布为 #E8ECF4 + #6B7690，点击进入对应占位页（PRD 4.8）。",
      "effects": "",
      "svgBytes": 1975
    },
    {
      "id": "M-12",
      "group": "Molecules",
      "name": "侧边目录卡 TOC",
      "file": "02-12-sidebar-toc.svg",
      "w": 292,
      "h": 280,
      "note": "276px 宽，sticky top 86；目录项单行 13px，激活项 #2F3FC4 Bold。",
      "effects": "",
      "svgBytes": 2270
    },
    {
      "id": "M-13",
      "group": "Molecules",
      "name": "知识档案卡 Meta",
      "file": "02-13-sidebar-meta.svg",
      "w": 292,
      "h": 244,
      "note": "元数据只读展示，对应 Frontmatter 字段；虚线分隔，值右对齐加粗。",
      "effects": "",
      "svgBytes": 3055
    },
    {
      "id": "M-14",
      "group": "Molecules",
      "name": "空状态 Empty State",
      "file": "02-14-empty-state.svg",
      "w": 1132,
      "h": 288,
      "note": "虚线边框渐变底；大数字 0 + 标题 + 说明 + 行动按钮；适用于最近浏览 / 收藏 / 搜索无结果。",
      "effects": "",
      "svgBytes": 1628
    },
    {
      "id": "M-15",
      "group": "Molecules",
      "name": "404 / 待发布占位页",
      "file": "02-15-state-404.svg",
      "w": 656,
      "h": 316,
      "note": "待发布占位页复用本结构，将 404 换为「整理中」并只保留「返回所属分类」按钮。",
      "effects": "",
      "svgBytes": 2096
    },
    {
      "id": "O-01",
      "group": "Organisms",
      "name": "顶部导航栏（桌面）",
      "file": "03-01-nav-bar-desktop.svg",
      "w": 1440,
      "h": 76,
      "note": "1440×76 Frame（导航 64px + 12px 阴影留白）；浅灰蓝渐变 + 毛玻璃；品牌 + 4 主入口 + 220px 搜索框；移动端 390×58 折叠菜单。",
      "effects": "",
      "svgBytes": 3351
    },
    {
      "id": "O-02",
      "group": "Organisms",
      "name": "首页 Hero 区块",
      "file": "03-02-hero-section.svg",
      "w": 1312,
      "h": 372,
      "note": "1296×356 主体（含 8px 留白共 1312×372）；右上角径向柔光 + 大搜索框 + 热门词 + 三组统计数字。",
      "effects": "",
      "svgBytes": 6374
    },
    {
      "id": "O-03",
      "group": "Organisms",
      "name": "内页页头 Page Head",
      "file": "03-03-page-head.svg",
      "w": 1312,
      "h": 196,
      "note": "1296×176 主体（含 8px 留白共 1312×196）；领域图标 + 28px 单行标题 + 描述 + 状态标签组；分类/全部/详情页通用。",
      "effects": "",
      "svgBytes": 2277
    },
    {
      "id": "O-04",
      "group": "Organisms",
      "name": "页脚 Footer",
      "file": "03-04-footer.svg",
      "w": 1440,
      "h": 86,
      "note": "1440×60 内容区（含上方 26px 留白共 1440×86），1px 顶分割线；左侧品牌，右侧统计与版本。",
      "effects": "",
      "svgBytes": 907
    },
    {
      "id": "O-05",
      "group": "Organisms",
      "name": "全站页面跳转图",
      "file": "03-05-sitemap-flow.svg",
      "w": 1120,
      "h": 470,
      "note": "PRD 4.7 / 4.8 全部 10 条站内路由（含 /planned 48 个占位页入口）；箭头为显式三角，兼容 Figma。",
      "effects": "",
      "svgBytes": 10982
    },
    {
      "id": "S-01",
      "group": "Screens",
      "name": "首页 · 桌面完整帧",
      "file": "04-01-screen-home-desktop.svg",
      "w": 1440,
      "h": 1620,
      "note": "1440×1620 长帧，内容区 1360 / 实际 1296（左右留白 72）；含导航、Hero、12 领域卡 4×3、编辑推荐、最近浏览空状态与页脚。",
      "effects": "",
      "svgBytes": 49073
    },
    {
      "id": "S-02",
      "group": "Screens",
      "name": "知识详情 · 桌面完整帧",
      "file": "04-02-screen-detail-desktop.svg",
      "w": 1440,
      "h": 1320,
      "note": "1440×1320；左正文 994px + 右侧栏 276px，包含完整四段式内容、公式、提示与档案。",
      "effects": "",
      "svgBytes": 19109
    },
    {
      "id": "S-03",
      "group": "Screens",
      "name": "首页 · 移动端完整帧",
      "file": "04-03-screen-home-mobile.svg",
      "w": 390,
      "h": 1100,
      "note": "390×1100；移动导航 58px 折叠菜单、Hero 单列、领域卡与推荐卡单列 358px、内边距 16px。",
      "effects": "",
      "svgBytes": 16563
    },
    {
      "id": "S-04",
      "group": "Screens",
      "name": "知识分类 · 桌面完整帧",
      "file": "04-04-screen-categories-desktop.svg",
      "w": 1440,
      "h": 940,
      "note": "1440×940；内容区 1360 / 实际 1296（左右留白 72），12 个领域卡 4 列 × 3 行。",
      "effects": "",
      "svgBytes": 33368
    },
    {
      "id": "S-05",
      "group": "Screens",
      "name": "待发布目录 · 桌面完整帧",
      "file": "04-05-screen-planned-index.svg",
      "w": 1440,
      "h": 940,
      "note": "1440×940；内容区 1360 / 实际 1296（左右留白 72），12 个领域卡 3 列 × 4 行，列出 48 个可点击占位页入口。",
      "effects": "",
      "svgBytes": 47276
    }
  ]
};
