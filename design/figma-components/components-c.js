/* ============================================================
   具知 Embodied Wiki · SVG 组件定义 C：Organisms + Screens
   ============================================================ */
"use strict";
const K = require("./svg-kit");
const { C, GRADS, FONT, FONT_EN } = K;
const def = (id, group, name, file, w, h, note, svg, effects) =>
  ({ id, group, name, file, w, h, note, svg, effects: effects || "" });

/* 可复用区块生成器（Organisms 与 Screens 共享，保证视觉一致） */
function navBar(x, y, w, d, p) {
  let b = K.rect(x, y, w, 64, 0, "url(#" + p + "navbg)");
  b += K.line(x, y + 63, x + w, y + 63, "rgba(200,211,232,0.7)", 1);
  const lx = x + (w - 1296) / 2;
  b += K.brandLogo(lx, y + 17, d, p + "logo");
  const links = [["首页", true], ["知识分类", false], ["全部知识", false], ["我的收藏", false]];
  let nx = lx + 742;
  links.forEach(([label, on]) => {
    const lw = label.length * 14 + 26;
    if (on) {
      const g = K.gradUrl("btnSoft", p + "navon-"); d.push(g.def);
      b += K.rect(nx, y + 14, lw, 36, 9, g.url, "rgba(69,88,232,0.16)", 1);
      b += K.txt(nx + lw / 2, y + 37, label, { size: 14, weight: 700, color: C.brandDeep, anchor: "middle" });
    } else {
      b += K.txt(nx + lw / 2, y + 37, label, { size: 14, weight: 600, color: C.ink2, anchor: "middle" });
    }
    if (label === "我的收藏") b += K.tag(nx + lw - 12, y + 20, "0", "red", { h: 18, size: 11, pad: 5 });
    nx += lw + 4;
  });
  const sx = lx + 1296 - 220;
  b += K.rect(sx, y + 13, 220, 38, 10, "url(#" + p + "navsearch)", C.line, 1);
  b += K.searchIcon(sx + 11, y + 24, 15, C.ink3);
  b += K.txt(sx + 34, y + 37, "搜索知识点…", { size: 13.5, color: C.ink3 });
  return b;
}
function navDefs(d, p) {
  d.push(K.gradDef(p + "navbg", GRADS.nav[0], GRADS.nav[1], 135));
  d.push(K.gradDef(p + "navsearch", GRADS.panel[0], GRADS.panel[1], 160));
}
function heroBlock(x, y, d, p) {
  const w = 1296, h = 356;
  let b = K.softShadow(x, y, w, h, 22, "md");
  b += K.rect(x, y, w, h, 22, "url(#" + p + "hero)", "rgba(193,204,238,0.7)", 1);
  b += K.circle(x + w - 60, y - 30, 150, "url(#" + p + "heroglow)");
  b += K.circle(x + 46, y + 30, 4, C.brand);
  b += K.txt(x + 60, y + 35, "具身智能通识百科 · V1.0", { size: 12.5, weight: 700, color: C.brandDeep });
  b += K.oneLine(x + 44, y + 86, "让复杂的具身智能知识变得简单易懂", 30, { size: 34, weight: 800, color: C.ink1 });
  b += K.rich(x + 44, y + 122, [
    { t: "一句话认识、通俗解释、生活实例", b: true, c: C.brandDeep },
    { t: "，以及它在" },
    { t: "真实机器人", b: true, c: C.brandDeep },
    { t: "中的用途。无需登录，打开即查。" }
  ], { size: 15.5, color: C.ink2 });
  b += K.rect(x + 44, y + 150, 640, 50, 12, "url(#" + p + "navsearch)", C.line, 1);
  b += K.searchIcon(x + 59, y + 165, 19, C.ink3);
  b += K.oneLine(x + 88, y + 182, "搜索你想了解的知识，例如：PID、VLA、SLAM、ROS 2……", 40,
    { size: 15, color: C.ink3 });
  b += K.button(x + 568, y + 155, 110, 40, "搜索", "primary", d, p + "hero-btn");
  b += K.txt(x + 44, y + 228, "热门搜索：", { size: 12.5, weight: 700, color: C.ink2 });
  ["PID", "VLA", "SLAM", "ROS 2", "相机距离"].forEach((t, i) => {
    const bx = x + 124 + i * 78;
    b += K.rect(bx, y + 211, 70, 25, 7, "url(#" + p + "card)", "rgba(69,88,232,0.18)", 1);
    b += K.txt(bx + 35, y + 228, t, { size: 12, weight: 700, color: C.brandDeep, anchor: "middle" });
  });
  b += K.line(x + 44, y + 260, x + w - 44, y + 260, "rgba(190,203,235,0.65)", 1);
  [["12", "一级知识领域"], ["60", "核心知识点目录"], ["12", "已发布样板文章"]].forEach(([n, label], i) => {
    const sx = x + 44 + i * 180;
    b += K.txt(sx, y + 302, n, { size: 20, weight: 800, color: C.brandDeep, font: FONT_EN });
    b += K.txt(sx + 30 + n.length * 10, y + 301, label, { size: 12.5, weight: 600, color: C.ink2 });
  });
  return b;
}
function heroDefs(d, p) {
  d.push(K.gradDef(p + "hero", GRADS.hero[0], GRADS.hero[1], 125));
  d.push(K.gradDef(p + "card", GRADS.card[0], GRADS.card[1], 135));
  d.push(K.gradDef(p + "navsearch", GRADS.panel[0], GRADS.panel[1], 160));
  d.push(`<radialGradient id="${p}heroglow"><stop offset="0%" stop-color="#7356E6" stop-opacity="0.14"/><stop offset="100%" stop-color="#7356E6" stop-opacity="0"/></radialGradient>`);
}
function sectionHead(x, y, num, title, en, more, p) {
  let b = K.rect(x, y, 34, 24, 6, "url(#" + p + "callout)");
  b += K.txt(x + 17, y + 17, num, { size: 12, weight: 800, color: C.brandDeep, anchor: "middle", font: FONT_EN });
  b += K.txt(x + 46, y + 20, title, { size: 22, weight: 800, color: C.ink1 });
  b += K.txt(x + 46 + title.length * 23 + 12, y + 19, en,
    { size: 12.5, weight: 700, color: C.ink3, font: FONT_EN, spacing: 0.4 });
  if (more) b += K.txt(x + 1296, y + 19, more, { size: 13, weight: 700, color: C.brandDeep, anchor: "end" });
  return b;
}
function domainCard(x, y, w, h, gradKey, iconKey, title, en, desc, pubCount, d, p) {
  const g = K.gradUrl(gradKey, p + "dc-" + gradKey); d.push(g.def);
  let b = K.rect(x, y, w, h - 6, 16, g.url, C.lineSoft, 1);
  b += K.domainIconBox(x + 20, y + 20, 36, iconKey, d, p + "di-" + iconKey + "-" + x);
  b += K.oneLine(x + 68, y + 38, title, 12, { size: 16, weight: 800, color: C.ink1 });
  b += K.oneLine(x + 68, y + 56, en, 20, { size: 11.5, weight: 700, color: C.ink3, font: FONT_EN });
  b += K.bodyText(x + 20, y + 84, desc, { size: 12.5, maxUnits: Math.floor((w - 40) / 12.5), lineHeight: 20, maxLines: 2 });
  b += K.line(x + 20, y + h - 34, x + w - 20, y + h - 34, "rgba(206,217,238,0.7)", 1);
  b += K.rich(x + 20, y + h - 15, [{ t: "5 个知识点 · " }, { t: `${pubCount} 篇已发布`, b: true, c: C.brandDeep }],
    { size: 11.5, color: C.ink3 });
  b += K.txt(x + w - 20, y + h - 15, "→", { size: 14, weight: 700, color: C.brandDeep, anchor: "end" });
  return b;
}
function itemCard(x, y, w, h, gradKey, title, abbr, en, sum, type, diff, cat, d, p) {
  const g = K.gradUrl(gradKey, p + "ic-" + gradKey + "-" + x); d.push(g.def);
  let b = K.rect(x, y, w, h - 6, 16, g.url, C.lineSoft, 1);
  b += K.oneLine(x + 20, y + 34, title, 14, { size: 16, weight: 800, color: C.ink1 });
  let tx = x + 20 + Math.min(title.length, 14) * 16 + 8;
  if (abbr) { b += K.tag(tx, y + 17, abbr, "brand"); tx += abbr.length * 8 + 22; }
  b += K.tag(tx, y + 17, "已发布", "green");
  b += K.oneLine(x + 20, y + 54, en, 30, { size: 12, weight: 700, color: C.ink3, font: FONT_EN });
  b += K.bodyText(x + 20, y + 78, sum, { size: 13, maxUnits: Math.floor((w - 40) / 13), lineHeight: 21, maxLines: 2 });
  b += K.tag(x + 20, y + h - 38, type, type === "硬件" ? "warm" : "brand");
  b += K.tag(x + 70, y + h - 38, diff, "green");
  b += K.txt(x + w - 20, y + h - 24, cat, { size: 11.5, weight: 700, color: C.ink3, anchor: "end" });
  return b;
}
function footerBar(x, y, w, d, p) {
  let b = K.line(x, y, x + w, y, C.line, 1);
  const lx = x + (w - 1296) / 2;
  b += K.txt(lx, y + 32, "具知 Embodied Wiki", { size: 12.5, weight: 700, color: C.ink2 });
  b += K.txt(lx + 148, y + 32, "具身智能通识百科 · 让复杂的知识变得简单易懂", { size: 12.5, color: C.ink3 });
  b += K.txt(lx + 1296, y + 32, "12 个领域 · 60 个知识点 · 12 篇样板文章     V1.0 · 浅色主题",
    { size: 12.5, color: C.ink3, anchor: "end" });
  return b;
}

function organismsAndScreens() {
  const out = [];

  /* ---------- Organisms ---------- */
  // O-01 顶部导航栏
  {
    const w = 1440, h = 76, d = [];
    navDefs(d, "o01-");
    const b = navBar(0, 0, w, d, "o01-");
    out.push(def("O-01", "Organisms", "顶部导航栏（桌面）", "03-01-nav-bar-desktop.svg", w, h,
      "1440×76 Frame（导航 64px + 12px 阴影留白）；浅灰蓝渐变 + 毛玻璃；品牌 + 4 主入口 + 220px 搜索框；移动端 390×58 折叠菜单。",
      K.svg(w, h, b, d.join(""))));
  }
  // O-02 Hero 区块
  {
    const w = 1312, h = 372, d = [];
    heroDefs(d, "o02-"); d.push(K.gradDef("o02-callout", GRADS.callout[0], GRADS.callout[1], 135));
    const b = heroBlock(8, 8, d, "o02-");
    out.push(def("O-02", "Organisms", "首页 Hero 区块", "03-02-hero-section.svg", w, h,
      "1296×356 主体（含 8px 留白共 1312×372）；右上角径向柔光 + 大搜索框 + 热门词 + 三组统计数字。",
      K.svg(w, h, b, d.join(""))));
  }
  // O-03 内页页头
  {
    const w = 1312, h = 196, d = [];
    const g = K.gradUrl("hero", "o03-"); d.push(g.def);
    let b = K.rect(8, 8, 1296, 176, 22, g.url, "rgba(193,204,238,0.7)", 1);
    b += K.domainIconBox(42, 42, 36, "mechanics", d, "o03-di");
    b += K.txt(94, 70, "机械与机器人", { size: 28, weight: 800, color: C.ink1 });
    b += K.rich(42, 108, [{ t: "认识机器人的基本结构、运动形式和机械运动规律。" }], { size: 14, color: C.ink2 });
    b += K.tag(42, 132, "Mechanics & Robotics", "brand");
    b += K.tag(212, 132, "已发布 1 / 目录 5", "green");
    b += K.tag(360, 132, "待发布 4", "slate");
    out.push(def("O-03", "Organisms", "内页页头 Page Head", "03-03-page-head.svg", w, h,
      "1296×176 主体（含 8px 留白共 1312×196）；领域图标 + 28px 单行标题 + 描述 + 状态标签组；分类/全部/详情页通用。",
      K.svg(w, h, b, d.join(""))));
  }
  // O-04 页脚
  {
    const w = 1440, h = 86, d = [];
    const b = footerBar(0, 26, w, d, "o04-");
    out.push(def("O-04", "Organisms", "页脚 Footer", "03-04-footer.svg", w, h,
      "1440×60 内容区（含上方 26px 留白共 1440×86），1px 顶分割线；左侧品牌，右侧统计与版本。", K.svg(w, h, b, "")));
  }
  // O-05 全站跳转图（Figma 兼容，箭头显式三角）
  {
    const w = 1120, h = 470, d = [
      K.gradDef("o05-nb", "#E8EDFF", "#DFE6FF", 135),
      K.gradDef("o05-nv", "#F1EBFF", "#E7E4FF", 135)
    ];
    let b = K.rect(0, 0, w, h, 12, "#F6F8FD");
    const box = (x, y, bw, bh, title, sub, key, stroke = "#C3CEE8", dashed = false) =>
      K.rect(x, y, bw, bh, 12, `url(#o05-${key})`, stroke, stroke === "#4558E8" ? 2 : 1.5,
        dashed ? 'stroke-dasharray="4 3"' : "") +
      K.txt(x + bw / 2, y + 25, title, { size: 13, weight: 700, color: stroke === "#4558E8" ? C.brandDeep : C.ink1, anchor: "middle" }) +
      K.txt(x + bw / 2, y + 43, sub, { size: 11, color: C.ink3, anchor: "middle" });
    const arrow = (x1, y1, x2, y2, dashed = false) => {
      const a = Math.atan2(y2 - y1, x2 - x1), s = 7;
      const p1 = `${x2},${y2} ${x2 - s * Math.cos(a - 0.45)},${y2 - s * Math.sin(a - 0.45)} ${x2 - s * Math.cos(a + 0.45)},${y2 - s * Math.sin(a + 0.45)}`;
      return `<line x1="${x1}" y1="${y1}" x2="${x2 - 4 * Math.cos(a)}" y2="${y2 - 4 * Math.sin(a)}" stroke="#8D9AC4" stroke-width="1.6"${dashed ? ' stroke-dasharray="4 3"' : ""}/><polygon points="${p1}" fill="#8D9AC4"/>`;
    };
    b += box(30, 30, 170, 56, "首页  /", "搜索 · 领域 · 推荐 · 最近", "nb", "#4558E8");
    b += box(250, 30, 170, 56, "知识分类  /categories", "12 个领域入口", "nb");
    b += box(470, 30, 180, 56, "全部知识  /all", "60 目录 · 领域筛选", "nb");
    b += box(700, 30, 170, 56, "我的收藏  /favorites", "LocalStorage · 空状态", "nv");
    b += box(920, 30, 170, 56, "搜索结果  /search?q=", "高亮 · 相关性排序", "nb");
    b += box(250, 170, 190, 56, "领域知识列表", "/category/:categoryId", "nb");
    b += box(500, 170, 200, 68, "知识详情  /knowledge/:id", "正文 · 公式 · 收藏 · 相关", "nv", "#4558E8");
    b += box(770, 170, 180, 56, "待发布占位页", "内容整理中 · 返回分类", "nb", "#C3CEE8", true);
    b += box(500, 310, 200, 56, "404 页面", "无效 ID / 未匹配路径", "nb");
    b += box(30, 310, 200, 56, "待发布目录  /planned", "48 个占位页快捷入口", "nb");
    b += box(770, 310, 320, 56, "搜索下拉建议（全局）", "200ms 防抖 · 仅已发布 · 最多 8 条", "nb");
    b += arrow(200, 58, 246, 58) + arrow(420, 58, 466, 58) + arrow(650, 58, 696, 58) + arrow(870, 58, 916, 58);
    b += arrow(335, 86, 335, 166) + arrow(440, 198, 496, 198) + arrow(700, 198, 766, 198, true) + arrow(600, 238, 600, 306);
    b += arrow(115, 86, 115, 130) + arrow(115, 130, 560, 130) + arrow(560, 130, 560, 166);
    b += arrow(1005, 86, 1005, 130) + arrow(1005, 130, 680, 130) + arrow(680, 130, 680, 166);
    b += arrow(785, 86, 785, 140) + arrow(785, 140, 660, 140) + arrow(660, 140, 660, 166);
    b += arrow(560, 86, 560, 130) + arrow(560, 130, 130, 130) + arrow(130, 130, 130, 306);
    b += arrow(230, 310, 230, 270) + arrow(230, 270, 860, 270) + arrow(860, 270, 860, 232, true);
    out.push(def("O-05", "Organisms", "全站页面跳转图", "03-05-sitemap-flow.svg", w, h,
      "PRD 4.7 / 4.8 全部 10 条站内路由（含 /planned 48 个占位页入口）；箭头为显式三角，兼容 Figma。",
      K.svg(w, h, b, d.join(""))));
  }

  /* ---------- Screens ---------- */
  // S-01 首页桌面完整帧（内容区 1360 / 实际 1296，左右留白 72）
  {
    const w = 1440, h = 1620, d = [K.gradDef("s01-bg", C.bgTop, C.bgBottom, 178)];
    navDefs(d, "s01-"); heroDefs(d, "s01-");
    d.push(K.gradDef("s01-callout", GRADS.callout[0], GRADS.callout[1], 135));
    d.push(K.gradDef("s01-panel", GRADS.panel[0], GRADS.panel[1], 160));
    let b = K.rect(0, 0, w, h, 0, "url(#s01-bg)");
    b += navBar(0, 0, w, d, "s01-");
    b += heroBlock(72, 92, d, "s01-");
    b += sectionHead(72, 478, "01", "知识领域", "Domains", "浏览全部领域 →", "s01-");
    const cats = [
      ["g1", "mathematics", "数学基础", "Mathematics", "理解机器人运动分析、状态估计、控制算法和人工智能所需的数学基础。", 1],
      ["g2", "mechanics", "机械与机器人", "Mechanics & Robotics", "认识机器人的基本结构、运动形式和机械运动规律。", 1],
      ["g3", "embedded", "电子与嵌入式", "Electronics & Embedded", "了解机器人底层电子系统、控制芯片和通信接口。", 1],
      ["g4", "motors", "电机与驱动", "Motors & Drives", "理解机器人如何通过电机和驱动系统产生运动。", 1],
      ["g5", "sensors", "传感器", "Sensors", "认识机器人获取环境信息和自身运动状态的方式。", 1],
      ["g1", "perception", "机器视觉与感知", "Vision & Perception", "理解机器人如何从图像和感知数据中提取有用信息。", 1],
      ["g3", "navigation", "定位与导航", "Localization & Navigation", "理解机器人如何确定自身位置、建立地图并规划移动。", 1],
      ["g2", "control", "运动规划与控制", "Planning & Control", "理解机器人如何从目标出发生成轨迹并执行控制。", 1],
      ["g4", "ai", "人工智能", "Artificial Intelligence", "了解机器学习、深度学习和智能决策的基本方法。", 1],
      ["g6", "foundation-models", "大模型与具身模型", "Foundation Models", "理解大模型如何参与机器人的感知、理解和行动。", 1],
      ["g5", "robot-development", "机器人开发", "Robotics Development", "了解机器人软件系统的开发框架、描述格式和工具链。", 1],
      ["g1", "simulation", "仿真与训练", "Simulation & Training", "理解机器人在虚拟环境中的建模、仿真、训练与现实迁移。", 1]
    ];
    cats.forEach((c, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      b += domainCard(72 + col * 328, 524 + row * 158, 312, 148, c[0], c[1], c[2], c[3], c[4], c[5], d, "s01-");
    });
    b += sectionHead(72, 1024, "02", "编辑推荐", "Start Here", "查看全部知识 →", "s01-");
    const recs = [
      ["g3", "PID 控制", "PID", "PID Control", "根据目标与实际的偏差及其变化趋势调节输出，是机器人最常用的基础控制器。", "算法", "入门", "运动规划与控制"],
      ["g3", "同步定位与建图", "SLAM", "Simultaneous Localization and Mapping", "机器人在未知环境中一边估计自身位置、一边构建环境地图的能力。", "算法", "进阶", "定位与导航"],
      ["g4", "视觉语言动作模型", "VLA", "Vision-Language-Action Model", "把视觉感知、语言理解与机器人动作输出连接起来的多模态模型。", "技术", "进阶", "大模型与具身模型"]
    ];
    recs.forEach((r, i) => {
      b += itemCard(72 + i * 438, 1070, 420, 138, r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], d, "s01-");
    });
    b += sectionHead(72, 1240, "03", "最近浏览", "Recently Viewed", "", "s01-");
    b += K.rect(72, 1286, 1296, 232, 22, "url(#s01-panel)", C.line, 1, 'stroke-dasharray="5 5"');
    b += K.txt(72 + 648, 1376, "0", { size: 46, weight: 800, color: C.brand, anchor: "middle", font: FONT_EN });
    b += K.txt(72 + 648, 1418, "还没有浏览记录", { size: 19, weight: 800, color: C.ink1, anchor: "middle" });
    b += K.txt(72 + 648, 1450, "打开任意一篇知识详情，这里会按访问时间记录最近 10 条。",
      { size: 13.5, color: C.ink2, anchor: "middle" });
    b += footerBar(0, 1560, w, d, "s01-");
    out.push(def("S-01", "Screens", "首页 · 桌面完整帧", "04-01-screen-home-desktop.svg", w, h,
      "1440×1620 长帧，内容区 1360 / 实际 1296（左右留白 72）；含导航、Hero、12 领域卡 4×3、编辑推荐、最近浏览空状态与页脚。",
      K.svg(w, h, b, d.join(""))));
  }

  // S-02 知识详情页桌面
  {
    const w = 1440, h = 1320, d = [K.gradDef("s02-bg", C.bgTop, C.bgBottom, 178)];
    navDefs(d, "s02-"); heroDefs(d, "s02-");
    d.push(K.gradDef("s02-panel", GRADS.panel[0], GRADS.panel[1], 160));
    d.push(K.gradDef("s02-callout", GRADS.callout[0], GRADS.callout[1], 135));
    d.push(K.gradDef("s02-btn", GRADS.btn[0], GRADS.btn[1], 135));
    let b = K.rect(0, 0, w, h, 0, "url(#s02-bg)");
    b += navBar(0, 0, w, d, "s02-");
    b += K.rich(72, 104, [{ t: "首页" }, { t: "   /   " }, { t: "知识分类" }, { t: "   /   " },
      { t: "运动规划与控制" }, { t: "   /   " }, { t: "PID 控制", b: true, c: C.ink1 }],
      { size: 12.5, color: C.ink3 });
    const mainX = 72, mainW = 994, sideX = 1092, sideW = 276;
    d.push(K.gradDef("s02-card", GRADS.card[0], GRADS.card[1], 135));
    b += K.rect(mainX, 126, mainW, 1098, 16, "url(#s02-card)", C.lineSoft, 1);
    b += K.oneLine(mainX + 40, 184, "PID 控制", 20, { size: 30, weight: 800, color: C.ink1 });
    b += K.txt(mainX + 40, 208, "PID Control", { size: 14, weight: 700, color: C.ink3, font: FONT_EN });
    b += K.tag(mainX + 40, 226, "PID", "brand");
    b += K.tag(mainX + 96, 226, "算法", "brand");
    b += K.tag(mainX + 150, 226, "入门", "green");
    b += K.tag(mainX + 204, 226, "已发布", "green");
    b += K.button(mainX + mainW - 154, 168, 114, 40, "收藏", "fav", d, "s02-fav");
    b += K.line(mainX + 40, 272, mainX + mainW - 40, 272, C.line, 1);
    b += K.rect(mainX + 40, 294, mainW - 80, 92, 16, "url(#s02-callout)");
    b += K.rect(mainX + 40, 294, 4, 92, 2, "url(#s02-btn)");
    b += K.txt(mainX + 64, 322, "一句话认识", { size: 12, weight: 800, color: C.brandDeep });
    b += K.rich(mainX + 64, 354, [
      { t: "PID 控制（Proportional-Integral-Derivative Control）是一种根据目标值与实际值之间的误差，按" },
      { t: "比例、积分、微分", b: true, c: C.brandDeep },
      { t: "三种方式计算调节量的闭环控制方法。" }
    ], { size: 15.5, weight: 700, color: C.ink1 });
    const sec = (y, title) => {
      let s = K.rect(mainX + 40, y - 13, 4, 17, 3, "url(#s02-btn)");
      s += K.txt(mainX + 54, y, title, { size: 19, weight: 800, color: C.ink1 });
      return s;
    };
    b += sec(438, "通俗解释");
    b += K.bodyText(mainX + 40, 472, "想象你在调节淋浴水温：水太凉就把龙头往热水方向拧，拧的幅度取决于差多少度——这就是比例作用；如果发现水温一直偏凉，哪怕只差一点点，你会再补一点直到不凉——这就是积分作用在消除长期偏差；如果水温正在快速变热，你会提前收手防止烫到——这就是微分作用在预判趋势。",
      { size: 15, maxUnits: 59, lineHeight: 27, maxLines: 3 });
    b += sec(604, "核心原理与公式");
    b += K.rect(mainX + 40, 624, mainW - 80, 66, 12, "url(#s02-panel)", C.line, 1);
    b += K.txt(mainX + mainW / 2, 666, "u(t) = Kₚ e(t) + Kᵢ ∫₀ᵗ e(τ) dτ + K_d de(t)/dt",
      { size: 17, weight: 600, color: C.brandDeep, anchor: "middle", font: FONT_EN });
    b += sec(736, "机器人中的应用");
    b += K.bodyText(mainX + 40, 770, "PID 几乎贯穿机器人的各个控制环节：旋转关节角度控制、移动底盘速度控制、无人机姿态与高度稳定，都常用 PID 或其串级结构。典型链路是：编码器或 IMU 测出当前状态 → 控制器计算误差 → PID 输出 PWM 或电流指令 → 电机驱动器执行。",
      { size: 15, maxUnits: 59, lineHeight: 27, maxLines: 3 });
    b += sec(906, "容易混淆的概念");
    [["运动学", "研究物体如何运动，不直接考虑产生运动的力。"],
     ["动力学", "研究力、力矩与运动的关系，用于精确建模与控制。"]].forEach(([k, v], i) => {
      b += K.rect(mainX + 40, 926 + i * 48, mainW - 80, 40, 12, "url(#s02-panel)", C.line, 1);
      b += K.txt(mainX + 56, 952 + i * 48, k, { size: 13.5, weight: 700, color: C.brandDeep });
      b += K.txt(mainX + 132, 952 + i * 48, v, { size: 13.5, color: C.ink2 });
    });
    b += sec(1062, "相关知识点");
    let cx = mainX + 40;
    ["MPC 模型预测控制", "编码器 Encoder", "FOC 磁场定向控制"].forEach((label) => {
      const cw = Math.round([...label].reduce((a, ch) => a + (/[\x00-\x7F]/.test(ch) ? 0.62 : 1), 0) * 13 + 24);
      b += K.rect(cx, 1082, cw, 34, 9, "url(#s02-panel)", "rgba(69,88,232,0.18)", 1);
      b += K.txt(cx + 12, 1104, label, { size: 13, weight: 700, color: C.brandDeep });
      cx += cw + 8;
    });
    // 侧栏
    b += K.rect(sideX, 126, sideW, 260, 16, "url(#s02-panel)", C.lineSoft, 1);
    b += K.rect(sideX + 20, 150, 3, 14, 2, "url(#s02-btn)");
    b += K.txt(sideX + 32, 162, "本页目录", { size: 13.5, weight: 800, color: C.ink1 });
    ["一句话认识", "通俗解释", "生活中的例子", "核心原理", "机器人中的应用", "容易混淆的概念", "延伸阅读"]
      .forEach((t, i) => { b += K.oneLine(sideX + 20, 194 + i * 28, t, 22, { size: 13, weight: i === 0 ? 700 : 600, color: i === 0 ? C.brandDeep : C.ink2 }); });
    b += K.rect(sideX, 402, sideW, 236, 16, "url(#s02-panel)", C.lineSoft, 1);
    b += K.rect(sideX + 20, 426, 3, 14, 2, "url(#s02-btn)");
    b += K.txt(sideX + 32, 438, "知识档案", { size: 13.5, weight: 800, color: C.ink1 });
    [["所属领域", "运动规划与控制"], ["知识类型", "算法"], ["难度等级", "入门"],
     ["内容状态", "已发布"], ["更新日期", "2026-12-25"]].forEach(([k, v], i) => {
      const y = 474 + i * 32;
      b += K.txt(sideX + 20, y, k, { size: 12.5, color: C.ink3 });
      b += K.txt(sideX + sideW - 20, y, v, { size: 12.5, weight: 700, color: C.ink1, anchor: "end" });
    });
    b += footerBar(0, 1264, w, d, "s02-");
    out.push(def("S-02", "Screens", "知识详情 · 桌面完整帧", "04-02-screen-detail-desktop.svg", w, h,
      "1440×1320；左正文 994px + 右侧栏 276px，包含完整四段式内容、公式、提示与档案。",
      K.svg(w, h, b, d.join(""))));
  }

  // S-03 首页移动端
  {
    const w = 390, h = 1100, d = [K.gradDef("s03-bg", C.bgTop, C.bgBottom, 178)];
    navDefs(d, "s03-"); heroDefs(d, "s03-");
    d.push(K.gradDef("s03-callout", GRADS.callout[0], GRADS.callout[1], 135));
    let b = K.rect(0, 0, w, h, 0, "url(#s03-bg)");
    b += K.rect(0, 0, w, 58, 0, "url(#s03-navbg)");
    b += K.line(0, 57, w, 57, "rgba(200,211,232,0.7)", 1);
    b += K.rect(16, 14, 30, 30, 9, "url(#s03-logo-)");
    d.push(K.gradDef("s03-logo-", GRADS.btn[0], GRADS.btn[1], 135));
    b += K.txt(31, 35, "知", { size: 15, weight: 800, color: C.white, anchor: "middle" });
    b += K.txt(54, 35, "具知", { size: 17, weight: 800, color: C.ink1 });
    b += K.rect(142, 12, 194, 34, 9, "url(#s03-navsearch)", C.line, 1);
    b += K.searchIcon(152, 21, 15, C.ink3);
    b += K.txt(174, 34, "搜索知识点…", { size: 12.5, color: C.ink3 });
    b += K.rect(344, 12, 30, 34, 8, "url(#s03-callout)");
    b += K.txt(359, 34, "☰", { size: 16, weight: 700, color: C.ink2, anchor: "middle" });
    // 移动 Hero
    b += K.rect(16, 74, 358, 328, 22, "url(#s03-hero)", "rgba(193,204,238,0.7)", 1);
    b += K.circle(20, 104, 4, C.brand);
    b += K.txt(34, 109, "具身智能通识百科 · V1.0", { size: 12.5, weight: 700, color: C.brandDeep });
    b += K.oneLine(36, 154, "让复杂的具身智能知识变得简单易懂", 18, { size: 25, weight: 800, color: C.ink1 });
    b += K.bodyText(36, 186, "一句话认识、通俗解释、生活实例，以及它在真实机器人中的用途。无需登录，打开即查。",
      { size: 13.5, maxUnits: 24, lineHeight: 22, maxLines: 3 });
    b += K.rect(36, 258, 318, 44, 12, "url(#s03-navsearch)", C.line, 1);
    b += K.searchIcon(48, 270, 17, C.ink3);
    b += K.oneLine(74, 285, "搜索 PID、VLA、SLAM……", 22, { size: 13.5, color: C.ink3 });
    b += K.button(264, 263, 84, 34, "搜索", "primary", d, "s03-hbtn");
    b += K.txt(36, 330, "热门搜索：PID · VLA · SLAM · ROS 2", { size: 12, weight: 700, color: C.ink3 });
    b += K.line(36, 346, 354, 346, "rgba(190,203,235,0.65)", 1);
    [["12", "领域"], ["60", "知识点"], ["12", "样板文章"]].forEach(([n, l], i) => {
      b += K.txt(36 + i * 108, 378, n, { size: 18, weight: 800, color: C.brandDeep, font: FONT_EN });
      b += K.txt(64 + i * 108, 377, l, { size: 12, color: C.ink2 });
    });
    // 移动区块
    b += sectionHead(16, 436, "01", "知识领域", "", "", "s03-");
    const mCats = [["g1", "mathematics", "数学基础", "Mathematics", "理解机器人所需的数学基础。", 1],
                   ["g2", "mechanics", "机械与机器人", "Mechanics & Robotics", "认识机器人结构与运动规律。", 1],
                   ["g3", "embedded", "电子与嵌入式", "Electronics & Embedded", "了解底层电子与控制芯片。", 1]];
    mCats.forEach((c, i) => {
      b += domainCard(16, 468 + i * 158, 358, 148, c[0], c[1], c[2], c[3], c[4], c[5], d, "s03-");
    });
    b += sectionHead(16, 956, "02", "编辑推荐", "", "", "s03-");
    b += itemCard(16, 988, 358, 138, "g3", "PID 控制", "PID", "PID Control",
      "根据目标与实际的偏差及其变化趋势调节输出，是机器人最常用的基础控制器。",
      "算法", "入门", "运动规划与控制", d, "s03-");
    out.push(def("S-03", "Screens", "首页 · 移动端完整帧", "04-03-screen-home-mobile.svg", w, h,
      "390×1100；移动导航 58px 折叠菜单、Hero 单列、领域卡与推荐卡单列 358px、内边距 16px。",
      K.svg(w, h, b, d.join(""))));
  }

  // S-04 知识分类桌面完整帧（对应 1440 宽 1360 内容区修正后的 4 列布局）
  {
    const w = 1440, h = 940, d = [K.gradDef("s04-bg", C.bgTop, C.bgBottom, 178)];
    navDefs(d, "s04-"); heroDefs(d, "s04-");
    let b = K.rect(0, 0, w, h, 0, "url(#s04-bg)");
    b += navBar(0, 0, w, d, "s04-");
    b += K.rich(72, 104, [{ t: "首页" }, { t: "   /   " }, { t: "知识分类", b: true, c: C.ink1 }],
      { size: 12.5, color: C.ink3 });
    b += K.rect(72, 126, 1296, 176, 22, "url(#s04-hero)", "rgba(193,204,238,0.7)", 1);
    b += K.txt(106, 178, "知识分类", { size: 28, weight: 800, color: C.ink1 });
    b += K.rich(106, 214, [
      { t: "按" }, { t: "12 个一级领域", b: true, c: C.brandDeep },
      { t: "组织具身智能知识体系；每个领域收录 5 个核心知识点，点击卡片进入该领域列表。" }
    ], { size: 14, color: C.ink2 });
    b += K.tag(106, 238, "12 个领域", "brand");
    b += K.tag(204, 238, "60 个知识点目录", "green");
    b += K.tag(356, 238, "12 篇已发布样板", "warm");
    const cats = [
      ["g1", "mathematics", "数学基础", "Mathematics", "理解机器人运动分析、状态估计、控制算法和人工智能所需的数学基础。"],
      ["g2", "mechanics", "机械与机器人", "Mechanics & Robotics", "认识机器人的基本结构、运动形式和机械运动规律。"],
      ["g3", "embedded", "电子与嵌入式", "Electronics & Embedded", "了解机器人底层电子系统、控制芯片和通信接口。"],
      ["g4", "motors", "电机与驱动", "Motors & Drives", "理解机器人如何通过电机和驱动系统产生运动。"],
      ["g5", "sensors", "传感器", "Sensors", "认识机器人获取环境信息和自身运动状态的方式。"],
      ["g1", "perception", "机器视觉与感知", "Vision & Perception", "理解机器人如何从图像和感知数据中提取有用信息。"],
      ["g3", "navigation", "定位与导航", "Localization & Navigation", "理解机器人如何确定自身位置、建立地图并规划移动。"],
      ["g2", "control", "运动规划与控制", "Planning & Control", "理解机器人如何从目标出发生成轨迹并执行控制。"],
      ["g4", "ai", "人工智能", "Artificial Intelligence", "了解机器学习、深度学习和智能决策的基本方法。"],
      ["g6", "foundation-models", "大模型与具身模型", "Foundation Models", "理解大模型如何参与机器人的感知、理解和行动。"],
      ["g5", "robot-development", "机器人开发", "Robotics Development", "了解机器人软件系统的开发框架、描述格式和工具链。"],
      ["g1", "simulation", "仿真与训练", "Simulation & Training", "理解机器人在虚拟环境中的建模、仿真、训练与现实迁移。"]
    ];
    cats.forEach((c, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const x = 72 + col * 328, y = 342 + row * 158;
      const g = K.gradUrl(c[0], "s04-dc-" + i); d.push(g.def);
      b += K.rect(x, y, 312, 142, 16, g.url, C.lineSoft, 1);
      b += K.domainIconBox(x + 20, y + 20, 36, c[1], d, "s04-di-" + i);
      b += K.oneLine(x + 68, y + 38, String(i + 1).padStart(2, "0") + " · " + c[2], 14,
        { size: 15.5, weight: 800, color: C.ink1 });
      b += K.oneLine(x + 68, y + 56, c[3], 18, { size: 11, weight: 700, color: C.ink3, font: FONT_EN });
      b += K.bodyText(x + 20, y + 84, c[4], { size: 12, maxUnits: 23, lineHeight: 19, maxLines: 2 });
      b += K.line(x + 20, y + 116, x + 292, y + 116, "rgba(206,217,238,0.7)", 1);
      b += K.rich(x + 20, y + 134, [{ t: "目录 5 · " }, { t: "已发布 1", b: true, c: C.brandDeep }],
        { size: 11.5, color: C.ink3 });
      b += K.txt(x + 292, y + 134, "进入领域 →", { size: 11.5, weight: 700, color: C.brandDeep, anchor: "end" });
    });
    b += footerBar(0, 872, w, d, "s04-");
    out.push(def("S-04", "Screens", "知识分类 · 桌面完整帧", "04-04-screen-categories-desktop.svg", w, h,
      "1440×940；内容区 1360 / 实际 1296（左右留白 72），12 个领域卡 4 列 × 3 行。",
      K.svg(w, h, b, d.join(""))));
  }

  // S-05 待发布目录桌面完整帧（48 个占位页入口）
  {
    const w = 1440, h = 940, d = [K.gradDef("s05-bg", C.bgTop, C.bgBottom, 178)];
    navDefs(d, "s05-"); heroDefs(d, "s05-");
    let b = K.rect(0, 0, w, h, 0, "url(#s05-bg)");
    b += navBar(0, 0, w, d, "s05-");
    b += K.rich(72, 104, [{ t: "首页" }, { t: "   /   " }, { t: "全部知识" }, { t: "   /   " },
      { t: "待发布目录", b: true, c: C.ink1 }], { size: 12.5, color: C.ink3 });
    b += K.rect(72, 126, 1296, 176, 22, "url(#s05-hero)", "rgba(193,204,238,0.7)", 1);
    b += K.txt(106, 178, "待发布目录 · 48 个占位页", { size: 28, weight: 800, color: C.ink1 });
    b += K.rich(106, 214, [{ t: "60 个核心知识点中已有 " }, { t: "12 篇样板文章", b: true, c: C.brandDeep },
      { t: "发布，其余 48 个目录条目均可点击进入各自的内容占位页。" }], { size: 14, color: C.ink2 });
    b += K.tag(106, 238, "48 个可跳转占位页", "slate");
    b += K.tag(274, 238, "12 个领域 × 4 篇", "brand");
    b += K.tag(430, 238, "12 篇已发布", "green");
    const groups = [
      ["mathematics", "数学基础", ["向量", "微积分", "概率论", "优化理论"]],
      ["mechanics", "机械与机器人", ["关节", "连杆", "运动学", "动力学"]],
      ["embedded", "电子与嵌入式", ["微控制器", "模数转换", "通用输入输出", "CAN 总线"]],
      ["motors", "电机与驱动", ["伺服电机", "无刷直流电机", "编码器", "电机驱动器"]],
      ["sensors", "传感器", ["RGB 相机", "深度相机", "激光雷达", "力/力矩传感器"]],
      ["perception", "机器视觉与感知", ["图像识别", "图像分割", "点云", "位姿估计"]],
      ["navigation", "定位与导航", ["里程计", "地图构建", "路径搜索", "避障"]],
      ["control", "运动规划与控制", ["模型预测控制", "轨迹规划", "阻抗控制", "导纳控制"]],
      ["ai", "人工智能", ["机器学习", "深度学习", "模仿学习", "神经网络"]],
      ["foundation-models", "大模型与具身模型", ["大语言模型", "视觉语言模型", "Transformer", "扩散策略"]],
      ["robot-development", "机器人开发", ["MoveIt 2", "统一机器人描述格式", "坐标变换系统", "ROS 可视化工具"]],
      ["simulation", "仿真与训练", ["MuJoCo", "Isaac Sim", "域随机化", "数字孪生"]]
    ];
    groups.forEach(([key, name, links], i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const x = 72 + col * 432, y = 338 + row * 128;
      const g = K.gradUrl("g" + ((i % 6) + 1), "s05-c" + i + "-"); d.push(g.def);
      b += K.rect(x, y, 416, 116, 16, g.url, C.lineSoft, 1);
      b += K.domainIconBox(x + 16, y + 16, 32, key, d, "s05-di" + i);
      b += K.oneLine(x + 58, y + 34, name, 16, { size: 15, weight: 800, color: C.ink1 });
      b += K.txt(x + 400, y + 34, "4 篇", { size: 11.5, weight: 700, color: C.ink3, anchor: "end" });
      links.forEach((t, j) => {
        const lx = x + 16 + (j % 2) * 196, ly = y + 58 + Math.floor(j / 2) * 28;
        b += K.rect(lx, ly, 188, 24, 7, "url(#s05-panel)", C.lineSoft, 1);
        b += K.oneLine(lx + 8, ly + 16, t, 16, { size: 11.5, weight: 700, color: C.ink1 });
        b += K.txt(lx + 180, ly + 16, "→", { size: 11.5, weight: 700, color: C.brandDeep, anchor: "end" });
      });
    });
    d.push(K.gradDef("s05-panel", GRADS.btnSoft[0], GRADS.btnSoft[1], 135));
    b += footerBar(0, 872, w, d, "s05-");
    out.push(def("S-05", "Screens", "待发布目录 · 桌面完整帧", "04-05-screen-planned-index.svg", w, h,
      "1440×940；内容区 1360 / 实际 1296（左右留白 72），12 个领域卡 3 列 × 4 行，列出 48 个可点击占位页入口。",
      K.svg(w, h, b, d.join(""))));
  }
  return out;
}
module.exports = { organismsAndScreens };
