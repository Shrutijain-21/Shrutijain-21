// Draws one clickable card per project. Edit the list, then run: npm run build
// The links live in README.md, next to each card.
import { mkdirSync, writeFileSync } from "node:fs";
import { light, regular, text } from "./text.js";

const PROJECTS = [
  ["kirana-copilot", "Kirana Copilot", "Shops record credit by speaking Hindi, English or Hinglish", "Next.js, MongoDB, Gemini"],
  ["recall", "Recall", "A chat agent that remembers what you asked and when", "Next.js, AI SDK, SQLite"],
  ["github-analyzer", "GitHub Analyzer", "Scores any public repo out of 100 and shows what to fix next", "React, Express, GitHub API"],
];

const W = 880, H = 122;
mkdirSync("projects", { recursive: true });
PROJECTS.forEach(([file, name, what, tech], i) => {
  const path = (font, s, x, y, size, colour, anchor = "start") =>
    `<path d="${text(font, s, x, y, size, 0.3, anchor).join("")}" fill="${colour}"/>`;
  writeFileSync(`projects/${file}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img">
<title>${name}: ${what}. Built with ${tech}.</title>
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#111c2b"/><stop offset="1" stop-color="#080d15"/></linearGradient>
<linearGradient id="shine"><stop offset="0" stop-color="#ffcf8f" stop-opacity="0"/><stop offset=".5" stop-color="#ffcf8f" stop-opacity=".13"/><stop offset="1" stop-color="#ffcf8f" stop-opacity="0"/></linearGradient>
<clipPath id="card"><rect width="${W}" height="${H}" rx="12"/></clipPath></defs>
<style>
.in{animation:in .9s ease-out ${0.2 + i * 0.2}s backwards}
.shine{transform:translateX(-320px);animation:shine 9s ease-in-out ${1.5 + i * 0.5}s infinite}
.arrow{animation:arrow 3s ease-in-out infinite}
@keyframes in{from{opacity:0;transform:translateY(8px)}}
@keyframes shine{0%{transform:translateX(-320px)}35%,100%{transform:translateX(${W + 20}px)}}
@keyframes arrow{50%{transform:translateX(6px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<g clip-path="url(#card)"><rect width="${W}" height="${H}" fill="url(#bg)"/>
<rect class="shine" width="300" height="${H}" fill="url(#shine)"/></g>
<g class="in">${path(light, name, 56, 56, 34, "#fff3e2")}${path(regular, what, 56, 90, 19, "#d3c8bd")}${path(regular, tech, 786, 54, 17, "#ffcf8f", "end")}</g>
<path class="arrow" d="M806 48h18m-7-7l7 7-7 7" fill="none" stroke="#ffcf8f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
`);
});
console.log("project cards drawn");
