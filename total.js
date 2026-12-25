// Draws total.svg: how many of my pull requests were merged up to the end of 25 December 2026, India time.
import { writeFileSync } from "node:fs";
import { github, USER } from "./github.js";
import { light, regular, text } from "./text.js";

const W = 880, H = 120;
const UNTIL = "2026-12-25T23:59:59+05:30";
const label = "Till 25 December 2026";

const { search } = await github(`{search(type:ISSUE,first:0,query:"is:pr is:public is:merged author:${USER} -user:${USER} merged:<=${UNTIL}"){issueCount}}`);
const count = search.issueCount;
const words = count === 1 ? "pull request merged in total" : "pull requests merged in total";
const numberWidth = light.getAdvanceWidth(String(count), 56);

writeFileSync("total.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img">
<title>${count} ${words} (${label})</title>
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080d15"/><stop offset="1" stop-color="#111c2b"/></linearGradient></defs>
<style>
.in{animation:in .9s ease-out backwards}
@keyframes in{from{opacity:0;transform:translateY(8px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
<g class="in">
<path d="${text(light, count, 40, 80, 56, 0, "start").join("")}" fill="#ffcf8f"/>
<path d="${text(regular, words, 40 + numberWidth + 14, 78, 20, 0.2, "start").join("")}" fill="#d3c8bd"/>
<path d="${text(regular, label, W - 40, 78, 17, 0.2, "end").join("")}" fill="#b3aca6"/>
</g>
</svg>
`);
console.log("total.svg drawn:", count, words, label);
