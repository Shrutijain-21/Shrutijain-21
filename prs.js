// Draws prs.svg: a small, quiet box with how many of my pull requests were merged today (India time) and in total.
import { writeFileSync } from "node:fs";
import { github, USER } from "./github.js";
import { light, regular, text } from "./text.js";

const now = new Date();
const date = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const UNTIL = "2026-12-25T23:59:59+05:30";
const base = `is:pr is:public is:merged author:${USER} -user:${USER}`;

const { today, total } = await github(`{
  today:search(type:ISSUE,first:0,query:"${base} merged:>=${date}T00:00:00+05:30"){issueCount}
  total:search(type:ISSUE,first:0,query:"${base} merged:<=${UNTIL}"){issueCount}
}`);

// Lay the line out left to right: [dot] 0 merged today · 45 merged in total
const H = 48, PAD = 22, Y = 31;
const parts = [
  [light, today.issueCount, 22, 0, "#f5ede2"],
  [regular, "merged today", 14, 0.2, "#b3aca6"],
  [regular, "·", 14, 0, "#6f6a66"],
  [light, total.issueCount, 22, 0, "#f5ede2"],
  [regular, "merged in total", 14, 0.2, "#b3aca6"],
];
const width = (font, s, size, sp) => font.getAdvanceWidth(String(s), size) + sp * (String(s).length - 1);
let x = PAD + 14, paths = "";
parts.forEach(([font, s, size, sp, fill], i) => {
  paths += `<path d="${text(font, s, x, Y, size, sp, "start").join("")}" fill="${fill}"/>`;
  x += width(font, s, size, sp) + (i === 1 || i === 2 ? 10 : 7);
});
const W = Math.ceil(x - 7 + PAD);

writeFileSync("prs.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img">
<title>${today.issueCount} merged today, ${total.issueCount} merged in total</title>
<style>
.in{animation:in .9s ease-out backwards}
@keyframes in{from{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="10" fill="#0b121c" stroke="#1c2838"/>
<circle cx="${PAD + 3}" cy="${H / 2}" r="3" fill="#59d6d0" opacity=".7"/>
<g class="in">${paths}</g>
</svg>
`);
console.log("prs.svg drawn:", today.issueCount, "today,", total.issueCount, "in total");
