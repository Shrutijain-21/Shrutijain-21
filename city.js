// Draws city.svg, the animated skyline on my profile.
// The towers are the projects I'm contributing to now, read live from GitHub.
import { readFileSync, writeFileSync } from "node:fs";
import { currentProjects } from "./github.js";
import { light, n, regular, text } from "./text.js";

const NAME = "SHRUTI JAIN";
const ROLE = "Full stack developer and open source contributor";
const projects = await currentProjects();
// The most recent one gets the tallest tower, in the middle.
const CURRENT = [projects[1], projects[0], projects[2]].map((p) => p?.name);

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const W = 880, H = 500, SHORE = 392;

let seed = 77; // fixed, so the skyline is the same on every build
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const between = (a, b) => a + rand() * (b - a);

// ---------- skyline ----------

// A building outline with optional stepped top and spire.
function building(x, w, h, steps = 0, spire = 0) {
  const top = SHORE - h, inset = w * 0.13, rise = h * 0.07;
  let left = "", right = "";
  for (let i = 0; i < steps; i++) { left += `v-${n(rise)}h${n(inset)}`; right = `h${n(inset)}v${n(rise)}` + right; }
  const flat = w - inset * steps * 2, body = h - rise * steps;
  const tip = spire ? `h${n(flat / 2 - 1)}l1-${spire}l1 ${spire}h${n(flat / 2 - 1)}` : `h${n(flat)}`;
  return { d: `M${n(x)} ${SHORE}v-${n(body)}${left}${tip}${right}V${SHORE}z`, top };
}

function layer(min, max, wMin, wMax) {
  let d = "";
  for (let x = -20; x < W + 20; ) {
    const w = between(wMin, wMax);
    d += building(x, w, between(min, max), rand() < 0.3 ? 1 : 0, rand() < 0.12 ? 22 : 0).d;
    x += w + between(-2, 5);
  }
  return d;
}

// Small windows, grouped so a few groups can slowly switch on and off.
const groups = Array.from({ length: 6 }, () => "");
function windows(x, w, h, density, hidden = () => false) {
  const cols = Math.floor((w - 8) / 5), x0 = x + (w - cols * 5 + 2.4) / 2;
  for (let y = SHORE - h + 9; y < SHORE - 12; y += 7) {
    const floor = rand() < 0.12 ? 0.85 : density; // some floors are working late
    for (let c = 0; c < cols; c++) {
      if (rand() < floor && !hidden(x0 + c * 5)) groups[Math.floor(rand() * 6)] += `M${n(x0 + c * 5)} ${n(y)}h2.6v3.4h-2.6z`;
    }
  }
}

const far = layer(70, 150, 24, 52), middle = layer(45, 112, 28, 58);

const spots = [170, 440, 710], heights = [134, 160, 120];
let near = "";
for (let x = -12; x < W; ) {
  const w = between(34, 58), h = between(34, 84);
  near += building(x, w, h).d;
  windows(x, w, h, 0.2, (wx) => spots.some((cx) => Math.abs(wx - cx) < 37)); // not in front of a tower
  x += w + between(1, 6);
}
let towers = "", edges = "", signs = "";
CURRENT.forEach((name, i) => {
  if (!name) return;
  const w = [58, 66, 60][i], h = heights[i], cx = spots[i], x = cx - w / 2;
  const { d, top } = building(x, w, h, 2, 0);
  towers += `<path d="${d}"/>`;
  windows(x, w, h * 0.84, 0.42);
  const inset = w * 0.26;
  edges += `M${n(x + inset)} ${n(top)}H${n(x + w - inset)}`;
  signs += `<g class="sign" style="animation-delay:${n(3.2 + i * 0.5)}s"><path d="M${cx} ${n(top)}v-16" stroke="#ffcf8f" stroke-width="1"/>` +
    `<circle class="pulse" style="animation-delay:-${i}s" cx="${cx}" cy="${n(top - 17)}" r="2.4" fill="#ffe3b8"/>` +
    `<path d="${text(regular, name, cx, top - 29, 18, 0.5).join("")}" fill="#f5ede2"/></g>`;
});
const lit = groups.map((d, i) => `<path d="${d}"${i < 3 ? ` class="rooms" style="animation-delay:-${i * 5}s"` : ""}/>`).join("");

let stars = "";
for (let i = 0; i < 45; i++) stars += `<circle cx="${n(rand() * W)}" cy="${n(rand() * 190)}" r="${n(between(0.4, 0.9))}" opacity="${n(between(0.2, 0.7))}"/>`;

// ---------- traffic: long-exposure light trails along the shore ----------

const trail = (y, colour, dash, time, dir) =>
  `<path class="trail" style="--to:${dir * 600}px;animation-duration:${time}s" d="M-10 ${y}H${W + 10}" stroke="${colour}" stroke-dasharray="${dash}"/>`;
const traffic = trail(SHORE - 5, "#ffd9a0", "90 60 30 120 140 160", 9, -1) + trail(SHORE - 2, "#ff5a3c", "60 110 120 90 40 180", 11, 1);

let ripples = "";
for (let i = 0; i < 26; i++) {
  const y = SHORE + 8 + i * 4;
  ripples += `<path class="ripple" style="animation-delay:-${n(rand() * 6)}s" d="M${n(rand() * W * 0.8)} ${y}h${n(between(60, 240))}" />`;
}

// ---------- name ----------

const letters = text(light, NAME, W / 2, 102, 74, 17);
const name = letters.map((d, i) => `<path class="draw" pathLength="1" style="animation-delay:${n(0.3 + i * 0.14)}s" d="${d}"/>`).join("");

writeFileSync("city.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img">
<title>Shruti Jain, ${ROLE.toLowerCase()}. Currently contributing to ${escape(projects.map((p) => p.name).join(", "))}.</title>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060a12"/><stop offset=".5" stop-color="#101b2b"/><stop offset=".8" stop-color="#34394a"/><stop offset="1" stop-color="#a0664a"/></linearGradient>
<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8775a" stop-opacity="0"/><stop offset="1" stop-color="#b8775a" stop-opacity=".34"/></linearGradient>
<linearGradient id="tower" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b2838"/><stop offset=".55" stop-color="#101a27"/><stop offset="1" stop-color="#0a111b"/></linearGradient>
<linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070c14" stop-opacity=".25"/><stop offset="1" stop-color="#070c14" stop-opacity=".96"/></linearGradient>
<radialGradient id="fog"><stop offset="0" stop-color="#c9a08a" stop-opacity=".2"/><stop offset="1" stop-color="#c9a08a" stop-opacity="0"/></radialGradient>
<filter id="glow" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="trailglow" filterUnits="userSpaceOnUse" x="0" y="${SHORE - 25}" width="${W}" height="50"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="water" x="0" y="0" width="100%" height="100%"><feGaussianBlur stdDeviation="1.2 5"/></filter>
<clipPath id="card"><rect width="${W}" height="${H}" rx="12"/></clipPath>
<clipPath id="river"><rect y="${SHORE}" width="${W}" height="${H - SHORE}"/></clipPath>
</defs>
<style>
.draw{fill:#fff3e2;stroke:#ffe0b5;stroke-width:1.1;stroke-dasharray:1;animation:draw 2.6s ease-in-out backwards}
.after{animation:show 1.6s ease-out 2.6s backwards}
.sign{animation:rise 1s ease-out backwards}
.pulse{animation:pulse 3s ease-in-out infinite}
.rooms{animation:rooms 15s ease-in-out infinite}
.trail{fill:none;stroke-width:1.6;stroke-linecap:round;animation:flow 9s linear infinite}
.ripple{stroke:#ffd9ae;stroke-width:.7;opacity:.1;animation:ripple 6s ease-in-out infinite}
.fog1{animation:drift 38s ease-in-out infinite alternate}
.fog2{animation:drift 52s ease-in-out infinite alternate-reverse}
.plane{animation:fly 46s linear 4s infinite backwards}
.strobe{animation:strobe 1.4s linear infinite}
@keyframes draw{0%{stroke-dashoffset:1;fill-opacity:0}65%{stroke-dashoffset:0;fill-opacity:0}100%{stroke-dashoffset:0;fill-opacity:1}}
@keyframes show{from{opacity:0}}
@keyframes rise{from{opacity:0;transform:translateY(8px)}}
@keyframes pulse{50%{opacity:.25}}
@keyframes rooms{0%,55%,100%{opacity:1}70%,85%{opacity:.15}}
@keyframes flow{to{stroke-dashoffset:var(--to)}}
@keyframes ripple{50%{opacity:.3;transform:translateX(26px)}}
@keyframes drift{from{transform:translateX(-130px)}to{transform:translateX(130px)}}
@keyframes fly{from{transform:translate(-30px,40px)}to{transform:translate(${W + 30}px,-20px)}}
@keyframes strobe{0%,80%{opacity:.35}86%,92%{opacity:1}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<g clip-path="url(#card)">
<rect width="${W}" height="${SHORE}" fill="url(#sky)"/>
<g fill="#fff">${stars}</g>
<g class="plane"><circle class="strobe" cy="175" r="1.5" fill="#fff"/></g>
<g id="city">
<path d="${far}" fill="#2b3444"/>
<rect y="230" width="${W}" height="${SHORE - 230}" fill="url(#haze)"/>
<path d="${middle}" fill="#1a2433"/>
<g class="fog1"><ellipse cx="250" cy="335" rx="420" ry="52" fill="url(#fog)"/></g>
<g class="fog2"><ellipse cx="680" cy="310" rx="380" ry="44" fill="url(#fog)"/></g>
<path d="${near}" fill="#0c1420"/>
<g fill="url(#tower)">${towers}</g>
<path d="${edges}" stroke="#ffcf8f" stroke-width="1.5"/>
<g fill="#ffcb86">${lit}</g>
</g>
<g class="after" filter="url(#glow)" opacity=".5"><path d="${letters.join("")}" fill="#ff9d52" stroke="#ff9d52" stroke-width="4"/></g>
<g>${name}</g>
<path class="after" d="${text(regular, ROLE, W / 2, 142, 20, 1).join("")}" fill="#d3c8bd"/>
${signs}
<rect y="${SHORE}" width="${W}" height="${H - SHORE}" fill="#0a1019"/>
<g clip-path="url(#river)"><use href="#city" transform="translate(0 ${n(SHORE * 1.62)}) scale(1 -.62)" filter="url(#water)"/></g>
<rect y="${SHORE}" width="${W}" height="${H - SHORE}" fill="url(#deep)"/>
${ripples}
<rect y="${SHORE - 9}" width="${W}" height="10" fill="#080d15"/>
<g filter="url(#trailglow)">${traffic}</g>${traffic}
</g>
</svg>
`);
// Keep the line in the README in step with the towers.
const links = projects.map((p) => `[${p.name}](${p.url})`);
const list = links.length > 1 ? `${links.slice(0, -1).join(", ")} and ${links.at(-1)}` : links.join("");
const readme = readFileSync("README.md", "utf8");
writeFileSync("README.md", readme.replace(/(<!-- now -->)[\s\S]*?(<!-- \/now -->)/, (_, a, b) => `${a}\n\nCurrently contributing to ${list}.\n\n${b}`));
console.log("city.svg drawn:", projects.map((p) => p.name).join(", "));
