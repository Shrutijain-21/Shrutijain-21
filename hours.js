// Draws hours.svg: what time of day I commit, under a sky that runs from dawn to night.
import { writeFileSync } from "node:fs";
import { USER } from "./github.js";
import { light, n, regular, text } from "./text.js";

const OFFSET = 5.5; // India time
const FIRST = 5; // the panel starts at 5 am, so the night stays in one piece

// ---------- data ----------

const times = new Set(); // by timestamp, so copies of a commit in forks count once
for (let page = 1; page <= 10; page++) {
  const q = encodeURIComponent(`author:${USER} is:public`);
  const res = await fetch(`https://api.github.com/search/commits?q=${q}&per_page=100&page=${page}`, {
    headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "user-agent": "profile-readme" },
  });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}: ${await res.text()}`);
  const { items } = await res.json();
  items.forEach((i) => times.add(Date.parse(i.commit.author.date)));
  if (items.length < 100) break;
}
const hours = Array(24).fill(0);
for (const t of times) hours[new Date(t + OFFSET * 36e5).getUTCHours()]++;

// Busiest three hours in a row.
const three = (h) => hours[h] + hours[(h + 1) % 24] + hours[(h + 2) % 24];
const peak = hours.reduce((best, _, h) => (three(h) > three(best) ? h : best), 0);
const inPeak = (h) => (h - peak + 24) % 24 < 3;
const clock = (h) => (h % 24 === 0 ? "midnight" : h % 24 === 12 ? "noon" : `${h % 12} ${h % 24 < 12 ? "am" : "pm"}`);

// ---------- drawing ----------

const W = 880, H = 300, LEFT = 56, GROUND = 250, TALL = 118;
const STEP = (W - LEFT * 2) / 24, BAR = 20;
const at = (h) => LEFT + ((h - FIRST + 24) % 24) * STEP;

let seed = 9;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
let stars = "";
for (let i = 0; i < 46; i++) {
  stars += `<circle${i % 3 ? "" : ` class="star" style="animation-delay:-${n(rand() * 4)}s"`} cx="${n(600 + rand() * 275)}" cy="${n(rand() * 180)}" r="${n(0.5 + rand() * 0.7)}" opacity="${n(0.3 + rand() * 0.6)}"/>`;
}

const most = Math.max(...hours, 1);
let bars = "", axis = "";
for (let h = 0; h < 24; h++) {
  const x = at(h) + (STEP - BAR) / 2, tall = (hours[h] / most) * TALL;
  const delay = `style="animation-delay:${n(0.4 + ((h - FIRST + 24) % 24) * 0.07)}s"`;
  if (hours[h]) bars += `<path class="bar" ${delay} d="M${n(x)} ${GROUND}v-${n(tall - 3)}q0-3 3-3h${BAR - 6}q3 0 3 3V${GROUND}z" fill="${inPeak(h) ? "#ffcf8f" : "#8d8794"}"/>`;
  if (h % 6 === 0) axis += text(regular, clock(h), at(h) + STEP / 2, GROUND + 27, 15, 0.2).join("");
}

const title = `Busiest from ${clock(peak)} to ${clock(peak + 3)}`;
const note = `${times.size} public commits by hour, India time`;
const arc = `M-30 235C250 195 540 40 660 45S860 120 ${W + 30} 215`;

writeFileSync("hours.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img">
<title>When I code. ${title}. ${note}.</title>
<defs>
<linearGradient id="day"><stop offset="0" stop-color="#4a3440"/><stop offset=".1" stop-color="#35435a"/><stop offset=".3" stop-color="#2b4259"/><stop offset=".48" stop-color="#33415a"/><stop offset=".58" stop-color="#5a3b3c"/><stop offset=".68" stop-color="#1c2437"/><stop offset=".8" stop-color="#0a111c"/><stop offset="1" stop-color="#070c14"/></linearGradient>
<linearGradient id="shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070c14" stop-opacity=".62"/><stop offset="1" stop-color="#070c14" stop-opacity=".12"/></linearGradient>
<radialGradient id="sun"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".5"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>
<clipPath id="card"><rect width="${W}" height="${H}" rx="12"/></clipPath>
</defs>
<style>
.bar{transform-origin:0 ${GROUND}px;animation:grow .9s cubic-bezier(.2,.8,.3,1) backwards}
.in{animation:in .9s ease-out .2s backwards}
.star{animation:star 4s ease-in-out infinite}
.sun{offset-path:path("${arc}");offset-rotate:0deg;offset-distance:88%;animation:cross 26s linear infinite}
.day{opacity:0;animation:day 26s linear infinite}
@keyframes grow{from{transform:scaleY(0)}}
@keyframes in{from{opacity:0;transform:translateY(8px)}}
@keyframes star{50%{opacity:.1}}
@keyframes cross{from{offset-distance:0%}to{offset-distance:100%}}
@keyframes day{0%,54%{opacity:1}66%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<g clip-path="url(#card)">
<rect width="${W}" height="${H}" fill="url(#day)"/>
<rect width="${W}" height="${H}" fill="url(#shade)"/>
<g fill="#fff">${stars}</g>
<g class="sun"><circle r="11" fill="#e9edf3"/><circle cx="-4" cy="-2" r="2.4" fill="#c9d0da"/><circle cx="3" cy="4" r="1.8" fill="#c9d0da"/>
<g class="day"><circle r="40" fill="url(#sun)"/><circle r="13" fill="#ffd08a"/></g></g>
${bars}
<rect y="${GROUND}" width="${W}" height="${H - GROUND}" fill="#070c14"/>
<path d="M0 ${GROUND}H${W}" stroke="#ffcf8f" stroke-opacity=".35"/>
<path d="${axis}" fill="#c4bcb5"/>
<g class="in"><path d="${text(light, title, LEFT, 60, 32, 0.3, "start").join("")}" fill="#fff3e2"/>
<path d="${text(regular, note, LEFT, 88, 17, 0.2, "start").join("")}" fill="#d3c8bd"/></g>
</g>
</svg>
`);
console.log(`hours.svg drawn: ${title}, ${times.size} commits`);
