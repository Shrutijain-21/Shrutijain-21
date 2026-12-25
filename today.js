// Draws today.svg: how many of my pull requests were merged today, India time.
import { writeFileSync } from "node:fs";
import { github, USER } from "./github.js";
import { light, regular, text } from "./text.js";

const W = 880, H = 120;
const now = new Date();
const date = now.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const label = now.toLocaleString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" });

const { search } = await github(`{search(type:ISSUE,first:0,query:"is:pr is:public is:merged author:${USER} -user:${USER} merged:>=${date}T00:00:00+05:30"){issueCount}}`);
const count = search.issueCount;
const words = count === 1 ? "pull request merged today" : "pull requests merged today";
const numberWidth = light.getAdvanceWidth(String(count), 56);

writeFileSync("today.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img">
<title>${count} ${words} (${label})</title>
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080d15"/><stop offset="1" stop-color="#111c2b"/></linearGradient></defs>
<style>
.in{animation:in .9s ease-out backwards}
.live{transform-box:fill-box;transform-origin:center;animation:live 2.4s ease-out infinite}
@keyframes in{from{opacity:0;transform:translateY(8px)}}
@keyframes live{from{opacity:.5;transform:scale(1)}to{opacity:0;transform:scale(3)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
<circle class="live" cx="56" cy="60" r="6" fill="#59d6d0"/>
<circle cx="56" cy="60" r="6" fill="#59d6d0"/>
<g class="in">
<path d="${text(light, count, 88, 80, 56, 0, "start").join("")}" fill="${count ? "#ffcf8f" : "#fff3e2"}"/>
<path d="${text(regular, words, 88 + numberWidth + 14, 78, 20, 0.2, "start").join("")}" fill="#d3c8bd"/>
<path d="${text(regular, label, W - 40, 78, 17, 0.2, "end").join("")}" fill="#b3aca6"/>
</g>
</svg>
`);
console.log("today.svg drawn:", count, words, label);
