// 图形化图解模板库：每张图以「几何 / 运动 / 数值」承载机制，解释文字退到图注
import {
  W, H, M, BODY_TOP, BODY_BOT, INK, MUTED, SUBINK, GREEN, RED, GOLD,
  tint, mid, dark, mix, esc, short, txt, rect, line, path, circle, polygon,
  defs, chrome, evenXs, label, badge, iconByIndex, iconCamera, iconLidar,
  iconGrid, iconRobot, iconArm, iconWave, iconChip, iconCloud, iconDoc, iconForText, hashOf,
  iconCheck, iconCross, iconSpring, iconAxes,
  iconGripper, iconBattery, iconGear, iconSatellite, iconMic, iconScreen, iconSkin,
} from './common.mjs'

const L = (d, i, fallback = '') => short(d.labels?.[i] ?? fallback, 9)
const V = (d, i, fallback = '') => short(d.values?.[i] ?? fallback, 14)
const tw = (str, size = 10.5) => [...String(str ?? '')].reduce((a, ch) => a + (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? size : size * 0.56), 0)
const abadge = (cx, cy, s, color, o = {}) => {
  const { max = 24, size = 10.5 } = o
  const t = short(s, max)
  const w = Math.max(52, Math.round(tw(t, size) + 22))
  return badge(cx, cy, w, 20, t, color, { max, size })
}
// 底部图例：按项绘制色块/线段/图标 + 文字，返回 svg 片段
function legendRow(items, y = 204, x0 = 24) {
  let x = x0, s = ''
  for (const it of items) {
    const label = short(it.label, 12)
    const w = tw(label, 10.5) + 26
    if (it.kind === 'dot') s += circle(x + 6, y - 3, 5, { fill: it.color, bg: true })
    else if (it.kind === 'ring') s += circle(x + 6, y - 3, 5, { fill: '#fff', stroke: it.color, sw: 1.6, bg: true })
    else if (it.kind === 'line') s += line(x, y - 3, x + 14, y - 3, { stroke: it.color, sw: 2.2, dash: it.dash || '' })
    else if (it.kind === 'box') s += rect(x + 1, y - 9, 10, 10, { fill: it.color, stroke: it.stroke || it.color, sw: 1.6, rx: 2 })
    else if (it.kind === 'check') s += iconCheck(x + 6, y - 3, it.color)
    else if (it.kind === 'cross') s += iconCross(x + 6, y - 3, it.color)
    s += txt(x + 18, y, label, { size: 10.5, weight: 600, fill: it.textColor || it.color, anchor: 'start' })
    x += 18 + tw(label, 10.5) + 18
    void w
  }
  return s
}

const LAYOUT_OF = {"pipeline":"steps","loop":"loop","compare":"columns","waveform":"curve","bars":"chart","curve":"curve","scene":"cutaway","map":"grid","tree":"flow","distribution":"chart","matrix":"grid","layers":"stack","network":"flow","mechanism":"cutaway","spring":"columns","funnel":"flow","timeline":"timeline","state":"flow","quadrant":"chart","gridcards":"grid","signalflow":"flow","hierarchy":"tiers","quantize":"chart","trajectory":"curve","blocks3d":"cutaway","vector":"cutaway"}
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

// 03 左右对照：双面板 + 中间 VS + 按主题绘制两侧示意（variant：segmentation / eval / quaternion / drive / rviz / strain / motor / linear）
function compare(d) {
  const lw = 252, gap = 24, lx = 16, rx = lx + lw + gap
  const v = d.variant || 'default'
  let s = ''
  for (const [x, i] of [[lx, 0], [rx, 1]]) {
    const c = i === d.highlight ? d.accent : d.color
    s += rect(x, 60, lw, 144, { fill: tint(c, 0.95), stroke: mid(c, 0.5), sw: 1.6, rx: 8 })
    s += rect(x + 12, 72, lw - 24, 22, { fill: tint(c, 0.85), rx: 5 })
    s += txt(x + lw / 2, 87, L(d, i, i ? '方案 B' : '方案 A'), { size: 11, weight: 700, fill: c })
    const cx = x + lw / 2, cy = 130
    if (v === 'segmentation') {
      // 左：语义分割（同类同色）；右：实例分割（每个个体不同色 + 轮廓）
      const cols = i === 0 ? [mid(d.color, 0.45), mid(d.color, 0.45), mid(d.accent, 0.5)] : [mid(d.color, 0.4), mid(d.accent, 0.55), mid(MUTED, 0.4)]
      s += rect(x + 40, 106, 44, 52, { fill: cols[0], stroke: c, sw: 1.6, rx: 4 })
      s += rect(x + 104, 106, 44, 52, { fill: cols[1], stroke: c, sw: 1.6, rx: 4 })
      s += rect(x + 168, 120, 52, 38, { fill: cols[2], stroke: c, sw: 1.6, rx: 4 })
      if (i === 1) {
        s += rect(x + 35, 101, 54, 62, { fill: 'none', stroke: c, sw: 1.6, rx: 6, dash: '4 3' })
        s += rect(x + 99, 101, 54, 62, { fill: 'none', stroke: c, sw: 1.6, rx: 6, dash: '4 3' })
        s += rect(x + 163, 115, 62, 48, { fill: 'none', stroke: c, sw: 1.6, rx: 6, dash: '4 3' })
      }
    } else if (v === 'eval') {
      s += iconCloud(x + 82, cy, c)
      if (i === 0) s += iconCheck(x + 164, cy, GREEN)
      else s += iconRobot(x + 164, cy, c)
    } else if (v === 'quaternion') {
      if (i === 0) {
        // 欧拉角：三轴 + 角度弧
        s += line(cx, cy + 22, cx, cy - 26, { stroke: c, sw: 1.6, arrow: 'ar' })
        s += line(cx, cy + 22, cx + 44, cy + 22, { stroke: c, sw: 1.6, arrow: 'ar' })
        s += line(cx, cy + 22, cx - 34, cy + 6, { stroke: c, sw: 1.6, arrow: 'ar' })
        s += path(`M${cx + 18} ${cy + 22} A18 18 0 0 1 ${cx} ${cy + 4}`, { stroke: d.accent, sw: 1.6, dash: '3 3' })
        s += path(`M${cx - 22} ${cy + 6} A24 24 0 0 1 ${cx - 10} ${cy - 6}`, { stroke: d.accent, sw: 1.6, dash: '3 3' })
        s += txt(cx + 44, cy - 24, 'X / Y / Z', { size: 10.5, weight: 600, fill: c, anchor: 'start' })
      } else {
        // 四元数：球面 + 大圆插值
        s += circle(cx, cy, 32, { fill: '#fff', stroke: c, sw: 1.6 })
        s += path(`M${cx - 32} ${cy} Q${cx} ${cy + 14} ${cx + 32} ${cy}`, { stroke: mid(c, 0.4), sw: 1.6, dash: '4 3' })
        s += path(`M${cx - 22} ${cy - 22} Q${cx} ${cy - 40} ${cx + 22} ${cy - 22}`, { stroke: d.accent, sw: 2 })
        s += circle(cx - 22, cy - 22, 3.5, { fill: d.accent }) + circle(cx + 22, cy - 22, 3.5, { fill: d.accent })
      }
    } else if (v === 'drive') {
      if (i === 0) {
        s += circle(x + 78, cy, 20, { fill: tint(c, 0.8), stroke: c, sw: 1.8 })
        s += line(x + 98, cy, x + 154, cy, { stroke: c, sw: 4 })
        s += circle(x + 170, cy, 16, { fill: '#fff', stroke: d.accent, sw: 1.8 })
      } else {
        s += circle(x + 54, cy, 14, { fill: tint(c, 0.8), stroke: c, sw: 1.6 })
        for (let a = 0; a < 8; a++) { const th = (a * Math.PI) / 4; s += line(x + 54 + Math.cos(th) * 14, cy + Math.sin(th) * 14, x + 54 + Math.cos(th) * 18, cy + Math.sin(th) * 18, { stroke: c, sw: 2 }) }
        s += circle(x + 108, cy, 24, { fill: tint(d.accent, 0.8), stroke: d.accent, sw: 1.8 })
        for (let a = 0; a < 10; a++) { const th = (a * Math.PI) / 5; s += line(x + 108 + Math.cos(th) * 24, cy + Math.sin(th) * 24, x + 108 + Math.cos(th) * 29, cy + Math.sin(th) * 29, { stroke: d.accent, sw: 2 }) }
        s += line(x + 132, cy, x + 172, cy, { stroke: d.accent, sw: 4 })
        s += circle(x + 188, cy, 13, { fill: '#fff', stroke: d.accent, sw: 1.8 })
      }
    } else if (v === 'rviz') {
      if (i === 0) {
        // 3D 可视化：坐标轴 + 点云 + 轨迹
        s += line(x + 80, cy + 24, x + 80, cy - 24, { stroke: MUTED, sw: 1.6, arrow: 'am' })
        s += line(x + 80, cy + 24, x + 124, cy + 24, { stroke: MUTED, sw: 1.6, arrow: 'am' })
        s += line(x + 80, cy + 24, x + 54, cy + 10, { stroke: MUTED, sw: 1.6, arrow: 'am' })
        for (const [dx, dy] of [[118, -10], [136, 2], [150, -18], [164, 8], [176, -6], [190, 4], [128, 12]]) s += circle(x + dx, cy + dy, 2.6, { fill: c })
        s += path(`M${x + 96} ${cy + 18} Q${x + 130} ${cy - 6} ${x + 168} ${cy + 14} T${x + 206} ${cy - 4}`, { stroke: d.accent, sw: 2 })
      } else {
        // 虚拟环境：地面 + 物体 + 机器人
        s += line(x + 34, cy + 26, x + 218, cy + 26, { stroke: MUTED, sw: 1.6 })
        s += rect(x + 60, cy - 4, 34, 30, { fill: tint(c, 0.8), stroke: c, sw: 1.6, rx: 3 })
        s += rect(x + 120, cy - 22, 30, 48, { fill: tint(d.accent, 0.8), stroke: d.accent, sw: 1.6, rx: 3 })
        s += iconRobot(x + 188, cy + 12, c)
      }
    } else if (v === 'strain') {
      if (i === 0) {
        s += rect(x + 46, cy - 20, 84, 40, { fill: tint(c, 0.8), stroke: c, sw: 1.6, rx: 4 })
        s += rect(x + 78, cy - 8, 20, 16, { fill: '#fff', stroke: d.accent, sw: 1.6, rx: 2 })
        s += line(x + 138, cy, x + 178, cy, { stroke: d.accent, sw: 2.2, arrow: 'aa' })
      } else {
        s += circle(x + 70, cy, 20, { fill: tint(c, 0.8), stroke: c, sw: 1.8 })
        const pts = []
        for (let k = 0; k <= 28; k++) pts.push([x + 104 + k * 3.4, cy + 14 * Math.sin(k * 0.7)])
        s += path('M' + pts.map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`).join(' L '), { stroke: d.accent, sw: 1.8 })
        s += line(x + 104, cy + 24, x + 204, cy + 24, { stroke: MUTED, sw: 1.6 })
      }
    } else if (v === 'motor') {
      if (i === 0) {
        // 有刷：外壳 + 电刷 + 换向器 + 线圈
        s += circle(x + 126, cy, 30, { fill: '#fff', stroke: c, sw: 1.8 })
        s += rect(x + 118, cy - 12, 16, 24, { fill: tint(c, 0.8), stroke: c, sw: 1.6, rx: 2 })
        s += rect(x + 92, cy - 16, 12, 32, { fill: tint(d.accent, 0.8), stroke: d.accent, sw: 1.6, rx: 2 })
        s += rect(x + 148, cy - 16, 12, 32, { fill: tint(d.accent, 0.8), stroke: d.accent, sw: 1.6, rx: 2 })
        s += line(x + 126, cy - 30, x + 126, cy + 30, { stroke: mid(c, 0.4), sw: 1.6, dash: '3 3' })
      } else {
        // 空心杯：外圈 + 杯形转子（无铁芯）
        s += circle(x + 126, cy, 30, { fill: '#fff', stroke: c, sw: 1.8 })
        s += circle(x + 126, cy, 20, { fill: tint(d.accent, 0.75), stroke: d.accent, sw: 1.6 })
        s += circle(x + 126, cy, 8, { fill: '#fff', stroke: mid(c, 0.5), sw: 1.6 })
        s += path(`M${x + 100} ${cy - 12} A20 20 0 0 1 ${x + 108} ${cy - 20}`, { stroke: d.accent, sw: 2 })
      }
    } else if (v === 'linear') {
      if (i === 0) {
        // 直线电机：长导轨 + 磁轨 + 滑块
        s += rect(x + 36, cy + 10, 180, 10, { fill: mid(c, 0.5), stroke: c, sw: 1.6, rx: 2 })
        for (let k = 0; k < 12; k++) s += rect(x + 42 + k * 14, cy + 12, 8, 6, { fill: k % 2 ? d.accent : '#fff', rx: 1 })
        s += rect(x + 96, cy - 14, 44, 24, { fill: tint(c, 0.8), stroke: c, sw: 1.8, rx: 4 })
      } else {
        // 音圈电机：磁钢 + 线圈 + 短行程
        s += rect(x + 74, cy - 26, 104, 12, { fill: mid(c, 0.5), stroke: c, sw: 1.6, rx: 2 })
        s += rect(x + 74, cy + 14, 104, 12, { fill: mid(c, 0.5), stroke: c, sw: 1.6, rx: 2 })
        s += rect(x + 108, cy - 10, 36, 20, { fill: tint(d.accent, 0.8), stroke: d.accent, sw: 1.8, rx: 3 })
        s += line(x + 80, cy - 34, x + 172, cy - 34, { stroke: d.accent, sw: 1.6, arrow: 'aa' })
        s += line(x + 172, cy - 34, x + 80, cy - 34, { stroke: d.accent, sw: 1.6, arrow: 'aa' })
      }
    } else {
      s += iconForText(d.labels?.[i] || '', i, cx, cy, c)
    }
    s += txt(x + lw / 2, 184, short(d.values?.[i] || '', 16), { size: 10.5, weight: 700, fill: c })
  }
  s += circle(280, 132, 14, { fill: '#fff', stroke: MUTED, sw: 1.6, bg: true })
  s += txt(280, 136, 'VS', { size: 10.5, weight: 700, fill: MUTED })
  return frame(d, s)
}

// 04 波形对照：按主题绘制真实波形（variant：pwm / encoder / foc / hall / imu / radar / sysid / ultrasonic）
function legendPair(d, i2, i3, c2, dash2, c3, dash3, y = 204) {
  const tw = (str) => [...str].reduce((a, ch) => a + (/[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 10.5 : 5.9), 0)
  let s = ''
  let x = 196
  if (d.labels?.[i2]) {
    s += line(x, y - 4, x + 26, y - 4, { stroke: c2, sw: 2.2, dash: dash2 || '' })
    s += txt(x + 32, y, L(d, i2), { size: 10.5, fill: c2, anchor: 'start' })
    x += 32 + tw(L(d, i2)) + 26
  }
  if (d.labels?.[i3]) {
    s += line(x, y - 4, x + 26, y - 4, { stroke: c3, sw: 2.2, dash: dash3 || '' })
    s += txt(x + 32, y, L(d, i3), { size: 10.5, fill: c3, anchor: 'start' })
  }
  return s
}
function waveform(d) {
  const x0 = 52, y0 = 64, x1 = 526, y1 = 186
  const v = d.variant || 'default'
  const xa = 60, xb = 516, yL = 154, yH = 92
  const poly = (pts) => 'M' + pts.map(([x, y]) => `${+x.toFixed(1)} ${+y.toFixed(1)}`).join(' L ')
  const xlab = () => (d.labels?.[0] ? txt(54, 204, L(d, 0), { size: 10.5, fill: MUTED, anchor: 'start' }) : '') +
    (d.labels?.[1] ? txt(54, 84, L(d, 1), { size: 10.5, fill: MUTED, anchor: 'start' }) : '')
  let s = axes(x0, y0, x1, y1) + xlab()
  if (v === 'pwm') {
    const sq = (duty, color, dash, sw) => {
      const P = 92, hi = yL - (yL - yH) * duty
      const pts = [[xa, yL]]
      for (let x = xa; x < xb - 2; x += P) {
        const xe = Math.min(x + P, xb), xh = Math.min(x + P * duty, xb)
        pts.push([x, yL], [x, hi], [xh, hi], [xh, yL], [xe, yL])
      }
      s += path(poly(pts), { stroke: color, sw, dash })
    }
    sq(0.75, d.accent, '5 4', 2)
    sq(0.5, d.color, '', 2.2)
    const yAvg = yL - (yL - yH) * 0.5
    s += line(xa, yAvg, xb, yAvg, { stroke: d.color, sw: 1.6, dash: '3 3' })
    s += badge(432, 66, 156, 20, V(d, 0, '平均电压'), d.accent, { max: 24 })
    s += legendPair(d, 2, 3, d.color, '', d.accent, '5 4')
  } else if (v === 'encoder') {
    const pulse = (yHigh, yLow, shift, color, dash, sw) => {
      const P = 52, hi = 16
      const pts = [[xa, yLow]]
      for (let x = xa + shift; x < xb - 2; x += P) {
        const xe = Math.min(x + hi, xb)
        pts.push([x, yLow], [x, yHigh], [xe, yHigh], [xe, yLow])
      }
      pts.push([xb, yLow])
      s += path(poly(pts), { stroke: color, sw, dash })
    }
    pulse(88, 112, 0, d.color, '', 2.2)
    pulse(88, 112, 13, MUTED, '5 4', 1.6)
    const stepY = [160, 138, 148, 126, 140, 130, 146]
    const segW = (xb - xa) / stepY.length
    const pts = []
    stepY.forEach((yy, i) => {
      const x = xa + i * segW
      pts.push([x, yy], [x + segW, yy])
    })
    s += path(poly(pts), { stroke: d.accent, sw: 2.2 })
    s += line(xa, 170, xb, 170, { stroke: '#c8d1e2', sw: 1.6 })
    s += badge(432, 66, 156, 20, V(d, 0, '上电即知角度'), d.accent, { max: 24 })
    s += legendPair(d, 2, 3, d.color, '', d.accent, '')
  } else if (v === 'foc' || v === 'hall') {
    const cy = 126
    const rectWave = (phase, color, dash, sw, P, hi, lo) => {
      const pts = []
      let y = lo
      for (let x = xa; x <= xb; x += 2) {
        const ph = (((x - xa) / P + phase) % 1 + 1) % 1
        const ny = ph < 0.5 ? hi : lo
        if (x === xa) { pts.push([x, ny]); y = ny; continue }
        if (ny !== y) { pts.push([x, y], [x, ny]); y = ny } else pts.push([x, y])
      }
      s += path(poly(pts), { stroke: color, sw, dash })
    }
    if (v === 'hall') {
      const P = 138, hi = 96, lo = 156
      for (let k = 0; k < 6; k++) {
        const x = xa + (k * P) / 6
        if (x <= xb) s += line(x, 90, x, 166, { stroke: '#e4e9f2', sw: 1.6 })
      }
      for (let k = 0; k < 6; k++) {
        const x = xa + (k * P) / 6 + P / 12
        if (x <= xb - 6) s += txt(x, 176, String(k + 1), { size: 10.5, fill: MUTED })
      }
      rectWave(0, d.color, '', 2.2, P, hi, lo)
      rectWave(1 / 3, d.accent, '5 4', 1.6, P, hi, lo)
      rectWave(2 / 3, MUTED, '2 3', 1.6, P, hi, lo)
      s += badge(432, 66, 156, 20, V(d, 0, '6 个扇区电平'), d.accent, { max: 24 })
      s += legendPair(d, 2, 3, d.color, '', d.accent, '5 4')
    } else {
      const amp = 30, P = 150
      const sin = (phase, color, dash, sw) => {
        const pts = []
        for (let x = xa; x <= xb; x += 4) {
          const a = ((x - xa) / P) * Math.PI * 2 + phase
          pts.push([x, cy - amp * Math.sin(a)])
        }
        s += path(poly(pts), { stroke: color, sw, dash })
      }
      s += line(xa, cy - 16, xb, cy - 16, { stroke: MUTED, sw: 1.6, dash: '2 4' })
      s += line(xa, cy + 16, xb, cy + 16, { stroke: d.accent, sw: 1.6, dash: '2 4' })
      sin(0, d.color, '', 2.2)
      sin((Math.PI * 2) / 3, d.accent, '5 4', 1.6)
      sin((Math.PI * 4) / 3, MUTED, '2 3', 1.6)
      s += badge(432, 66, 156, 20, V(d, 0, 'd-q 轴解耦'), d.accent, { max: 24 })
      s += legendPair(d, 2, 3, d.color, '', d.accent, '2 4')
    }
  } else if (v === 'imu') {
    const wob = (seed, cy, amp, step) => {
      const pts = []
      for (let i = 0, x = xa; x <= xb; x += step, i++) {
        const r = ((hashOf(seed + ':' + i) % 200) / 100) - 1
        pts.push([x, cy + r * amp])
      }
      return pts
    }
    s += path(poly(wob('acc', 148, 9, 16)), { stroke: MUTED, sw: 1.6, dash: '5 4' })
    s += path(poly(wob('gyro', 120, 14, 14)), { stroke: d.color, sw: 2.2 })
    s += path(poly([[xa, 164], [xa + 120, 152], [xa + 240, 136], [xa + 360, 116], [xb, 92]]), { stroke: d.accent, sw: 1.8, dash: '3 3' })
    s += badge(432, 66, 156, 20, V(d, 0, 'IMU ≠ 长期定位'), d.accent, { max: 24 })
    s += legendPair(d, 2, 3, MUTED, '5 4', d.accent, '3 3')
  } else if (v === 'radar') {
    const P = 76, lo = 160, hi = 96
    const pts = [[xa, lo]]
    for (let x = xa; x < xb - 2; x += P) {
      const xe = Math.min(x + P, xb)
      pts.push([x, lo], [xe, hi], [xe, lo])
    }
    s += path(poly(pts), { stroke: d.color, sw: 2 })
    const beat = []
    for (let x = xa; x <= xb; x += 4) beat.push([x, 132 - 10 * Math.sin(((x - xa) / 34) * Math.PI * 2)])
    s += path(poly(beat), { stroke: d.accent, sw: 1.8, dash: '5 4' })
    s += badge(432, 66, 156, 20, V(d, 0, '多普勒测速'), d.accent, { max: 24 })
    s += legendPair(d, 2, 3, d.color, '', d.accent, '5 4')
  } else if (v === 'sysid') {
    const P = 104, hi = 96, lo = 152
    const pts = [[xa, lo]]
    for (let x = xa; x < xb - 2; x += P) {
      const xe = Math.min(x + P, xb), xh = Math.min(x + P / 2, xb)
      pts.push([x, lo], [x, hi], [xh, hi], [xh, lo], [xe, lo])
    }
    s += path(poly(pts), { stroke: MUTED, sw: 1.6, dash: '5 4' })
    const resp = []
    for (let x = xa; x <= xb; x += 4) {
      const ph = (((x - xa) / P) % 1 + 1) % 1
      const target = ph < 0.5 ? hi : lo
      const local = (ph % 0.5) / 0.5
      resp.push([x, target + (lo - hi) * 0.5 * Math.exp(-3.2 * local)])
    }
    s += path(poly(resp), { stroke: d.color, sw: 2.2 })
    s += badge(432, 66, 156, 20, V(d, 0, '覆盖各模态'), d.accent, { max: 24 })
    s += legendPair(d, 2, 3, MUTED, '5 4', d.color, '')
  } else if (v === 'ultrasonic') {
    const burst = (x, yTop, color, dash, sw) => {
      const pts = [[x, yL], [x, yTop], [x + 6, yTop], [x + 6, yL], [x + 14, yL], [x + 14, yTop], [x + 20, yTop], [x + 20, yL]]
      s += path(poly(pts), { stroke: color, sw, dash })
    }
    burst(96, 96, d.color, '', 2.2)
    burst(276, 112, d.accent, '5 4', 2)
    s += line(126, 178, 266, 178, { stroke: d.accent, sw: 1.6, arrow: 'aa' })
    s += line(266, 178, 126, 178, { stroke: d.accent, sw: 1.6, arrow: 'aa' })
    s += txt(196, 172, 'Δt', { size: 10.5, weight: 600, fill: d.accent })
    s += badge(432, 66, 156, 20, V(d, 0, '便宜但粗'), d.accent, { max: 24 })
    s += legendPair(d, 2, 3, d.color, '', d.accent, '5 4')
  } else {
    // 兜底：输入虚线 + 输出实线
    const inPath = `M${xa} 146 Q${xa + 40} 100 ${xa + 74} 138 T${xa + 142} 116 T${xa + 210} 142 T${xa + 278} 128 T${xa + 346} 144 T${xa + 414} 136 T${xb} 146`
    const outPath = `M${xa} 146 C${xa + 46} 124 ${xa + 64} 102 ${xa + 112} 112 C${xa + 156} 122 ${xa + 170} 154 ${xa + 220} 140 C${xa + 270} 128 ${xa + 320} 134 ${xa + 376} 144 H${xb}`
    s += path(inPath, { stroke: MUTED, sw: 1.6, dash: '5 4' })
    s += path(outPath, { stroke: d.color, sw: 2.6 })
    s += badge(432, 66, 156, 20, V(d, 0, '关键点'), d.accent, { max: 24 })
    s += legendPair(d, 2, 3, MUTED, '5 4', d.color, '')
  }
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

// 06 曲线关系：按主题绘制（variant：velocity / baseline / converge / tangent / residual / manifold / gradient / torque / loss / overfit）
function curve(d) {
  const v = d.variant || 'loss'
  const x0 = 54, y0 = 64, x1 = 520, y1 = 186
  let s = axes(x0, y0, x1, y1)
  const xLabel = (fallback) => txt(x1 + 6, 204, L(d, 0, fallback), { size: 10.5, weight: 600, fill: MUTED, anchor: 'end' })
  const yLabel = (fallback) => txt(x0 + 10, 74, L(d, 1, fallback), { size: 10.5, weight: 600, fill: MUTED, anchor: 'start' })
  if (v === 'velocity') {
    s += line(x0 + 8, y1, x0 + 120, 62, { stroke: d.accent, sw: 1.8, dash: '6 4' })
    s += path(`M${x0 + 8} ${y1} L${x0 + 120} 104 H${x0 + 266} L${x0 + 366} ${y1}`, { stroke: d.color, sw: 2.6 })
    s += circle(x0 + 120, 104, 4, { fill: d.accent }) + circle(x0 + 266, 104, 4, { fill: d.accent })
    s += xLabel('时间 t') + yLabel('速度')
    s += legendRow([{ kind: 'line', color: d.color, label: L(d, 2, '规划速度曲线') }, { kind: 'line', color: d.accent, dash: '5 4', label: L(d, 3, '加速度上限') }], 204, 176)
    s += abadge(420, 72, d.values?.[0] || '0.5 s · 10 ms · 50 Hz', d.color, { max: 22 })
  } else if (v === 'baseline' || v === 'converge') {
    const baseY = v === 'baseline' ? 80 : 162
    s += line(x0 + 4, baseY, x1 - 4, baseY, { stroke: d.accent, sw: 1.8, dash: '6 4' })
    s += path(`M${x0 + 8} 88 C${x0 + 110} 104 ${x0 + 150} 148 ${x0 + 240} 154 S${x0 + 360} 160 ${x1 - 24} 160`, { stroke: d.color, sw: 2.6 })
    for (const [x, y] of [[104, 96], [172, 118], [248, 148], [348, 156], [446, 160]]) s += circle(x, y, 3.4, { fill: d.color })
    s += xLabel('迭代步') + yLabel('代价')
    s += legendRow([{ kind: 'line', color: d.color, label: L(d, 2, '优化曲线') }, { kind: 'line', color: d.accent, dash: '5 4', label: L(d, 3, '初始基线') }], 204, 176)
    s += abadge(414, 70, d.values?.[0] || '收敛', d.color, { max: 18 })
  } else if (v === 'tangent') {
    s += path(`M${x0 + 8} ${y1} L${x0 + 8} 176 C${x0 + 100} 172 ${x0 + 180} 150 280 120 S${x0 + 400} 96 ${x1 - 40} 74 L${x1 - 40} ${y1} Z`, { fill: tint(d.color, 0.86), stroke: 'none' })
    s += path(`M${x0 + 8} 176 C${x0 + 100} 172 ${x0 + 180} 150 280 120 S${x0 + 400} 96 ${x1 - 40} 74`, { stroke: d.color, sw: 2.6 })
    s += line(200, 164, 360, 76, { stroke: d.accent, sw: 2, dash: '6 4' })
    s += line(240, 142, 320, 142, { stroke: MUTED, sw: 1.6, dash: '3 3' }) + line(320, 142, 320, 98, { stroke: MUTED, sw: 1.6, dash: '3 3' })
    s += circle(280, 120, 4.5, { fill: d.accent })
    s += xLabel('自变量 x') + yLabel('函数值')
    s += legendRow([{ kind: 'line', color: d.accent, dash: '5 4', label: L(d, 2, '瞬时变化率') }, { kind: 'box', color: tint(d.color, 0.7), stroke: d.color, label: L(d, 3, '累积总量') }], 204, 176)
    s += abadge(160, 70, d.values?.[0] || '切线斜率', d.color, { max: 16 })
  } else if (v === 'residual') {
    s += path(`M${x0 + 8} 104 C${x0 + 80} 160 ${x0 + 160} 170 ${x0 + 236} 170 C${x0 + 320} 170 ${x0 + 380} 130 ${x1 - 20} 74`, { stroke: d.color, sw: 2.6 })
    s += line(262, 170, 262, y1, { stroke: d.accent, sw: 1.8, dash: '4 3' })
    s += circle(262, 170, 5, { fill: d.accent })
    s += xLabel('参数 θ') + yLabel('残差平方和')
    s += legendRow([{ kind: 'line', color: d.color, label: L(d, 2, '误差曲线') }, { kind: 'line', color: d.accent, dash: '4 3', label: L(d, 3, '最小二乘解') }], 204, 176)
    s += abadge(176, 70, d.values?.[0] || '最小化残差平方和', d.color, { max: 18 })
  } else if (v === 'manifold') {
    // 流形 SO(3)：圆 + 切空间 + 指数映射 + 测地线
    s += circle(250, 126, 52, { fill: tint(d.color, 0.95), stroke: d.color, sw: 2 })
    s += line(252, 54, 322, 124, { stroke: d.accent, sw: 2, dash: '6 4' })
    s += path('M263.5 75.8 A52 52 0 0 1 300.2 112.5', { stroke: d.accent, sw: 2.6 })
    s += path('M320 76 Q332 106 302 126', { stroke: d.accent, sw: 1.8, arrow: 'aa' })
    s += circle(288, 88, 4.5, { fill: d.accent }) + circle(300, 112, 4.5, { fill: d.color })
    s += txt(352, 74, L(d, 0, '切空间'), { size: 10.5, weight: 700, fill: d.accent, anchor: 'start' })
    s += txt(110, 198, L(d, 1, '流形 SO(3)'), { size: 10.5, weight: 700, fill: d.color })
    s += txt(428, 114, L(d, 2, '指数映射'), { size: 10.5, weight: 600, fill: d.accent, anchor: 'start' })
    s += txt(300, 204, L(d, 3, '测地线'), { size: 10.5, weight: 600, fill: d.color })
    s += abadge(136, 72, d.values?.[0] || '流形 + 切空间', d.color, { max: 16 })
  } else if (v === 'gradient') {
    s += path(`M${x0 + 8} 96 C${x0 + 90} 166 ${x0 + 160} 170 ${x0 + 230} 170 C${x0 + 320} 170 ${x0 + 390} 126 ${x1 - 20} 78`, { stroke: d.color, sw: 2.6 })
    const pts = [[104, 132], [156, 152], [200, 164], [232, 169], [258, 170]]
    for (let i = 0; i < pts.length - 1; i++) {
      s += line(pts[i][0], pts[i][1] - 6, pts[i + 1][0] - 2, pts[i + 1][1] - 6, { stroke: d.accent, sw: 1.8, arrow: 'aa' })
    }
    pts.forEach(([x, y]) => { s += circle(x, y, 3.6, { fill: d.accent }) })
    s += line(258, 170, 258, y1, { stroke: d.accent, sw: 1.6, dash: '4 3' })
    s += xLabel('参数 θ') + yLabel('目标函数 f')
    s += legendRow([{ kind: 'line', color: d.accent, label: L(d, 2, '梯度下降') }, { kind: 'dot', color: d.accent, label: L(d, 3, '最优值') }], 204, 176)
    s += abadge(170, 70, d.values?.[0] || '沿负梯度下降', d.color, { max: 18 })
  } else if (v === 'torque') {
    s += path(`M${x0 + 8} 92 H240 C310 100 380 132 468 172`, { stroke: d.color, sw: 2.6 })
    s += line(240, 92, x1 - 20, 92, { stroke: d.accent, sw: 1.8, dash: '6 4' })
    s += circle(240, 92, 4.5, { fill: d.accent })
    s += xLabel('转速 n') + yLabel('转矩 T')
    s += legendRow([{ kind: 'line', color: d.color, label: L(d, 2, '恒功率曲线') }, { kind: 'line', color: d.accent, dash: '5 4', label: L(d, 3, '转矩上限') }], 204, 176)
    s += abadge(420, 68, d.values?.[0] || '别混了转矩和功率', d.color, { max: 18 })
  } else {
    // loss / overfit：训练损失实线，验证损失虚线；过拟合时验证损失抬头
    const over = v === 'overfit'
    s += path(`M${x0 + 8} 84 C${x0 + 110} 112 ${x0 + 190} 140 ${x0 + 280} 154 S${x0 + 400} 162 ${x1 - 24} 164`, { stroke: d.color, sw: 2.6 })
    s += path(`M${x0 + 8} 92 C${x0 + 110} 122 ${x0 + 190} 146 ${x0 + 276} 142 C${x0 + 360} 138 ${x0 + 410} ${over ? 112 : 132} ${x1 - 24} ${over ? 92 : 126}`, { stroke: d.accent, sw: 2.2, dash: '6 4' })
    if (over) {
      s += line(x0 + 276, 142, x0 + 276, y1, { stroke: MUTED, sw: 1.6, dash: '3 3' })
      s += circle(x0 + 276, 142, 4.5, { fill: d.accent })
    }
    s += xLabel('训练步数') + yLabel('损失值')
    s += legendRow([{ kind: 'line', color: d.color, label: L(d, 2, '训练损失') }, { kind: 'line', color: d.accent, dash: '5 4', label: L(d, 3, '验证损失') }], 204, 176)
    s += abadge(408, 68, d.values?.[0] || '损失降 ≠ 效果好', d.color, { max: 18 })
  }
  return frame(d, s)
}

// 07 物理场景：按主题绘制真实示意（variant：lidar / pinhole / stereo / depth / gnss / contact / grasp / mic）
function scene(d) {
  const v = d.variant || 'lidar'
  let s = rect(16, 58, 528, 148, { fill: tint(d.color, 0.97), stroke: tint(d.color, 0.72), sw: 1.6, rx: 8 })
  const foot = (arr, y = 198) => arr.filter(Boolean).map(([x, i]) => txt(x, y, L(d, i, ''), { size: 10.5, weight: 600, fill: d.color })).join('')
  if (v === 'lidar') {
    const sx = 76, sy = 150
    s += polygon(`${sx},${sy} 480,82 480,176`, { fill: tint(d.color, 0.88), bg: true })
    for (let i = 0; i <= 4; i++) {
      const ey = 82 + i * 23.5
      s += line(sx + 14, sy + (ey - sy) * 0.05, 478, ey, { stroke: mid(d.color, 0.55), sw: 1.6, dash: i === 2 ? '' : '4 4' })
    }
    s += iconRobot(sx, sy, d.color)
    s += rect(306, 94, 44, 40, { fill: '#fff', stroke: d.color, sw: 1.6, rx: 3 })
    s += rect(398, 120, 16, 44, { fill: '#fff', stroke: d.accent, sw: 1.6, rx: 2, dash: '4 3' })
    s += circle(462, 96, 13, { fill: '#fff', stroke: MUTED, sw: 1.6, dash: '4 3' })
    s += foot([[328, 0], [406, 1], [462, 2]])
    s += badge(430, 66, 176, 20, d.values?.[0] || '10 圈/秒', d.accent, { max: 24 })
  } else if (v === 'pinhole') {
    s += circle(110, 92, 6, { fill: d.accent })
    s += circle(280, 132, 5, { fill: '#fff', stroke: d.color, sw: 2 })
    s += rect(378, 82, 8, 100, { fill: tint(d.color, 0.82), stroke: d.color, sw: 1.6, rx: 2 })
    s += line(110, 92, 280, 132, { stroke: d.color, sw: 1.6 })
    s += line(280, 132, 380, 155.5, { stroke: d.color, sw: 1.6, dash: '4 3' })
    s += circle(382, 155.5, 4, { fill: d.accent })
    s += txt(110, 74, L(d, 0, '三维点'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(280, 156, L(d, 1, '光心'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(440, 96, L(d, 2, '成像平面'), { size: 10.5, weight: 600, fill: d.color })
    s += badge(430, 66, 156, 20, d.values?.[0] || '内参 f, cx, cy', d.accent, { max: 24 })
  } else if (v === 'stereo') {
    s += iconCamera(92, 100, d.color) + iconCamera(232, 100, d.color)
    s += line(92, 140, 232, 140, { stroke: d.color, sw: 1.6, arrow: 'ar' })
    s += line(232, 140, 92, 140, { stroke: d.color, sw: 1.6, arrow: 'ar' })
    s += circle(440, 84, 6, { fill: d.accent })
    s += line(92, 100, 440, 84, { stroke: mid(d.color, 0.35), sw: 1.6, dash: '4 3' })
    s += line(232, 100, 440, 84, { stroke: mid(d.color, 0.35), sw: 1.6, dash: '4 3' })
    s += txt(92, 128, L(d, 0, '左相机'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(162, 134, L(d, 1, '基线 b'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(232, 128, L(d, 2, '右相机'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(440, 106, L(d, 3, '视差 d'), { size: 10.5, weight: 600, fill: d.accent })
    s += badge(430, 204, 156, 20, V(d, 0, '深度 = b·f / d'), d.accent, { max: 24 })
  } else if (v === 'depth') {
    // 投射器 + 图案
    s += rect(66, 100, 42, 38, { fill: '#fff', stroke: d.color, sw: 1.6, rx: 4 })
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) s += rect(73 + i * 9, 107 + j * 10, 6, 6, { fill: mid(d.color, 0.45), rx: 1 })
    for (let k = 0; k < 3; k++) s += line(112, 108 + k * 10, 176, 100 + k * 20, { stroke: mid(d.color, 0.5), sw: 1.6, dash: '4 3' })
    // 物体
    s += rect(180, 100, 60, 52, { fill: tint(d.accent, 0.85), stroke: d.accent, sw: 1.6, rx: 3 })
    // 双目
    s += iconCamera(286, 98, d.color) + iconCamera(326, 98, d.color)
    s += line(286, 108, 244, 126, { stroke: mid(d.color, 0.5), sw: 1.6, dash: '4 3' })
    s += line(326, 108, 244, 126, { stroke: mid(d.color, 0.5), sw: 1.6, dash: '4 3' })
    // 深度图
    s += rect(398, 86, 104, 68, { fill: '#fff', stroke: d.color, sw: 1.6, rx: 4 })
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const k = (r * 4 + c) / 11
      s += rect(406 + c * 23, 93 + r * 18, 19, 14, { fill: mix('#ffffff', d.color, 0.15 + k * 0.6), stroke: '#fff', sw: 1, rx: 2 })
    }
    s += txt(120, 198, L(d, 0, '结构光 / ToF'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(306, 198, L(d, 1, '双目立体'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(450, 198, L(d, 2, '稠密深度'), { size: 10.5, weight: 600, fill: d.color })
    s += badge(430, 66, 156, 20, V(d, 0, '主动投射'), d.accent, { max: 24 })
  } else if (v === 'gnss') {
    const sats = [[100, 82], [200, 82], [300, 82], [400, 82]]
    const rx = 280, ry = 166
    sats.forEach(([x, y], i) => {
      s += line(x, y + 14, rx, ry - 16, { stroke: mid(d.color, 0.55), sw: 1.6, dash: '4 3' })
    })
    sats.forEach(([x, y], i) => {
      s += iconSatellite(x, y, d.color)
      s += txt(x + 24, y + 4, L(d, i, `卫星 ${i + 1}`), { size: 10.5, weight: 600, fill: d.color, anchor: 'start' })
    })
    s += iconRobot(rx, ry, d.accent)
    s += txt(rx, 200, L(d, 4, '接收机'), { size: 10.5, weight: 700, fill: d.accent })
    s += badge(430, 204, 156, 20, V(d, 0, '四颗解算钟差'), d.accent, { max: 24 })
  } else if (v === 'contact') {
    s += rect(170, 84, 96, 56, { fill: tint(d.color, 0.88), stroke: d.color, sw: 1.6, rx: 4 })
    s += rect(130, 148, 176, 36, { fill: tint(d.color, 0.93), stroke: d.color, sw: 1.6, rx: 4 })
    s += circle(218, 144, 4, { fill: d.accent })
    s += line(218, 140, 218, 92, { stroke: d.accent, sw: 2.2, arrow: 'aa' })
    s += line(226, 152, 310, 152, { stroke: d.accent, sw: 2.2, arrow: 'aa' })
    s += line(260, 138, 260, 150, { stroke: MUTED, sw: 1.6, arrow: 'am' })
    s += line(260, 150, 260, 138, { stroke: MUTED, sw: 1.6, arrow: 'am' })
    s += txt(272, 140, 'd', { size: 10.5, weight: 700, fill: SUBINK })
    const n = d.labels?.length || 3
    const xs = n >= 4 ? [90, 210, 330, 450] : [120, 280, 440]
    s += foot(xs.map((x, i) => [x, i]))
    s += badge(430, 66, 156, 20, V(d, 0, '阻止穿透'), d.accent, { max: 24 })
  } else if (v === 'grasp') {
    s += rect(230, 88, 84, 10, { fill: mid(d.color, 0.45), stroke: d.color, sw: 1.6, rx: 2 })
    s += rect(230, 98, 14, 70, { fill: tint(d.color, 0.85), stroke: d.color, sw: 1.6, rx: 3 })
    s += rect(300, 98, 14, 70, { fill: tint(d.color, 0.85), stroke: d.color, sw: 1.6, rx: 3 })
    s += rect(244, 106, 56, 56, { fill: tint(d.accent, 0.88), stroke: d.accent, sw: 1.6, rx: 3 })
    s += circle(244, 134, 4, { fill: d.accent }) + circle(300, 134, 4, { fill: d.accent })
    // 摩擦锥（虚线张开）
    s += line(300, 134, 338, 112, { stroke: d.accent, sw: 1.6, dash: '4 3' })
    s += line(300, 134, 338, 156, { stroke: d.accent, sw: 1.6, dash: '4 3' })
    s += line(244, 134, 206, 112, { stroke: d.accent, sw: 1.6, dash: '4 3' })
    s += line(244, 134, 206, 156, { stroke: d.accent, sw: 1.6, dash: '4 3' })
    s += foot([[120, 0], [280, 1], [440, 2]])
    s += badge(430, 66, 156, 20, V(d, 0, '稳定抓取'), d.accent, { max: 24 })
  } else if (v === 'mic') {
    // 麦克风阵列
    for (let i = 0; i < 5; i++) s += circle(140 + i * 40, 158, 5, { fill: '#fff', stroke: d.color, sw: 2 })
    s += line(140, 176, 300, 176, { stroke: d.color, sw: 1.6, arrow: 'ar' })
    s += line(300, 176, 140, 176, { stroke: d.color, sw: 1.6, arrow: 'ar' })
    // 声源
    s += circle(440, 100, 8, { fill: d.accent })
    for (let k = 1; k <= 3; k++) s += path(`M${440 - 12 - k * 7} ${100 - 8 - k * 4} A${14 + k * 8} ${14 + k * 8} 0 0 1 ${440 - 12 - k * 7} ${100 + 8 + k * 4}`, { stroke: mid(d.accent, 0.4), sw: 1.6 })
    // 波束主瓣
    s += line(220, 158, 430, 104, { stroke: d.accent, sw: 1.8, dash: '5 4' })
    s += line(220, 158, 404, 84, { stroke: mid(d.accent, 0.45), sw: 1.6, dash: '3 3' })
    s += line(220, 158, 430, 124, { stroke: mid(d.accent, 0.45), sw: 1.6, dash: '3 3' })
    s += foot([[150, 0], [330, 1], [450, 2]])
    s += badge(430, 66, 156, 20, V(d, 0, '时延定位'), d.accent, { max: 24 })
  } else {
    // 兜底：传感器 + 射线扇区 + 目标
    const sx = 92, sy = 128
    s += polygon(`${sx},${sy} 470,76 470,172`, { fill: tint(d.color, 0.88), bg: true })
    for (let i = 0; i <= 4; i++) s += line(sx + 14, sy, 470, 76 + i * 24, { stroke: mid(d.color, 0.55), sw: 1.6, dash: i === 2 ? '' : '4 4' })
    s += iconRobot(sx, sy, d.color)
    s += rect(310, 84, 44, 44, { fill: '#fff', stroke: d.color, sw: 1.6, rx: 3 })
    s += rect(398, 122, 50, 46, { fill: tint(d.accent, 0.85), stroke: d.accent, sw: 1.6, rx: 3 })
    s += circle(454, 96, 13, { fill: '#fff', stroke: MUTED, sw: 1.6, dash: '4 3' })
    s += foot([[332, 0], [420, 1], [500, 2]])
    s += badge(430, 66, 156, 20, V(d, 0, '扇区 / 视场'), d.accent, { max: 24 })
  }
  return frame(d, s)
}

// 08 俯视地图：按主题绘制栅格语义（variant：occupancy / costmap / mapping / social / frontier / pathsearch / obstacle / multi / workspace）
function map(d) {
  const v = d.variant || 'occupancy'
  const gx = 24, gy = 60, cell = 22, cols = 14, rows = 6
  const cx = (c) => gx + c * cell + 10
  const cy = (r) => gy + r * cell + 10
  let s = rect(16, 54, 344, 154, { fill: tint(d.color, 0.97), stroke: tint(d.color, 0.72), sw: 1.6, rx: 8 })
  const grid = (fn) => {
    let g = ''
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const st = fn(c, r)
      g += rect(gx + c * cell, gy + r * cell, cell - 2, cell - 2, { fill: st.fill, stroke: st.stroke || tint(d.color, 0.78), sw: st.sw || 1.6, rx: 2, dash: st.dash || '' })
    }
    return g
  }
  const sideLegend = (items) => {
    const step = items.length >= 4 ? 32 : 40
    let out = rect(376, 60, 168, 148, { fill: '#fff', stroke: tint(d.color, 0.72), sw: 1.6, rx: 8 })
    items.forEach((it, i) => {
      const y = 86 + i * step
      if (it.kind === 'dot') out += circle(398, y - 4, 5, { fill: it.color })
      else if (it.kind === 'box') out += rect(392, y - 10, 12, 12, { fill: it.color, stroke: it.stroke || it.color, sw: 1.6, rx: 2 })
      else if (it.kind === 'line') out += line(388, y - 4, 408, y - 4, { stroke: it.color, sw: 2.2, dash: it.dash || '' })
      else if (it.kind === 'ring') out += circle(398, y - 4, 5, { fill: '#fff', stroke: it.color, sw: 1.8 })
      else if (it.kind === 'cross') out += iconCross(398, y - 4, it.color)
      else if (it.kind === 'check') out += iconCheck(398, y - 4, it.color)
      out += txt(420, y, short(it.label, 9), { size: 10.5, weight: 600, fill: INK, anchor: 'start' })
    })
    return out
  }
  const obstacles = new Set(['3,1', '3,2', '6,4', '7,4', '9,1'])
  if (v === 'occupancy') {
    s += grid((c, r) => {
      if (c >= 11) return { fill: '#e2e6ee', stroke: '#c3cad8', dash: '3 2' }
      if (obstacles.has(`${c},${r}`)) return { fill: mid(d.color, 0.25), stroke: d.color }
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => obstacles.has(`${c + dc},${r + dr}`))
      if (near) return { fill: tint(d.accent, 0.72), stroke: d.accent }
      return { fill: '#ffffff' }
    })
    s += sideLegend([
      { kind: 'box', color: '#ffffff', stroke: tint(d.color, 0.6), label: L(d, 0, '空闲') },
      { kind: 'box', color: mid(d.color, 0.25), label: L(d, 1, '占用') },
      { kind: 'box', color: '#e2e6ee', stroke: '#c3cad8', label: L(d, 2, '未知') },
      { kind: 'box', color: tint(d.accent, 0.72), stroke: d.accent, label: L(d, 3, '膨胀层') },
    ])
  } else if (v === 'costmap') {
    const obs = new Set(['4,2', '4,3', '9,3', '10,3', '10,4'])
    const dist = (c, r) => {
      let best = 9
      for (const k of obs) { const [oc, or] = k.split(',').map(Number); best = Math.min(best, Math.max(Math.abs(c - oc), Math.abs(r - or))) }
      return best
    }
    s += grid((c, r) => {
      const dd = dist(c, r)
      if (dd === 0) return { fill: mid(d.color, 0.25), stroke: d.color }
      if (dd === 1) return { fill: tint(d.accent, 0.55), stroke: d.accent }
      if (dd === 2) return { fill: tint(d.accent, 0.72), stroke: tint(d.accent, 0.5) }
      if (dd === 3) return { fill: tint(d.accent, 0.86), stroke: tint(d.accent, 0.65) }
      return { fill: '#ffffff' }
    })
    s += sideLegend([
      { kind: 'box', color: mid(d.color, 0.25), label: L(d, 0, '障碍层') },
      { kind: 'box', color: tint(d.accent, 0.55), stroke: d.accent, label: L(d, 1, '膨胀层') },
      { kind: 'box', color: tint(d.color, 0.72), stroke: mid(d.color, 0.5), label: L(d, 2, '最终代价') },
    ])
    s += abadge(464, 196, d.values?.[0] || '5 cm/格 · 膨胀 0.2~1.2 m', d.color, { max: 24 })
  } else if (v === 'mapping') {
    s += grid((c, r) => {
      if (c === 4 && r <= 4) return { fill: mid(d.color, 0.25), stroke: d.color }
      if (c === 5 && r <= 4) return { fill: tint(d.accent, 0.75), stroke: d.accent }
      if (c === 9 && r >= 1 && r <= 3) return { fill: tint(MUTED, 0.75), stroke: MUTED, dash: '3 3' }
      if (c === 10 && r >= 1 && r <= 3) return { fill: tint(MUTED, 0.9), stroke: MUTED, dash: '3 3' }
      return { fill: '#ffffff' }
    })
    s += sideLegend([
      { kind: 'box', color: mid(d.color, 0.25), label: L(d, 0, '真墙') },
      { kind: 'box', color: tint(MUTED, 0.75), stroke: MUTED, label: L(d, 1, '假墙') },
      { kind: 'box', color: tint(d.accent, 0.75), stroke: d.accent, label: L(d, 2, '毛边修正') },
    ])
    s += abadge(472, 196, d.values?.[0] || '4000×4000 格 · 16 MB', d.color, { max: 24 })
  } else if (v === 'social') {
    s += grid((c, r) => (obstacles.has(`${c},${r}`) ? { fill: mid(d.color, 0.35), stroke: d.color } : { fill: '#ffffff' }))
    const hx = cx(8), hy = cy(2)
    s += circle(hx, hy, 28, { fill: tint(RED, 0.94), stroke: RED, sw: 1.6, dash: '4 3' })
    s += circle(hx, hy, 8, { fill: tint(RED, 0.72), stroke: RED, sw: 1.8 })
    s += path('M35 181 L150 181 L200 140 L240 120 L270 100 L321 71', { stroke: MUTED, sw: 2.2, dash: '5 4' })
    s += path('M35 181 L150 186 L200 170 L250 150 L280 120 L321 71', { stroke: d.accent, sw: 2.6 })
    s += circle(35, 181, 5, { fill: d.color }) + circle(321, 71, 5, { fill: d.accent })
    s += sideLegend([
      { kind: 'line', color: MUTED, dash: '5 4', label: L(d, 0, '普通避障') },
      { kind: 'line', color: d.accent, label: L(d, 1, '社交导航') },
      { kind: 'cross', color: RED, label: L(d, 2, '零碰撞但堵路') },
      { kind: 'check', color: GREEN, label: L(d, 3, '留社交距离') },
    ])
  } else if (v === 'frontier') {
    const explored = (c, r) => (c <= 5 && r >= 1) || c <= 3
    const frontier = (c, r) => !explored(c, r) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => {
      const nc = c + dc, nr = r + dr
      return nc >= 0 && nc < cols && nr >= 0 && nr < rows && explored(nc, nr)
    })
    s += grid((c, r) => {
      if (frontier(c, r)) return { fill: tint(d.accent, 0.6), stroke: d.accent, sw: 2 }
      if (explored(c, r)) return { fill: tint(d.color, 0.86), stroke: tint(d.color, 0.62) }
      return { fill: '#e6eaf1', stroke: '#cfd6e3' }
    })
    s += path('M35 181 L100 164 L144 136 L178 118 L200 112', { stroke: d.accent, sw: 2.4, arrow: 'aa' })
    s += circle(35, 181, 5, { fill: d.color }) + circle(200, 112, 5, { fill: d.accent })
    s += sideLegend([
      { kind: 'box', color: tint(d.color, 0.86), stroke: tint(d.color, 0.62), label: L(d, 0, '已探索') },
      { kind: 'box', color: '#e6eaf1', stroke: '#cfd6e3', label: L(d, 1, '未探索') },
      { kind: 'box', color: tint(d.accent, 0.6), stroke: d.accent, label: L(d, 2, '前沿边界') },
    ])
    s += abadge(472, 196, d.values?.[0] || '探到 95% 收工', d.color, { max: 20 })
  } else if (v === 'pathsearch') {
    const pathCells = [[1, 5], [2, 5], [3, 5], [4, 4], [5, 4], [6, 3], [7, 3], [8, 2], [9, 2], [10, 1], [11, 1], [12, 0]]
    const onPath = new Set(pathCells.map(([c, r]) => `${c},${r}`))
    const open = new Set()
    pathCells.forEach(([c, r]) => { for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) { const nc = c + dc, nr = r + dr; if (nc >= 0 && nc < cols && nr >= 0 && nr < rows && !obstacles.has(`${nc},${nr}`) && !onPath.has(`${nc},${nr}`)) open.add(`${nc},${nr}`) } })
    s += grid((c, r) => {
      if (obstacles.has(`${c},${r}`)) return { fill: mid(d.color, 0.35), stroke: d.color }
      if (onPath.has(`${c},${r}`)) return { fill: mid(d.accent, 0.55), stroke: d.accent }
      if (open.has(`${c},${r}`)) return { fill: tint(d.accent, 0.84), stroke: tint(d.accent, 0.6) }
      return { fill: '#ffffff' }
    })
    s += path('M34 180 L56 180 L78 180 L100 158 L122 158 L144 136 L166 136 L188 114 L210 114 L232 92 L254 92 L298 70', { stroke: d.accent, sw: 2.6, arrow: 'aa' })
    s += circle(34, 180, 5, { fill: d.color }) + circle(298, 70, 5, { fill: d.accent })
    s += sideLegend([
      { kind: 'dot', color: d.color, label: L(d, 0, '起点') },
      { kind: 'box', color: tint(d.accent, 0.84), stroke: tint(d.accent, 0.6), label: L(d, 1, '开集搜索') },
      { kind: 'line', color: d.accent, dash: '4 3', label: L(d, 2, '启发代价') },
      { kind: 'dot', color: d.accent, label: L(d, 3, '终点') },
    ])
    s += abadge(472, 196, d.values?.[0] || '5 ms 出解 · 41 步', d.color, { max: 20 })
  } else if (v === 'obstacle') {
    const obs = new Set(['5,1', '5,2', '8,3', '8,4', '11,2'])
    s += grid((c, r) => (obs.has(`${c},${r}`) ? { fill: mid(d.color, 0.3), stroke: d.color } : { fill: '#ffffff' }))
    s += path('M79 159 C130 160 190 150 230 130 S290 100 321 71', { stroke: MUTED, sw: 1.8, dash: '4 3' })
    s += path('M79 159 C130 140 160 90 200 80 S280 70 321 71', { stroke: MUTED, sw: 1.8, dash: '4 3' })
    s += path('M79 159 C140 175 210 165 250 140 S300 100 321 71', { stroke: MUTED, sw: 1.8, dash: '4 3' })
    s += path('M79 159 C130 150 170 120 210 110 S280 90 321 71', { stroke: d.accent, sw: 2.8 })
    s += circle(79, 159, 8, { fill: tint(d.color, 0.75), stroke: d.color, sw: 2 }) + circle(321, 71, 5, { fill: d.accent })
    s += sideLegend([
      { kind: 'line', color: MUTED, dash: '4 3', label: L(d, 0, '候选轨迹') },
      { kind: 'line', color: d.accent, label: L(d, 1, '打分最高') },
      { kind: 'dot', color: d.color, label: L(d, 2, '当前位姿') },
    ])
    s += abadge(472, 196, d.values?.[0] || '100 条候选 · 50 ms', d.color, { max: 20 })
  } else if (v === 'multi') {
    s += grid((c, r) => (obstacles.has(`${c},${r}`) ? { fill: mid(d.color, 0.35), stroke: d.color } : { fill: '#ffffff' }))
    s += circle(189, 126, 24, { fill: tint(RED, 0.94), stroke: RED, sw: 1.6, dash: '4 3' })
    s += path('M79 159 L120 140 L160 120 L200 110 L260 88 L321 71', { stroke: d.color, sw: 2.4 })
    s += path('M277 93 L240 106 L214 138 L180 148 L140 156 L90 172 L35 181', { stroke: d.accent, sw: 2.4, dash: '6 4' })
    s += circle(79, 159, 8, { fill: tint(d.color, 0.75), stroke: d.color, sw: 2 }) + circle(277, 93, 8, { fill: tint(d.accent, 0.75), stroke: d.accent, sw: 2 })
    s += circle(321, 71, 5, { fill: d.color }) + circle(35, 181, 5, { fill: d.accent })
    s += sideLegend([
      { kind: 'dot', color: d.color, label: L(d, 0, '机器人 A') },
      { kind: 'dot', color: d.accent, label: L(d, 1, '机器人 B') },
      { kind: 'box', color: tint(d.color, 0.86), stroke: tint(d.color, 0.62), label: L(d, 2, '共享地图') },
      { kind: 'ring', color: RED, label: L(d, 3, '冲突避让') },
    ])
    s += abadge(472, 196, d.values?.[0] || '任务与冲突协调', d.color, { max: 20 })
  } else if (v === 'workspace') {
    const wcx = cx(6), wcy = cy(3)
    s += grid((c, r) => {
      const dd = Math.hypot(cx(c) - wcx, cy(r) - wcy)
      if (dd <= 26) return { fill: tint(d.accent, 0.55), stroke: d.accent, sw: 1.8 }
      if (dd <= 58) return { fill: tint(d.color, 0.76), stroke: tint(d.color, 0.55) }
      return { fill: '#f4f6fa', stroke: '#d5dbe6' }
    })
    s += circle(wcx, wcy, 58, { fill: 'none', stroke: RED, sw: 1.8, dash: '5 4' })
    s += circle(wcx, wcy, 4, { fill: d.accent })
    s += sideLegend([
      { kind: 'box', color: tint(d.color, 0.76), stroke: tint(d.color, 0.55), label: L(d, 0, '可达空间') },
      { kind: 'box', color: tint(d.accent, 0.55), stroke: d.accent, label: L(d, 1, '灵巧度高区') },
      { kind: 'line', color: RED, dash: '5 4', label: L(d, 2, '奇异边界') },
    ])
    s += abadge(472, 196, d.values?.[0] || '枚举关节角', d.color, { max: 20 })
  } else {
    // 兜底：通用栅格 + 路径
    const blocks = new Set(['3,1', '3,2', '7,3', '7,4', '10,1', '10,2'])
    s += grid((c, r) => (blocks.has(`${c},${r}`) ? { fill: mid(d.color, 0.42) } : { fill: '#ffffff' }))
    s += path(`M${gx + 11} ${gy + 5 * cell + 11} L${gx + 5 * cell + 11} ${gy + 5 * cell + 11} L${gx + 5 * cell + 11} ${gy + 3 * cell + 11} L${gx + 9 * cell + 11} ${gy + 3 * cell + 11} L${gx + 9 * cell + 11} ${gy + 11} L${gx + 13 * cell + 11} ${gy + 11}`, { stroke: d.accent, sw: 2.6, arrow: 'aa' })
    s += circle(gx + 11, gy + 5 * cell + 11, 5, { fill: d.color }) + circle(gx + 13 * cell + 11, gy + 11, 5, { fill: d.accent })
  }
  return frame(d, s)
}

// 09 图 / 因子图 / 概率图：按主题绘制（variant：factor / graph / pgm）
function tree(d) {
  const v = d.variant || 'graph'
  let s = ''
  if (v === 'factor') {
    const poses = [[80, 140], [170, 112], [260, 142], [350, 114], [450, 146]]
    const facs = [[125, 126], [215, 127], [305, 128], [400, 130]]
    for (let i = 0; i < facs.length; i++) {
      const [fx, fy] = facs[i]
      s += line(poses[i][0], poses[i][1], fx, fy, { stroke: d.color, sw: 1.6 }) + line(fx, fy, poses[i + 1][0], poses[i + 1][1], { stroke: d.color, sw: 1.6 })
      s += rect(fx - 6, fy - 6, 12, 12, { fill: tint(d.color, 0.78), stroke: d.color, sw: 1.6, rx: 2 })
    }
    poses.forEach(([x, y]) => { s += circle(x, y, 10, { fill: '#fff', stroke: d.color, sw: 1.8 }) })
    s += path(`M450 156 C420 192 140 192 80 150`, { stroke: d.accent, sw: 1.8, dash: '5 4', arrow: 'aa' })
    s += iconCheck(265, 174, d.accent)
    s += txt(130, 86, L(d, 0, '前端里程计'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(150, 200, L(d, 1, '找候选'), { size: 10.5, weight: 600, fill: d.accent })
    s += txt(280, 200, L(d, 2, '几何验证'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(420, 200, L(d, 3, '后端优化'), { size: 10.5, weight: 600, fill: d.color })
    s += abadge(280, 86, d.values?.[0] || '摊平累积漂移', d.color, { max: 16 })
  } else if (v === 'pgm') {
    const vars = [[120, 92], [230, 92], [340, 92], [450, 92]]
    const facs = [[170, 164], [290, 164], [400, 164]]
    const edges = [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]]
    for (const [vi, fi] of edges) {
      const [vx, vy] = vars[vi], [fx, fy] = facs[fi]
      s += line(vx, vy + 12, fx, fy - 12, { stroke: mid(d.color, 0.45), sw: 1.6 })
    }
    vars.forEach(([x, y]) => { s += circle(x, y, 12, { fill: tint(d.color, 0.8), stroke: d.color, sw: 1.8 }) })
    facs.forEach(([x, y]) => { s += rect(x - 12, y - 12, 24, 24, { fill: tint(d.accent, 0.8), stroke: d.accent, sw: 1.8, rx: 3 }) })
    s += txt(230, 72, L(d, 0, '变量节点'), { size: 10.5, weight: 700, fill: d.color })
    s += txt(490, 72, L(d, 3, '联合分布'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(64, 140, L(d, 2, '图推断'), { size: 10.5, weight: 600, fill: SUBINK })
    s += txt(400, 200, L(d, 1, '因子节点'), { size: 10.5, weight: 700, fill: d.accent })
    s += abadge(280, 204, d.values?.[0] || '分解联合分布', d.color, { max: 16 })
  } else {
    // graph：节点与边 + 邻接矩阵 + 图搜索
    const nodes = [[70, 100], [150, 82], [210, 124], [100, 164], [190, 172]]
    const edges = [[0, 1], [0, 3], [1, 2], [1, 3], [2, 4], [3, 4]]
    const pathEdges = new Set(['0-3', '3-4'])
    for (const [a, b] of edges) {
      const on = pathEdges.has(`${a}-${b}`) || pathEdges.has(`${b}-${a}`)
      s += line(nodes[a][0], nodes[a][1], nodes[b][0], nodes[b][1], { stroke: on ? d.accent : mid(d.color, 0.45), sw: on ? 2.4 : 1.6 })
    }
    nodes.forEach(([x, y], i) => {
      const on = i === 0 || i === 3 || i === 4
      s += circle(x, y, 10, { fill: on ? d.accent : '#fff', stroke: on ? d.accent : d.color, sw: 1.8 })
    })
    const mx = 340, my = 78, cs = 20
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const has = edges.some(([a, b]) => (a === r && b === c) || (a === c && b === r))
      s += rect(mx + c * cs, my + r * cs, cs - 2, cs - 2, { fill: has ? mid(d.accent, 0.55) : '#ffffff', stroke: tint(d.color, 0.7), sw: 1.6, rx: 2 })
    }
    s += txt(140, 64, L(d, 0, '节点与边'), { size: 10.5, weight: 700, fill: d.color })
    s += txt(390, 64, L(d, 1, '邻接矩阵'), { size: 10.5, weight: 700, fill: d.color })
    s += txt(496, 122, L(d, 2, '图搜索'), { size: 10.5, weight: 600, fill: d.accent })
    s += abadge(280, 204, d.values?.[0] || '状态 → 代价', d.accent, { max: 16 })
  }
  return frame(d, s)
}

// 10 概率分布：按主题绘制（variant：anomaly / multimodal / robust / kalman / particle / bayes / probability / ood / magnetometer）
function bellPath(cx, baseY, topY, halfW, fill, stroke, sw, dash = '') {
  const h = baseY - topY
  return path(`M${cx - halfW} ${baseY} C${cx - halfW * 0.45} ${baseY} ${cx - halfW * 0.42} ${topY} ${cx} ${topY} C${cx + halfW * 0.42} ${topY} ${cx + halfW * 0.45} ${baseY} ${cx + halfW} ${baseY}`, { fill, stroke, sw, dash })
}
function distribution(d) {
  const v = d.variant || 'kalman'
  const x0 = 50, y0 = 64, x1 = 520, y1 = 184
  let s = ''
  if (v === 'anomaly') {
    s += axes(x0, y0, x1, y1)
    s += bellPath(220, y1, 80, 160, tint(d.color, 0.88), d.color, 2.4)
    s += path(`M312 ${y1} C330 ${y1} 336 112 352 112 C368 112 374 ${y1} 392 ${y1} Z`, { fill: tint(RED, 0.72), stroke: 'none' })
    s += line(312, 72, 312, y1, { stroke: RED, sw: 1.8, dash: '5 4' })
    s += txt(344, 74, L(d, 1, '异常分阈值'), { size: 10.5, weight: 700, fill: RED, anchor: 'start' })
    s += txt(150, 204, L(d, 0, '正常分布'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(456, 204, L(d, 2, '报警区'), { size: 10.5, weight: 700, fill: RED })
    s += abadge(276, 202, d.values?.[0] || '只学正常样本', d.color, { max: 16 })
  } else if (v === 'multimodal') {
    const base = 158, top = 82
    const panel = (x, w) => rect(x, 66, w, 104, { fill: tint(d.color, 0.95), stroke: tint(d.color, 0.72), sw: 1.6, rx: 8 })
    s += panel(24, 154) + panel(203, 154) + panel(382, 154)
    s += bellPath(101, base, top + 6, 56, tint(d.color, 0.84), d.color, 2.2)
    s += bellPath(280, base, top + 6, 56, tint(d.color, 0.9), d.color, 2.2)
    s += bellPath(280, base, top + 26, 28, tint(d.accent, 0.8), d.accent, 1.8, '4 3')
    s += bellPath(430, base, top + 8, 26, tint(d.accent, 0.78), d.accent, 2.2)
    s += bellPath(484, base, top + 8, 26, tint(d.accent, 0.78), d.accent, 2.2)
    s += line(182, 118, 197, 118, { stroke: d.color, sw: 1.8, arrow: 'ar' }) + line(361, 118, 376, 118, { stroke: d.accent, sw: 1.8, arrow: 'aa' })
    s += txt(101, 188, L(d, 0, '噪声分布'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(280, 188, L(d, 1, '去噪步骤'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(459, 188, L(d, 2, '多峰动作'), { size: 10.5, weight: 700, fill: d.accent })
    s += abadge(280, 204, d.values?.[0] || '多峰也能学', d.accent, { max: 16 })
  } else if (v === 'robust') {
    s += axes(x0, y0, x1, y1)
    s += bellPath(250, y1, 90, 190, tint(d.color, 0.93), mid(d.color, 0.5), 1.8, '5 4')
    s += bellPath(250, y1, 78, 118, tint(d.color, 0.82), d.color, 2.4)
    s += line(x0 + 4, 132, x1 - 4, 132, { stroke: d.accent, sw: 2, dash: '7 4' })
    s += txt(486, 124, L(d, 2, '滑模面'), { size: 10.5, weight: 700, fill: d.accent })
    s += txt(126, 204, L(d, 0, '名义模型'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(292, 204, L(d, 1, '不确定性范围'), { size: 10.5, weight: 600, fill: SUBINK })
    s += abadge(430, 72, d.values?.[0] || '有界扰动', d.accent, { max: 16 })
  } else if (v === 'kalman') {
    s += axes(x0, y0, x1, y1)
    s += bellPath(168, y1, 94, 104, tint(d.color, 0.9), d.color, 2.2)
    s += bellPath(356, y1, 108, 70, 'none', MUTED, 1.8, '5 4')
    s += bellPath(262, y1, 76, 54, tint(d.accent, 0.82), d.accent, 2.4)
    s += txt(120, 204, L(d, 0, '预测椭圆'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(262, 204, L(d, 2, '后验椭圆'), { size: 10.5, weight: 700, fill: d.accent })
    s += txt(420, 204, L(d, 1, '观测修正'), { size: 10.5, weight: 600, fill: MUTED })
    s += abadge(424, 70, d.values?.[0] || '预测 + 观测 → 后验', d.accent, { max: 24 })
  } else if (v === 'particle') {
    const panels = [[24, 160], [200, 160], [376, 160]]
    panels.forEach(([x, w]) => { s += rect(x, 66, w, 100, { fill: tint(d.color, 0.95), stroke: tint(d.color, 0.72), sw: 1.6, rx: 8 }) })
    // 左：均匀撒粒子
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) s += circle(48 + c * 22, 84 + r * 22, 3, { fill: mid(d.color, 0.25) })
    // 中：按权重加权（少数大而深）
    const weighted = [[224, 88, 5, 1], [246, 88, 3, 0], [268, 88, 4, 1], [312, 88, 3, 0], [334, 88, 5, 1], [224, 110, 3, 0], [268, 110, 5, 1], [290, 110, 4, 1], [334, 110, 3, 0], [246, 132, 4, 1], [290, 132, 3, 0], [312, 132, 5, 1], [224, 154, 3, 0], [290, 154, 3, 0]]
    weighted.forEach(([x, y, r, hot]) => { s += circle(x, y, r, { fill: hot ? d.accent : mid(d.color, 0.35) }) })
    // 右：重采样后锁成一簇
    const cluster = [[456, 108], [444, 118], [468, 118], [438, 132], [452, 130], [466, 132], [480, 128], [444, 144], [458, 146], [472, 144], [486, 140], [450, 118], [462, 136]]
    cluster.forEach(([x, y]) => { s += circle(x, y, 3.6, { fill: d.accent }) })
    s += line(186, 116, 196, 116, { stroke: d.color, sw: 1.8, arrow: 'ar' }) + line(362, 116, 372, 116, { stroke: d.accent, sw: 1.8, arrow: 'aa' })
    s += txt(104, 186, L(d, 0, '均匀撒粒子'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(280, 186, L(d, 1, '按权重重采样'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(456, 186, L(d, 2, '锁成一簇'), { size: 10.5, weight: 700, fill: d.accent })
    s += abadge(280, 204, d.values?.[0] || '500~5000 个粒子', d.accent, { max: 18 })
  } else if (v === 'bayes') {
    const base = 148, top = 86
    s += bellPath(104, base, top, 62, tint(d.color, 0.86), d.color, 2.2)
    s += bellPath(280, base, top + 18, 40, 'none', MUTED, 1.8, '5 4')
    s += bellPath(456, base, top - 2, 34, tint(d.accent, 0.8), d.accent, 2.4)
    s += line(60, base, 148, base, { stroke: '#98a3b8', sw: 1.6 }) + line(236, base, 324, base, { stroke: '#98a3b8', sw: 1.6 }) + line(412, base, 500, base, { stroke: '#98a3b8', sw: 1.6 })
    s += txt(192, 128, '×', { size: 14, weight: 700, fill: SUBINK })
    s += txt(368, 128, '→', { size: 14, weight: 700, fill: d.accent })
    s += txt(104, 174, L(d, 0, '设定先验'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(280, 174, L(d, 1, '计算似然'), { size: 10.5, weight: 600, fill: SUBINK })
    s += txt(456, 174, L(d, 2, '更新后验'), { size: 10.5, weight: 700, fill: d.accent })
    s += abadge(280, 202, d.values?.[0] || '先验 × 似然 → 后验', d.accent, { max: 20 })
  } else if (v === 'probability') {
    s += axes(x0, y0, x1, y1)
    s += bellPath(250, y1, 80, 170, tint(d.color, 0.86), d.color, 2.4)
    s += line(190, 168, 310, 168, { stroke: d.accent, sw: 1.8 })
    s += line(190, 160, 190, 176, { stroke: d.accent, sw: 1.8 }) + line(310, 160, 310, 176, { stroke: d.accent, sw: 1.8 })
    s += line(250, 84, 250, y1, { stroke: d.accent, sw: 1.6, dash: '4 3' })
    for (const [x, y] of [[212, 126], [236, 112], [264, 138], [286, 118], [300, 148], [228, 148]]) s += circle(x, y, 3.6, { fill: d.accent })
    s += txt(112, 204, L(d, 0, '概率密度'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(250, 204, L(d, 2, '取值区间'), { size: 10.5, weight: 600, fill: SUBINK })
    s += txt(430, 204, L(d, 1, '测量误差'), { size: 10.5, weight: 600, fill: d.accent })
    s += abadge(420, 70, d.values?.[0] || '别把测量当真值', d.color, { max: 18 })
  } else if (v === 'ood') {
    s += axes(x0, y0, x1, y1)
    s += bellPath(190, y1, 82, 130, tint(d.color, 0.86), d.color, 2.4)
    s += bellPath(352, y1, 94, 130, tint(d.accent, 0.84), d.accent, 2.2, '5 4')
    s += line(206, 150, 300, 150, { stroke: d.accent, sw: 1.8, arrow: 'aa' })
    s += txt(116, 204, L(d, 0, '训练分布'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(318, 204, L(d, 1, '分布外偏移'), { size: 10.5, weight: 600, fill: d.accent })
    s += txt(468, 204, L(d, 2, '分域评估'), { size: 10.5, weight: 600, fill: SUBINK })
    s += abadge(280, 68, d.values?.[0] || '增广 + 持续回归', d.color, { max: 18 })
  } else {
    // magnetometer：理想球面 / 硬铁偏移 / 软铁畸变
    s += path('M196 124 A64 34 0 1 0 324 124 A64 34 0 1 0 196 124 Z', { stroke: d.color, sw: 1.8, dash: '6 4' })
    s += circle(248, 124, 44, { fill: 'none', stroke: MUTED, sw: 1.8, dash: '4 3' })
    s += circle(292, 130, 44, { fill: 'none', stroke: d.accent, sw: 2.2 })
    s += txt(160, 204, L(d, 0, '理想球面'), { size: 10.5, weight: 600, fill: MUTED })
    s += txt(290, 204, L(d, 1, '硬铁偏移'), { size: 10.5, weight: 700, fill: d.accent })
    s += txt(424, 204, L(d, 2, '软铁畸变'), { size: 10.5, weight: 600, fill: d.color })
    s += abadge(280, 68, d.values?.[0] || '椭球拟合补偿', d.color, { max: 16 })
  }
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

// 14 机构 / 连杆：按主题绘制（variant：link / statics / singularity / biped / finger / arm6 / gripper / jointcut / gears / motorcut / muscle）
function mechanism(d) {
  const v = d.variant || 'link'
  let s = rect(16, 58, 528, 148, { fill: tint(d.color, 0.97), stroke: tint(d.color, 0.72), sw: 1.6, rx: 8 })
  const foot = (arr, y = 196) => arr.filter(Boolean).map(([x, i]) => txt(x, y, L(d, i, ''), { size: 10.5, weight: 600, fill: d.color })).join('')
  if (v === 'link') {
    // 连杆 + 质心 + 惯性张量
    s += rect(120, 174, 64, 12, { fill: mid(d.color, 0.4), stroke: d.color, sw: 1.6, rx: 2 })
    s += line(152, 174, 260, 108, { stroke: d.color, sw: 6 })
    s += circle(152, 174, 6, { fill: '#fff', stroke: d.color, sw: 2 })
    s += circle(260, 108, 6, { fill: '#fff', stroke: d.color, sw: 2 })
    s += circle(214, 138, 5, { fill: d.accent })
    s += txt(310, 150, L(d, 1, '质心位置'), { size: 10.5, weight: 600, fill: d.accent })
    s += txt(160, 198, L(d, 0, '连杆质量'), { size: 10.5, weight: 600, fill: d.color })
    // 惯性张量 3x3 格
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) s += rect(340 + c * 20, 88 + r * 20, 17, 17, { fill: (r + c) % 2 ? tint(d.color, 0.9) : '#fff', stroke: tint(d.color, 0.6), sw: 1.6, rx: 2 })
    s += txt(370, 162, L(d, 2, '惯性张量'), { size: 10.5, weight: 600, fill: d.color })
    s += badge(430, 66, 156, 20, d.values?.[0] || '2 kg · 填 6 个数', d.accent, { max: 24 })
  } else if (v === 'statics') {
    // 关节 + 连杆 + 负载重力 + 力臂
    s += rect(96, 168, 60, 12, { fill: mid(d.color, 0.4), stroke: d.color, sw: 1.6, rx: 2 })
    s += line(126, 168, 300, 104, { stroke: d.color, sw: 6 })
    s += circle(126, 168, 7, { fill: '#fff', stroke: d.color, sw: 2 })
    s += rect(288, 92, 36, 36, { fill: tint(d.accent, 0.85), stroke: d.accent, sw: 1.6, rx: 3 })
    s += line(306, 128, 306, 162, { stroke: d.accent, sw: 2.2, arrow: 'aa' })
    s += circle(214, 143, 5, { fill: d.color })
    s += line(214, 143, 214, 164, { stroke: d.color, sw: 2, arrow: 'ar' })
    s += line(126, 158, 300, 158, { stroke: MUTED, sw: 1.6, dash: '4 3' })
    s += line(250, 150, 250, 166, { stroke: MUTED, sw: 1.6, arrow: 'am' })
    s += line(250, 166, 250, 150, { stroke: MUTED, sw: 1.6, arrow: 'am' })
    s += txt(256, 176, 'd', { size: 10.5, weight: 700, fill: SUBINK, anchor: 'start' })
    s += foot([[80, 0], [190, 1], [320, 2], [450, 3]])
    s += badge(430, 66, 176, 20, d.values?.[0] || '力矩 = 力 × 力臂', d.accent, { max: 24 })
  } else if (v === 'singularity') {
    // 拉直的臂 + 沿臂推不动 + 垂直方向能走
    s += rect(70, 166, 56, 12, { fill: mid(d.color, 0.4), stroke: d.color, sw: 1.6, rx: 2 })
    s += line(98, 166, 250, 104, { stroke: d.color, sw: 6 })
    s += line(250, 104, 400, 44, { stroke: d.color, sw: 6 })
    s += circle(98, 166, 6, { fill: '#fff', stroke: d.color, sw: 2 })
    s += circle(250, 110, 6, { fill: '#fff', stroke: d.color, sw: 2 })
    s += circle(400, 46, 6, { fill: d.accent })
    s += line(410, 56, 468, 82, { stroke: d.accent, sw: 2.4, arrow: 'aa' })
    s += line(398, 60, 350, 82, { stroke: MUTED, sw: 1.6, dash: '4 3', arrow: 'am' })
    s += txt(438, 104, L(d, 1, '沿臂推几乎不动'), { size: 10.5, weight: 600, fill: MUTED })
    s += badge(430, 196, 176, 20, d.values?.[0] || '1 mm → 几百弧度', d.accent, { max: 24 })
    s += foot([[100, 0], [300, 2]])
  } else if (v === 'biped') {
    // 双足：质心、倒立摆、支撑多边形、ZMP
    s += line(90, 188, 480, 188, { stroke: '#98a3b8', sw: 1.6 })
    s += circle(260, 90, 11, { fill: tint(d.accent, 0.85), stroke: d.accent, sw: 1.6 })
    s += line(260, 101, 262, 188, { stroke: MUTED, sw: 1.6, dash: '5 4' })
    s += line(260, 101, 224, 140, { stroke: d.color, sw: 6 })
    s += line(224, 140, 206, 182, { stroke: d.color, sw: 6 })
    s += line(260, 101, 298, 144, { stroke: d.color, sw: 6 })
    s += line(298, 144, 320, 182, { stroke: d.color, sw: 6 })
    for (const [x, y] of [[224, 140], [206, 182], [298, 144], [320, 182]]) s += circle(x, y, 6, { fill: '#fff', stroke: d.color, sw: 2 })
    s += polygon('196,188 334,188 346,200 184,200', { fill: tint(d.accent, 0.8), stroke: d.accent, sw: 1.6 })
    s += circle(292, 188, 5, { fill: d.accent })
    s += txt(260, 74, L(d, 0, '质心'), { size: 10.5, weight: 700, fill: d.accent })
    s += txt(176, 130, L(d, 1, '倒立摆'), { size: 10.5, weight: 600, fill: MUTED })
    s += txt(392, 198, L(d, 2, '支撑多边形'), { size: 10.5, weight: 600, fill: d.accent })
    s += txt(340, 174, L(d, 3, 'ZMP'), { size: 10.5, weight: 700, fill: d.accent })
    s += badge(430, 66, 186, 20, d.values?.[0] || '0.8m·0.3s·1.5~2Hz', d.accent, { max: 24 })
  } else if (v === 'finger') {
    // 三指节 + 腱绳
    s += rect(224, 180, 72, 14, { fill: mid(d.color, 0.4), stroke: d.color, sw: 1.6, rx: 3 })
    s += rect(244, 134, 30, 42, { fill: tint(d.color, 0.88), stroke: d.color, sw: 1.6, rx: 5 })
    s += rect(244, 94, 30, 34, { fill: tint(d.color, 0.88), stroke: d.color, sw: 1.6, rx: 5 })
    s += rect(246, 60, 26, 28, { fill: tint(d.accent, 0.85), stroke: d.accent, sw: 1.6, rx: 5 })
    for (const [x, y] of [[259, 178], [259, 132], [259, 92]]) s += circle(x, y, 5, { fill: '#fff', stroke: d.color, sw: 2 })
    s += path('M278 188 V148 Q284 128 280 104 Q278 80 272 66', { stroke: d.accent, sw: 1.8, dash: '4 3', arrow: 'aa' })
    s += txt(304, 72, L(d, 3, '远节'), { size: 10.5, weight: 600, fill: d.accent })
    s += txt(304, 110, L(d, 2, '中节'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(304, 154, L(d, 1, '近节'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(304, 172, L(d, 0, '腱绳'), { size: 10.5, weight: 600, fill: d.accent })
    s += badge(430, 66, 156, 20, d.values?.[0] || '单指三关节', d.accent, { max: 24 })
  } else if (v === 'arm6') {
    // 六轴机械臂
    s += rect(110, 178, 70, 14, { fill: mid(d.color, 0.4), stroke: d.color, sw: 1.6, rx: 3 })
    const joints = [[145, 152], [198, 108], [270, 100], [338, 82]]
    s += line(145, 178, 145, 152, { stroke: d.color, sw: 6 })
    s += line(145, 152, 198, 108, { stroke: d.color, sw: 6 })
    s += line(198, 108, 270, 100, { stroke: d.color, sw: 6 })
    s += line(270, 100, 338, 82, { stroke: d.color, sw: 6 })
    joints.forEach(([x, y], i) => {
      s += circle(x, y, 7, { fill: '#fff', stroke: i === 3 ? d.accent : d.color, sw: 2 })
    })
    s += txt(118, 154, L(d, 0, 'J1'), { size: 10.5, weight: 700, fill: d.color })
    s += txt(196, 88, L(d, 1, 'J2'), { size: 10.5, weight: 700, fill: d.color })
    s += txt(270, 80, L(d, 2, 'J3'), { size: 10.5, weight: 700, fill: d.color })
    s += txt(370, 88, L(d, 3, '末端 J6'), { size: 10.5, weight: 700, fill: d.accent, anchor: 'start' })
    s += badge(430, 196, 186, 20, d.values?.[0] || '六轴臂 6 · 灵巧手 20+', d.accent, { max: 24 })
  } else if (v === 'gripper') {
    // 平行夹爪 + 真空吸盘
    s += rect(110, 90, 90, 10, { fill: mid(d.color, 0.45), stroke: d.color, sw: 1.6, rx: 2 })
    s += rect(110, 100, 12, 64, { fill: tint(d.color, 0.85), stroke: d.color, sw: 1.6, rx: 3 })
    s += rect(188, 100, 12, 64, { fill: tint(d.color, 0.85), stroke: d.color, sw: 1.6, rx: 3 })
    s += rect(122, 112, 66, 44, { fill: tint(d.accent, 0.85), stroke: d.accent, sw: 1.6, rx: 3 })
    s += txt(155, 76, L(d, 2, '开合 80 mm'), { size: 10.5, weight: 600, fill: d.accent })
    s += txt(155, 194, L(d, 0, '平行夹爪'), { size: 10.5, weight: 600, fill: d.color })
    // 真空吸盘
    s += rect(360, 96, 50, 12, { fill: mid(d.color, 0.45), stroke: d.color, sw: 1.6, rx: 3 })
    s += line(385, 96, 385, 76, { stroke: d.color, sw: 2 })
    s += path('M366 108 H404 L394 124 H376 Z', { fill: tint(d.color, 0.8), stroke: d.color, sw: 1.6 })
    s += rect(352, 126, 66, 40, { fill: tint(d.accent, 0.85), stroke: d.accent, sw: 1.6, rx: 3 })
    s += txt(385, 194, L(d, 1, '真空吸盘'), { size: 10.5, weight: 600, fill: d.color })
    s += badge(430, 66, 176, 20, d.values?.[0] || '开合 80 mm', d.accent, { max: 24 })
  } else if (v === 'jointcut') {
    // 关节剖面：外壳 / 定子 / 轴承×2 / 输出臂 / 限位
    s += circle(240, 130, 54, { fill: tint(d.color, 0.93), stroke: d.color, sw: 2 })
    s += circle(240, 130, 30, { fill: tint(d.accent, 0.85), stroke: d.accent, sw: 1.6 })
    for (let a = 0; a < 8; a++) {
      const r = (a * Math.PI) / 4
      s += line(240 + Math.cos(r) * 30, 130 + Math.sin(r) * 30, 240 + Math.cos(r) * 38, 130 + Math.sin(r) * 38, { stroke: d.accent, sw: 1.6 })
    }
    s += rect(240, 122, 130, 16, { fill: tint(d.color, 0.82), stroke: d.color, sw: 1.6, rx: 4 })
    s += circle(240, 92, 9, { fill: '#fff', stroke: d.color, sw: 2 })
    s += circle(240, 168, 9, { fill: '#fff', stroke: d.color, sw: 2 })
    s += path('M180 146 A62 62 0 1 1 180 114', { stroke: d.accent, sw: 1.8, dash: '4 3', arrow: 'aa' })
    s += foot([[96, 0], [236, 1], [372, 2], [484, 3]])
    s += badge(430, 66, 176, 20, d.values?.[0] || '回差被臂长放大', d.accent, { max: 24 })
  } else if (v === 'gears') {
    // 电机 → 减速器 → 关节
    const gear = (cx, cy, r, teeth, color) => {
      let g = circle(cx, cy, r, { fill: tint(color, 0.88), stroke: color, sw: 1.6 })
      for (let a = 0; a < teeth; a++) {
        const th = (a * Math.PI * 2) / teeth
        g += line(cx + Math.cos(th) * r, cy + Math.sin(th) * r, cx + Math.cos(th) * (r + 5), cy + Math.sin(th) * (r + 5), { stroke: color, sw: 2.2 })
      }
      return g + circle(cx, cy, 3.5, { fill: color })
    }
    s += circle(96, 126, 24, { fill: tint(d.color, 0.9), stroke: d.color, sw: 1.6, bg: true })
    s += txt(96, 130, 'M', { size: 11, weight: 700, fill: d.color })
    s += line(122, 126, 166, 126, { stroke: d.color, sw: 1.6, arrow: 'ar' })
    s += gear(192, 126, 17, 8, d.color)
    s += gear(252, 126, 34, 12, d.accent)
    s += line(294, 126, 350, 126, { stroke: d.accent, sw: 2, arrow: 'aa' })
    s += circle(392, 126, 32, { fill: tint(d.accent, 0.9), stroke: d.accent, sw: 1.8 })
    s += path('M380 112 A18 18 0 1 1 376 132', { stroke: d.accent, sw: 1.8, arrow: 'aa' })
    s += txt(96, 168, L(d, 0, '电机 3000 rpm'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(238, 186, L(d, 1, '减速器 50:1'), { size: 10.5, weight: 600, fill: d.accent })
    s += txt(400, 186, L(d, 2, '关节低速大扭矩'), { size: 10.5, weight: 600, fill: d.accent })
    s += badge(430, 66, 186, 20, d.values?.[0] || '转速 ÷50 · 扭矩 ×50', d.accent, { max: 24 })
  } else if (v === 'motorcut') {
    // 无刷电机剖面：定子绕组 + 转子 + 电子换向
    s += circle(220, 130, 54, { fill: tint(d.color, 0.95), stroke: d.color, sw: 2 })
    for (let a = 0; a < 6; a++) {
      const th = (a * Math.PI) / 3
      s += circle(220 + Math.cos(th) * 40, 130 + Math.sin(th) * 40, 8, { fill: tint(d.accent, 0.8), stroke: d.accent, sw: 1.6 })
    }
    s += circle(220, 130, 26, { fill: tint(d.accent, 0.88), stroke: d.accent, sw: 1.8 })
    for (let a = 0; a < 4; a++) {
      const th = (a * Math.PI) / 2 + Math.PI / 4
      s += circle(220 + Math.cos(th) * 15, 130 + Math.sin(th) * 15, 4, { fill: d.accent })
    }
    // 电子换向波形
    const pts = []
    for (let x = 330; x <= 480; x += 2) {
      const ph = (((x - 330) / 50) % 1 + 1) % 1
      pts.push([x, ph < 0.5 ? 96 : 128])
    }
    s += path('M' + pts.map(([x, y]) => `${x} ${y}`).join(' L '), { stroke: d.color, sw: 2 })
    s += line(322, 86, 322, 140, { stroke: MUTED, sw: 1.6, arrow: 'am' })
    s += line(322, 140, 486, 140, { stroke: MUTED, sw: 1.6, arrow: 'am' })
    s += line(280, 130, 316, 112, { stroke: d.accent, sw: 1.8, arrow: 'aa' })
    s += foot([[100, 0], [230, 1], [420, 2]])
    s += badge(430, 66, 176, 20, d.values?.[0] || '无电刷磨损', d.accent, { max: 24 })
  } else if (v === 'muscle') {
    // 骨骼连杆 + 关节 + 肌肉 + 肌腱
    s += line(180, 84, 240, 132, { stroke: d.color, sw: 7 })
    s += line(240, 132, 262, 174, { stroke: d.color, sw: 7 })
    s += circle(180, 84, 8, { fill: '#fff', stroke: d.color, sw: 2 })
    s += circle(240, 132, 9, { fill: '#fff', stroke: d.accent, sw: 2 })
    s += circle(262, 174, 8, { fill: '#fff', stroke: d.color, sw: 2 })
    s += path('M164 96 Q190 150 226 162', { stroke: d.accent, sw: 9 })
    s += path('M164 96 Q190 150 226 162', { stroke: tint(d.accent, 0.5), sw: 3 })
    s += line(164, 96, 176, 86, { stroke: d.accent, sw: 2 })
    s += line(226, 162, 236, 142, { stroke: d.accent, sw: 2 })
    s += txt(120, 110, L(d, 2, '肌肉驱动'), { size: 10.5, weight: 600, fill: d.accent, anchor: 'start' })
    s += txt(310, 110, L(d, 3, '肌腱传力'), { size: 10.5, weight: 600, fill: d.accent, anchor: 'start' })
    s += foot([[100, 0], [250, 1]])
    s += badge(430, 66, 156, 20, d.values?.[0] || '多连杆模型', d.accent, { max: 24 })
  } else {
    // 兜底：二连杆 + 末端力
    s += rect(96, 178, 64, 12, { fill: mid(d.color, 0.4), stroke: d.color, sw: 1.6, rx: 2 })
    s += line(128, 178, 216, 112, { stroke: d.color, sw: 5 })
    s += line(216, 112, 318, 90, { stroke: d.color, sw: 5 })
    for (const [x, y] of [[128, 178], [216, 112], [318, 90]]) s += circle(x, y, 6, { fill: '#fff', stroke: d.color, sw: 2 })
    s += line(330, 90, 386, 90, { stroke: d.accent, sw: 2.2, arrow: 'aa' })
    s += foot([[100, 0], [300, 1], [450, 3]])
    s += badge(430, 66, 176, 20, d.values?.[0] || '末端力 F', d.accent, { max: 24 })
  }
  return frame(d, s)
}

// 14b 向量示意：有序数组 / 首尾相接 / 数乘伸缩
function vector(d) {
  let s = rect(16, 58, 528, 148, { fill: tint(d.color, 0.97), stroke: tint(d.color, 0.72), sw: 1.6, rx: 8 })
  const cells = ['3', '4', '0']
  cells.forEach((c, i) => {
    s += rect(40 + i * 32, 96, 30, 30, { fill: '#fff', stroke: d.color, sw: 1.6, rx: 4 })
    s += txt(55 + i * 32, 116, c, { size: 11, weight: 700, fill: d.color })
  })
  // 首尾相接：a + b = c
  s += line(180, 152, 244, 152, { stroke: d.color, sw: 2.4, arrow: 'ar' })
  s += line(244, 152, 296, 100, { stroke: d.accent, sw: 2.4, arrow: 'aa' })
  s += line(180, 152, 296, 100, { stroke: MUTED, sw: 1.6, dash: '5 4', arrow: 'am' })
  // 数乘伸缩
  s += line(350, 152, 396, 152, { stroke: d.color, sw: 2.4, arrow: 'ar' })
  s += line(350, 122, 466, 122, { stroke: d.accent, sw: 2.4, arrow: 'aa' })
  s += line(350, 108, 350, 164, { stroke: MUTED, sw: 1.6, dash: '4 3' })
  s += txt(86, 194, L(d, 0, '有序数组'), { size: 10.5, weight: 600, fill: d.color })
  s += txt(238, 194, L(d, 1, '首尾相接'), { size: 10.5, weight: 600, fill: d.color })
  s += txt(408, 194, L(d, 2, '数乘伸缩'), { size: 10.5, weight: 600, fill: d.accent })
  s += badge(430, 66, 156, 20, d.values?.[0] || '大小 + 方向', d.accent, { max: 24 })
  return frame(d, s)
}

// 15 弹簧阻尼物理对照：默认「同力不同刚度 → 不同位移」；variant 'sea' 画串联弹性驱动器（电机-弹簧-输出）
function spring(d) {
  let s = ''
  if (d.variant === 'sea') {
    s += circle(90, 126, 20, { fill: tint(d.color, 0.8), stroke: d.color, sw: 1.8 })
    s += circle(90, 126, 5, { fill: d.color })
    s += line(110, 126, 150, 126, { stroke: d.color, sw: 2.4 })
    let dpath = 'M150 126 H166'
    for (let k = 0; k < 7; k++) dpath += ` L${166 + k * 14 + 7} ${126 + (k % 2 ? 10 : -10)}`
    dpath += ` L${264} 126 H280`
    s += path(dpath, { stroke: d.accent, sw: 2 })
    s += rect(280, 110, 26, 32, { fill: tint(d.accent, 0.8), stroke: d.accent, sw: 1.8, rx: 4 })
    s += line(306, 126, 372, 126, { stroke: d.accent, sw: 2.4, arrow: 'aa' })
    s += line(120, 92, 120, 162, { stroke: MUTED, sw: 1.6, dash: '4 3' })
    s += line(292, 92, 292, 162, { stroke: d.accent, sw: 1.6, dash: '4 3' })
    s += txt(90, 86, L(d, 0, '电机侧'), { size: 10.5, weight: 700, fill: d.color })
    s += txt(300, 86, L(d, 1, '输出侧'), { size: 10.5, weight: 700, fill: d.accent })
    s += abadge(206, 68, d.values?.[0] || '角度差 = 形变', d.accent, { max: 16 })
    s += txt(206, 170, V(d, 1, '读两端角'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(206, 190, V(d, 2, '弹簧形变'), { size: 10.5, weight: 600, fill: d.accent })
    return frame(d, s)
  }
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

// 16 漏斗筛选：多输入（labels[0]）→ 约束门（labels[1]）→ 少输出（labels[2..]）+ ✓/✕
function funnel(d) {
  let s = ''
  const ins = [78, 118, 158, 198]
  ins.forEach((y, i) => {
    const pass = i === 1 || i === 3
    s += circle(54, y, 7, { fill: pass ? d.color : '#fff', stroke: d.color, sw: 1.6 })
    s += line(62, y, 214, y, { stroke: pass ? d.accent : '#b9c4d8', sw: pass ? 2.2 : 1.6, arrow: pass ? 'aa' : 'am' })
  })
  s += txt(54, 64, L(d, 0, '原始输入'), { size: 10.5, weight: 700, fill: d.color })
  s += rect(218, 66, 116, 144, { fill: tint(d.color, 0.9), stroke: d.color, sw: 1.6, rx: 10 })
  s += txt(276, 140, L(d, 1, '约束筛选'), { size: 11, weight: 700, fill: d.color })
  s += iconCheck(276, 172, d.accent)
  const outs = (d.labels?.length || 3) >= 4 ? [112, 164] : [138]
  outs.forEach((y, i) => {
    s += line(336, 138, 402, y, { stroke: d.accent, sw: 2.2, arrow: 'aa' })
    s += rect(406, y - 18, 134, 36, { fill: tint(d.accent, 0.92), stroke: d.accent, sw: 1.6, rx: 6 })
    s += txt(473, y + 4, L(d, i + 2, `可行解 ${i + 1}`), { size: 10.5, weight: 600, fill: d.accent })
  })
  const rejected = [[34, 78], [34, 158]]
  for (const [x, y] of rejected) s += iconCross(x, y, MUTED)
  s += badge(276, 196, 104, 18, V(d, 0, '限位 / 碰撞'), d.accent)
  return frame(d, s)
}

// 17 时间线：按主题绘制时序（variant：event / interrupt / rtos / sampled / mpc / sync / bag / teleop / shared / flow / video / ode）
function timeline(d) {
  const v = d.variant || 'shared'
  let s = ''
  if (v === 'event') {
    // 事件相机：亮度不变处无事件，变化超阈值处才触发
    s += path('M60 152 H160 C190 152 200 96 230 88 H330 C360 88 370 140 400 144 H500', { stroke: d.color, sw: 2.4 })
    s += line(60, 182, 500, 182, { stroke: '#d8deea', sw: 1.6 })
    for (const x of [196, 206, 216, 226, 372, 382, 392]) s += circle(x, 182, 4, { fill: d.accent })
    s += line(196, 176, 196, 188, { stroke: d.accent, sw: 1.6 }) + line(392, 176, 392, 188, { stroke: d.accent, sw: 1.6 })
    s += txt(110, 204, L(d, 0, '亮度不变'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(286, 204, L(d, 1, '超阈值触发'), { size: 10.5, weight: 600, fill: d.accent })
    s += txt(452, 204, L(d, 2, '异步事件流'), { size: 10.5, weight: 600, fill: SUBINK })
    s += abadge(430, 68, d.values?.[0] || '微秒级高动态', d.accent, { max: 16 })
  } else if (v === 'interrupt') {
    // 主循环被中断周期打断
    const pulses = [160, 260, 340, 430, 490]
    s += txt(24, 100, L(d, 0, '主循环'), { size: 10.5, weight: 700, fill: d.color, anchor: 'start' })
    s += txt(24, 156, L(d, 1, '10 µs 中断'), { size: 10.5, weight: 700, fill: d.accent, anchor: 'start' })
    let prev = 100
    for (const x of pulses) {
      s += rect(prev, 88, x - prev - 2, 18, { fill: tint(d.color, 0.84), stroke: d.color, sw: 1.6, rx: 2 })
      s += rect(x, 142, 8, 22, { fill: d.accent, stroke: d.accent, sw: 1.6, rx: 2 })
      prev = x + 10
    }
    s += rect(prev, 88, 520 - prev, 18, { fill: tint(d.color, 0.84), stroke: d.color, sw: 1.6, rx: 2 })
    s += abadge(300, 198, d.values?.[0] || '3 ms 抖动', d.accent, { max: 16 })
  } else if (v === 'rtos') {
    const rows = [[84, 'accent', 12, 40, 100], [120, 'color', 24, 40, 116], [156, 'muted', 12, 40, 142]]
    rows.forEach(([y, tone, bw, period, start], i) => {
      const c = tone === 'accent' ? d.accent : tone === 'muted' ? MUTED : d.color
      s += txt(24, y + 14, L(d, i, `任务 ${i + 1}`), { size: 10.5, weight: 700, fill: c, anchor: 'start' })
      for (let x = start; x + bw <= 520; x += period) s += rect(x, y, bw, 18, { fill: tint(c, 0.78), stroke: c, sw: 1.6, rx: 2 })
    })
    s += abadge(280, 198, d.values?.[0] || '优先级继承', d.accent, { max: 16 })
  } else if (v === 'sampled') {
    const x0 = 60, y0 = 66, x1 = 520, y1 = 176
    s += axes(x0, y0, x1, y1)
    s += path(`M64 152 C120 152 140 96 200 96 S280 152 340 152 S420 92 516 104`, { stroke: MUTED, sw: 1.8, dash: '5 4' })
    const xs = [64, 120, 176, 232, 288, 344, 400, 456, 512]
    const ys = [152, 140, 102, 96, 118, 146, 152, 112, 98]
    let st = `M${xs[0]} ${ys[0]}`
    for (let i = 1; i < xs.length; i++) st += ` H${xs[i]} V${ys[i]}`
    s += path(st, { stroke: d.color, sw: 2.4 })
    xs.forEach((x, i) => { s += circle(x, ys[i], 4, { fill: d.accent }) })
    s += txt(84, 204, L(d, 0, '连续对象'), { size: 10.5, weight: 600, fill: MUTED })
    s += txt(214, 204, L(d, 1, '采样周期'), { size: 10.5, weight: 600, fill: d.accent })
    s += txt(346, 204, L(d, 2, '离散化'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(466, 204, L(d, 3, '保持输出'), { size: 10.5, weight: 600, fill: d.color })
    s += abadge(404, 72, d.values?.[0] || '采样率远快于带宽', d.color, { max: 20 })
  } else if (v === 'mpc') {
    s += line(56, 180, 524, 180, { stroke: '#98a3b8', sw: 1.6, arrow: 'am' })
    s += rect(70, 104, 260, 30, { fill: tint(d.color, 0.86), stroke: d.color, sw: 1.6, rx: 4 })
    s += rect(150, 104, 260, 30, { fill: 'none', stroke: mid(d.color, 0.5), sw: 1.6, rx: 4, dash: '5 4' })
    s += rect(70, 144, 40, 22, { fill: d.accent, stroke: d.accent, sw: 1.6, rx: 3 })
    s += txt(200, 96, L(d, 0, '预测窗口'), { size: 10.5, weight: 700, fill: d.color })
    s += txt(90, 178, L(d, 1, '只执行本步'), { size: 10.5, weight: 700, fill: d.accent })
    s += line(344, 86, 404, 86, { stroke: d.accent, sw: 1.8, arrow: 'aa' })
    s += txt(452, 90, L(d, 2, '窗口右移'), { size: 10.5, weight: 600, fill: d.accent, anchor: 'start' })
    s += abadge(420, 196, d.values?.[0] || '20 步 · 10 ms · 3 ms', d.color, { max: 22 })
  } else if (v === 'sync') {
    s += line(60, 100, 520, 100, { stroke: d.color, sw: 1.6 })
    s += line(60, 150, 520, 150, { stroke: mid(d.color, 0.5), sw: 1.6 })
    for (const x of [100, 220, 340, 460]) {
      s += line(x, 100, x, 150, { stroke: d.accent, sw: 1.6, dash: '4 3' })
      s += circle(x, 100, 5, { fill: d.color })
      s += circle(x, 150, 5.5, { fill: '#fff', stroke: d.accent, sw: 2 })
    }
    for (let k = 0; k < 8; k++) s += circle(80 + k * 60, 150, 3.6, { fill: mid(d.color, 0.35) })
    s += txt(100, 200, L(d, 0, '统一时钟'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(280, 200, L(d, 1, '打时间戳'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(456, 200, L(d, 2, '对齐插值'), { size: 10.5, weight: 700, fill: d.accent })
    s += abadge(440, 72, d.values?.[0] || '在线校验', d.accent, { max: 16 })
  } else if (v === 'bag') {
    s += txt(24, 92, L(d, 0, '选择话题'), { size: 10.5, weight: 700, fill: d.color, anchor: 'start' })
    s += txt(24, 130, L(d, 1, '按时间录制'), { size: 10.5, weight: 700, fill: d.color, anchor: 'start' })
    s += txt(24, 168, L(d, 2, '离线重放'), { size: 10.5, weight: 700, fill: d.accent, anchor: 'start' })
    s += rect(120, 78, 48, 20, { fill: tint(d.color, 0.8), stroke: d.color, sw: 1.6, rx: 4 })
    s += rect(176, 78, 48, 20, { fill: tint(d.accent, 0.8), stroke: d.accent, sw: 1.6, rx: 4 })
    s += rect(232, 78, 48, 20, { fill: tint(MUTED, 0.78), stroke: MUTED, sw: 1.6, rx: 4 })
    const blocks = [[120, 90, d.color], [218, 112, d.accent], [338, 92, d.color], [438, 62, d.accent]]
    blocks.forEach(([x, w, c]) => {
      s += rect(x, 116, w, 20, { fill: tint(c, 0.78), stroke: c, sw: 1.6, rx: 4 })
      s += rect(x, 154, w, 20, { fill: '#fff', stroke: mid(c, 0.4), sw: 1.6, rx: 4, dash: '4 3' })
    })
    s += line(300, 150, 300, 188, { stroke: d.accent, sw: 2.2 })
    s += abadge(300, 200, d.values?.[0] || '可复现', d.accent, { max: 14 })
  } else if (v === 'teleop') {
    s += txt(24, 96, L(d, 0, '主手发力'), { size: 10.5, weight: 700, fill: d.color, anchor: 'start' })
    s += txt(24, 134, L(d, 1, '网络传输'), { size: 10.5, weight: 700, fill: d.accent, anchor: 'start' })
    s += txt(24, 172, L(d, 2, '从手复现'), { size: 10.5, weight: 700, fill: d.color, anchor: 'start' })
    s += path('M80 92 C110 72 140 112 170 92 S230 72 260 92 S320 112 350 92', { stroke: d.color, sw: 2.4 })
    s += rect(150, 120, 110, 20, { fill: tint(d.accent, 0.84), stroke: d.accent, sw: 1.6, rx: 4 })
    s += path('M190 168 C220 148 250 188 280 168 S340 148 370 168 S430 188 460 168', { stroke: d.color, sw: 2.4, dash: '6 4' })
    s += line(80, 74, 80, 184, { stroke: MUTED, sw: 1.6, dash: '3 3' })
    s += line(190, 74, 190, 184, { stroke: d.accent, sw: 1.6, dash: '3 3' })
    s += abadge(310, 200, d.values?.[0] || '延迟 30 ms → 150 ms', d.accent, { max: 20 })
  } else if (v === 'flow') {
    s += rect(60, 78, 180, 98, { fill: tint(d.color, 0.95), stroke: d.color, sw: 1.6, rx: 6 })
    s += rect(320, 78, 180, 98, { fill: tint(d.color, 0.95), stroke: d.color, sw: 1.6, rx: 6 })
    for (const [x, y] of [[100, 102], [140, 136], [180, 112], [206, 152]]) {
      s += circle(x, y, 5, { fill: d.color })
      s += line(x - 60 + 320, y + 6, x - 60 + 336, y - 2, { stroke: d.accent, sw: 1.8, arrow: 'aa' })
      s += circle(x - 60 + 336, y - 2, 5, { fill: d.accent })
    }
    s += line(246, 127, 314, 127, { stroke: d.accent, sw: 1.8, arrow: 'aa' })
    s += txt(150, 200, L(d, 0, '前一帧'), { size: 10.5, weight: 700, fill: d.color })
    s += txt(410, 200, L(d, 1, '后一帧'), { size: 10.5, weight: 700, fill: d.accent })
    s += abadge(280, 66, d.values?.[0] || '像素位移场 (u, v)', d.color, { max: 18 })
  } else if (v === 'video') {
    const xs = [36, 100, 164, 228, 292]
    xs.forEach((x, i) => {
      const mid2 = i === 2
      s += rect(x, 72, 56, 48, { fill: mid2 ? '#fff' : tint(d.color, 0.94), stroke: mid2 ? d.accent : d.color, sw: 1.6, rx: 5, dash: mid2 ? '4 3' : '' })
      if (mid2) s += txt(x + 28, 102, '?', { size: 12, weight: 700, fill: d.accent })
      else {
        s += rect(x + 12 + (i % 2) * 8, 88, 16, 16, { fill: tint(d.accent, 0.72), stroke: d.accent, sw: 1.6, rx: 2 })
        s += circle(x + 40 - (i % 2) * 6, 96, 6, { fill: tint(d.color, 0.7), stroke: d.color, sw: 1.6 })
      }
    })
    s += line(128, 122, 176, 146, { stroke: MUTED, sw: 1.6, dash: '4 3', arrow: 'am' })
    s += line(256, 122, 284, 146, { stroke: MUTED, sw: 1.6, dash: '4 3', arrow: 'am' })
    s += rect(160, 148, 140, 34, { fill: tint(d.color, 0.88), stroke: d.color, sw: 1.6, rx: 6 })
    s += txt(230, 170, L(d, 1, '逆动力学'), { size: 10.5, weight: 700, fill: d.color })
    s += path('M302 165 H360 V96 H384', { stroke: d.accent, sw: 1.8, arrow: 'aa' })
    s += rect(388, 74, 140, 44, { fill: tint(d.accent, 0.86), stroke: d.accent, sw: 1.6, rx: 6 })
    s += txt(458, 101, L(d, 2, '动作先验'), { size: 10.5, weight: 700, fill: d.accent })
    s += txt(36, 142, L(d, 0, '视频帧序列'), { size: 10.5, weight: 700, fill: d.color, anchor: 'start' })
    s += abadge(458, 198, d.values?.[0] || '看前后帧猜动作', d.accent, { max: 16 })
  } else if (v === 'ode') {
    const x0 = 60, y0 = 66, x1 = 520, y1 = 176
    s += axes(x0, y0, x1, y1)
    s += path('M64 160 C140 160 180 96 260 96 S400 130 516 82', { stroke: d.color, sw: 2.6 })
    s += path('M64 160 L164 150 L264 120 L364 104 L464 96 L516 92', { stroke: MUTED, sw: 2, dash: '6 4' })
    for (const [x, y] of [[64, 160], [164, 150], [264, 120], [364, 104], [464, 96]]) s += circle(x, y, 4, { fill: MUTED })
    let rk = 'M64 160'
    const rx = [64, 114, 164, 214, 264, 314, 364, 414, 464, 516]
    const ry = [160, 158, 152, 134, 120, 106, 102, 104, 98, 84]
    rx.forEach((x, i) => { if (i) rk += ` L${x} ${ry[i]}` })
    s += path(rk, { stroke: d.accent, sw: 2.2 })
    s += txt(140, 204, L(d, 0, '欧拉步'), { size: 10.5, weight: 600, fill: MUTED })
    s += txt(350, 204, L(d, 1, '龙格库塔步'), { size: 10.5, weight: 700, fill: d.accent })
    s += abadge(420, 70, d.values?.[0] || '步长 vs 精度', d.color, { max: 16 })
  } else {
    // shared：一条时间轴上人机分工
    const segs = [[60, 80, 'human'], [140, 60, 'robot'], [200, 90, 'human'], [290, 100, 'robot'], [390, 110, 'human']]
    segs.forEach(([x, w, who]) => {
      const c = who === 'robot' ? d.accent : d.color
      s += rect(x, 100, w - 4, 28, { fill: tint(c, 0.84), stroke: c, sw: 1.6, rx: 5 })
    })
    s += line(56, 142, 524, 142, { stroke: '#98a3b8', sw: 1.6, arrow: 'am' })
    s += legendRow([{ kind: 'dot', color: d.color, label: L(d, 0, '人负责') }, { kind: 'dot', color: d.accent, label: L(d, 1, '机器人负责') }], 180, 170)
    s += abadge(280, 70, d.values?.[0] || '目标 / 执行', d.color, { max: 14 })
  }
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
  if (d.variant === 'cycle' && n >= 2) {
    const fx = xs[0] + w / 2, lx = xs[n - 1] + w / 2
    s += path(`M${lx} ${cy - 24} C${lx} ${cy - 58} ${fx} ${cy - 58} ${fx} ${cy - 24}`, { stroke: d.accent, sw: 2, arrow: 'aa' })
  }
  s += badge(280, 190, 152, 20, V(d, 0, '条件满足 → 跳转'), d.accent)
  return frame(d, s)
}

// 19 二维权衡 / 对比：按主题绘制（variant：tradeoff / contrastive / convex / eigen / spec）
function quadrant(d) {
  const v = d.variant || 'tradeoff'
  let s = ''
  if (v === 'contrastive') {
    s += rect(40, 64, 480, 124, { fill: tint(d.color, 0.95), stroke: tint(d.color, 0.72), sw: 1.6, rx: 8 })
    s += txt(56, 84, L(d, 3, '表示空间'), { size: 10.5, weight: 600, fill: MUTED, anchor: 'start' })
    s += circle(173, 107, 32, { fill: 'none', stroke: d.color, sw: 1.6, dash: '4 3' })
    s += circle(152, 112, 7, { fill: d.color }) + circle(194, 102, 7, { fill: d.color })
    s += line(162, 110, 184, 104, { stroke: d.color, sw: 1.8, arrow: 'ar' })
    s += circle(352, 130, 7, { fill: d.accent }) + circle(456, 92, 7, { fill: d.accent })
    s += line(360, 128, 448, 96, { stroke: d.accent, sw: 1.6, dash: '4 3' })
    s += line(342, 134, 314, 144, { stroke: d.accent, sw: 1.8, arrow: 'aa' }) + line(466, 88, 494, 78, { stroke: d.accent, sw: 1.8, arrow: 'aa' })
    s += txt(173, 162, L(d, 0, '正样本对'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(404, 162, L(d, 1, '负样本对'), { size: 10.5, weight: 600, fill: d.accent })
    s += txt(280, 204, L(d, 2, '拉近 / 推远'), { size: 10.5, weight: 600, fill: SUBINK })
    s += abadge(280, 78, d.values?.[0] || '对比损失', d.color, { max: 16 })
    return frame(d, s)
  }
  if (v === 'spec') {
    const widths = [280, 210, 300, 160], specs = [300, 230, 260, 200]
    for (let i = 0; i < 4; i++) {
      const y = 84 + i * 28, c = i === d.highlight ? d.accent : d.color
      s += txt(24, y + 4, L(d, i, `指标 ${i + 1}`), { size: 10.5, weight: 700, fill: c, anchor: 'start' })
      s += rect(96, y - 9, 340, 18, { fill: tint(d.color, 0.93), stroke: tint(d.color, 0.72), sw: 1.6, rx: 5 })
      s += rect(96, y - 9, widths[i], 18, { fill: i === d.highlight ? d.accent : mid(d.color, 0.55), stroke: c, sw: 1.6, rx: 5 })
      s += line(96 + specs[i], y - 14, 96 + specs[i], y + 14, { stroke: RED, sw: 1.8, dash: '3 3' })
    }
    s += abadge(280, 198, d.values?.[0] || '逐项匹配规格书', d.color, { max: 16 })
    return frame(d, s)
  }
  if (v === 'convex') {
    const x0 = 120, y0 = 66, x1 = 506, y1 = 186
    s += axes(x0, y0, x1, y1)
    s += path('M476 110 A96 56 0 1 0 284 110 A96 56 0 1 0 476 110 Z', { stroke: mid(d.color, 0.5), sw: 1.6, dash: '5 4' })
    s += path('M450 110 A70 40 0 1 0 310 110 A70 40 0 1 0 450 110 Z', { stroke: mid(d.color, 0.55), sw: 1.6 })
    s += path('M424 110 A44 25 0 1 0 336 110 A44 25 0 1 0 424 110 Z', { stroke: mid(d.color, 0.6), sw: 1.6 })
    s += polygon('150,180 330,180 300,140 200,96 150,120', { fill: tint(d.accent, 0.86), stroke: d.accent, sw: 1.6, bg: true })
    s += line(188, 146, 358, 118, { stroke: d.accent, sw: 1.6, dash: '4 3', arrow: 'aa' })
    s += circle(180, 150, 7, { fill: d.color }) + circle(372, 112, 7, { fill: d.accent })
    s += txt(180, 172, L(d, 0, '初始可行点'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(372, 136, L(d, 1, '最优点'), { size: 10.5, weight: 700, fill: d.accent })
    s += txt(313, 204, L(d, 2, '目标函数 f'), { size: 10.5, weight: 600, fill: MUTED })
    s += txt(24, 128, L(d, 3, '约束 g'), { size: 10.5, weight: 600, fill: MUTED, anchor: 'start' })
    s += abadge(156, 72, d.values?.[0] || 'QP', d.color, { max: 12 })
    return frame(d, s)
  }
  if (v === 'eigen') {
    s += line(280, 126, 508, 126, { stroke: '#98a3b8', sw: 1.6, arrow: 'am' })
    s += line(280, 126, 280, 62, { stroke: '#98a3b8', sw: 1.6, arrow: 'am' })
    s += line(176, 186, 372, 73, { stroke: d.color, sw: 1.6, dash: '6 4' })
    s += line(257.5, 87, 322.5, 165, { stroke: MUTED, sw: 1.6, dash: '4 3' })
    s += line(280, 126, 340.6, 91, { stroke: d.color, sw: 2.4, arrow: 'ar' })
    s += line(280, 126, 379.6, 68.5, { stroke: d.accent, sw: 2.4, arrow: 'aa' })
    s += txt(356, 100, L(d, 0, '特征向量 v'), { size: 10.5, weight: 700, fill: d.color, anchor: 'start' })
    s += txt(392, 66, L(d, 1, '缩放 λv'), { size: 10.5, weight: 700, fill: d.accent, anchor: 'start' })
    s += txt(432, 112, L(d, 2, '主轴方向'), { size: 10.5, weight: 600, fill: d.color, anchor: 'start' })
    s += txt(334, 166, L(d, 3, '其他方向'), { size: 10.5, weight: 600, fill: MUTED, anchor: 'start' })
    s += abadge(146, 72, d.values?.[0] || 'A = PΛP⁻¹', d.color, { max: 14 })
    return frame(d, s)
  }
  const x0 = 120, y0 = 66, x1 = 506, y1 = 186
  const flip = v === 'tradeoff2'
  const p0 = flip ? [242, 96] : [242, 140], p1 = flip ? [418, 140] : [418, 92]
  s = axes(x0, y0, x1, y1)
  s += line((x0 + x1) / 2, y0, (x0 + x1) / 2, y1, { stroke: '#e2e8f2', sw: 1.6, dash: '4 4' })
  s += line(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, { stroke: '#e2e8f2', sw: 1.6, dash: '4 4' })
  s += line(p0[0] + 10, p0[1] - 4 * (flip ? -1 : 1), p1[0] - 10, p1[1] + 4 * (flip ? -1 : 1), { stroke: d.accent, sw: 1.8, arrow: 'aa' })
  s += circle(p0[0], p0[1], 9, { fill: d.color }) + circle(p1[0], p1[1], 9, { fill: d.accent })
  s += txt(p0[0], p0[1] + 24, L(d, 0, '起点'), { size: 10.5, weight: 600, fill: d.color })
  s += txt(p1[0], p1[1] + 22, L(d, 1, '目标区'), { size: 10.5, weight: 700, fill: d.accent })
  s += txt((x0 + x1) / 2, 204, L(d, 2, '横轴'), { size: 10.5, weight: 600, fill: MUTED })
  s += txt(24, 128, L(d, 3, '纵轴'), { size: 10.5, weight: 600, fill: MUTED, anchor: 'start' })
  s += abadge(190, 74, d.values?.[0] || '权衡', d.color, { max: 16 })
  return frame(d, s)
}

// 20 等距图元网格：2×4 卡片，每卡一个图标 + 居中标签
function gridcards(d) {
  const n = Math.min(Math.max(d.labels?.length || 4, 2), 8)
  const cols = Math.min(n, 4), rows = Math.ceil(n / cols)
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
  s += line(472, sy, 486, sy, { stroke: d.accent, sw: 2, arrow: 'aa' })
  s += rect(488, sy - 24, 56, 48, { fill: tint(d.accent, 0.9), stroke: d.accent, sw: 1.6, rx: 6 })
  s += [iconRobot, iconChip, iconWave][v](516, sy - 4, d.accent)
  s += txt(516, sy + 18, L(d, n + 1, '输出'), { size: 10.5, weight: 700, fill: d.accent })
  return frame(d, s)
}

// 22 层级：默认父节点 → 等距子节点；variant 'chain' 画链式父子关系（TF / URDF）
function hierarchy(d) {
  if (d.variant === 'chain') {
    const n = Math.min(Math.max(d.labels?.length || 4, 2), 5)
    const { w, xs } = evenXs(n, 24, 536, 22)
    let s = ''
    xs.forEach((x, i) => {
      const isKey = i === d.highlight
      s += rect(x, 96, w, 56, { fill: isKey ? tint(d.accent, 0.92) : tint(d.color, 0.95), stroke: isKey ? d.accent : mid(d.color, 0.5), sw: isKey ? 1.8 : 1.6, rx: 7 })
      s += iconForText(L(d, i), i, x + w / 2, 118, isKey ? d.accent : d.color)
      s += label(x + w / 2, 142, L(d, i, `节点 ${i + 1}`), { fill: isKey ? d.accent : INK })
      if (i < n - 1) s += line(x + w + 2, 124, xs[i + 1] - 2, 124, { stroke: d.color, sw: 1.8, arrow: 'ar' })
    })
    s += abadge(280, 186, d.values?.[0] || '父子变换链', d.color, { max: 16 })
    return frame(d, s)
  }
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

// 23 采样 / 量化：按主题绘制（variant：adc / tokens / pulses / dsp）
function quantize(d) {
  const v = d.variant || 'adc'
  let s = ''
  if (v === 'tokens') {
    s += rect(30, 70, 150, 100, { fill: tint(d.color, 0.95), stroke: tint(d.color, 0.72), sw: 1.6, rx: 8 })
    s += rect(200, 70, 150, 100, { fill: tint(d.color, 0.95), stroke: tint(d.color, 0.72), sw: 1.6, rx: 8 })
    s += rect(370, 70, 160, 100, { fill: tint(d.accent, 0.92), stroke: mid(d.accent, 0.6), sw: 1.6, rx: 8 })
    s += path('M44 150 C70 150 80 96 110 96 S150 140 170 140', { stroke: d.color, sw: 2.4 })
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const hot = (r + c) % 3 === 0
      s += rect(216 + c * 30, 86 + r * 26, 24, 20, { fill: hot ? mid(d.accent, 0.55) : tint(d.accent, 0.78), stroke: mid(d.accent, 0.55), sw: 1.6, rx: 3 })
    }
    for (let k = 0; k < 3; k++) s += rect(386 + k * 44, 104, 36, 32, { fill: tint(d.accent, 0.72), stroke: d.accent, sw: 1.8, rx: 4 })
    s += line(182, 120, 196, 120, { stroke: d.color, sw: 1.8, arrow: 'ar' })
    s += line(352, 120, 366, 120, { stroke: d.accent, sw: 1.8, arrow: 'aa' })
    s += txt(105, 186, L(d, 0, '动作空间'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(275, 186, L(d, 1, '离散词元'), { size: 10.5, weight: 600, fill: d.color })
    s += txt(450, 186, L(d, 2, '动作分块'), { size: 10.5, weight: 700, fill: d.accent })
    s += abadge(280, 204, d.values?.[0] || '块越长延迟越高', d.accent, { max: 18 })
  } else if (v === 'pulses') {
    let pulse = 'M60 112 H80 V82 H100 V112 H120 V82 H140 V112 H160 V82 H180 V112 H200 V82 H220 V112 H240 V82 H260 V112 H280 V82 H300 V112 H320 V82 H340 V112 H360 V82 H380 V112 H400 V82 H420 V112 H440 V82 H460 V112 H480 V82 H500 V112'
    s += path(pulse, { stroke: d.color, sw: 2.2 })
    let st = 'M60 180 H120 V170 H180 V160 H240 V150 H300 V140 H360 V130 H420 V120 H500'
    s += path(st, { stroke: d.accent, sw: 2.4 })
    for (const [x, y] of [[120, 170], [180, 160], [240, 150], [300, 140], [360, 130], [420, 120]]) s += circle(x, y, 4, { fill: d.accent })
    s += txt(120, 68, L(d, 0, '脉冲序列'), { size: 10.5, weight: 700, fill: d.color })
    s += txt(150, 202, L(d, 1, '离散步距角'), { size: 10.5, weight: 600, fill: d.accent })
    s += txt(330, 202, L(d, 2, '开环定位'), { size: 10.5, weight: 600, fill: SUBINK })
    s += abadge(468, 202, d.values?.[0] || '丢步需回零', d.color, { max: 14 })
  } else if (v === 'dsp') {
    const x0 = 50, y0 = 66, x1 = 360, y1 = 180
    s += axes(x0, y0, x1, y1)
    s += path('M58 120 C90 80 120 160 150 120 S210 80 240 120 S300 160 352 120', { stroke: MUTED, sw: 1.8, dash: '5 4' })
    for (const [x, y] of [[58, 120], [86, 100], [114, 140], [142, 104], [170, 136], [198, 112], [226, 128], [254, 116], [282, 124]]) s += circle(x, y, 3.6, { fill: d.accent })
    s += rect(388, 68, 150, 112, { fill: tint(d.color, 0.94), stroke: tint(d.color, 0.72), sw: 1.6, rx: 8 })
    s += txt(463, 84, L(d, 2, '滤波拆频'), { size: 10.5, weight: 700, fill: d.color })
    const hs = [24, 66, 40, 52, 18]
    hs.forEach((h, i) => {
      s += rect(404 + i * 26, 166 - h, 18, h, { fill: i === 1 ? d.accent : mid(d.color, 0.55), stroke: i === 1 ? d.accent : d.color, sw: 1.6, rx: 2 })
    })
    s += txt(110, 204, L(d, 0, '连续信号'), { size: 10.5, weight: 600, fill: MUTED })
    s += txt(244, 204, L(d, 1, '采样量化'), { size: 10.5, weight: 600, fill: d.accent })
    s += abadge(463, 196, d.values?.[0] || '还原特征', d.color, { max: 14 })
  } else {
    // adc：连续电压 → 采样保持 → 量化格 → 数字量
    const x0 = 50, y0 = 66, x1 = 360, y1 = 180
    s += axes(x0, y0, x1, y1)
    s += path('M58 140 C100 140 110 92 150 92 S200 150 240 150 S300 104 352 112', { stroke: MUTED, sw: 1.8, dash: '5 4' })
    const xs = [58, 96, 134, 172, 210, 248, 286, 324, 352]
    const ys = [140, 132, 96, 94, 120, 148, 144, 108, 104]
    let st = `M${xs[0]} ${ys[0]}`
    for (let i = 1; i < xs.length; i++) st += ` H${xs[i]} V${ys[i]}`
    s += path(st, { stroke: d.color, sw: 2.4 })
    xs.forEach((x, i) => { s += circle(x, ys[i], 3.8, { fill: d.accent }) })
    s += rect(388, 62, 152, 114, { fill: tint(d.color, 0.94), stroke: mid(d.color, 0.5), sw: 1.6, rx: 8 })
    s += txt(464, 80, L(d, 2, '量化格'), { size: 10.5, weight: 700, fill: d.color })
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      s += rect(414 + c * 26, 92 + r * 26, 20, 18, { fill: (r + c) % 2 ? d.accent : mid(d.color, 0.45), stroke: '#fff', sw: 1.6, rx: 3 })
    }
    s += txt(464, 162, L(d, 3, '数字量'), { size: 10.5, weight: 700, fill: d.accent })
    s += txt(100, 204, L(d, 0, '连续电压'), { size: 10.5, weight: 600, fill: MUTED })
    s += txt(216, 204, L(d, 1, '采样保持'), { size: 10.5, weight: 600, fill: d.accent })
    s += abadge(464, 196, d.values?.[0] || '12 位 = 4096 格 · 0.8 mV', d.color, { max: 22 })
  }
  return frame(d, s)
}

// 24 轨迹对照：按主题绘制（variant：slam / sim2real / flow）
function trajectory(d) {
  const v = d.variant || 'slam'
  const x0 = 44, y0 = 64, x1 = 526, y1 = 188
  let s = axes(x0, y0, x1, y1)
  if (v === 'flow') {
    // 流匹配：噪声点 → 数据轨迹，弯曲路径 vs 速度场拉回的直线路径
    const nx = 92, ny = 156
    const data = [[398, 104], [444, 88], [488, 78], [520, 72]]
    data.forEach(([x, y], i) => {
      s += line(nx, ny, x, y, { stroke: d.accent, sw: 1.8, dash: '5 4' })
      s += circle(x, y, 4.5, { fill: d.color })
      void i
    })
    s += path(`M${nx} ${ny} C${nx + 70} ${ny + 26} ${nx + 150} ${ny - 6} ${data[1][0]} ${data[1][1]}`, { stroke: MUTED, sw: 1.8, dash: '3 3' })
    s += path(`M${nx} ${ny} C${nx + 120} ${ny + 12} ${nx + 200} ${ny - 40} ${data[3][0]} ${data[3][1]}`, { stroke: MUTED, sw: 1.8, dash: '3 3' })
    s += circle(nx, ny, 7, { fill: '#fff', stroke: d.accent, sw: 2 })
    s += circle(nx, ny, 3, { fill: d.accent })
    s += abadge(172, 76, d.values?.[0] || '路径弯曲发散', MUTED, { max: 14 })
    s += abadge(392, 196, d.values?.[1] || '速度场拉回', d.accent, { max: 14 })
    s += txt(nx, 204, L(d, 2, '噪声起点'), { size: 10.5, weight: 600, fill: d.accent })
    s += txt(472, 204, L(d, 0, '数据轨迹'), { size: 10.5, weight: 600, fill: d.color })
    s += line(196, 200, 220, 200, { stroke: d.accent, sw: 1.8, dash: '5 4' }) + txt(226, 204, L(d, 1, '插值路径'), { size: 10.5, weight: 600, fill: d.accent, anchor: 'start' })
    return frame(d, s)
  }
  if (v === 'sim2real') {
    // 仿真轨迹与真机轨迹的偏差，真实观测把仿真拉回
    s += path(`M${x0 + 10} 172 C${x0 + 100} 156 ${x0 + 180} 120 ${x0 + 270} 104 S${x0 + 410} 80 ${x1 - 10} 74`, { stroke: d.color, sw: 2.6 })
    s += path(`M${x0 + 10} 172 C${x0 + 100} 154 ${x0 + 176} 112 ${x0 + 262} 86 S${x0 + 400} 44 ${x1 - 10} 38`, { stroke: d.accent, sw: 2, dash: '5 4' })
    s += line(x0 + 262, 86, x0 + 262, 104, { stroke: MUTED, sw: 1.6, arrow: 'am' })
    s += abadge(174, 72, d.values?.[0] || '参数误差', d.accent, { max: 14 })
    s += line(x0 + 336, 56, x0 + 336, 92, { stroke: GREEN, sw: 1.8, arrow: 'ar' })
    s += abadge(430, 148, d.values?.[1] || '真实观测校正', GREEN, { max: 14 })
    s += txt(500, 204, L(d, 0, '仿真轨迹'), { size: 10.5, weight: 600, fill: d.color, anchor: 'end' })
    s += txt(390, 204, L(d, 1, '真机轨迹'), { size: 10.5, weight: 600, fill: d.accent, anchor: 'end' })
    return frame(d, s)
  }
  // slam：真实轨迹 vs 里程计漂移轨迹，回环处拉回
  s += path(`M${x0 + 10} 172 C${x0 + 110} 162 ${x0 + 190} 136 ${x0 + 280} 118 S${x0 + 420} 96 ${x1 - 10} 88`, { stroke: d.color, sw: 2.6 })
  s += path(`M${x0 + 10} 172 C${x0 + 110} 160 ${x0 + 190} 128 ${x0 + 280} 98 S${x0 + 400} 56 ${x0 + 452} 52`, { stroke: d.accent, sw: 2, dash: '5 4' })
  s += path(`M${x0 + 280} 98 L${x0 + 280} 118 L${x0 + 452} 52 L${x0 + 452} 88 Z`, { fill: tint(d.accent, 0.82), bg: true })
  s += circle(x0 + 452, 52, 4.5, { fill: d.accent })
  s += line(x0 + 452, 52, x0 + 452, 88, { stroke: GREEN, sw: 2, arrow: 'ar' })
  s += abadge(168, 72, d.values?.[0] || '累积漂移', d.accent, { max: 14 })
  s += abadge(408, 152, d.values?.[1] || '回环拉回', GREEN, { max: 14 })
  s += txt(508, 204, L(d, 0, '真实轨迹'), { size: 10.5, weight: 600, fill: d.color, anchor: 'end' })
  s += txt(404, 204, L(d, 1, '漂移轨迹'), { size: 10.5, weight: 600, fill: d.accent, anchor: 'end' })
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
  // 稀疏点云：框内少量采样点
  for (const [dx, dy] of [[18, 16], [42, 28], [74, 14], [96, 34], [30, 52], [58, 66], [88, 58], [12, 40], [70, 46], [48, 44]]) {
    s += circle(x + dx, y + 22 + dy, 2.6, { fill: mid(d.color, 0.25) })
  }
  // 右侧说明
  s += rect(356, 78, 164, 34, { fill: tint(d.color, 0.92), stroke: mid(d.color, 0.5), rx: 6 })
  s += txt(438, 99, L(d, 0, '中心 (x, y, z)'), { size: 10.5, weight: 600, fill: d.color })
  s += rect(356, 122, 164, 34, { fill: tint(d.accent, 0.92), stroke: mid(d.accent, 0.5), rx: 6 })
  s += txt(438, 143, L(d, 1, '尺寸 (w, h, l)'), { size: 10.5, weight: 600, fill: d.accent })
  s += rect(356, 166, 164, 30, { fill: '#fff', stroke: mid(d.color, 0.45), rx: 6 })
  s += txt(438, 185, L(d, 2, '点云稀疏'), { size: 10.5, weight: 600, fill: SUBINK })
  s += abadge(280, 204, d.values?.[0] || '位置 + 尺寸 + 朝向', d.color, { max: 16 })
  return frame(d, s)
}

export const TEMPLATES = {
  pipeline, loop, compare, waveform, bars, curve, scene, map, tree,
  distribution, matrix, layers, network, mechanism, spring, funnel,
  timeline, state, quadrant, gridcards, signalflow, hierarchy, quantize,
  trajectory, blocks3d, vector,
}

export function render(d) {
  const fn = TEMPLATES[d.template] || pipeline
  return fn(d)
}
