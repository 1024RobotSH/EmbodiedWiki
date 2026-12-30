// 统一图解布局规范：画笔、色板、等距网格与基础图元
export const W = 560, H = 250
export const M = 16
export const TITLE_Y = 23
export const SUB_Y = 40
export const BODY_TOP = 52
export const BODY_BOT = 212
export const FOOT_Y = 232
export const INK = '#161d2e'
export const MUTED = '#7c879d'
export const SUBINK = '#4c5770'
export const GREEN = '#1c7f5c'
export const RED = '#c13c4a'
export const GOLD = '#b8862b'

// 领域主色（取深色，保证小字号可读）
export const CAT_COLOR = {
  perception: '#2f5fd0',
  'foundation-models': '#6b4bd6',
  embedded: '#3b2fa8',
  control: '#2f3fc4',
  hri: '#a63a6b',
  navigation: '#20564b',
  mathematics: '#36307d',
  'robot-development': '#4558e8',
  motors: '#b8551f',
  ai: '#a63a6b',
  'embodied-data': '#1e3a8a',
  sensors: '#1f7a8c',
  mechanics: '#8a4a10',
  simulation: '#2f7f6f',
}

export function hex2rgb(hex) {
  const h = hex.replace('#', '')
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))
}
export function rgb2hex(r, g, b) {
  return '#' + [r, g, b].map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('')
}
export function mix(hex, target, ratio) {
  const [r, g, b] = hex2rgb(hex), [tr, tg, tb] = hex2rgb(target)
  return rgb2hex(r + (tr - r) * ratio, g + (tg - g) * ratio, b + (tb - b) * ratio)
}
export const tint = (hex, ratio = 0.9) => mix(hex, '#ffffff', ratio)
export const mid = (hex, ratio = 0.45) => mix(hex, '#ffffff', ratio)
export const dark = (hex, ratio = 0.25) => mix(hex, '#000000', ratio)

export function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}
export function short(s, max = 8) {
  const t = String(s ?? '').trim()
  return t.length > max ? t.slice(0, max - 1) + '…' : t
}

export function txt(x, y, s, o = {}) {
  const { size = 10.5, weight = 400, fill = SUBINK, anchor = 'middle', cls = '' } = o
  return `<text x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" font-size="${size}"${weight !== 400 ? ` font-weight="${weight}"` : ''} fill="${fill}" text-anchor="${anchor}"${cls ? ` class="${cls}"` : ''}>${esc(s)}</text>`
}
export function rect(x, y, w, h, o = {}) {
  const { fill = '#ffffff', stroke = 'none', sw = 1.6, rx = 6, bg = true, dash = '', cls = '' } = o
  const attrs = `x="${+x.toFixed(1)}" y="${+y.toFixed(1)}" width="${+w.toFixed(1)}" height="${+h.toFixed(1)}" rx="${rx}" fill="${fill}"${stroke !== 'none' ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}${bg ? ' data-bg="1"' : ''}${cls ? ` class="${cls}"` : ''}`
  return `<rect ${attrs}/>`
}
export function line(x1, y1, x2, y2, o = {}) {
  const { stroke = '#c8d1e2', sw = 1.6, dash = '', arrow = '', cap = 'round' } = o
  return `<line x1="${+x1.toFixed(1)}" y1="${+y1.toFixed(1)}" x2="${+x2.toFixed(1)}" y2="${+y2.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="${cap}"${dash ? ` stroke-dasharray="${dash}"` : ''}${arrow ? ` marker-end="url(#${arrow})"` : ''}/>`
}
export function path(d, o = {}) {
  const { stroke = 'none', sw = 1.6, fill = 'none', dash = '', arrow = '', cap = 'round', join = 'round' } = o
  return `<path d="${d}" fill="${fill}"${stroke !== 'none' ? ` stroke="${stroke}" stroke-width="${sw}" stroke-linecap="${cap}" stroke-linejoin="${join}"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}${arrow ? ` marker-end="url(#${arrow})"` : ''}/>`
}
export function circle(cx, cy, r, o = {}) {
  const { fill = '#ffffff', stroke = 'none', sw = 1.6, bg = false, dash = '' } = o
  return `<circle cx="${+cx.toFixed(1)}" cy="${+cy.toFixed(1)}" r="${+r.toFixed(1)}" fill="${fill}"${stroke !== 'none' ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}${bg ? ' data-bg="1"' : ''}/>`
}
export function polygon(points, o = {}) {
  const { fill = 'none', stroke = 'none', sw = 1.6, bg = false } = o
  return `<polygon points="${points}" fill="${fill}"${stroke !== 'none' ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}${bg ? ' data-bg="1"' : ''}/>`
}
export function defs(color, accent) {
  return `<defs>
  <marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="${color}"/></marker>
  <marker id="am" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="${MUTED}"/></marker>
  <marker id="aa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 1 L9 5 L0 9 z" fill="${accent}"/></marker>
</defs>`
}

// 页眉 / 页脚（统一基线，绝不越界）
export function chrome(d) {
  const out = []
  out.push(txt(16, TITLE_Y, short(d.title, 30), { size: 13, weight: 700, fill: INK, anchor: 'start' }))
  if (d.subtitle) out.push(txt(16, SUB_Y, short(d.subtitle, 42), { size: 10.5, fill: MUTED, anchor: 'start' }))
  if (d.footer) out.push(txt(16, FOOT_Y, short(d.footer, 54), { size: 10.5, fill: MUTED, anchor: 'start' }))
  return out.join('\n')
}

// 统一模块等间距横向分布：返回 x 数组
export function evenXs(count, left, right, gap) {
  const w = (right - left - gap * (count - 1)) / count
  return { w, xs: Array.from({ length: count }, (_, i) => left + i * (w + gap)) }
}

// 卡片内的居中主标签（放在卡片底部留白区，不与内部图形重叠）
export function label(x, y, s, o = {}) {
  return txt(x, y, short(s, 9), { size: 10.5, weight: 600, fill: o.fill || INK, anchor: 'middle' })
}

// 强调徽章：文字居中，背景加 data-bg
export function badge(cx, cy, w, h, s, color, o = {}) {
  const { weight = 700, size = 10.5, max = 12 } = o
  return rect(cx - w / 2, cy - h / 2, w, h, { fill: tint(color, 0.88), stroke: mid(color, 0.5), sw: 1.6, rx: 5 }) +
    txt(cx, cy + size * 0.36, short(s, max), { size, weight, fill: color, anchor: 'middle' })
}

// 小图元：让每个模块画「东西」而不是文字
export function iconCamera(cx, cy, color) {
  return rect(cx - 12, cy - 8, 24, 16, { fill: '#fff', stroke: color, sw: 1.6, rx: 3 }) +
    circle(cx, cy, 5, { fill: tint(color, 0.8), stroke: color, sw: 1.6 }) +
    path(`M${cx - 8} ${cy - 8} L${cx - 5} ${cy - 12} H${cx + 5} L${cx + 8} ${cy - 8}`, { stroke: color, sw: 1.6 })
}
export function iconLidar(cx, cy, color) {
  let s = circle(cx, cy - 4, 4, { fill: color })
  for (let a = -60; a <= 60; a += 30) {
    const r = (a * Math.PI) / 180
    s += line(cx + Math.sin(r) * 5, cy - 4 + Math.cos(r) * 5, cx + Math.sin(r) * 17, cy - 4 + Math.cos(r) * 17, { stroke: mid(color, 0.35), sw: 1.6 })
  }
  return s + rect(cx - 9, cy + 2, 18, 5, { fill: tint(color, 0.7), stroke: color, sw: 1.6, rx: 2 })
}
export function iconGrid(cx, cy, color, n = 3) {
  let s = ''
  const sz = 7, g = 2, ox = cx - (n * sz + (n - 1) * g) / 2, oy = cy - (n * sz + (n - 1) * g) / 2
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const on = (i + j) % 3 === 0
    s += rect(ox + i * (sz + g), oy + j * (sz + g), sz, sz, { fill: on ? mid(color, 0.45) : tint(color, 0.9), stroke: tint(color, 0.6), sw: 1.6, rx: 1 })
  }
  return s
}
export function iconRobot(cx, cy, color) {
  return rect(cx - 11, cy - 6, 22, 15, { fill: '#fff', stroke: color, sw: 1.6, rx: 4 }) +
    line(cx, cy - 6, cx, cy - 12, { stroke: color, sw: 1.6 }) +
    circle(cx, cy - 13, 2.2, { fill: color }) +
    circle(cx - 5, cy + 1, 2, { fill: color }) + circle(cx + 5, cy + 1, 2, { fill: color }) +
    line(cx - 7, cy + 10, cx - 7, cy + 14, { stroke: color, sw: 1.6 }) + line(cx + 7, cy + 10, cx + 7, cy + 14, { stroke: color, sw: 1.6 })
}
export function iconArm(cx, cy, color) {
  return circle(cx - 12, cy + 10, 3.5, { fill: '#fff', stroke: color, sw: 1.6 }) +
    line(cx - 12, cy + 10, cx - 2, cy - 6, { stroke: color, sw: 2.4 }) +
    circle(cx - 2, cy - 6, 3, { fill: '#fff', stroke: color, sw: 1.6 }) +
    line(cx - 2, cy - 6, cx + 11, cy + 2, { stroke: color, sw: 2.4 }) +
    circle(cx + 11, cy + 2, 3, { fill: color })
}
export function iconWave(cx, cy, color) {
  return path(`M${cx - 16} ${cy + 2} Q${cx - 11} ${cy - 11} ${cx - 6} ${cy + 2} T${cx + 4} ${cy + 2} T${cx + 14} ${cy + 2}`, { stroke: color, sw: 1.6 })
}
export function iconChip(cx, cy, color) {
  let s = rect(cx - 9, cy - 9, 18, 18, { fill: '#fff', stroke: color, sw: 1.6, rx: 2 })
  for (let i = -6; i <= 6; i += 6) {
    s += line(cx + i, cy - 13, cx + i, cy - 9, { stroke: color, sw: 1.6 }) + line(cx + i, cy + 9, cx + i, cy + 13, { stroke: color, sw: 1.6 })
    s += line(cx - 13, cy + i, cx - 9, cy + i, { stroke: color, sw: 1.6 }) + line(cx + 9, cy + i, cx + 13, cy + i, { stroke: color, sw: 1.6 })
  }
  return s + rect(cx - 4, cy - 4, 8, 8, { fill: tint(color, 0.7), rx: 1 })
}
export function iconCloud(cx, cy, color) {
  return path(`M${cx - 14} ${cy + 7} H${cx + 14} Q${cx + 18} ${cy + 7} ${cx + 18} ${cy + 2} Q${cx + 18} ${cy - 3} ${cx + 12} ${cy - 3} Q${cx + 10} ${cy - 11} ${cx + 2} ${cy - 11} Q${cx - 5} ${cy - 11} ${cx - 7} ${cy - 5} Q${cx - 15} ${cy - 5} ${cx - 15} ${cy + 1} Q${cx - 15} ${cy + 7} ${cx - 14} ${cy + 7} Z`, { fill: '#fff', stroke: color, sw: 1.6 })
}
export function iconDoc(cx, cy, color) {
  return `<path d="M${cx - 8} ${cy - 11} H${cx + 4} L${cx + 9} ${cy - 6} V${cy + 11} H${cx - 8} Z" fill="#fff" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/>` +
    line(cx - 4, cy - 2, cx + 5, cy - 2, { stroke: mid(color, 0.4), sw: 1.6 }) +
    line(cx - 4, cy + 3, cx + 5, cy + 3, { stroke: mid(color, 0.4), sw: 1.6 })
}
export function iconArrow(cx, cy, color) {
  return path(`M${cx - 12} ${cy} H${cx + 7} M${cx + 2} ${cy - 5} L${cx + 8} ${cy} L${cx + 2} ${cy + 5}`, { stroke: color, sw: 2 })
}
export function iconCheck(cx, cy, color) {
  return circle(cx, cy, 10, { fill: tint(color, 0.88), stroke: color, sw: 1.6 }) +
    path(`M${cx - 4.5} ${cy} L${cx - 1} ${cy + 3.5} L${cx + 5} ${cy - 4}`, { stroke: color, sw: 2 })
}
export function iconCross(cx, cy, color = RED) {
  return circle(cx, cy, 10, { fill: tint(color, 0.9), stroke: color, sw: 1.6 }) +
    path(`M${cx - 4} ${cy - 4} L${cx + 4} ${cy + 4} M${cx + 4} ${cy - 4} L${cx - 4} ${cy + 4}`, { stroke: color, sw: 1.6 })
}
export function iconSpring(cx, cy, color) {
  let d = `M${cx - 18} ${cy} H${cx - 13}`
  for (let i = 0; i < 6; i++) d += ` L${cx - 13 + i * 4 + 2} ${cy + (i % 2 ? 6 : -6)}`
  d += ` L${cx + 13} ${cy} H${cx + 18}`
  return path(d, { stroke: color, sw: 1.6 })
}
export function iconAxes(cx, cy, color) {
  return line(cx - 14, cy + 10, cx + 15, cy + 10, { stroke: MUTED, sw: 1.6, arrow: 'am' }) +
    line(cx - 14, cy + 10, cx - 14, cy - 12, { stroke: MUTED, sw: 1.6, arrow: 'am' }) +
    path(`M${cx - 11} ${cy + 6} Q${cx} ${cy - 8} ${cx + 12} ${cy - 4}`, { stroke: color, sw: 2 })
}
export function iconByIndex(i, cx, cy, color) {
  return [iconCamera, iconLidar, iconGrid, iconRobot, iconArm, iconWave, iconChip, iconCloud, iconDoc, iconSpring, iconAxes][i % 11](cx, cy, color)
}

// 按标签语义选择图元，避免所有模块轮换同一套图标
export function iconForText(text, i, cx, cy, color) {
  const t = String(text || '')
  let fn = null
  if (/相机|图像|像素|视觉|特征|检测|分割|识别|画面|光学|照片/.test(t)) fn = iconCamera
  else if (/激光|雷达|点云|测距|射线|超声|声呐|定位|gnss|gps/i.test(t)) fn = iconLidar
  else if (/矩阵|网格|栅格|卷积|张量|特征图|表格|数据格式|批量/.test(t)) fn = iconGrid
  else if (/机械臂|关节|连杆|电机|驱动|轴|执行器|夹爪|灵巧手|腿足/.test(t)) fn = iconArm
  else if (/机器人|移动|导航|规划|控制|运动|姿态|位姿|避障|探索|仿生/.test(t)) fn = iconRobot
  else if (/信号|波形|频率|采样|滤波|通信|总线|协议|噪声|振动|脉宽/.test(t)) fn = iconWave
  else if (/芯片|处理器|算力|gpu|fpga|mcu|嵌入式|计算|内核|硬件/i.test(t)) fn = iconChip
  else if (/云|网络|部署|仿真|训练|数据|蒸馏|预训练|模型/i.test(t)) fn = iconCloud
  else if (/文档|文本|日志|配置|知识|检索|提示|词元|语言/.test(t)) fn = iconDoc
  else if (/弹簧|刚度|阻尼|力|阻抗|柔顺|接触/.test(t)) fn = iconSpring
  else if (/坐标|位姿|几何|标定|变换|三维|3d|投影/i.test(t)) fn = iconAxes
  const fallback = [iconCamera, iconLidar, iconGrid, iconRobot, iconArm, iconWave, iconChip, iconCloud, iconDoc, iconSpring, iconAxes][i % 11]
  return (fn || fallback)(cx, cy, color)
}

// 稳定哈希：用于在同一模板内分配几何变体，降低视觉同质化
export function hashOf(str) {
  let h = 0
  for (const ch of String(str || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return h
}
