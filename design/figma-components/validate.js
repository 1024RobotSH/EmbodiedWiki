/* 校验生成的 SVG 是否为纯矢量且 Figma 兼容 */
"use strict";
const fs = require("fs");
const path = require("path");
const dir = path.join(__dirname, "svg");
const files = fs.readdirSync(dir).filter(f => f.endsWith(".svg"));
const bad = [];
for (const f of files) {
  const s = fs.readFileSync(path.join(dir, f), "utf8");
  if (!s.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')) bad.push(f + ": header");
  if (/<filter|<foreignObject|<style\b|class=|marker-end|xlink:href/.test(s)) bad.push(f + ": unsupported feature");
  const ids = new Set([...s.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
  for (const m of s.matchAll(/url\(#([^)]+)\)/g)) {
    if (!ids.has(m[1])) bad.push(f + ": missing def " + m[1]);
  }
}
console.log("SVG files:", files.length, "| issues:", bad.length ? "\n" + bad.join("\n") : "none");
if (bad.length) process.exitCode = 1;
