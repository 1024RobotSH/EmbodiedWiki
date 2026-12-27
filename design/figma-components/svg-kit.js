/* ============================================================
   具知 Embodied Wiki · Figma 可导入 SVG 组件生成器 · 基础工具库
   所有输出均为纯矢量 SVG：内联属性、渐变 defs、可编辑 <text>、
   无 CSS class / filter / foreignObject / 外部引用，适配 Figma 导入。
   ============================================================ */
"use strict";

const C = {
  bgPage: "#EEF2F9", bgTop: "#F3F6FC", bgBottom: "#E8EDF7",
  ink1: "#161D2E", ink2: "#4C5770", ink3: "#7C879D", white: "#FFFFFF",
  brand: "#4558E8", brand2: "#7356E6", brandDeep: "#2F3FC4",
  brandSoft: "#E6EAFF", brandSoft2: "#F0EBFF",
  warm: "#B8651B", warmBg: "#FFF0D9",
  green: "#1C7F5C", greenBg: "#DFF5EB",
  slate: "#6B7690", slateBg: "#E8ECF4",
  red: "#C13C4A", redBg: "#FFE8EB",
  line: "#D8E0EE", lineSoft: "#CED9EE",
  hitBg: "#FFE7A8", hitInk: "#7A4700"
};

// CSS linear-gradient(angle) → SVG linearGradient 坐标
const GRADS = {
  nav:    ["#F7F9FF", "#E9EFFC", 135],
  hero:   ["#E8EDFF", "#EEF0FF", 125],
  heroEnd:["#F4EAFF", null, 0],
  card:   ["#F6F9FF", "#EAF0FE", 135],
  g1:     ["#F3F7FF", "#E3ECFF", 135],
  g2:     ["#F6F4FF", "#EAE5FF", 135],
  g3:     ["#F0F9FF", "#E0F1FF", 135],
  g4:     ["#FAF4FF", "#F1E6FF", 135],
  g5:     ["#F2FAF7", "#E1F3EC", 135],
  g6:     ["#FFF7F0", "#FFE9D8", 135],
  panel:  ["#F5F8FF", "#EDF1FC", 160],
  callout:["#ECEFFF", "#F3ECFF", 135],
  btn:    ["#4558E8", "#7356E6", 135],
  btnSoft:["#EEF1FF", "#F1EBFF", 135]
};

const FONT = "'Microsoft YaHei','PingFang SC','Noto Sans SC','Inter','Segoe UI',sans-serif";
const FONT_EN = "'Inter','Segoe UI','Microsoft YaHei',sans-serif";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function deg2xy(deg) {
  const r = deg * Math.PI / 180;
  return [50 - 50 * Math.sin(r), 50 + 50 * Math.cos(r),
          50 + 50 * Math.sin(r), 50 - 50 * Math.cos(r)];
}
function gradDef(id, c1, c2, angle = 135) {
  const [x1, y1, x2, y2] = deg2xy(angle);
  return `<linearGradient id="${id}" x1="${x1.toFixed(1)}%" y1="${y1.toFixed(1)}%" x2="${x2.toFixed(1)}%" y2="${y2.toFixed(1)}%"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2 || c1}"/></linearGradient>`;
}
function gradUrl(key, prefix = "g") {
  const [a, b, ang] = GRADS[key] || GRADS.card;
  return { def: gradDef(prefix + key, a, b, ang), url: `url(#${prefix + key})` };
}
function svg(w, h, body, defs = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">${defs ? `<defs>${defs}</defs>` : ""}${body}</svg>\n`;
}
function rect(x, y, w, h, r = 0, fill = "none", stroke = "none", sw = 1, extra = "") {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${stroke !== "none" ? ` stroke="${stroke}" stroke-width="${sw}"` : ""}${extra ? " " + extra : ""}/>`;
}
function line(x1, y1, x2, y2, stroke = C.line, sw = 1, extra = "") {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}"${extra ? " " + extra : ""}/>`;
}
function circle(cx, cy, r, fill = "none", stroke = "none", sw = 1) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${stroke !== "none" ? ` stroke="${stroke}" stroke-width="${sw}"` : ""}/>`;
}
// 柔和底影（Figma 兼容：导入后可删去 Shadow 图层改用 Effect → Drop Shadow）
function softShadow(x, y, w, h, r, level = "md") {
  const cfg = level === "lg" ? [[8, 22, 0.10], [3, 8, 0.06]]
            : level === "md" ? [[6, 14, 0.08], [2, 5, 0.05]]
            : [[3, 6, 0.06]];
  return cfg.map(([dy, blur, op]) =>
    rect(x + 1, y + dy, w - 2, h, r, `rgba(41,55,110,${op})`)
  ).join("");
}
function txt(x, y, s, o = {}) {
  const { size = 14, weight = 600, color = C.ink1, font = FONT,
          anchor = "start", opacity = 1, spacing = 0 } = o;
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}"${opacity !== 1 ? ` opacity="${opacity}"` : ""}${spacing ? ` letter-spacing="${spacing}"` : ""}>${esc(s)}</text>`;
}
// 富文本（局部加粗 / 改色）：parts = [{t, b, c, sz}]
function rich(x, y, parts, o = {}) {
  const { size = 14, weight = 400, color = C.ink2, font = FONT, anchor = "start" } = o;
  const inner = parts.map(p =>
    `<tspan${p.b ? ' font-weight="700"' : ""}${p.c ? ` fill="${p.c}"` : ""}${p.sz ? ` font-size="${p.sz}"` : ""}>${esc(p.t)}</tspan>`
  ).join("");
  return `<text x="${x}" y="${y}" font-family="${font}" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${inner}</text>`;
}
// 多行正文：按最大字符宽度自动折行（中文按 1，ASCII 按 0.55）
function wrapLines(text, maxUnits) {
  const lines = []; let cur = "", u = 0;
  for (const ch of String(text)) {
    const cw = /[\x00-\x7F]/.test(ch) ? 0.55 : 1;
    if (u + cw > maxUnits && cur) { lines.push(cur); cur = ""; u = 0; }
    cur += ch; u += cw;
  }
  if (cur) lines.push(cur);
  return lines;
}
function bodyText(x, y, text, o = {}) {
  const { size = 13, weight = 400, color = C.ink2, maxUnits = 56,
          lineHeight = Math.round(size * 1.65), maxLines = 99 } = o;
  return wrapLines(text, maxUnits).slice(0, maxLines)
    .map((ln, i) => txt(x, y + i * lineHeight, ln, { size, weight, color })).join("");
}
// 裁剪省略号（保证标题单行）
function clipText(s, maxUnits) {
  const arr = [...String(s)]; let u = 0, out = "";
  for (const ch of arr) {
    const cw = /[\x00-\x7F]/.test(ch) ? 0.55 : 1;
    if (u + cw > maxUnits) return out + "…";
    out += ch; u += cw;
  }
  return out;
}
function oneLine(x, y, s, maxUnits, o = {}) {
  return txt(x, y, clipText(s, maxUnits), o);
}
// 标签胶囊
function tag(x, y, label, kind = "brand", o = {}) {
  const map = {
    brand: [C.brandSoft, C.brandDeep], green: [C.greenBg, C.green],
    warm: [C.warmBg, C.warm], slate: [C.slateBg, C.slate],
    red: [C.redBg, C.red], hit: [C.hitBg, C.hitInk]
  };
  const [bg, fg] = map[kind] || map.brand;
  const { size = 11.5, h = 22, pad = 9 } = o;
  const w = Math.round([...label].reduce((a, ch) => a + (/[\x00-\x7F]/.test(ch) ? 0.62 : 1), 0) * size + pad * 2);
  return rect(x, y, w, h, 7, bg) + txt(x + pad, y + h / 2 + size * 0.35, label,
    { size, weight: 700, color: fg });
}
// 按钮
function button(x, y, w, h, label, kind = "primary", defs = [], prefix = "btn") {
  let out = "";
  if (kind === "primary") {
    const g = gradUrl("btn", prefix + "btn-");
    defs.push(g.def);
    out += rect(x, y + 4, w, h, 10, "rgba(69,88,232,0.20)");
    out += rect(x, y, w, h, 10, g.url);
    out += txt(x + w / 2, y + h / 2 + 5, label,
      { size: 14, weight: 700, color: C.white, anchor: "middle" });
  } else if (kind === "soft") {
    const g = gradUrl("btnSoft", prefix + "soft-");
    defs.push(g.def);
    out += rect(x, y, w, h, 10, g.url, "rgba(69,88,232,0.18)", 1);
    out += txt(x + w / 2, y + h / 2 + 5, label,
      { size: 14, weight: 700, color: C.brandDeep, anchor: "middle" });
  } else if (kind === "ghost") {
    out += txt(x + w / 2, y + h / 2 + 5, label,
      { size: 14, weight: 600, color: C.ink2, anchor: "middle" });
  } else if (kind === "fav" || kind === "favActive") {
    const bg = kind === "fav" ? GRADS.panel : null;
    let fill = C.redBg, stroke = "rgba(193,60,74,0.32)", col = C.red;
    if (kind === "fav") { fill = `url(#${prefix}favbg)`; defs.push(gradDef(prefix + "favbg", bg[0], bg[1], bg[2])); stroke = C.line; col = C.ink2; }
    out += rect(x, y, w, h, 10, fill, stroke, 1);
    out += heartIcon(x + 14, y + h / 2 - 7, 14, col, kind === "favActive");
    out += txt(x + 36, y + h / 2 + 5, label, { size: 13.5, weight: 700, color: col });
  }
  return out;
}
function heartIcon(x, y, s, color, filled) {
  const p = `M${x + s * 0.5} ${y + s * 0.88} C${x + s * 0.05} ${y + s * 0.58} ${x + s * 0.02} ${y + s * 0.30} ${x + s * 0.22} ${y + s * 0.16} C${x + s * 0.38} ${y + s * 0.05} ${x + s * 0.48} ${y + s * 0.15} ${x + s * 0.5} ${y + s * 0.24} C${x + s * 0.52} ${y + s * 0.15} ${x + s * 0.62} ${y + s * 0.05} ${x + s * 0.78} ${y + s * 0.16} C${x + s * 0.98} ${y + s * 0.30} ${x + s * 0.95} ${y + s * 0.58} ${x + s * 0.5} ${y + s * 0.88} Z`;
  return `<path d="${p}" fill="${filled ? color : "none"}" stroke="${color}" stroke-width="1.7" stroke-linejoin="round"/>`;
}
function searchIcon(x, y, s = 16, color = C.ink3) {
  return `<g transform="translate(${x},${y}) scale(${s / 24})" stroke="${color}" stroke-width="2" stroke-linecap="round" fill="none"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></g>`;
}
function chevronIcon(x, y, s = 12, color = C.ink3) {
  return `<path d="M${x + s * 0.35} ${y + s * 0.2} L${x + s * 0.65} ${y + s * 0.5} L${x + s * 0.35} ${y + s * 0.8}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function arrowRight(x, y, s = 14, color = C.brandDeep) {
  return `<path d="M${x} ${y + s / 2} H${x + s} M${x + s * 0.62} ${y + s * 0.18} L${x + s} ${y + s / 2} L${x + s * 0.62} ${y + s * 0.82}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/* 12 领域矢量图标 · Lucide 0.468.0 标准线性图标（与 design/assets/design-icons.js 同源） */
const DOMAIN_ICONS = {
  mathematics: `<path d="M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2"/>`,
  mechanics: `<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>`,
  embedded: `<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>`,
  motors: `<path d="M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z"/><path d="M12 12v.01"/>`,
  sensors: `<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>`,
  perception: `<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>`,
  navigation: `<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>`,
  control: `<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>`,
  ai: `<path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z"/><path d="M12 5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.77 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18Z"/><path d="M15 13a4.5 4.5 0 0 1-3-4 4.5 4.5 0 0 1-3 4"/><path d="M17.599 6.5a3 3 0 0 0 .399-1.375"/><path d="M6.003 5.125A3 3 0 0 0 6.401 6.5"/><path d="M3.477 10.896a4 4 0 0 1 .585-.396"/><path d="M19.938 10.5a4 4 0 0 1 .585.396"/><path d="M6 18a4 4 0 0 1-1.967-.516"/><path d="M19.967 17.484A4 4 0 0 1 18 18"/>`,
  "foundation-models": `<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>`,
  "robot-development": `<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>`,
  simulation: `<path d="M10 7.75a.75.75 0 0 1 1.142-.638l3.664 2.249a.75.75 0 0 1 0 1.278l-3.664 2.25a.75.75 0 0 1-1.142-.64z"/><path d="M12 17v4"/><path d="M8 21h8"/><rect x="2" y="3" width="20" height="14" rx="2"/>`
};
function domainIconBox(x, y, size, key, defs, prefix = "di") {
  const g = gradUrl("btn", prefix + "-");
  defs.push(g.def);
  const iconPx = size * 0.62;
  const off = (size - iconPx) / 2;
  return rect(x, y, size, size, 10, g.url) +
    `<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(${x + off},${y + off}) scale(${iconPx / 24})">${DOMAIN_ICONS[key] || DOMAIN_ICONS.ai}</g>`;
}
function brandLogo(x, y, defs, prefix = "bl") {
  const g = gradUrl("btn", prefix + "-"); defs.push(g.def);
  return rect(x, y, 30, 30, 9, g.url) +
    txt(x + 15, y + 21, "知", { size: 15, weight: 800, color: C.white, anchor: "middle" }) +
    txt(x + 40, y + 21, "具知", { size: 18, weight: 800, color: C.ink1, spacing: 0.5 }) +
    txt(x + 82, y + 20, "EMBODIED WIKI", { size: 11, weight: 700, color: C.ink3, font: FONT_EN, spacing: 0.6 });
}

module.exports = { C, GRADS, FONT, FONT_EN, esc, gradDef, gradUrl, svg, rect, line,
  circle, softShadow, txt, rich, wrapLines, bodyText, clipText, oneLine, tag, button,
  heartIcon, searchIcon, chevronIcon, arrowRight, DOMAIN_ICONS, domainIconBox, brandLogo };
