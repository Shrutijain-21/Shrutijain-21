// Draws merged.svg: my latest merged pull requests as a git branch.
import { writeFileSync } from "node:fs";
import { latestMerged } from "./github.js";
import { light, n, regular, text } from "./text.js";

const W = 880, ROW = 74, TOP = 50, LINE = 66, TEXT = 104, ROOM = 600;
const prs = await latestMerged(3);
const H = TOP + ROW * (prs.length - 1) + 62;

// "fix(blocks): define each block once (#12)" becomes "Define each block once"
function tidy(title) {
  let s = title.replace(/^[^\x20-\x7e]+\s*/, "").replace(/^\w+(\([^)]*\))?!?:\s*/, "")
    .replace(/\s*\((#\d+(, )?)+\)/g, "").replace(/[^\x20-\x7e]/g, "").trim();
  s = s[0].toUpperCase() + s.slice(1);
  while (light.getAdvanceWidth(s, 24) + s.length * 0.2 > ROOM) s = s.replace(/(\.\.\.)?$/, "").replace(/\s*\S+$/, "") + "...";
  return s;
}
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const day = (d) => d.toLocaleString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

let rows = "", branches = "";
const titles = prs.map((p) => tidy(p.title));
prs.forEach((p, i) => {
  const y = TOP + i * ROW, delay = `style="animation-delay:${n(0.5 + i * 0.35)}s"`;
  branches += `<path class="branch" pathLength="1" ${delay} d="M${LINE - 26} ${y + 40}C${LINE - 26} ${y + 18} ${LINE} ${y + 24} ${LINE} ${y}"/>`;
  rows += `<g class="in" ${delay}><circle class="node" style="animation-delay:${n(i * -1.2)}s" cx="${LINE}" cy="${y}" r="10" fill="#ffcf8f" opacity=".22"/><circle cx="${LINE}" cy="${y}" r="5" fill="#ffcf8f"/>` +
    `<path d="${text(light, titles[i], TEXT, y + 4, 24, 0.2, "start").join("")}" fill="#fff3e2"/>` +
    `<path d="${text(regular, p.project, TEXT, y + 30, 17, 0.2, "start").join("")}" fill="#ffcf8f"/>` +
    `<path d="${text(regular, day(p.date), W - 56, y + 4, 17, 0.2, "end").join("")}" fill="#c4bcb5"/></g>`;
});

writeFileSync("merged.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img">
<title>Latest merged: ${escape(prs.map((p, i) => `${titles[i]} (${p.project}, ${day(p.date)})`).join("; "))}</title>
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080d15"/><stop offset="1" stop-color="#111c2b"/></linearGradient></defs>
<style>
.in{animation:in .9s ease-out backwards}
.branch{fill:none;stroke:#59d6d0;stroke-opacity:.7;stroke-width:1.6;stroke-dasharray:1;animation:draw 1s ease-out backwards}
.node{transform-box:fill-box;transform-origin:center;animation:node 3.6s ease-in-out infinite}
.pulse{opacity:0;animation:pulse 5s ease-in-out 2s infinite}
@keyframes in{from{opacity:0;transform:translateY(8px)}}
@keyframes draw{from{stroke-dashoffset:1}}
@keyframes node{50%{transform:scale(1.5)}}
@keyframes pulse{0%{opacity:0;transform:translateY(${H}px)}10%,70%{opacity:1}80%,100%{opacity:0;transform:none}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
<path d="M${LINE} 0V${H}" stroke="#ffcf8f" stroke-opacity=".45" stroke-width="1.6"/>
${branches}
<circle class="pulse" cx="${LINE}" r="3" fill="#fff3e2"/>
${rows}
</svg>
`);
console.log("merged.svg drawn:", titles.join(" | "));
