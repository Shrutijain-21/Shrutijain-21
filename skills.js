// Draws skills.svg. Edit the list, then run: npm run build
import { writeFileSync } from "node:fs";
import { light, n, regular, text } from "./text.js";

const SKILLS = {
  Languages: ["JavaScript", "TypeScript", "Python"],
  Frontend: ["React", "Next.js", "Tailwind CSS"],
  Backend: ["Node.js", "Express", "Socket.IO"],
  Databases: ["MongoDB", "SQLite"],
};

const W = 880, H = 226, LEFT = 56, COL = 200;
let body = "";
Object.entries(SKILLS).forEach(([group, items], c) => {
  const x = LEFT + c * COL, t = 0.3 + c * 0.25;
  body += `<path class="in" style="animation-delay:${n(t)}s" d="${text(regular, group, x, 52, 18, 0.5, "start").join("")}" fill="#ffcf8f"/>`;
  body += `<path class="line" pathLength="1" style="animation-delay:${n(t)}s" d="M${x} 68h160"/>`;
  body += `<circle class="spark" style="animation-delay:${n(3 + c * 1.1)}s" cx="${x}" cy="68" r="2.2" fill="#fff3e2"/>`;
  items.forEach((name, i) => {
    body += `<path class="in" style="animation-delay:${n(t + 0.3 + i * 0.15)}s" d="${text(light, name, x, 106 + i * 38, 26, 0.3, "start").join("")}" fill="#f5ede2"/>`;
  });
});

writeFileSync("skills.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img">
<title>Skills: ${Object.values(SKILLS).flat().join(", ")}</title>
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080d15"/><stop offset="1" stop-color="#111c2b"/></linearGradient></defs>
<style>
.in{animation:in .9s ease-out backwards}
.line{stroke:#ffcf8f;stroke-opacity:.45;stroke-dasharray:1;animation:line 1.2s ease-out backwards}
.spark{opacity:0;animation:spark 7s ease-in-out infinite}
@keyframes in{from{opacity:0;transform:translateY(8px)}}
@keyframes line{from{stroke-dashoffset:1}}
@keyframes spark{0%{opacity:0;transform:none}5%{opacity:1}24%{opacity:1}30%,100%{opacity:0;transform:translateX(160px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
${body}
</svg>
`);
console.log("skills.svg drawn");
