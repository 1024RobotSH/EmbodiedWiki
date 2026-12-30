// 图形化图解模板库：每张图以「几何 / 运动 / 数值」承载机制，解释文字退到图注
import {
  W, H, M, BODY_TOP, BODY_BOT, INK, MUTED, SUBINK, GREEN, RED, GOLD,
  tint, mid, dark, esc, short, txt, rect, line, path, circle, polygon,
  defs, chrome, evenXs, label, badge, iconByIndex, iconCamera, iconLidar,
  iconGrid, iconRobot, iconArm, iconWave, iconChip, iconCloud, iconDoc, iconForText, hashOf,
  iconCheck, iconCross, iconSpring, iconAxes,
} from './common.mjs'

const L = (d, i, fallback = '') => short(d.labels?.[i] ?? fallback, 9)
const V = (d, i, fallback = '') => short(d.values?.[i] ?? fallback, 14)

const LAYOUT_OF = {"pipeline":"steps","loop":"loop","compare":"columns","waveform":"curve","bars":"chart","curve":"curve","scene":"cutaway","map":"grid","tree":"flow","distribution":"chart","matrix":"grid","layers":"stack","network":"flow","mechanism":"cutaway","spring":"columns","funnel":"flow","timeline":"timeline","state":"flow","quadrant":"chart","gridcards":"grid","signalflow":"flow","hierarchy":"tiers","quantize":"chart","trajectory":"curve","blocks3d":"cutaway"}
function frame(d, body) {
  return `<svg viewBox="0 0 560 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(d.alt || d.title + '示意图')}" data-layout="${LAYOUT_OF[d.template] || 'flow'}">
${defs(d.color, d.accent)}
${chrome(d)}
${body}
</svg>`
}

// 坐标轴（统一风格，刻度等距）
function axes(x0, y0, x1, y1, color = '#c8d1e2') {
  return line(x0, y1, x1 + 6, y1, { stroke: '#98a3b8', sw: 1.6, arrow: 'am' }) +
    line(x0, y1, x0, y0 - 4, { stroke: '#98a3b8', sw: 1.6, arrow: 'am' })
}

// loop 对象卡图标：按对象语义选图形，不再随几何变体轮换
function loopObjIcon(name, cx, cy, color) {
  if (/模型参数/.test(name)) return iconGrid(cx, cy, color)
  if (/微控制器|芯片|控制器|板卡|硬件|设备/.test(name)) return iconChip(cx, cy, color)
  if (/仿真|虚拟|平台/.test(name)) return iconCloud(cx, cy, color)
  if (/机械臂|外骨骼/.test(name)) return iconArm(cx, cy, color)
  if (/环境/.test(name)) return iconGrid(cx, cy, color)
  if (/传感器|相机/.test(name)) return iconLidar(cx, cy, color)
  return iconRobot(cx, cy, color)
}

// 01 等距流水线：图标 + 居中标签 + 等距箭头
function pipeline(d) {
  const n = Math.min(Math.max(d.labels?.length || 4, 3), 5)
  const { w, xs } = evenXs(n, 16, 544, 14)
  const top = 66, h = 108, iconY = 108, labelY = 156
  let s = ''
  xs.forEach((x, i) => {
    const isKey = i === d.highlight
    s += rect(x, top, w, h, {
      fill: isKey ? tint(d.accent, 0.92) : tint(d.color, 0.95),
      stroke: isKey ? d.accent : mid(d.color, 0.55),
      sw: isKey ? 1.8 : 1.6, rx: 8,
    })
    s += iconForText(L(d, i), i, x + w / 2, iconY, isKey ? d.accent : d.color)
    s += label(x + w / 2, labelY, L(d, i), { fill: isKey ? d.accent : INK })
    if (i < n - 1) s += line(x + w + 2, iconY, xs[i + 1] - 2, iconY, { stroke: d.color, sw: 1.6, arrow: 'ar' })
  })
  // 底部等距数值徽章
  const vals = (d.values || []).filter(Boolean).slice(0, 4)
  if (vals.length) {
    const { w: bw, xs: bxs } = evenXs(vals.length, 16, 544, 12)
    vals.forEach((v, i) => { s += badge(bxs[i] + bw / 2, 194, bw, 24, v, i === 0 ? d.accent : d.color, { max: 18 }) })
  }
  return frame(d, s)
}

// 02 闭环反馈：比较点 → 2~3 支路 → 对象 → 上/下反馈回线（3 种几何变体）
function loop(d) {
  const v = hashOf(d.id) % 3
  const cx = 54, cy = 124, branchX = 118, bw = 174, bh = 28
  const fbTop = v === 1
  const branchCount = (d.labels?.length || 3) >= 5 ? 3 : 2
  const branchY = branchCount === 2 ? (fbTop ? [104, 152] : [86, 134]) : (v === 1 ? [104, 140, 176] : (v === 2 ? [72, 110, 148] : [64, 100, 136]))
  const fbLabel = d.labels?.[d.labels.length - 1] || V(d, 0, '输出实时回读')
  const objX = 346, objY = v === 1 ? 122 : 92, objW = 168, objH = 68
  const objCy = objY + objH / 2
  let s = ''
  s += circle(cx, cy, 15, { fill: '#fff', stroke: d.color, sw: 1.6, bg: true })
  s += txt(cx, cy + 4, 'Σ', { size: 13, weight: 700, fill: d.color })
  if (fbTop) {
    s += badge(cx, 208, 84, 20, L(d, 0, '输入'), d.color)
    s += line(cx, 196, cx, cy + 15, { stroke: d.color, sw: 1.6, arrow: 'ar' })
  } else {
    s += badge(cx, 66, 84, 20, L(d, 0, '输入'), d.color)
    s += line(cx, 78, cx, cy - 15, { stroke: d.color, sw: 1.6, arrow: 'ar' })
  }
  // Σ 右侧总线：水平到竖总线，再分别水平带箭头进入每张支路卡左缘中点
  const busX = 88
  const inYs = branchY.map((y) => y + bh / 2)
  s += line(cx + 15, cy, busX, cy, { stroke: d.color, sw: 1.6 })
  s += line(busX, Math.min(cy, ...inYs), busX, Math.max(cy, ...inYs), { stroke: d.color, sw: 1.6 })
  inYs.forEach((yy) => {
    s += line(busX, yy, branchX - 4, yy, { stroke: d.color, sw: 1.6, arrow: 'ar' })
  })
  branchY.forEach((y, i) => {
    const isKey = i === d.highlight
    s += rect(branchX, y, bw, bh, { fill: isKey ? tint(d.accent, 0.9) : tint(d.color, 0.94), stroke: isKey ? d.accent : mid(d.color, 0.5), sw: isKey ? 1.8 : 1.6, rx: 6 })
    s += circle(branchX + 15, y + bh / 2, 4, { fill: isKey ? d.accent : d.color })
    s += txt(branchX + bw / 2 + 6, y + bh / 2 + 3.7, L(d, i + 1, `支路 ${i + 1}`), { size: 10.5, weight: 600, fill: isKey ? d.accent : INK })
    s += path(`M${branchX + bw + 2} ${y + bh / 2} H${branchX + bw + 20} V${objCy} H${objX - 4}`, { stroke: d.color, sw: 1.6, arrow: 'ar' })
  })
  s += rect(objX, objY, objW, objH, { fill: tint(d.color, 0.88), stroke: d.color, sw: 1.6, rx: 8 })
  s += loopObjIcon(d.extra || '', objX + objW / 2, objY + 25, d.color)
  if (d.extra) s += label(objX + objW / 2, objY + 55, d.extra, { fill: d.color })
  const outX = objX + objW / 2
  if (fbTop) {
    s += line(outX, objY, outX, 64, { stroke: d.accent, sw: 1.6 })
    s += path(`M${outX} 64 H${cx} V${cy - 16}`, { stroke: d.accent, sw: 1.6, arrow: 'aa' })
    s += badge((cx + outX) / 2, 80, 118, 20, fbLabel, d.accent)
  } else {
    const fbY = v === 2 ? 212 : 196
    s += line(outX, objY + objH, outX, fbY, { stroke: d.accent, sw: 1.6 })
    s += path(`M${outX} ${fbY} H${cx} V${cy + 16}`, { stroke: d.accent, sw: 1.6, arrow: 'aa' })
    s += badge((cx + outX) / 2, (branchY[branchY.length - 1] + bh + fbY) / 2, 118, 20, fbLabel, d.accent)
  }
  return frame(d, s)
}

// 03 左右对照：等宽双面板 + 中间 VS + 两侧不同几何示意
function compare(d) {
  const lw = 252, gap = 24, lx = 16, rx = lx + lw + gap
  let s = ''
  for (const [x, i] of [[lx, 0], [rx, 1]]) {
    const c = i === d.highlight ? d.accent : d.color
    s += rect(x, 60, lw, 144, { fill: tint(c, 0.95), stroke: mid(c, 0.5), sw: 1.6, rx: 8 })
    s += rect(x + 12, 72, lw - 24, 22, { fill: tint(c, 0.85), rx: 5 })
    s += txt(x + lw / 2, 87, L(d, i, i ? '方案 B' : '方案 A'), { size: 11, weight: 700, fill: c })
    const iy = 128
    if (i === 0) {
      s += circle(x + 62, iy, 13, { fill: '#fff', stroke: c, sw: 1.6 }) + circle(x + 62, iy, 5, { fill: c })
      s += iconSpring(x + 150, iy, c)
      s += rect(x + 186, iy - 10, 22, 20, { fill: tint(c, 0.65), stroke: c, sw: 1.6, rx: 3 })
    } else {
      s += iconChip(x + 74, iy, c) + iconWave(x + 168, iy, c)
      s += line(x + 96, iy, x + 142, iy, { stroke: c, sw: 1.6, arrow: 'ar' })
    }
    s += txt(x + lw / 2, 174, short(d.values?.[i] || '', 14), { size: 10.5, weight: 700, fill: c })
  }
  s += circle(280, 132, 14, { fill: '#fff', stroke: MUTED, sw: 1.6, bg: true })
  s += txt(280, 136, 'VS', { size: 10.5, weight: 700, fill: MUTED })
  return frame(d, s)
}

// 04 波形对照：坐标轴 + 输入/输出两条波形 + 关键标注
function waveform(d) {
  const x0 = 52, y0 = 64, x1 = 526, y1 = 186
  let s = axes(x0, y0, x1, y1)
  const base = 146
  const inPath = `M${x0 + 6} ${base} Q${x0 + 40} ${base - 46} ${x0 + 74} ${base - 8} T${x0 + 142} ${base - 30} T${x0 + 210} ${base - 4} T${x0 + 278} ${base - 18} T${x0 + 346} ${base - 2} T${x0 + 414} ${base - 10} T${x0 + 470} ${base}`
  const outPath = `M${x0 + 6} ${base} C${x0 + 46} ${base - 22} ${x0 + 64} ${base - 44} ${x0 + 112} ${base - 34} C${x0 + 156} ${base - 24} ${x0 + 170} ${base + 8} ${x0 + 220} ${base - 6} C${x0 + 270} ${base - 18} ${x0 + 320} ${base - 12} ${x0 + 376} ${base - 2} H${x0 + 470}`
  s += path(inPath, { stroke: MUTED, sw: 1.6, dash: '5 4' })
  s += path(outPath, { stroke: d.color, sw: 2.6 })
  s += circle(x0 + 112, base - 34, 4, { fill: d.accent })
  s += line(x0 + 112, base - 34, x0 + 112, 74, { stroke: d.accent, sw: 1.6, dash: '3 3' })
  s += badge(x0 + 112, 66, 124, 20, V(d, 0, '超调 / 峰值'), d.accent)
  if (d.labels?.[0]) s += txt(x0 + 2, 204, L(d, 0), { size: 10.5, fill: MUTED, anchor: 'start' })
  if (d.labels?.[1]) s += txt(x0 + 2, 92, L(d, 1), { size: 10.5, fill: MUTED, anchor: 'start' })
  s += line(x0 + 250, 200, x0 + 278, 200, { stroke: MUTED, sw: 1.6, dash: '5 4' })
  if (d.labels?.[2]) s += txt(x0 + 286, 204, L(d, 2), { size: 10.5, fill: MUTED, anchor: 'start' })
  s += line(x0 + 345, 200, x0 + 373, 200, { stroke: d.color, sw: 2.4 })
  if (d.labels?.[3]) s += txt(x0 + 381, 204, L(d, 3), { size: 10.5, fill: d.color, anchor: 'start' })
  return frame(d, s)
}

// 05 柱状对比：等距柱 + 顶标数值 + 高亮最优
function bars(d) {
  const n = Math.min(Math.max(d.labels?.length || d.values?.length || 4, 3), 6)
  const { w, xs } = evenXs(n, 54, 524, 16)
  const vals = Array.from({ length: n }, (_, i) => {
    const raw = d.values?.[i]
    const m = raw === undefined ? null : String(raw).match(/-?\d+(?:\.\d+)?/)
    return m ? Number(m[0]) : i + 1
  })
  const max = Math.max(...vals, 1)
  const y0 = 72, y1 = 186, bw = Math.min(w * 0.62, 54)
  let s = axes(38, y0, 532, y1)
  xs.forEach((x, i) => {
    const bh = Math.max(14, (vals[i] / max) * (y1 - y0 - 30))
    const isKey = i === d.highlight || vals[i] === max
    const c = isKey ? d.accent : d.color
    s += rect(x + (w - bw) / 2, y1 - bh, bw, bh, { fill: isKey ? c : mid(c, 0.45), stroke: c, sw: 1.6, rx: 3 })
    s += txt(x + w / 2, y1 - bh - 7, short(d.values?.[i] || String(vals[i]), 9), { size: 10.5, weight: 700, fill: c })
    s += label(x + w / 2, 204, L(d, i, `第${i + 1}项`))
  })
  return frame(d, s)
}

// 06 曲线关系：主曲线 + 虚线对照 + 关键点标注
function curve(d) {
  const x0 = 54, y0 = 64, x1 = 526, y1 = 186
  let s = axes(x0, y0, x1, y1)
  s += path(`M${x0 + 8} ${y0 + 14} C${x0 + 120} ${y0 + 48} ${x0 + 220} ${y0 + 86} ${x0 + 340} ${y0 + 104} S${x0 + 440} ${y0 + 116} ${x1 - 8} ${y0 + 120}`, { stroke: d.color, sw: 2.6 })
  s += path(`M${x0 + 8} ${y0 + 16} C${x0 + 140} ${y0 + 22} ${x0 + 260} ${y0 + 30} ${x1 - 8} ${y0 + 34}`, { stroke: MUTED, sw: 1.6, dash: '5 4' })
  const px = x0 + 230, py = y0 + 88
  s += circle(px, py, 4.5, { fill: d.accent })
  s += line(px, py + 6, px, y1, { stroke: d.accent, sw: 1.6, dash: '3 3' })
  s += badge(px, 70, 158, 20, d.values?.[0] || '关键点', d.accent, { max: 24 })
  if (d.labels?.[0]) s += txt(x1 - 6, 70, L(d, 0), { size: 10.5, fill: MUTED, anchor: 'end' })
  if (d.labels?.[1]) s += txt(x0 + 2, 76, L(d, 1), { size: 10.5, fill: MUTED, anchor: 'start' })
  const tw = (str) => [...str].reduce((a, ch) => a + (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 10.5 : 5.9), 0)
  const leg1X = 246, swW = 28
  s += line(leg1X, 200, leg1X + swW, 200, { stroke: d.color, sw: 2.4 })
  if (d.labels?.[2]) s += txt(leg1X + swW + 8, 204, L(d, 2), { size: 10.5, fill: d.color, anchor: 'start' })
  const leg2X = leg1X + swW + 8 + tw(L(d, 2)) + 26
  s += line(leg2X, 200, leg2X + swW, 200, { stroke: MUTED, sw: 1.6, dash: '5 4' })
  if (d.labels?.[3]) s += txt(leg2X + swW + 8, 204, L(d, 3), { size: 10.5, fill: MUTED, anchor: 'start' })
  return frame(d, s)
}

// 07 物理场景：传感器 + 射线扇区 + 目标 + 盲区
function scene(d) {
  const sx = 92, sy = 128
  let s = rect(16, 58, 528, 148, { fill: tint(d.color, 0.97), stroke: tint(d.color, 0.72), sw: 1.6, rx: 8 })
  // 扇区
  s += polygon(`${sx},${sy} 470,76 470,172`, { fill: tint(d.color, 0.88), bg: true })
  for (let i = 0; i <= 4; i++) {
    const ey = 76 + i * 24
    s += line(sx + 14, sy + (ey - sy) * 0.05, 470, ey, { stroke: mid(d.color, 0.55), sw: 1.6, dash: i === 2 ? '' : '4 4' })
  }
  s += iconRobot(sx, sy, d.color)
  // 目标物
  s += rect(310, 84, 44, 44, { fill: '#fff', stroke: d.color, sw: 1.6, rx: 3 })
  s += rect(398, 122, 50, 46, { fill: tint(d.accent, 0.85), stroke: d.accent, sw: 1.6, rx: 3 })
  s += circle(454, 96, 13, { fill: '#fff', stroke: MUTED, sw: 1.6, dash: '4 3' })
  s += txt(332, 198, L(d, 0, '目标'), { size: 10.5, weight: 600, fill: d.color })
  s += txt(420, 198, L(d, 1, '盲区'), { size: 10.5, weight: 600, fill: d.accent })
  s += txt(500, 198, L(d, 2, '噪声'), { size: 10.5, fill: MUTED })
  s += badge(196, 66, 140, 20, d.values?.[0] || '扇区 / 视场', d.color, { max: 20 })
  const b2 = d.values?.[1] || (d.labels?.length === 4 ? L(d, 3) : '')
  if (b2) s += badge(196, 202, 140, 20, b2, d.accent, { max: 20 })
  return frame(d, s)
}

// 08 俯视地图：栅格 + 障碍 + 轨迹 + 右侧图例
function map(d) {
  const gx = 24, gy = 60, cell = 22, cols = 14, rows = 6
  let s = rect(16, 54, 344, 154, { fill: tint(d.color, 0.97), stroke: tint(d.color, 0.72), rx: 8 })
  const blocks = new Set(['3,1', '3,2', '7,3', '7,4', '10,1', '10,2'])
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const obstacle = blocks.has(`${c},${r}`)
    s += rect(gx + c * cell, gy + r * cell, cell - 2, cell - 2, {
      fill: obstacle ? mid(d.color, 0.42) : '#ffffff',
      stroke: tint(d.color, 0.78), sw: 1.6, rx: 2,
    })
  }
  s += path(`M${gx + 11} ${gy + 5 * cell + 11} L${gx + 5 * cell + 11} ${gy + 5 * cell + 11} L${gx + 5 * cell + 11} ${gy + 3 * cell + 11} L${gx + 9 * cell + 11} ${gy + 3 * cell + 11} L${gx + 9 * cell + 11} ${gy + 11} L${gx + 13 * cell + 11} ${gy + 11}`, { stroke: d.accent, sw: 2.6, arrow: 'aa' })
  s += circle(gx + 11, gy + 5 * cell + 11, 5, { fill: d.color })
  s += circle(gx + 13 * cell + 11, gy + 11, 5, { fill: d.accent })
  // 右侧等距图例
  const lx = 376, lw = 168
  const items = [L(d, 0, '起始位姿'), L(d, 1, '规划路径'), L(d, 2, '障碍占用')]
  if ((d.labels?.length || 4) >= 4) items.push(L(d, 3, '目标点'))
  const itemStep = items.length === 4 ? 36 : 44
  items.forEach((it, i) => {
    const y = 62 + i * itemStep
    s += rect(lx, y, lw, 28, { fill: tint(d.color, 0.94), stroke: tint(d.color, 0.65), rx: 5 })
    if (i === 0) s += circle(lx + 20, y + 14, 5, { fill: d.color })
    else if (i === 1) s += line(lx + 12, y + 14, lx + 28, y + 14, { stroke: d.accent, sw: 2.4 })
    else if (i === 2) s += rect(lx + 14, y + 8, 12, 12, { fill: mid(d.color, 0.42), rx: 2 })
    else s += circle(lx + 20, y + 14, 5, { fill: d.accent })
    s += txt(lx + 40, y + 18, it, { size: 10.5, weight: 600, fill: INK, anchor: 'start' })
  })
  return frame(d, s)
}

// 09 树 / 图搜索：分层节点 + 高亮路径
function tree(d) {
  let s = rect(16, 56, 528, 152, { fill: tint(d.color, 0.97), stroke: tint(d.color, 0.72), rx: 8 })
  const layers = [[84], [230, 230, 230], [400, 400, 400, 400], [500, 500]]
  const ys = [[132], [82, 132, 182], [68, 112, 156, 200], [96, 174]]
  const main = [0, 1, 1, 0]
  for (let l = 0; l < 3; l++) {
    for (let i = 0; i < layers[l].length; i++) {
      const targets = l === 2 ? [i % 2] : [Math.min(i, 1)]
      for (const j of targets) {
        const on = l === main[l] || (l === 2 && main[2] === j)
        s += line(layers[l][i] + 11, ys[l][i], layers[l + 1][j] - 11, ys[l + 1][j], { stroke: on ? d.accent : '#b8c3d6', sw: on ? 2.2 : 1.6, arrow: on ? 'aa' : 'am' })
      }
    }
  }
  for (let l = 0; l < 4; l++) for (let i = 0; i < layers[l].length; i++) {
    const on = (l === 0) || (l === 1 && i === main[1]) || (l === 2 && i === main[2]) || (l === 3 && i === main[3])
    s += circle(layers[l][i], ys[l][i], 10, { fill: on ? d.accent : '#fff', stroke: on ? d.accent : d.color, sw: 1.6 })
  }
  s += txt(84, 160, L(d, 0, '起点'), { size: 10.5, weight: 600, fill: d.color })
  s += txt(500, 78, L(d, 1, '目标'), { size: 10.5, weight: 700, fill: d.accent })
  s += badge(292, 196, 132, 22, V(d, 0, '高亮＝选中路径'), d.accent)
  return frame(d, s)
}

// 10 概率分布：曲线 + 采样点 + 区间
function distribution(d) {
  const x0 = 50, y0 = 64, x1 = 526, y1 = 184
  let s = axes(x0, y0, x1, y1)
  s += path(`M${x0 + 12} ${y1} C${x0 + 90} ${y1} ${x0 + 120} ${y0 + 22} ${x0 + 210} ${y0 + 22} C${x0 + 300} ${y0 + 22} ${x0 + 330} ${y1} ${x0 + 408} ${y1}`, { stroke: d.color, sw: 2.6, fill: tint(d.color, 0.88) })
  s += path(`M${x0 + 250} ${y1} C${x0 + 310} ${y1} ${x0 + 330} ${y0 + 62} ${x0 + 374} ${y0 + 62} C${x0 + 418} ${y0 + 62} ${x0 + 438} ${y1} ${x1 - 8} ${y1}`, { stroke: d.accent, sw: 2, dash: '5 4' })
  for (const [x, y] of [[180, 104], [212, 88], [246, 102], [352, 134], [376, 122]]) s += circle(x, y, 3.6, { fill: d.accent })
  s += line(210, y0 + 22, 210, y1, { stroke: d.color, sw: 1.6, dash: '4 3' })
  s += badge(210, 72, 176, 20, d.values?.[0] || '先验分布', d.color, { max: 24 })
  s += txt(374, 204, L(d, 0, '观测更新后'), { size: 10.5, weight: 600, fill: d.accent })
  s += txt(210, 204, L(d, 1, '先验分布'), { size: 10.5, weight: 600, fill: d.color })
  return frame(d, s)
}

// 11 矩阵 / 张量：格子阵列 + 高亮行列 + 变换箭头
function matrix(d) {
  const cell = 22, n = 4
  const mx = 52, my = 68, ox = 336, oy = 68
  let s = ''
  for (const [bx, by, hl] of [[mx, my, true], [ox, oy, false]]) {
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const hot = hl && r === 1
      s += rect(bx + c * cell, by + r * cell, cell - 2, cell - 2, {
        fill: hot ? mid(d.accent, 0.45) : (r + c) % 2 ? tint(d.color, 0.92) : '#fff',
        stroke: tint(d.color, 0.6), sw: 1.6, rx: 2,
      })
    }
  }
  s += line(mx + n * cell + 22, 120, ox - 22, 120, { stroke: d.accent, sw: 2.2, arrow: 'aa' })
  s += badge(224, 104, 88, 22, L(d, 0, '变换'), d.accent)
  s += txt(mx + 43, 174, V(d, 0, '4 × 4 输入'), { size: 10.5, weight: 600, fill: d.color })
  s += txt(ox + 43, 174, V(d, 1, '4 × 4 输出'), { size: 10.5, weight: 600, fill: d.color })
  s += txt(mx + 43, 196, L(d, 1, '按行加权求和'), { size: 10.5, fill: SUBINK })
  s += txt(ox + 43, 196, L(d, 2, '得到新表示'), { size: 10.5, fill: SUBINK })
  return frame(d, s)
}

// 12 分层架构：等距横条 + 层间等距连接
function layers(d) {
  const n = Math.min(Math.max(d.labels?.length || 4, 3), 5)
  const top = 62, h = n === 5 ? 24 : (n === 3 ? 36 : 28), gap = n === 5 ? 8 : (n === 3 ? 14 : 10), lw = 320, lx = 120
  let s = ''
  for (let i = 0; i < n; i++) {
    const y = top + i * (h + gap)
    const isKey = i === d.highlight
    s += rect(lx, y, lw, h, { fill: isKey ? tint(d.accent, 0.9) : tint(d.color, 0.93), stroke: isKey ? d.accent : mid(d.color, 0.48), sw: isKey ? 1.8 : 1.6, rx: 6 })
    s += txt(lx + lw / 2, y + h / 2 + 3.7, short(d.labels?.[i] || '', 16), { size: 10.5, weight: 600, fill: isKey ? d.accent : INK })
    if (i < n - 1) s += line(lx + lw / 2, y + h + 1, lx + lw / 2, y + h + gap - 1, { stroke: d.color, sw: 1.6, arrow: 'ar' })
  }
  // 左右等距侧注卡片：两侧语义由映射提供（无则只留箭头通道，不写泛化兜底文案）
  const sideY = top + (n * (h + gap) - gap) / 2
  const [inSide, outSide] = (d.extra || '').split('|')
  if (inSide) {
    s += rect(16, sideY - 20, 78, 40, { fill: tint(d.color, 0.9), stroke: mid(d.color, 0.45), rx: 6 })
    s += txt(55, sideY + 3.7, short(inSide, 6), { size: 10.5, weight: 700, fill: d.color })
  }
  if (outSide) {
    s += rect(466, sideY - 20, 78, 40, { fill: tint(d.accent, 0.9), stroke: mid(d.accent, 0.45), rx: 6 })
    s += txt(505, sideY + 3.7, short(outSide, 6), { size: 10.5, weight: 700, fill: d.accent })
  }
  s += line(96, sideY, lx - 4, sideY, { stroke: d.color, sw: 1.6, arrow: 'ar' })
  s += line(lx + lw + 4, sideY, 464, sideY, { stroke: d.accent, sw: 1.6, arrow: 'aa' })
  return frame(d, s)
}

// 13 拓扑网络：等距节点 + 连线 + 高亮数据流
function network(d) {
  let s = rect(16, 58, 528, 148, { fill: tint(d.color, 0.97), stroke: tint(d.color, 0.72), rx: 8 })
  const nodes = [[98, 104], [98, 164], [280, 88], [280, 134], [280, 180], [462, 104], [462, 164]]
  const edges = [[0, 2], [0, 3], [1, 3], [1, 4], [2, 5], [3, 5], [3, 6], [4, 6]]
  const hot = new Set(['0-3', '3-5'])
  for (const [a, b] of edges) {
    const on = hot.has(`${a}-${b}`)
    s += line(nodes[a][0] + 16, nodes[a][1], nodes[b][0] - 16, nodes[b][1], { stroke: on ? d.accent : '#b9c4d8', sw: on ? 2.4 : 1.6, arrow: on ? 'aa' : 'am' })
  }
  nodes.forEach(([x, y], i) => {
    const isKey = i === 3
    s += rect(x - 16, y - 14, 32, 28, { fill: isKey ? d.accent : '#fff', stroke: isKey ? d.accent : d.color, sw: 1.6, rx: 6 })
    if (isKey) s += txt(x, y + 3.7, '★', { size: 11, fill: '#fff' })
    else s += circle(x, y, 4, { fill: mid(d.color, 0.4) })
  })
  s += txt(98, 194, L(d, 0, '发布端'), { size: 10.5, weight: 600, fill: d.color })
  s += txt(280, 210, L(d, 1, '主题 / 总线'), { size: 10.5, weight: 600, fill: d.accent })
  s += txt(462, 194, L(d, 2, '订阅端'), { size: 10.5, weight: 600, fill: d.color })
  return frame(d, s)
}

// 14 机构 / 连杆：二连杆 / 直线导轨 / 三连杆（3 种几何变体）
function mechanism(d) {
  const v = hashOf(d.id) % 3
  let s = rect(16, 58, 528, 148, { fill: tint(d.color, 0.97), stroke: tint(d.color, 0.72), rx: 8 })
  let ex, ey
  if (v === 1) {
    // 直线导轨 + 滑块 + 推杆
    s += rect(76, 152, 280, 12, { fill: mid(d.color, 0.4), stroke: d.color, sw: 1.6, rx: 2 })
    s += rect(204, 118, 44, 34, { fill: tint(d.color, 0.85), stroke: d.color, sw: 1.8, rx: 4 })
    s += line(248, 135, 330, 135, { stroke: d.color, sw: 5 })
    ex = 330; ey = 135
    s += circle(204 + 22, 135, 5, { fill: '#fff', stroke: d.color, sw: 2 })
    s += circle(ex, ey, 6, { fill: '#fff', stroke: d.color, sw: 2 })
  } else if (v === 2) {
    // 三连杆
    const p0 = [110, 178], p1 = [176, 128], p2 = [248, 96], p3 = [318, 110]
    s += rect(p0[0] - 34, p0[1], 68, 12, { fill: mid(d.color, 0.4), stroke: d.color, sw: 1.6, rx: 2 })
    s += line(...p0, ...p1, { stroke: d.color, sw: 5 })
    s += line(...p1, ...p2, { stroke: d.color, sw: 5 })
    s += line(...p2, ...p3, { stroke: d.color, sw: 5 })
    for (const [x, y] of [p0, p1, p2, p3]) s += circle(x, y, 6, { fill: '#fff', stroke: d.color, sw: 2 })
    s += path(`M${p0[0]} ${p0[1] - 38} A38 38 0 0 1 ${p0[0] + 32} ${p0[1] - 20}`, { stroke: d.accent, sw: 1.6, dash: '4 3' })
    ex = p3[0]; ey = p3[1]
  } else {
    const bx = 110, by = 178, jx = 198, jy = 112
    s += rect(bx - 34, by, 68, 12, { fill: mid(d.color, 0.4), stroke: d.color, sw: 1.6, rx: 2 })
    s += line(bx, by, jx, jy, { stroke: d.color, sw: 5 })
    s += line(jx, jy, 318, 90, { stroke: d.color, sw: 5 })
    for (const [x, y] of [[bx, by], [jx, jy], [318, 90]]) s += circle(x, y, 6, { fill: '#fff', stroke: d.color, sw: 2 })
    s += path(`M${bx} ${by - 38} A38 38 0 0 1 ${bx + 32} ${by - 20}`, { stroke: d.accent, sw: 1.6, dash: '4 3' })
    ex = 318; ey = 90
  }
  s += circle(ex, ey, 3.5, { fill: d.accent })
  s += line(ex + 12, ey, ex + 56, ey, { stroke: d.accent, sw: 2.2, arrow: 'aa' })
  s += line(ex + 56, ey - 22, ex + 56, ey + 22, { stroke: MUTED, sw: 1.6, arrow: 'am' })
  s += line(ex + 56, ey + 22, ex + 96, ey + 22, { stroke: MUTED, sw: 1.6, arrow: 'am' })
  s += badge(452, 98, 140, 22, d.values?.[0] || '末端力 F', d.accent, { max: 20 })
  const note = d.values?.[1] || d.labels?.[2]
  if (note) s += badge(452, 138, 140, 22, note, d.color, { max: 20 })
  s += txt(198, 196, short(d.labels?.[0] || '连杆 1', 11), { size: 10.5, weight: 600, fill: d.color })
  s += txt(318, 196, short(d.labels?.[1] || '末端执行器', 11), { size: 10.5, weight: 600, fill: d.accent })
  if (d.labels?.[3]) s += txt(452, 196, short(d.labels[3], 11), { size: 10.5, weight: 600, fill: d.color })
  return frame(d, s)
}

// 15 弹簧阻尼物理对照：同力、不同刚度 → 不同位移
function spring(d) {
  let s = ''
  for (const [i, y] of [[0, 92], [1, 166]]) {
    const c = i === d.highlight ? d.accent : d.color
    s += rect(16, y - 24, 528, 48, { fill: tint(c, 0.95), stroke: mid(c, 0.45), rx: 6 })
    s += rect(34, y - 18, 8, 36, { fill: mid(c, 0.4), stroke: c, sw: 1.6 })
    const amp = i === 0 ? 7 : 3, span = i === 0 ? 150 : 86
    let dpath = `M42 ${y} H${62}`
    for (let k = 0; k < 8; k++) dpath += ` L${62 + k * (span / 8) + span / 16} ${y + (k % 2 ? amp : -amp)}`
    dpath += ` H${62 + span}`
    s += path(dpath, { stroke: c, sw: 2 })
    const mx = 62 + span
    s += rect(mx, y - 13, 34, 26, { fill: '#fff', stroke: c, sw: 1.6, rx: 4 })
    s += line(mx + 36, y, mx + 74, y, { stroke: d.accent, sw: 2.2, arrow: 'aa' })
    s += txt(mx + 88, y + 4, short(d.values?.[i] || (i ? '退 2 mm' : '退 2 cm'), 10), { size: 10.5, weight: 700, fill: c, anchor: 'start' })
    s += txt(478, y + 4, L(d, i, i ? '硬' : '软'), { size: 10.5, weight: 600, fill: c })
    if (i === 0) s += badge(200, y - 24, 96, 18, V(d, 2, '同样 10 N'), d.accent)
  }
  return frame(d, s)
}

// 16 漏斗筛选：多输入 → 约束门 → 少输出 + ✓/✕
function funnel(d) {
  let s = ''
  const ins = [78, 118, 158, 198]
  ins.forEach((y, i) => {
    s += circle(54, y, 7, { fill: i === 1 || i === 3 ? d.color : '#fff', stroke: d.color, sw: 1.6 })
    s += line(62, y, 214, y, { stroke: i === 1 || i === 3 ? d.accent : '#b9c4d8', sw: i === 1 || i === 3 ? 2.2 : 1.6, arrow: i === 1 || i === 3 ? 'aa' : 'am' })
  })
  s += rect(218, 66, 116, 144, { fill: tint(d.color, 0.9), stroke: d.color, sw: 1.6, rx: 10 })
  s += txt(276, 140, L(d, 0, '约束筛选'), { size: 11, weight: 700, fill: d.color })
  s += iconCheck(276, 172, d.accent)
  const outs = [112, 164]
  outs.forEach((y, i) => {
    s += line(336, 138, 402, y, { stroke: d.accent, sw: 2.2, arrow: 'aa' })
    s += rect(406, y - 18, 134, 36, { fill: tint(d.accent, 0.92), stroke: d.accent, sw: 1.6, rx: 6 })
    s += txt(473, y + 4, L(d, i + 1, `可行解 ${i + 1}`), { size: 10.5, weight: 600, fill: d.accent })
  })
  const rejected = [[34, 78], [34, 158]]
  for (const [x, y] of rejected) s += iconCross(x, y, MUTED)
  s += badge(276, 196, 104, 18, V(d, 0, '限位 / 碰撞'), d.accent)
  return frame(d, s)
}

// 17 双轨时间线：等距刻度 + 差异高亮
function timeline(d) {
  const x0 = 112, x1 = 520, yA = 98, yB = 162
  let s = ''
  const ticks = [6, 8, 10][hashOf(d.id) % 3]
  for (let i = 0; i <= ticks; i++) {
    const x = x0 + (i * (x1 - x0)) / ticks
    s += line(x, 72, x, 86, { stroke: '#e4e9f2', sw: 1.6 }) + line(x, 110, x, 150, { stroke: '#e4e9f2', sw: 1.6 }) + line(x, 174, x, 184, { stroke: '#e4e9f2', sw: 1.6 })
    s += txt(x, 70, `${i}`, { size: 10.5, fill: MUTED })
  }
  s += txt(24, yA + 4, L(d, 0, '方案 A'), { size: 10.5, weight: 700, fill: d.color, anchor: 'start' })
  s += txt(24, yB + 4, L(d, 1, '方案 B'), { size: 10.5, weight: 700, fill: d.accent, anchor: 'start' })
  s += rect(x0, yA - 10, 408, 20, { fill: tint(d.color, 0.9), stroke: d.color, sw: 1.6, rx: 5 })
  s += rect(x0, yB - 10, 168, 20, { fill: tint(d.accent, 0.88), stroke: d.accent, sw: 1.6, rx: 5 })
  for (let i = 0; i < 4; i++) s += circle(x0 + 24 + i * 96, yA, 5, { fill: d.color })
  for (let i = 0; i < 4; i++) s += circle(x0 + 18 + i * 44, yB, 5, { fill: d.accent })
  s += line(x0 + 168, yB - 16, x0 + 168, yA + 16, { stroke: d.accent, sw: 1.6, dash: '4 3' })
  s += badge(x0 + 288, 202, 188, 20, d.values?.[0] || '节省的时间 / 步数', d.accent, { max: 20 })
  return frame(d, s)
}

// 18 状态机：等距状态圆 + 转移箭头
function state(d) {
  const n = Math.min(Math.max(d.labels?.length || 3, 3), 4)
  const { w, xs } = evenXs(n, 40, 520, 24)
  let s = rect(16, 62, 528, 140, { fill: tint(d.color, 0.97), stroke: tint(d.color, 0.72), rx: 8 })
  const cy = 126
  xs.forEach((x, i) => {
    const isKey = i === d.highlight
    s += circle(x + w / 2, cy, 22, { fill: isKey ? d.accent : '#fff', stroke: isKey ? d.accent : d.color, sw: 2, bg: true })
    s += txt(x + w / 2, cy + 4, String(i + 1), { size: 12, weight: 700, fill: isKey ? '#fff' : d.color })
    s += txt(x + w / 2, 172, L(d, i), { size: 10.5, weight: 600, fill: isKey ? d.accent : INK })
    if (i < n - 1) s += line(x + w / 2 + 24, cy, xs[i + 1] + w / 2 - 24, cy, { stroke: d.color, sw: 1.6, arrow: 'ar' })
  })
  s += badge(280, 190, 152, 20, V(d, 0, '条件满足 → 跳转'), d.accent)
  return frame(d, s)
}

// 19 二维权衡象限
function quadrant(d) {
  const x0 = 120, y0 = 66, x1 = 506, y1 = 186
  let s = axes(x0, y0, x1, y1)
  s += line((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, { stroke: '#e2e8f2', sw: 1.6, dash: '4 4' })
  s += line(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, { stroke: '#e2e8f2', sw: 1.6, dash: '4 4' })
  s += path(`M${x0 + 36} ${y1 - 20} Q${x0 + 180} ${y0 + 28} ${x1 - 30} ${y0 + 16}`, { stroke: MUTED, sw: 1.6, dash: '5 4' })
  s += circle(242, 140, 9, { fill: d.color })
  s += circle(418, 92, 9, { fill: d.accent })
  s += line(252, 136, 408, 96, { stroke: d.accent, sw: 1.6, arrow: 'aa' })
  s += txt(242, 164, L(d, 0, '起点'), { size: 10.5, weight: 600, fill: d.color })
  s += txt(418, 116, L(d, 1, '目标区'), { size: 10.5, weight: 600, fill: d.accent })
  if (d.labels?.[2]) s += txt((x0 + x1) / 2, 206, L(d, 2), { size: 10.5, fill: MUTED })
  if (d.labels?.[3]) s += txt(24, 124, L(d, 3), { size: 10.5, fill: MUTED, anchor: 'start' })
  return frame(d, s)
}

// 20 等距图元网格：2×4 卡片，每卡一个图标 + 居中标签
function gridcards(d) {
  const n = Math.min(Math.max(d.labels?.length || 6, 4), 8)
  const cols = 4, rows = Math.ceil(n / cols)
  const { w, xs } = evenXs(cols, 16, 544, 12)
  const top = 56, h = rows === 1 ? 140 : 62, gap = 12
  let s = ''
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols), c = i % cols, x = xs[c], y = top + r * (h + gap)
    const isKey = i === d.highlight
    s += rect(x, y, w, h, { fill: isKey ? tint(d.accent, 0.92) : tint(d.color, 0.95), stroke: isKey ? d.accent : mid(d.color, 0.45), sw: isKey ? 1.8 : 1.6, rx: 7 })
    s += iconForText(L(d, i), i, x + w / 2, y + (rows === 1 ? 52 : 24), isKey ? d.accent : d.color)
    s += label(x + w / 2, y + (rows === 1 ? 112 : 54), L(d, i), { fill: isKey ? d.accent : INK })
  }
  if (d.values?.[0]) s += badge(280, 204, 152, 20, d.values[0], d.accent)
  return frame(d, s)
}

// 21 并行支路：输入 → 3~4 支路 → 求和输出（3 种几何变体）
function signalflow(d) {
  const v = hashOf(d.id) % 3
  // 3~4 个标签是逐级信号链，画等距水平链；5~6 个标签才是「输入 + 并行支路 + 输出」
  if ((d.labels?.length || 0) <= 4) {
    const chain = Math.max(2, d.labels.length)
    const gap = 24, left = 20, right = 540, h = 62, y = 96
    const w = (right - left - gap * (chain - 1)) / chain
    let s = ''
    for (let i = 0; i < chain; i++) {
      const x = left + i * (w + gap), isKey = i === d.highlight
      if (i > 0) s += line(x - gap + 2, y + h / 2, x - 2, y + h / 2, { stroke: d.color, sw: 1.6, arrow: 'ar' })
      s += rect(x, y, w, h, { fill: isKey ? tint(d.accent, 0.9) : tint(d.color, 0.94), stroke: isKey ? d.accent : mid(d.color, 0.5), sw: isKey ? 1.8 : 1.6, rx: 7 })
      s += iconForText(L(d, i), i, x + w / 2, y + 20, isKey ? d.accent : d.color)
      s += label(x + w / 2, y + 48, L(d, i), { fill: isKey ? d.accent : INK })
    }
    return frame(d, s)
  }
  const n = Math.min(v === 2 ? 4 : 3, (d.labels?.length || 5) - 2)
  const top = v === 1 ? 56 : (v === 2 ? 58 : 64)
  const step = v === 1 ? 44 : (v === 2 ? 42 : 48)
  const ys = Array.from({ length: n }, (_, i) => top + i * step)
  const topY = ys[0] + 14, botY = ys[n - 1] + 14, cy = (topY + botY) / 2
  const { w, xs } = evenXs(n, 136, 436, 14)
  let s = ''
  s += rect(20, cy - 22, 68, 44, { fill: tint(d.color, 0.9), stroke: d.color, sw: 1.6, rx: 6 })
  s += txt(54, cy + 4, L(d, 0, '输入'), { size: 10.5, weight: 700, fill: d.color })
  s += line(90, cy, 112, cy, { stroke: d.color, sw: 1.6 })
  s += line(112, topY, 112, botY, { stroke: d.color, sw: 1.6 })
  for (let i = 0; i < n; i++) {
    const y = ys[i], isKey = i === d.highlight
    s += line(112, y + 14, xs[0] - 2, y + 14, { stroke: d.color, sw: 1.6, arrow: 'ar' })
    s += rect(xs[0], y, w, 28, { fill: isKey ? tint(d.accent, 0.9) : tint(d.color, 0.93), stroke: isKey ? d.accent : mid(d.color, 0.5), sw: isKey ? 1.8 : 1.6, rx: 5 })
    s += txt(xs[0] + w / 2, y + 18, L(d, i + 1, `支路 ${i + 1}`), { size: 10.5, weight: 600, fill: isKey ? d.accent : INK })
    s += line(xs[0] + w + 2, y + 14, 458, y + 14, { stroke: isKey ? d.accent : d.color, sw: isKey ? 2 : 1.6 })
  }
  const sy = topY + step * 1.5
  s += line(458, topY, 458, sy - 13, { stroke: d.accent, sw: 1.6 }) + line(458, sy + 13, 458, botY, { stroke: d.accent, sw: 1.6 })
  s += circle(458, sy, 13, { fill: '#fff', stroke: d.accent, sw: 1.6, bg: true })
  s += txt(458, sy + 4, 'Σ', { size: 12, weight: 700, fill: d.accent })
  s += line(472, sy, 490, sy, { stroke: d.accent, sw: 2, arrow: 'aa' })
  s += rect(492, sy - 24, 52, 48, { fill: tint(d.accent, 0.9), stroke: d.accent, sw: 1.6, rx: 6 })
  s += [iconRobot, iconChip, iconWave][v](518, sy - 4, d.accent)
  s += txt(518, sy + 18, L(d, n + 1, '输出'), { size: 10.5, weight: 700, fill: d.accent })
  return frame(d, s)
}

// 22 层级树：父节点 → 等距子节点
function hierarchy(d) {
  const n = Math.min(Math.max((d.labels?.length || 4) - 1, 2), 4)
  const { w, xs } = evenXs(n, 24, 536, 12)
  let s = rect(180, 58, 200, 38, { fill: tint(d.color, 0.9), stroke: d.color, sw: 1.6, rx: 8 })
  s += txt(280, 82, L(d, 0, '总任务'), { size: 11, weight: 700, fill: d.color })
  s += line(280, 98, 280, 124, { stroke: d.color, sw: 1.6 })
  s += line(xs[0] + w / 2, 124, xs[n - 1] + w / 2, 124, { stroke: d.color, sw: 1.6 })
  xs.forEach((x, i) => {
    const isKey = i === d.highlight
    s += line(x + w / 2, 124, x + w / 2, 142, { stroke: isKey ? d.accent : d.color, sw: 1.6, arrow: 'ar' })
    s += rect(x, 144, w, 58, { fill: isKey ? tint(d.accent, 0.92) : tint(d.color, 0.95), stroke: isKey ? d.accent : mid(d.color, 0.5), sw: isKey ? 1.8 : 1.6, rx: 7 })
    s += iconForText(L(d, i + 1), i, x + w / 2, 164, isKey ? d.accent : d.color)
    s += label(x + w / 2, 192, L(d, i + 1, `子项 ${i + 1}`), { fill: isKey ? d.accent : INK })
  })
  return frame(d, s)
}

// 23 采样 / 量化：连续曲线 + 阶梯 + 采样点 + 比特块
function quantize(d) {
  const x0 = 46, y0 = 66, x1 = 376, y1 = 182
  let s = axes(x0, y0, x1, y1)
  s += path(`M${x0 + 8} ${y0 + 96} C${x0 + 70} ${y0 + 96} ${x0 + 90} ${y0 + 18} ${x0 + 150} ${y0 + 24} S${x0 + 230} ${y0 + 102} ${x0 + 298} ${y0 + 74} H${x1 - 8}`, { stroke: MUTED, sw: 1.6, dash: '4 3' })
  let st = `M${x0 + 8} ${y0 + 96}`
  for (let i = 0; i < 7; i++) {
    const x = x0 + 8 + i * 44, y = y0 + 96 - [0, 34, 70, 66, 36, 14, 24][i]
    st += ` H${x + 44} V${y}`
    s += circle(x + 22, y - 10, 3.5, { fill: d.accent })
  }
  s += path(st, { stroke: d.color, sw: 2.4 })
  // 右侧比特块
  s += rect(400, 68, 144, 118, { fill: tint(d.color, 0.93), stroke: mid(d.color, 0.5), rx: 8 })
  s += txt(472, 88, L(d, 0, '量化电平'), { size: 10.5, weight: 700, fill: d.color })
  for (let i = 0; i < 4; i++) {
    s += rect(418 + i * 26, 106, 20, 20, { fill: i % 2 ? d.accent : mid(d.color, 0.45), stroke: '#fff', sw: 1.6, rx: 3 })
  }
  s += txt(472, 154, short(d.values?.[0] || '离散电平', 22), { size: 10.5, weight: 700, fill: d.accent })
  s += txt(472, 174, L(d, 1, '采样 → 量化'), { size: 10.5, fill: SUBINK })
  return frame(d, s)
}

// 24 轨迹对照：真实 vs 估计 + 误差发散 + 校正
function trajectory(d) {
  const x0 = 44, y0 = 66, x1 = 526, y1 = 188
  let s = axes(x0, y0, x1, y1)
  s += path(`M${x0 + 10} 172 C${x0 + 110} 160 ${x0 + 190} 128 ${x0 + 280} 108 S${x0 + 420} 82 ${x1 - 10} 76`, { stroke: d.color, sw: 2.6 })
  s += path(`M${x0 + 10} 172 C${x0 + 110} 160 ${x0 + 190} 126 ${x0 + 280} 98 S${x0 + 420} 50 ${x1 - 10} 44`, { stroke: d.accent, sw: 2, dash: '5 4' })
  s += path(`M${x0 + 280} 98 L${x0 + 280} 108 L${x0 + 420} 50 L${x0 + 420} 82 Z`, { fill: tint(d.accent, 0.82), bg: true })
  s += line(364, 62, 364, 116, { stroke: d.accent, sw: 1.6 })
  s += badge(430, 122, 104, 20, V(d, 0, '预测漂移'), d.accent)
  s += circle(280, 108, 4.5, { fill: GREEN })
  if (d.values?.[1]) s += badge(196, 170, 104, 20, V(d, 1), GREEN)
  s += line(196, 160, 274, 114, { stroke: GREEN, sw: 1.6, arrow: 'ar' })
  s += txt(496, 204, L(d, 0, '真实轨迹'), { size: 10.5, weight: 600, fill: d.color, anchor: 'end' })
  s += txt(376, 204, L(d, 1, '开环预测'), { size: 10.5, weight: 600, fill: d.accent, anchor: 'end' })
  return frame(d, s)
}

// 25 三维框 / 立体投影
function blocks3d(d) {
  let s = rect(16, 58, 528, 148, { fill: tint(d.color, 0.97), stroke: tint(d.color, 0.72), rx: 8 })
  const x = 150, y = 84, w = 116, h = 76, dx = 34, dy = -22
  // 前框
  s += rect(x, y + 22, w, h, { fill: '#fff', stroke: d.color, sw: 2, rx: 2 })
  // 后框（等距偏移）
  s += rect(x + dx, y + 22 + dy, w, h, { fill: tint(d.color, 0.9), stroke: d.color, sw: 1.6, rx: 2 })
  for (const [ax, ay, bx, by] of [
    [x, y + 22, x + dx, y + 22 + dy],
    [x + w, y + 22, x + w + dx, y + 22 + dy],
    [x, y + 22 + h, x + dx, y + 22 + h + dy],
    [x + w, y + 22 + h, x + w + dx, y + 22 + h + dy],
  ]) s += line(ax, ay, bx, by, { stroke: mid(d.color, 0.5), sw: 1.6, dash: '4 3' })
  s += circle(x + w / 2, y + 22 + h / 2, 4, { fill: d.accent })
  // 右侧说明
  s += rect(356, 78, 164, 34, { fill: tint(d.color, 0.92), stroke: mid(d.color, 0.5), rx: 6 })
  s += txt(438, 99, L(d, 0, '中心 (x, y, z)'), { size: 10.5, weight: 600, fill: d.color })
  s += rect(356, 122, 164, 34, { fill: tint(d.accent, 0.92), stroke: mid(d.accent, 0.5), rx: 6 })
  s += txt(438, 143, L(d, 1, '尺寸 (w, h, l)'), { size: 10.5, weight: 600, fill: d.accent })
  s += rect(356, 166, 164, 30, { fill: '#fff', stroke: mid(d.color, 0.45), rx: 6 })
  s += txt(438, 185, V(d, 0, '朝向 yaw / 四元数'), { size: 10.5, fill: SUBINK })
  return frame(d, s)
}

export const TEMPLATES = {
  pipeline, loop, compare, waveform, bars, curve, scene, map, tree,
  distribution, matrix, layers, network, mechanism, spring, funnel,
  timeline, state, quadrant, gridcards, signalflow, hierarchy, quantize,
  trajectory, blocks3d,
}

export function render(d) {
  const fn = TEMPLATES[d.template] || pipeline
  return fn(d)
}
