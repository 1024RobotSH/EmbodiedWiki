/* ============================================================
   具知 Embodied Wiki · SVG 组件定义 B：Molecules（卡片与内容块）
   ============================================================ */
"use strict";
const K = require("./svg-kit");
const { C, GRADS, FONT, FONT_EN } = K;
const def = (id, group, name, file, w, h, note, svg, effects) =>
  ({ id, group, name, file, w, h, note, svg, effects: effects || "" });

function molecules() {
  const out = [];

  // M-01 领域卡片（g1）
  {
    const w = 292, h = 164, d = [];
    const g = K.gradUrl("g1", "m01-"); d.push(g.def);
    let b = K.softShadow(0, 0, w - 4, h - 8, 16, "sm");
    b += K.rect(0, 0, w - 4, h - 8, 16, g.url, C.lineSoft, 1);
    b += K.domainIconBox(20, 20, 36, "mathematics", d, "m01di");
    b += K.oneLine(68, 38, "数学基础", 12, { size: 16, weight: 800, color: C.ink1 });
    b += K.oneLine(68, 56, "Mathematics", 18, { size: 11.5, weight: 700, color: C.ink3, font: FONT_EN });
    b += K.bodyText(20, 84, "理解机器人运动分析、状态估计、控制算法和人工智能所需的数学基础。",
      { size: 12.5, weight: 400, color: C.ink2, maxUnits: 21, lineHeight: 20, maxLines: 2 });
    b += K.line(20, 122, w - 24, 122, "rgba(206,217,238,0.7)", 1);
    b += K.rich(20, 143, [{ t: "5 个知识点 · " }, { t: "1 篇已发布", b: true, c: C.brandDeep }],
      { size: 11.5, weight: 600, color: C.ink3 });
    b += K.txt(w - 28, 143, "→", { size: 14, weight: 700, color: C.brandDeep, anchor: "end" });
    out.push(def("M-01", "Molecules", "领域卡片 Domain Card", "02-01-card-domain.svg", w, h,
      "288×156 主体（含 4px 阴影留白共 292×164），圆角 16，渐变 g1；标题单行，描述最多两行省略，底部数量强调加粗。",
      K.svg(w, h, b, d.join("")), "卡片 Hover: Y-3 + Drop Shadow md + Stroke #4558E8 42%"));
  }

  // M-02 6 组渐变变体
  {
    const w = 1120, h = 372, d = [K.gradDef("m02-bg", C.bgTop, C.bgBottom, 178)];
    let b = K.rect(0, 0, w, h, 16, "url(#m02-bg)");
    b += K.txt(24, 38, "Domain Card · 6 组渐变 Variant", { size: 17, weight: 800, color: C.ink1 });
    const list = [
      ["g1", "数学基础", "mathematics"], ["g2", "机械与机器人", "mechanics"],
      ["g3", "电子与嵌入式", "embedded"], ["g4", "电机与驱动", "motors"],
      ["g5", "传感器", "sensors"], ["g6", "大模型与具身模型", "foundation-models"]
    ];
    list.forEach(([key, name, icon], i) => {
      const col = i % 3, row = Math.floor(i / 3);
      const x = 24 + col * 360, y = 60 + row * 150;
      const g = K.gradUrl(key, "m02-" + key + "-"); d.push(g.def);
      b += K.rect(x, y, 336, 132, 16, g.url, C.lineSoft, 1);
      b += K.domainIconBox(x + 18, y + 18, 36, icon, d, "m02di" + i);
      b += K.txt(x + 66, y + 36, name, { size: 16, weight: 800, color: C.ink1 });
      b += K.txt(x + 18, y + 82, `${GRADS[key][0]} → ${GRADS[key][1]}`,
        { size: 11, weight: 700, color: C.brandDeep, font: FONT_EN });
      b += K.rich(x + 18, y + 112, [{ t: "目录 5 · " }, { t: "已发布 1", b: true, c: C.brandDeep }],
        { size: 11.5, color: C.ink3 });
    });
    out.push(def("M-02", "Molecules", "领域卡 6 组渐变变体", "02-02-domain-variants.svg", w, h,
      "12 个领域按 6 组渐变循环复用；Figma 中建 Domain Card 的 6 个渐变 Variant。",
      K.svg(w, h, b, d.join(""))));
  }

  // M-03 知识点卡片（已发布）
  {
    const w = 392, h = 154, d = [];
    const g = K.gradUrl("g3", "m03-"); d.push(g.def);
    let b = K.softShadow(0, 0, w - 4, h - 8, 16, "sm");
    b += K.rect(0, 0, w - 4, h - 8, 16, g.url, C.lineSoft, 1);
    b += K.oneLine(20, 34, "PID 控制", 16, { size: 16, weight: 800, color: C.ink1 });
    b += K.tag(112, 17, "PID", "brand");
    b += K.tag(162, 17, "已发布", "green");
    b += K.oneLine(20, 54, "PID Control", 34, { size: 12, weight: 700, color: C.ink3, font: FONT_EN });
    b += K.bodyText(20, 78, "根据目标与实际的偏差及其变化趋势调节输出，是机器人最常用的基础控制器。",
      { size: 13, maxUnits: 25, lineHeight: 21, maxLines: 2 });
    b += K.tag(20, 112, "算法", "brand");
    b += K.tag(70, 112, "入门", "green");
    b += K.txt(w - 24, 126, "运动规划与控制", { size: 11.5, weight: 700, color: C.ink3, anchor: "end" });
    out.push(def("M-03", "Molecules", "知识点卡片（已发布）", "02-03-card-item-published.svg", w, h,
      "388×146 主体（含 4px 阴影留白共 392×154），渐变按 ID 分配；标题/英文名单行，简介两行，底部标签+所属领域。",
      K.svg(w, h, b, d.join("")), "Hover: Y-3 + Drop Shadow md + Stroke #4558E8 42%"));
  }

  // M-04 知识点卡片（待发布占位入口）
  {
    const w = 392, h = 168, d = [];
    const g = K.gradUrl("g1", "m04-"); d.push(g.def);
    let b = K.rect(0, 0, w - 4, h - 8, 16, g.url, C.lineSoft, 1, 'opacity="0.92"');
    b += K.oneLine(20, 34, "向量", 14, { size: 16, weight: 800, color: C.ink1 });
    b += K.tag(72, 17, "待发布", "slate");
    b += K.oneLine(20, 54, "Vector", 30, { size: 12, weight: 700, color: C.ink3, font: FONT_EN });
    b += K.bodyText(20, 78, "同时具有大小和方向的数学对象，是描述位置、速度和力的基本语言。",
      { size: 13, maxUnits: 25, lineHeight: 21, maxLines: 2 });
    b += K.txt(20, 124, "内容整理中 · 查看占位页 →", { size: 11.5, weight: 700, color: C.brandDeep });
    b += K.tag(20, 134, "基础概念", "brand");
    b += K.tag(82, 134, "入门", "green");
    b += K.txt(w - 24, 148, "数学基础", { size: 11.5, weight: 700, color: C.ink3, anchor: "end" });
    out.push(def("M-04", "Molecules", "知识点卡片（待发布）", "02-04-card-item-pending.svg", w, h,
      "388×160 主体（含 4px 阴影留白共 392×168），92% 不透明度 + 「待发布」灰标签 + 「查看占位页 →」提示，点击进入对应占位页。",
      K.svg(w, h, b, d.join(""))));
  }

  // M-05 搜索结果卡片
  {
    const w = 1132, h = 142, d = [K.gradUrl("g3", "m05-")];
    d[0] = K.gradDef("m05-g", GRADS.g3[0], GRADS.g3[1], 135);
    let b = K.rect(0, 0, w - 4, h - 8, 16, "url(#m05-g)", C.lineSoft, 1);
    b += K.oneLine(22, 36, "PID 控制", 30, { size: 17, weight: 800, color: C.ink1 });
    b += K.txt(108, 36, "PID Control", { size: 12, weight: 700, color: C.ink3, font: FONT_EN });
    b += K.tag(212, 20, "PID", "brand");
    b += K.tag(262, 20, "已发布", "green");
    b += K.rich(22, 66, [
      { t: "根据目标与实际的偏差及其变化趋势调节输出，是机器人最常用的" },
      { t: "PID", b: true, c: C.hitInk },
      { t: "基础控制器。" }
    ], { size: 13.5, color: C.ink2 });
    b += K.rect(22, 86, 24, 18, 4, C.hitBg);
    b += K.txt(34, 100, "PID", { size: 12, weight: 700, color: C.hitInk, anchor: "middle", font: FONT_EN });
    b += K.txt(56, 100, "匹配缩写 · 运动规划与控制", { size: 12, weight: 600, color: C.ink3 });
    b += K.txt(w - 28, 100, "查看详情 →", { size: 12.5, weight: 700, color: C.brandDeep, anchor: "end" });
    out.push(def("M-05", "Molecules", "搜索结果卡片", "02-05-card-result.svg", w, h,
      "命中词用 #FFE7A8 高亮 + #7A4700 加粗；显示匹配字段与所属领域，按相关性排序。",
      K.svg(w, h, b, d.join(""))));
  }

  // M-06 搜索下拉建议
  {
    const w = 376, h = 236;
    const gp = K.gradUrl("panel", "m06-p-"), gi = K.gradUrl("g1", "m06-i-");
    const d = [gp.def, gi.def];
    let b = K.softShadow(0, 0, w - 8, h - 8, 16, "lg");
    b += K.rect(0, 0, w - 8, h - 8, 16, gp.url, C.line, 1);
    b += K.txt(16, 26, "搜索建议 · 3 条匹配（示例）", { size: 12, weight: 700, color: C.ink3 });
    const rows = [["PID", "PID 控制", "运动规划与控制"], ["SLAM", "同步定位与建图", "定位与导航"], ["FOC", "磁场定向控制", "电机与驱动"]];
    rows.forEach(([ab, title, cat], i) => {
      const y = 38 + i * 46;
      if (i === 0) b += K.rect(8, y, w - 24, 42, 9, gi.url);
      b += K.tag(18, y + 11, ab, "brand", { h: 20, size: 10.5 });
      b += K.oneLine(76, y + 26, title, 14, { size: 14, weight: 700, color: C.ink1 });
      b += K.txt(w - 22, y + 26, cat, { size: 11.5, weight: 600, color: C.ink3, anchor: "end" });
    });
    b += K.line(8, 184, w - 16, 184, C.line, 1);
    b += K.txt(18, 210, "查看全部结果 →", { size: 12.5, weight: 700, color: C.brandDeep });
    out.push(def("M-06", "Molecules", "搜索下拉建议面板", "02-06-dropdown-panel.svg", w, h,
      "368×228 主体（含 4px 阴影留白共 376×236）；200ms 防抖，仅索引已发布文章，最多 8 条，↑↓ 选中态为渐变 g1 底；底部「查看全部结果」。",
      K.svg(w, h, b, d.join(""))));
  }

  // M-07 一句话认识
  {
    const w = 1132, h = 118;
    const gc = K.gradUrl("callout", "m07-c-"), gb = K.gradUrl("btn", "m07b-");
    const d = [gc.def, gb.def];
    let b = K.rect(0, 0, w - 4, h - 8, 16, gc.url);
    b += K.rect(0, 0, 4, h - 8, 2, gb.url);
    b += K.txt(24, 30, "一句话认识", { size: 12, weight: 800, color: C.brandDeep, spacing: 0.5 });
    b += K.rich(24, 62, [
      { t: "PID 控制（Proportional-Integral-Derivative Control）是一种根据目标值与实际值之间的误差，按" },
      { t: "比例、积分、微分", b: true, c: C.brandDeep },
      { t: "三种方式计算调节量的闭环控制方法。" }
    ], { size: 16, weight: 700, color: C.ink1 });
    out.push(def("M-07", "Molecules", "一句话认识 Callout", "02-07-callout-intro.svg", w, h,
      "16px Bold + 4px 蓝紫渐变左竖条 + #ECEFFF→#F3ECFF 渐变底；核心术语 #2F3FC4 加粗。",
      K.svg(w, h, b, d.join(""))));
  }

  // M-08 提示块
  {
    const w = 1052, h = 84, d = [];
    let b = K.rect(0, 0, w - 4, h - 8, 12, "url(#m08-g)", "rgba(232,178,122,0.5)", 1);
    d.push(K.gradDef("m08-g", GRADS.g6[0], GRADS.g6[1], 135));
    b += K.rich(18, 30, [{ t: "整定要点：", b: true, c: C.warm },
      { t: "只有比例项往往存在消除不掉的稳态误差；加入积分项可消除它，但会带来超调风险；微分项通过预判趋势抑制超调。" }],
      { size: 13.5, color: "#6B4216" });
    out.push(def("M-08", "Molecules", "提示 / 注意块", "02-08-callout-tip.svg", w, h,
      "暖橙渐变 g6 + 1px 橙边框；标签 #B8651B Bold，正文 #6B4216。", K.svg(w, h, b, d.join(""))));
  }

  // M-09 公式块
  {
    const w = 1052, h = 108;
    const gp = K.gradUrl("panel", "m09-p-");
    const d = [gp.def, K.gradDef("m09-chip", C.brandSoft, C.brandSoft, 0)];
    let b = K.rect(0, 0, w - 4, h - 8, 12, gp.url, C.line, 1);
    b += K.txt((w - 4) / 2, 42, "u(t) = Kₚ e(t) + Kᵢ ∫₀ᵗ e(τ) dτ + K_d de(t)/dt",
      { size: 18, weight: 600, color: C.brandDeep, anchor: "middle", font: FONT_EN });
    b += K.rect(20, 62, 42, 20, 5, "url(#m09-chip)");
    b += K.txt(41, 76, "u(t)", { size: 11.5, weight: 700, color: C.brandDeep, anchor: "middle", font: FONT_EN });
    b += K.txt(72, 76, "控制器输出（如电机目标转速、阀门开度）", { size: 13, weight: 400, color: C.ink2 });
    out.push(def("M-09", "Molecules", "公式与变量解释块", "02-09-formula-box.svg", w, h,
      "LaTeX / KaTeX 渲染区；居中 17px #2F3FC4，下方变量 chips 为 #E6EAFF 底粗体。",
      K.svg(w, h, b, d.join(""))));
  }

  // M-10 易混淆概念对比
  {
    const w = 1052, h = 128;
    const gp = K.gradUrl("panel", "m10-p-"), gb = K.gradUrl("btn", "m10-b-");
    const d = [gp.def, gb.def];
    let b = K.txt(0, 18, "容易混淆的概念", { size: 16, weight: 800, color: C.ink1 });
    b += K.rect(0, 4, 4, 17, 3, gb.url);
    [["运动学", "研究物体如何运动，不直接考虑产生运动的力。"],
     ["动力学", "研究力、力矩与运动的关系，用于精确建模与控制。"]].forEach(([k, v], i) => {
      const y = 32 + i * 46;
      b += K.rect(0, y, w - 4, 40, 12, gp.url, C.line, 1);
      b += K.txt(16, y + 25, k, { size: 13.5, weight: 700, color: C.brandDeep });
      b += K.txt(92, y + 25, v, { size: 13.5, weight: 400, color: C.ink2 });
    });
    out.push(def("M-10", "Molecules", "易混淆概念对比块", "02-10-compare-box.svg", w, h,
      "章节题 19px + 4px 渐变竖条；对比项浅渐变底，概念名 #2F3FC4 Bold。", K.svg(w, h, b, d.join(""))));
  }

  // M-11 相关知识点标签
  {
    const w = 640, h = 78;
    const g1 = K.gradUrl("g1", "m11-g1-");
    const d = [g1.def, K.gradDef("m11-slate", C.slateBg, C.slateBg, 0)];
    let b = K.txt(0, 18, "相关知识点", { size: 16, weight: 800, color: C.ink1 });
    const chips = [["磁场定向控制 (FOC)", g1.url], ["PID 控制", g1.url], ["同步定位与建图 (SLAM)", g1.url], ["轨迹规划 · 待发布", "url(#m11-slate)"]];
    let x = 0;
    chips.forEach(([label, fill], i) => {
      const cw = Math.round([...label].reduce((a, ch) => a + (/[\x00-\x7F]/.test(ch) ? 0.62 : 1), 0) * 13 + 24);
      const y = 34;
      b += K.rect(x, y, cw, 34, 9, fill.startsWith("url(") ? fill : `url(#${fill})`, i === 3 ? C.line : "rgba(69,88,232,0.18)", 1);
      b += K.txt(x + 12, y + 22, label, { size: 13, weight: 700, color: i === 3 ? C.slate : C.brandDeep });
      x += cw + 8;
    });
    out.push(def("M-11", "Molecules", "相关知识点 Chips", "02-11-related-chips.svg", w, h,
      "已发布为蓝紫渐变 g1 + #2F3FC4；待发布为 #E8ECF4 + #6B7690，点击进入对应占位页（PRD 4.8）。",
      K.svg(w, h, b, d.join(""))));
  }

  // M-12 侧边目录卡
  {
    const w = 292, h = 280, d = [];
    const g = K.gradUrl("panel", "m12-"); d.push(g.def);
    let b = K.rect(0, 0, w - 4, h - 8, 16, g.url, C.lineSoft, 1);
    b += K.rect(20, 24, 3, 14, 2, "url(#m12b-)");
    d.push(K.gradDef("m12b-", C.brand, C.brand2, 135));
    b += K.txt(32, 36, "本页目录", { size: 13.5, weight: 800, color: C.ink1 });
    ["一句话认识", "通俗解释", "生活中的例子", "核心原理与公式", "机器人中的应用", "容易混淆的概念", "相关知识点"]
      .forEach((t, i) => { b += K.oneLine(20, 68 + i * 28, t, 22, { size: 13, weight: i === 0 ? 700 : 600, color: i === 0 ? C.brandDeep : C.ink2 }); });
    out.push(def("M-12", "Molecules", "侧边目录卡 TOC", "02-12-sidebar-toc.svg", w, h,
      "276px 宽，sticky top 86；目录项单行 13px，激活项 #2F3FC4 Bold。", K.svg(w, h, b, d.join(""))));
  }

  // M-13 知识档案卡
  {
    const w = 292, h = 244, d = [];
    const g = K.gradUrl("panel", "m13-"); d.push(g.def);
    let b = K.rect(0, 0, w - 4, h - 8, 16, g.url, C.lineSoft, 1);
    b += K.rect(20, 24, 3, 14, 2, C.brand);
    b += K.txt(32, 36, "知识档案", { size: 13.5, weight: 800, color: C.ink1 });
    [["所属领域", "运动规划与控制"], ["知识类型", "算法"], ["难度等级", "入门"],
     ["内容状态", "已发布"], ["更新日期", "2026-12-25"]].forEach(([k, v], i) => {
      const y = 72 + i * 32;
      b += K.txt(20, y, k, { size: 12.5, weight: 600, color: C.ink3 });
      b += K.oneLine(w - 24, y, v, 14, { size: 12.5, weight: 700, color: C.ink1, anchor: "end" });
      if (i < 4) b += K.line(20, y + 10, w - 24, y + 10, C.line, 1, 'stroke-dasharray="3 3"');
    });
    out.push(def("M-13", "Molecules", "知识档案卡 Meta", "02-13-sidebar-meta.svg", w, h,
      "元数据只读展示，对应 Frontmatter 字段；虚线分隔，值右对齐加粗。", K.svg(w, h, b, d.join(""))));
  }

  // M-14 空状态
  {
    const w = 1132, h = 288, gp = K.gradUrl("panel", "m14-p-");
    const d = [gp.def];
    let b = K.rect(0, 0, w - 4, h - 8, 22, gp.url, C.line, 1, 'stroke-dasharray="5 5"');
    b += K.txt((w - 4) / 2, 90, "0", { size: 46, weight: 800, color: C.brand, anchor: "middle", font: FONT_EN });
    b += K.txt((w - 4) / 2, 132, "还没有浏览记录", { size: 19, weight: 800, color: C.ink1, anchor: "middle" });
    b += K.txt((w - 4) / 2, 164, "打开任意一篇知识详情，这里会按访问时间记录最近 10 条。",
      { size: 13.5, weight: 400, color: C.ink2, anchor: "middle" });
    b += K.button((w - 4) / 2 - 104, 190, 208, 40, "从「PID 控制」开始阅读", "primary", d, "m14");
    out.push(def("M-14", "Molecules", "空状态 Empty State", "02-14-empty-state.svg", w, h,
      "虚线边框渐变底；大数字 0 + 标题 + 说明 + 行动按钮；适用于最近浏览 / 收藏 / 搜索无结果。",
      K.svg(w, h, b, d.join(""))));
  }

  // M-15 404 / 待发布占位
  {
    const w = 656, h = 316, gh = K.gradUrl("hero", "m15-h-");
    const d = [gh.def];
    let b = K.rect(0, 0, w - 4, h - 8, 22, gh.url, "rgba(193,204,238,0.7)", 1);
    b += K.txt((w - 4) / 2, 92, "404", { size: 54, weight: 800, color: C.brandDeep, anchor: "middle", font: FONT_EN });
    b += K.txt((w - 4) / 2, 136, "没有找到这个页面", { size: 24, weight: 800, color: C.ink1, anchor: "middle" });
    b += K.txt((w - 4) / 2, 170, "链接可能已失效，或输入的知识点 ID 不存在。",
      { size: 14, weight: 400, color: C.ink2, anchor: "middle" });
    b += K.button((w - 4) / 2 - 116, 202, 116, 40, "返回首页", "soft", d, "m15s");
    b += K.button((w - 4) / 2 + 12, 202, 104, 40, "浏览分类", "primary", d, "m15p");
    out.push(def("M-15", "Molecules", "404 / 待发布占位页", "02-15-state-404.svg", w, h,
      "待发布占位页复用本结构，将 404 换为「整理中」并只保留「返回所属分类」按钮。",
      K.svg(w, h, b, d.join(""))));
  }
  return out;
}
module.exports = { molecules };
