/* ============================================================
   具知 Embodied Wiki · SVG 组件定义 A：Foundations + Atoms
   ============================================================ */
"use strict";
const K = require("./svg-kit");
const { C, GRADS, FONT, FONT_EN } = K;

const def = (id, group, name, file, w, h, note, svg, effects) =>
  ({ id, group, name, file, w, h, note, svg, effects: effects || "" });

/* ---------------- Foundations ---------------- */
function foundations() {
  const out = [];

  // F-01 色板与渐变 Token
  {
    const w = 1120, h = 470, d = [];
    let b = K.rect(0, 0, w, h, 18, "url(#f01-bg)"); d.push(K.gradDef("f01-bg", C.bgTop, C.bgBottom, 178));
    b += K.txt(32, 46, "Color Tokens · 浅色主题唯一色板", { size: 20, weight: 800, color: C.ink1 });
    b += K.txt(32, 70, "卡片禁止纯白，使用 135° 卡片渐变；Hero 为 125°；页面底色为冷灰蓝渐变", { size: 12.5, color: C.ink3 });
    const cols = [
      ["主文字 / 标题", C.ink1], ["正文次级", C.ink2], ["辅助说明", C.ink3],
      ["品牌主色", C.brand], ["渐变末端", C.brand2], ["重点加粗", C.brandDeep],
      ["推荐 / 强调", C.warm], ["已发布 / 成功", C.green], ["待发布 / 禁用", C.slate],
      ["收藏激活 / 404", C.red], ["分割线", C.line]
    ];
    cols.forEach(([label, hex], i) => {
      const col = i % 6, row = Math.floor(i / 6);
      const x = 32 + col * 176, y = 96 + row * 92;
      b += K.rect(x, y, 158, 44, 9, hex, "rgba(200,211,232,0.6)", 1);
      b += K.txt(x + 10, y + 64, label, { size: 12, weight: 700, color: C.ink1 });
      b += K.txt(x + 10, y + 80, hex, { size: 11, color: C.brandDeep, font: FONT_EN });
    });
    const grads = [
      ["--grad-hero", "Hero / 页头", "hero"], ["--grad-card-1", "数学 / 视觉 / 仿真", "g1"],
      ["--grad-card-2", "机械 / 控制", "g2"], ["--grad-card-3", "电子 / 导航", "g3"],
      ["--grad-card-4", "电机 / 人工智能", "g4"], ["--grad-card-5", "传感器 / 开发", "g5"],
      ["--grad-card-6", "大模型 / 提示块", "g6"], ["--grad-btn", "主按钮 / 图标底", "btn"]
    ];
    b += K.txt(32, 296, "渐变 Token（135° / 125°）", { size: 15, weight: 800, color: C.ink1 });
    grads.forEach(([tok, label, key], i) => {
      const x = 32 + (i % 4) * 268, y = 314 + Math.floor(i / 4) * 72;
      const [c1, c2, ang] = GRADS[key];
      d.push(K.gradDef("f01-" + key, c1, c2 || c1, ang));
      b += K.rect(x, y, 248, 34, 9, `url(#f01-${key})`, C.lineSoft, 1);
      b += K.txt(x + 10, y + 22, `${c1} → ${c2 || c1}`, { size: 11, weight: 700, color: C.ink2, font: FONT_EN });
      b += K.txt(x, y + 52, `${tok}  ${label}`, { size: 11.5, weight: 700, color: C.ink1 });
    });
    out.push(def("F-01", "Foundations", "色板与渐变 Token", "00-01-color-tokens.svg", w, h,
      "11 个语义色 + 8 组渐变；Figma 中建为 Color Styles / Paint Styles。", K.svg(w, h, b, d.join(""))));
  }

  // F-02 字号层级
  {
    const w = 1120, h = 410, d = [K.gradDef("f02-bg", C.bgTop, C.bgBottom, 178)];
    let b = K.rect(0, 0, w, h, 18, "url(#f02-bg)");
    b += K.txt(32, 46, "Typography Scale · 标题单行 / 正文多行", { size: 20, weight: 800, color: C.ink1 });
    b += K.txt(32, 70, "标题与按钮统一单行（nowrap + 省略号）；正文段落行高 1.85，可自由换行", { size: 12.5, color: C.ink3 });
    const rows = [
      ["H1  Hero 主标题", "让复杂的具身智能知识变得简单易懂", 34, 800, C.ink1, "--fs-h1"],
      ["H1  内页标题", "知识分类 / 领域名称", 28, 800, C.ink1, "28px"],
      ["H2  区块标题", "01  知识领域  Domains", 22, 800, C.ink1, "--fs-h2"],
      ["H2  详情章节", "通俗解释", 19, 800, C.ink1, "19px"],
      ["Title  卡片标题", "PID 控制  PID Control", 16, 800, C.ink1, "--fs-title"],
      ["Body  正文", "根据目标值与实际值之间的误差，按比例、积分、微分三种方式计算调节量。", 15, 400, C.ink2, "--fs-body"],
      ["Caption  辅助", "12 个领域 · 60 个知识点 · 12 篇已发布样板文章", 12.5, 600, C.ink3, "--fs-sm"]
    ];
    rows.forEach(([label, sample, size, weight, color, tok], i) => {
      const y = 116 + i * 42;
      b += K.txt(32, y, label, { size: 12, weight: 700, color: C.brandDeep });
      b += K.oneLine(232, y, sample, 54, { size: Math.min(size, 22), weight, color });
      b += K.txt(1060, y, tok, { size: 11, color: C.ink3, anchor: "end", font: FONT_EN });
      b += K.line(32, y + 12, 1088, y + 12, C.line, 1);
    });
    b += K.rect(32, 380, 1056, 12, 4, "url(#f02-hl)");
    d.push(K.gradDef("f02-hl", C.brandSoft, C.brandSoft2, 135));
    out.push(def("F-02", "Foundations", "字号层级规范", "00-02-type-scale.svg", w, h,
      "字体：中文 Microsoft YaHei，英文与数字 Inter；正文段落行高 1.85。", K.svg(w, h, b, d.join(""))));
  }

  // F-03 圆角 / 间距 / 阴影
  {
    const w = 1120, h = 300, d = [K.gradDef("f03-bg", C.bgTop, C.bgBottom, 178)];
    let b = K.rect(0, 0, w, h, 18, "url(#f03-bg)");
    b += K.txt(32, 46, "Radius · Spacing · Elevation", { size: 20, weight: 800, color: C.ink1 });
    b += K.txt(32, 70, "8pt 栅格；卡片边框 1px rgba(206,217,238,.72)；阴影用 Figma Drop Shadow 效果", { size: 12.5, color: C.ink3 });
    [["--r-sm", 8, "标签 / 小按钮"], ["--r-md", 12, "输入框 / 公式块"],
     ["--r-lg", 16, "全部卡片"], ["--r-xl", 22, "Hero / 页头 / 空状态"]].forEach(([tok, r, label], i) => {
      const x = 32 + i * 268;
      b += K.rect(x, 100, 140, 74, r, "url(#f03-g1)", C.lineSoft, 1);
      b += K.txt(x, 196, `${tok}  ${r}px`, { size: 13, weight: 800, color: C.brandDeep, font: FONT_EN });
      b += K.txt(x, 215, label, { size: 12, color: C.ink2 });
    });
    d.push(K.gradDef("f03-g1", GRADS.g1[0], GRADS.g1[1], 135));
    b += K.txt(32, 252, "间距", { size: 13, weight: 800, color: C.ink1 });
    [8, 16, 24, 32, 48, 64].forEach((s, i) => {
      const x = 100 + i * 116;
      b += K.rect(x, 240, s, 16, 3, C.brandSoft, "rgba(69,88,232,0.3)", 1);
      b += K.txt(x + s + 8, 253, `${s}px`, { size: 11, weight: 700, color: C.ink2, font: FONT_EN });
    });
    out.push(def("F-03", "Foundations", "圆角 / 间距 / 阴影", "00-03-radius-spacing-shadow.svg", w, h,
      "Figma 阴影参数见备注：sm 0 2 6 / 5%，md 0 10 26 -10 / 16%，lg 0 22 48 -18 / 22%，颜色 #29376E。",
      K.svg(w, h, b, d.join("")),
      "Drop Shadow sm: X0 Y2 B6 S0 #29376E 5% · md: X0 Y10 B26 S-10 16% · lg: X0 Y22 B48 S-18 22%"));
  }
  return out;
}

/* ---------------- Atoms ---------------- */
function atoms() {
  const out = [];

  // A-01 品牌标识
  {
    const w = 200, h = 40, d = [];
    const b = K.brandLogo(4, 5, d, "a01");
    out.push(def("A-01", "Atoms", "品牌标识 Logo", "01-01-brand-logo.svg", w, h,
      "30×30 蓝紫渐变圆角方块 + 「知」+ 中英文名称；标题单行。", K.svg(w, h, b, d.join(""))));
  }

  // A-02 界面线性图标集（12 枚，纯矢量）
  {
    const w = 660, h = 176, d = [K.gradDef("a02-bg", C.bgTop, C.bgBottom, 178)];
    let b = K.rect(0, 0, w, h, 12, "url(#a02-bg)");
    const icons = [
      ["搜索", `<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>`],
      ["收藏（未）", `<path d="M12 20s-7-4.8-7-9.6A3.9 3.9 0 018.8 6.6c1.4 0 2.6.8 3.2 2 .6-1.2 1.8-2 3.2-2A3.9 3.9 0 0119 10.4C19 15.2 12 20 12 20z"/>`],
      ["收藏（已）", `<path d="M12 20s-7-4.8-7-9.6A3.9 3.9 0 018.8 6.6c1.4 0 2.6.8 3.2 2 .6-1.2 1.8-2 3.2-2A3.9 3.9 0 0119 10.4C19 15.2 12 20 12 20z" fill="#C13C4A"/>`],
      ["右箭头", `<path d="M4 12h16M14 6l6 6-6 6"/>`],
      ["右折角", `<path d="M9 5l7 7-7 7"/>`],
      ["菜单", `<path d="M4 7h16M4 12h16M4 17h16"/>`],
      ["关闭", `<path d="M6 6l12 12M18 6L6 18"/>`],
      ["最近浏览", `<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.5l3.5 2"/>`],
      ["推荐星标", `<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8L12 3.5z"/>`],
      ["标签", `<path d="M3 11V4h7l11 11-7 7L3 11z"/><circle cx="7.5" cy="7.5" r="1.3" fill="#4558E8"/>`],
      ["外部链接", `<path d="M14 4h6v6M20 4l-9 9M18 13v6H5V6h6"/>`],
      ["勾选", `<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7L16 9.5"/>`]
    ];
    icons.forEach(([label, p], i) => {
      const col = i % 6, row = Math.floor(i / 6);
      const x = 24 + col * 104, y = 20 + row * 76;
      b += K.rect(x, y, 52, 52, 12, "url(#a02-card)", C.lineSoft, 1);
      b += `<g transform="translate(${x + 14},${y + 14}) scale(1)" stroke="${C.brandDeep}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">${p}</g>`;
      b += K.txt(x + 26, y + 68, label, { size: 11, weight: 700, color: C.ink2, anchor: "middle" });
    });
    d.push(K.gradDef("a02-card", GRADS.card[0], GRADS.card[1], 135));
    out.push(def("A-02", "Atoms", "界面图标集（12 枚）", "01-02-icon-set-ui.svg", w, h,
      "24×24 网格纯矢量线性图标，stroke #2F3FC4 / 1.8px；Figma 中建为 Icon 组件集。", K.svg(w, h, b, d.join(""))));
  }

  // A-03 12 领域图标
  {
    const w = 720, h = 208, d = [K.gradDef("a03-bg", C.bgTop, C.bgBottom, 178)];
    let b = K.rect(0, 0, w, h, 12, "url(#a03-bg)");
    const cats = [
      ["mathematics", "数学基础", "Sigma"], ["mechanics", "机械与机器人", "Bot"],
      ["embedded", "电子与嵌入式", "Cpu"], ["motors", "电机与驱动", "Fan"],
      ["sensors", "传感器", "Radio"], ["perception", "机器视觉与感知", "Eye"],
      ["navigation", "定位与导航", "MapPin"], ["control", "运动规划与控制", "SlidersHorizontal"],
      ["ai", "人工智能", "Brain"], ["foundation-models", "大模型与具身模型", "Sparkles"],
      ["robot-development", "机器人开发", "CodeXml"], ["simulation", "仿真与训练", "MonitorPlay"]
    ];
    cats.forEach(([key, name, lucide], i) => {
      const col = i % 6, row = Math.floor(i / 6);
      const x = 24 + col * 112, y = 16 + row * 100;
      b += K.domainIconBox(x + 38, y, 36, key, d, "a03-" + i);
      b += K.txt(x + 56, y + 56, name, { size: 10.5, weight: 700, color: C.ink1, anchor: "middle" });
      b += K.txt(x + 56, y + 72, lucide, { size: 9, color: C.ink3, anchor: "middle", font: FONT_EN });
    });
    out.push(def("A-03", "Atoms", "12 领域图标（渐变方块）", "01-03-icon-set-domains.svg", w, h,
      "36×36 蓝紫渐变圆角 10px + Lucide 0.468.0 标准白色线性图标（24×24 / 2px 描边），与 PRD 技术栈 lucide-react 一一对应。", K.svg(w, h, b, d.join(""))));
  }

  // A-04 主按钮
  {
    const w = 132, h = 48, d = [];
    const b = K.button(0, 0, 116, 40, "搜索", "primary", d, "a04");
    out.push(def("A-04", "Atoms", "主按钮 Primary", "01-04-button-primary.svg", w, h,
      "116×40，圆角 10，135° 品牌渐变 + 投影；所有按钮文字单行 14px Bold。", K.svg(w, h, b, d.join("")),
      "Drop Shadow: X0 Y6 B16 S0 #4558E8 26%"));
  }
  // A-05 次级按钮
  {
    const w = 132, h = 48, d = [];
    const b = K.button(0, 0, 116, 40, "浏览分类", "soft", d, "a05");
    out.push(def("A-05", "Atoms", "次级按钮 Soft", "01-05-button-soft.svg", w, h,
      "116×40，浅蓝紫渐变底 + 1px 品牌淡边框。", K.svg(w, h, b, d.join(""))));
  }
  // A-06 幽灵与收藏按钮
  {
    const w = 310, h = 48, d = [];
    let b = K.button(0, 0, 92, 40, "返回首页", "ghost", d, "a06");
    b += K.button(106, 0, 88, 40, "收藏", "fav", d, "a06a");
    b += K.button(208, 0, 96, 40, "已收藏", "favActive", d, "a06b");
    out.push(def("A-06", "Atoms", "幽灵按钮 / 收藏按钮", "01-06-button-ghost-fav.svg", w, h,
      "收藏激活态用 #FFE8EB 底 + #C13C4A 心形填充，与语义色一致。", K.svg(w, h, b, d.join(""))));
  }
  // A-07 语义标签
  {
    const w = 660, h = 84;
    let b = "";
    const tags = [
      ["PID", "brand", "缩写 / 领域 / 算法"],
      ["已发布", "green", "已发布 / 成功"],
      ["编辑推荐", "warm", "推荐 / 硬件 / 进阶"],
      ["待发布", "slate", "待发布 / 禁用"],
      ["我的收藏", "red", "收藏激活 / 404"]
    ];
    tags.forEach(([label, kind, desc], i) => {
      const x = 16 + i * 128;
      b += K.tag(x, 14, label, kind);
      b += K.txt(x, 56, desc, { size: 10.5, weight: 600, color: C.ink3 });
    });
    out.push(def("A-07", "Atoms", "语义标签组（5 种）", "01-07-tag-semantic.svg", w, h,
      "11.5px Bold，圆角 7px，单行不换行；Tag 组件 5 个 Variant（brand / green / warm / slate / red）。", K.svg(w, h, b, "")));
  }
  // A-08 导航搜索框
  {
    const w = 236, h = 42, d = [K.gradDef("a08-bg", GRADS.panel[0], GRADS.panel[1], GRADS.panel[2])];
    let b = K.rect(0, 2, 220, 38, 10, "url(#a08-bg)", C.line, 1);
    b += K.searchIcon(11, 13, 15, C.ink3);
    b += K.txt(34, 26, "搜索知识点…", { size: 13.5, weight: 400, color: C.ink3 });
    out.push(def("A-08", "Atoms", "导航搜索输入框", "01-08-search-nav.svg", w, h,
      "220×38，圆角 10；Focus 态边框 #4558E8 + 3px rgba(69,88,232,.12) 外发光。",
      K.svg(w, h, b, d.join("")), "Focus: Stroke #4558E8 1px + Outer Glow #4558E8 12% B3"));
  }
  // A-09 Hero 大搜索框
  {
    const w = 656, h = 58, d = [K.gradDef("a09-bg", GRADS.panel[0], GRADS.panel[1], GRADS.panel[2])];
    let b = K.rect(0, 4, 640, 50, 12, "url(#a09-bg)", C.line, 1);
    b += K.searchIcon(15, 19, 19, C.ink3);
    b += K.oneLine(44, 35, "搜索你想了解的知识，例如：PID、VLA、SLAM、ROS 2……", 46,
      { size: 15, weight: 400, color: C.ink3 });
    b += K.button(524, 9, 110, 40, "搜索", "primary", d, "a09");
    out.push(def("A-09", "Atoms", "Hero 大搜索框", "01-09-search-hero.svg", w, h,
      "640×50，圆角 12，内嵌 110×40 主按钮；输入文本单行省略。", K.svg(w, h, b, d.join(""))));
  }
  // A-10 面包屑
  {
    const w = 520, h = 28;
    let b = K.txt(0, 18, "首页", { size: 12.5, weight: 600, color: C.ink3 });
    b += K.txt(38, 18, "/", { size: 12.5, color: "#B7C1D6" });
    b += K.txt(52, 18, "知识分类", { size: 12.5, weight: 600, color: C.ink3 });
    b += K.txt(114, 18, "/", { size: 12.5, color: "#B7C1D6" });
    b += K.oneLine(128, 18, "机械与机器人", 30, { size: 12.5, weight: 700, color: C.ink1 });
    out.push(def("A-10", "Atoms", "面包屑 Breadcrumb", "01-10-breadcrumb.svg", w, h,
      "非末级可点击态 #7C879D，当前页 700 #161D2E，分隔符 #B7C1D6。", K.svg(w, h, b, "")));
  }
  // A-11 区块标题
  {
    const w = 720, h = 44, d = [K.gradDef("a11-bg", GRADS.callout[0], GRADS.callout[1], 135)];
    let b = K.rect(0, 8, 34, 24, 6, "url(#a11-bg)");
    b += K.txt(17, 25, "01", { size: 12, weight: 800, color: C.brandDeep, anchor: "middle", font: FONT_EN });
    b += K.txt(46, 27, "知识领域", { size: 22, weight: 800, color: C.ink1 });
    b += K.txt(142, 26, "Domains", { size: 12.5, weight: 700, color: C.ink3, font: FONT_EN, spacing: 0.5 });
    b += K.txt(720, 26, "浏览全部领域 →", { size: 13, weight: 700, color: C.brandDeep, anchor: "end" });
    out.push(def("A-11", "Atoms", "区块标题 Section Head", "01-11-section-head.svg", w, h,
      "序号徽标 + 22px Bold 中文标题 + 英文副标 + 右侧更多链接，全部单行。", K.svg(w, h, b, d.join(""))));
  }
  // A-12 筛选胶囊
  {
    const w = 620, h = 40, d = [K.gradDef("a12-bg", GRADS.panel[0], GRADS.panel[1], GRADS.panel[2]),
                                K.gradDef("a12-on", GRADS.btn[0], GRADS.btn[1], 135)];
    let b = K.rect(0, 2, 76, 36, 20, "url(#a12-on)");
    b += K.txt(38, 25, "全部", { size: 12.5, weight: 700, color: C.white, anchor: "middle" });
    ["数学基础", "机械与机器人", "电子与嵌入式", "电机与驱动", "传感器"].forEach((label, i) => {
      const x = 88 + i * 104;
      b += K.rect(x, 2, 96, 36, 20, "url(#a12-bg)", C.line, 1);
      b += K.txt(x + 48, 25, label, { size: 12.5, weight: 700, color: C.ink2, anchor: "middle" });
    });
    out.push(def("A-12", "Atoms", "筛选胶囊 Filter Pills", "01-12-filter-pills.svg", w, h,
      "选中态：135° 品牌渐变 + 白字；默认态：浅渐变 + 1px #D8E0EE 边框。", K.svg(w, h, b, d.join(""))));
  }
  return out;
}

module.exports = { foundations, atoms };
