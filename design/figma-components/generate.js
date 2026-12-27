/* ============================================================
   具知 Embodied Wiki · Figma SVG 组件清单生成器
   运行：node generate.js
   输出：svg/*.svg、manifest.js、index.html
   ============================================================ */
"use strict";
const fs = require("fs");
const path = require("path");
const { foundations, atoms } = require("./components-a");
const { molecules } = require("./components-b");
const { organismsAndScreens } = require("./components-c");

const ROOT = __dirname;
const SVG_DIR = path.join(ROOT, "svg");
fs.mkdirSync(SVG_DIR, { recursive: true });

const items = [...foundations(), ...atoms(), ...molecules(), ...organismsAndScreens()];
const groups = [
  { id: "Foundations", label: "00 · 设计基础 Tokens", desc: "色板、渐变、字号、圆角与间距阴影" },
  { id: "Atoms", label: "01 · 基础组件 Atoms", desc: "Logo、图标、按钮、标签、输入框、面包屑" },
  { id: "Molecules", label: "02 · 卡片与内容块 Molecules", desc: "领域卡、知识点卡、Callout、公式、侧栏、空状态" },
  { id: "Organisms", label: "03 · 区块 Organisms", desc: "导航、Hero、页头、页脚、全站跳转图" },
  { id: "Screens", label: "04 · 完整页面 Screens", desc: "桌面与移动端整页 Frame" }
];

// 写出独立 SVG 文件
const bytes = {};
for (const it of items) {
  fs.writeFileSync(path.join(SVG_DIR, it.file), it.svg, "utf8");
  bytes[it.file] = Buffer.byteLength(it.svg, "utf8");
}
// 写出 manifest.js（静态可用，避免 file:// fetch CORS）
const manifest = {
  version: "1.0",
  source: "design/EmbodiedWiki-UI-Design.html",
  groups,
  items: items.map(({ svg, ...rest }) => ({ ...rest, svgBytes: bytes[rest.file] }))
};
fs.writeFileSync(path.join(ROOT, "manifest.js"),
  "window.FIGMA_MANIFEST = " + JSON.stringify(manifest, null, 2) + ";\n", "utf8");

// ------------------------------------------------------------
// 生成清单预览页 index.html
// ------------------------------------------------------------
const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>具知 Embodied Wiki · Figma 可导入 SVG 组件清单</title>
<style>
:root{
  --bg-top:#f3f6fc; --bg:#eef2f9; --bg-btm:#e8edf7;
  --ink1:#161d2e; --ink2:#4c5770; --ink3:#7c879d;
  --brand:#4558e8; --brand2:#7356e6; --brand-deep:#2f3fc4; --brand-soft:#e6eaff;
  --line:#d8e0ee; --green:#1c7f5c; --green-bg:#dff5eb; --warm:#b8651b; --warm-bg:#fff0d9;
  --sh:0 10px 26px -10px rgba(41,55,110,.16);
  --grad-card:linear-gradient(135deg,#f6f9ff 0%,#eaf0fe 100%);
  --grad-hero:linear-gradient(125deg,#e8edff 0%,#eef0ff 46%,#f4eaff 100%);
  --grad-btn:linear-gradient(135deg,#4558e8 0%,#7356e6 100%);
}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Microsoft YaHei","PingFang SC","Inter","Segoe UI",sans-serif;font-size:14px;line-height:1.7;color:var(--ink1);background:linear-gradient(178deg,var(--bg-top),var(--bg) 52%,var(--bg-btm));min-height:100vh}
.wrap{max-width:1320px;margin:0 auto;padding:0 32px}
.hero{margin:28px 0 20px;padding:34px 40px;border-radius:22px;background:var(--grad-hero);border:1px solid #c1ccee;box-shadow:var(--sh)}
.eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;color:var(--brand-deep)}
.eyebrow i{width:7px;height:7px;border-radius:50%;background:var(--grad-btn)}
h1{font-size:30px;font-weight:800;letter-spacing:-.02em;margin:8px 0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hero p{font-size:14.5px;color:var(--ink2);max-width:820px}
.stats{display:flex;gap:32px;margin-top:22px;padding-top:16px;border-top:1px solid #becbeb;flex-wrap:wrap}
.stat b{font-size:20px;font-weight:800;color:var(--brand-deep);font-family:Inter,sans-serif}
.stat span{font-size:12.5px;color:var(--ink2);margin-left:6px}
.bar{position:sticky;top:0;z-index:50;background:linear-gradient(135deg,#f7f9ff,#e9effc);border:1px solid #c8d3e8;border-radius:14px;padding:12px 16px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;box-shadow:0 4px 14px rgba(41,55,110,.07)}
.bar input{height:36px;flex:1;min-width:180px;max-width:320px;border-radius:9px;border:1px solid var(--line);background:linear-gradient(160deg,#f5f8ff,#edf1fc);padding:0 12px;font-size:13px;color:var(--ink1);outline:none}
.bar input:focus{border-color:var(--brand);box-shadow:0 0 0 3px rgba(69,88,232,.12)}
.pills{display:flex;gap:6px;flex-wrap:wrap}
.pill{height:32px;padding:0 12px;border-radius:18px;border:1px solid var(--line);background:linear-gradient(160deg,#f5f8ff,#edf1fc);color:var(--ink2);font-size:12.5px;font-weight:700;white-space:nowrap;cursor:pointer}
.pill.on{background:var(--grad-btn);color:#fff;border-color:transparent}
.bar .hint{margin-left:auto;font-size:12px;color:var(--ink3);white-space:nowrap}
.section{margin:32px 0 12px;display:flex;align-items:baseline;gap:12px}
.section h2{font-size:21px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.section .desc{font-size:12.5px;color:var(--ink3)}
.section .num{font-family:Inter,sans-serif;font-size:12px;font-weight:800;color:var(--brand-deep);background:linear-gradient(135deg,#ecefff,#f3ecff);padding:3px 8px;border-radius:6px}
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.card{border-radius:16px;background:var(--grad-card);border:1px solid #ced9ee;box-shadow:0 2px 6px rgba(35,48,91,.05);overflow:hidden;display:flex;flex-direction:column}
.card.wide{grid-column:span 2}
.thumb{height:190px;display:flex;align-items:center;justify-content:center;padding:16px;background:repeating-conic-gradient(#eef2fa 0% 25%,#f7f9fe 0% 50%) 50%/18px 18px;border-bottom:1px solid #d8e0ee;overflow:hidden}
.card.wide .thumb{height:220px}
.thumb img{max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 6px 14px rgba(41,55,110,.10))}
.meta{padding:16px 18px;display:flex;flex-direction:column;gap:7px;flex:1}
.mrow{display:flex;align-items:center;gap:8px}
.code{font-size:11.5px;font-weight:800;color:var(--brand-deep);background:var(--brand-soft);padding:2px 7px;border-radius:6px;font-family:Inter,sans-serif}
.title{font-size:15.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.filesize{margin-left:auto;font-size:11.5px;color:var(--ink3);font-family:Inter,sans-serif;white-space:nowrap}
.fname{font-size:11.5px;color:var(--ink3);font-family:Inter,"Microsoft YaHei",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.note{font-size:12.5px;color:var(--ink2);line-height:1.6}
.effect{font-size:11.5px;color:var(--warm);background:var(--warm-bg);padding:4px 8px;border-radius:6px;line-height:1.5}
.acts{display:flex;gap:8px;margin-top:auto;padding-top:8px}
.btn{height:32px;padding:0 12px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;border:1px solid var(--line);background:linear-gradient(160deg,#f5f8ff,#edf1fc);color:var(--brand-deep);white-space:nowrap}
.btn.main{background:var(--grad-btn);color:#fff;border:none}
.btn:hover{filter:brightness(1.05)}
.guide{margin:30px 0 50px;padding:26px 30px;border-radius:20px;background:linear-gradient(135deg,#f2faf7,#e1f3ec);border:1px solid #bfe2d3}
.guide h2{font-size:18px;font-weight:800;margin-bottom:12px;color:var(--green)}
.guide ol{padding-left:20px;display:grid;gap:7px;font-size:13.5px;color:var(--ink2)}
.guide b{color:var(--ink1)}
.guide code{font-family:Inter,Consolas,sans-serif;background:#fff;border:1px solid #d5e6de;border-radius:5px;padding:1px 5px;font-size:12px;color:var(--brand-deep)}
.footer{padding:22px 0 36px;border-top:1px solid var(--line);font-size:12.5px;color:var(--ink3);display:flex;gap:16px;flex-wrap:wrap}
.footer b{color:var(--ink2)}
@media(max-width:1000px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.card.wide{grid-column:span 2}}
@media(max-width:680px){.wrap{padding:0 16px}.hero{padding:24px 20px}h1{font-size:22px}.grid{grid-template-columns:1fr}.card.wide{grid-column:span 1}.bar .hint{display:none}}
</style>
</head>
<body>
<div class="wrap">
  <section class="hero">
    <div class="eyebrow"><i></i>具知 Embodied Wiki · UI 设计稿 V1.0 · Figma Handoff</div>
    <h1>Figma 可导入 SVG 组件清单</h1>
    <p>从高保真设计稿逐层拆解为 <strong>${items.length} 个独立纯矢量 SVG</strong>：设计 Token → 基础组件 → 卡片与内容块 → 区块 → 完整页面 Frame。全部为浅色模式、渐变卡片、标题单行。</p>
    <div class="stats" id="stats"></div>
  </section>

  <div class="bar">
    <div class="pills" id="pills"></div>
    <input id="q" type="text" placeholder="搜索编号、组件名或文件名…">
    <span class="hint">点击图片可放大 · 下载后直接拖入 Figma</span>
  </div>

  <div id="list"></div>

  <section class="guide">
    <h2>Figma 导入指引（Handoff）</h2>
    <ol>
      <li><b>导入方式：</b>下载单个 SVG 后直接<strong>拖入 Figma 画布</strong>，或使用 <code>File → Place image… (Ctrl/⌘ + Shift + K)</code>；也可点「复制 SVG 代码」后粘贴到 Figma 中（自动转为矢量图层）。</li>
      <li><b>图层结构：</b>所有 SVG 均为内联属性的纯矢量：渐变 <code>linearGradient</code>、圆角 <code>rect rx</code>、可编辑 <code>&lt;text&gt;</code>；<strong>不含</strong> filter / CSS class / 外链 / marker，避免导入失真。</li>
      <li><b>字体：</b>中文统一 <code>Microsoft YaHei</code>，英文与数字统一 <code>Inter</code>；标题文本框开启 <code>Truncate</code> 强制单行，正文为多行文本框。</li>
      <li><b>阴影：</b>组件内的浅色偏移矩形为阴影视觉近似；在 Figma 中删除 Shadow 图层，改用 <code>Effect → Drop Shadow</code>，参数见各卡片的「Figma 效果」标注，颜色统一 <code>#29376E</code>。</li>
      <li><b>搭建顺序：</b>导入 <b>F 组</b>建 Color / Text Styles 变量 → 导入 <b>A 组</b>设为 Component（按钮 3 态、标签 5 态、图标集 Variant）→ 导入 <b>M 组</b>用 Auto Layout 组合（卡片 Vertical、gap 12；领域卡 padding 20、知识点卡 padding 18 20）→ 导入 <b>O / S 组</b>对齐整页布局。</li>
      <li><b>断点 Frame：</b>Desktop <code>1440×900</code>（内容区 1360 / 实际 1296 / 左右留白 72 / 4 列）、Tablet <code>768×1024</code>（704 / 2 列）、Mobile <code>390×844</code>（358 / 1 列）；8pt 栅格，卡片圆角 16px、Hero / 页头 22px。</li>
    </ol>
  </section>

  <div class="footer">
    <b>具知 Embodied Wiki · Figma SVG 组件清单 V1.0</b>
    <span>浅色唯一主题 · 卡片全渐变 · 标题单行 · 重点加粗与语义色区分</span>
    <span>来源：design/EmbodiedWiki-UI-Design.html</span>
  </div>
</div>

<script src="manifest.js"></script>
<script>
const M = window.FIGMA_MANIFEST;
let curGroup = "ALL", kw = "", limit = 9;
const totalKB = (M.items.reduce((a,i)=>a+i.svgBytes,0)/1024).toFixed(1);
document.getElementById("stats").innerHTML =
  [[M.items.length,"独立 SVG 文件"],[M.groups.length,"分层组件组"],[totalKB+" KB","矢量总体积"],["1440 / 768 / 390","三端断点"]]
  .map(([n,l])=>'<div class="stat"><b>'+n+'</b><span>'+l+'</span></div>').join("");

const pills = document.getElementById("pills");
pills.innerHTML = ['<button class="pill on" data-g="ALL">全部</button>']
  .concat(M.groups.map(g=>'<button class="pill" data-g="'+g.id+'">'+g.label+'</button>')).join("");
pills.addEventListener("click", e=>{
  const b=e.target.closest(".pill"); if(!b)return;
  curGroup=b.dataset.g; limit=9;
  pills.querySelectorAll(".pill").forEach(p=>p.classList.toggle("on",p===b));
  render();
});
document.getElementById("q").addEventListener("input", e=>{kw=e.target.value.trim().toLowerCase();limit=9;render();});
window.loadMore=function(){limit+=9;render();};

function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function render(){
  const host=document.getElementById("list"); let html="", shown=0;
  M.groups.forEach(g=>{
    if(curGroup!=="ALL" && curGroup!==g.id)return;
    const all=M.items.filter(i=>i.group===g.id && (!kw ||
      (i.id+" "+i.name+" "+i.file+" "+i.note).toLowerCase().includes(kw)));
    const list=all.slice(0,Math.max(0,limit-shown)); shown+=list.length;
    if(!list.length)return;
    html+='<div class="section"><span class="num">'+g.id.slice(0,2)+'</span><h2 class="nowrap">'+g.label+'</h2><span class="desc">'+g.desc+' · '+list.length+' 个</span></div><div class="grid">';
    list.forEach(i=>{
      const wide = i.w>=1000 || i.group==="Screens";
      html+='<div class="card'+(wide?' wide':'')+'">'
        +'<div class="thumb"><img src="svg/'+i.file+'" alt="'+esc(i.name)+'" loading="lazy"></div>'
        +'<div class="meta"><div class="mrow"><span class="code">'+i.id+'</span><span class="title">'+esc(i.name)+'</span><span class="filesize">'+i.w+' × '+i.h+'</span></div>'
        +'<div class="fname">svg/'+i.file+' · '+i.svgBytes+' B</div>'
        +'<div class="note">'+esc(i.note)+'</div>'
        +(i.effects?'<div class="effect">Figma 效果：'+esc(i.effects)+'</div>':'')
        +'<div class="acts"><a class="btn main" href="svg/'+i.file+'" download="'+i.file+'">下载 SVG</a>'
        +'<button class="btn" data-copy="'+i.file+'">复制 SVG 代码</button>'
        +'<button class="btn" onclick="zoom(this)" data-src="svg/'+i.file+'" data-title="'+esc(i.id+' '+i.name)+'">放大预览</button></div>'
        +'</div></div>';
    });
    html+='</div>';
  });
  const total=M.items.filter(i=>(curGroup==="ALL"||i.group===curGroup) && (!kw ||
      (i.id+" "+i.name+" "+i.file+" "+i.note).toLowerCase().includes(kw))).length;
  if(shown<total) html+='<div style="text-align:center;margin:26px 0"><button class="btn main" style="height:38px;padding:0 22px;font-size:13px" onclick="loadMore()">加载更多组件（已显示 '+shown+' / '+total+'）</button></div>';
  host.innerHTML=html||'<div class="empty">没有匹配的组件</div>';
}
document.getElementById("list").addEventListener("click",function(e){
  var b=e.target.closest("[data-copy]"); if(b) window.copySvg(b.dataset.copy);
});
window.copySvg=function(file){
  fetch("svg/"+file).then(r=>r.text()).then(t=>navigator.clipboard.writeText(t)
    .then(()=>alert("已复制 "+file+" 的 SVG 代码，可直接粘贴到 Figma 画布")))
    .catch(()=>alert("本地文件直接打开时浏览器可能限制读取，请进入 svg 文件夹手动打开文件"));
};
window.zoom=function(btn){
  const ov=document.createElement("div");
  ov.style.cssText="position:fixed;inset:0;z-index:999;background:rgba(22,29,46,.72);display:flex;align-items:center;justify-content:center;padding:32px;cursor:zoom-out";
  ov.innerHTML='<div style="background:#f7f9ff;border-radius:16px;padding:18px;max-width:94vw;max-height:92vh;display:flex;flex-direction:column;gap:10px;box-shadow:0 24px 60px rgba(0,0,0,.3)"><div style="font-weight:800;font-size:15px">'+btn.dataset.title+'</div><img src="'+btn.dataset.src+'" style="max-width:90vw;max-height:80vh;object-fit:contain"></div>';
  ov.onclick=()=>ov.remove(); document.body.appendChild(ov);
};
render();
</script>
</body>
</html>
`;

fs.writeFileSync(path.join(ROOT, "manifest.js"),
  "window.FIGMA_MANIFEST = " + JSON.stringify(manifest, null, 2) + ";\n", "utf8");
fs.writeFileSync(path.join(ROOT, "index.html"), html, "utf8");

console.log(`Generated ${items.length} SVG components in ${SVG_DIR}`);
console.log("Groups:", groups.map(g => `${g.id}=${items.filter(i => i.group === g.id).length}`).join(", "));
console.log("Total size:", (manifest.items.reduce((a, i) => a + i.svgBytes, 0) / 1024).toFixed(1), "KB");
