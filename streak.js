// Draws streak.svg from my GitHub contribution calendar.
// Needs GITHUB_TOKEN. The GitHub Action runs this a few times a day.
import { writeFileSync } from "node:fs";
import { github, USER } from "./github.js";
import { light, n, regular, text } from "./text.js";

// ---------- data: every day since the account was made ----------

const { user: { createdAt } } = await github(`{user(login:"${USER}"){createdAt}}`);
const count = new Map();
const now = new Date();
for (let from = new Date(createdAt); from < now; ) {
  const to = new Date(Math.min(+from + 364 * 864e5, +now));
  const { user } = await github(`{user(login:"${USER}"){contributionsCollection(from:"${from.toISOString()}",to:"${to.toISOString()}"){contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`);
  for (const w of user.contributionsCollection.contributionCalendar.weeks) {
    for (const d of w.contributionDays) count.set(d.date, Math.max(count.get(d.date) ?? 0, d.contributionCount));
  }
  from = new Date(+to + 1);
}
const days = [...count].sort(([a], [b]) => a.localeCompare(b)).map(([date, c]) => ({ date, c }));

let run = 0, longest = 0;
for (const d of days) longest = Math.max(longest, (run = d.c ? run + 1 : 0));
// Today isn't over, so an empty today doesn't break the streak.
const upTo = days.at(-1).c ? days : days.slice(0, -1);
let current = 0;
while (current < upTo.length && upTo.at(-1 - current).c) current++;
const live = new Set(upTo.slice(upTo.length - current).map((d) => d.date));

// ---------- drawing ----------

const W = 880, H = 300, LEFT = 56, STEP = 14.6, CELL = 11, TOP = 152;
const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();
const shown = days.slice(-(52 * 7 + weekday(days.at(-1).date) + 1)); // 53 columns, Sunday first
const total = shown.reduce((s, d) => s + d.c, 0);

// One hue, dark to light: more contributions, brighter window.
const LEVELS = ["#172332", "#6b4a2c", "#a8743d", "#e0a35a", "#ffe0ad"];
const level = (c) => (c === 0 ? 0 : c <= 1 ? 1 : c <= 3 ? 2 : c <= 6 ? 3 : 4);

let cells = "", months = "", lastMonth = "", lastX = -99;
shown.forEach((d, i) => {
  const col = Math.floor(i / 7), x = n(LEFT + col * STEP), y = n(TOP + (i % 7) * STEP);
  const on = d.c ? ` class="lit" style="animation-delay:${n(0.6 + col * 0.045)}s"` : "";
  cells += `<rect x="${x}" y="${y}" width="${CELL}" height="${CELL}" rx="2" fill="${LEVELS[level(d.c)]}"${on}/>`;
  if (live.has(d.date)) cells += `<rect class="live" x="${x - 1.5}" y="${y - 1.5}" width="${CELL + 3}" height="${CELL + 3}" rx="3" fill="none" stroke="#fff3e2" stroke-width="1.3"/>`;
  const month = new Date(`${d.date}T00:00:00Z`).toLocaleString("en", { month: "short", timeZone: "UTC" });
  if (i % 7 === 0 && month !== lastMonth) {
    if (x - lastX > 34 && x < W - LEFT - 20) { months += text(regular, month, x, TOP - 9, 14, 0.2, "start").join(""); lastX = x; }
    lastMonth = month;
  }
});

const unit = (k) => (k === 1 ? "day" : "days");
const stat = (x, value, after, label, delay, colour) =>
  `<g class="in" style="animation-delay:${delay}s"><path d="${text(light, value, x, 72, 52, 0, "start").join("")}" fill="${colour}"/>` +
  `<path d="${text(regular, after, x + light.getAdvanceWidth(String(value), 52) + 9, 72, 19, 0.2, "start").join("")}" fill="#d3c8bd"/>` +
  `<path d="${text(regular, label, x, 102, 17, 0.2, "start").join("")}" fill="#b3aca6"/></g>`;
const stats = stat(LEFT, current, unit(current), "Current streak", 0.2, "#ffcf8f") +
  stat(LEFT + 260, longest, unit(longest), "Longest streak", 0.4, "#f5ede2") +
  stat(LEFT + 520, total, "contributions", "Last 12 months", 0.6, "#f5ede2");

const ky = TOP + 7 * STEP + 14, kx = W - LEFT - 5 * STEP - 36;
const key = `<path d="${text(regular, "Less", kx - 8, ky + 10, 14, 0.2, "end").join("")}${text(regular, "More", kx + 5 * STEP + 5, ky + 10, 14, 0.2, "start").join("")}" fill="#b3aca6"/>` +
  LEVELS.map((c, i) => `<rect x="${n(kx + i * STEP)}" y="${n(ky)}" width="${CELL}" height="${CELL}" rx="2" fill="${c}"/>`).join("");

writeFileSync("streak.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img">
<title>Current streak ${current} ${unit(current)}, longest streak ${longest} ${unit(longest)}, ${total} contributions in the last 12 months</title>
<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080d15"/><stop offset="1" stop-color="#111c2b"/></linearGradient></defs>
<style>
.in{animation:in .9s ease-out backwards}
.lit{animation:lit .7s ease-out backwards}
.live{animation:live 2.4s ease-in-out infinite}
@keyframes in{from{opacity:0;transform:translateY(8px)}}
@keyframes lit{from{fill:#172332}40%{fill:#fff3e2}}
@keyframes live{50%{opacity:.2}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect width="${W}" height="${H}" rx="12" fill="url(#bg)"/>
${stats}
<path d="${months}" fill="#b3aca6"/>
${cells}
${key}
</svg>
`);
console.log(`streak.svg drawn: current ${current}, longest ${longest}, ${total} in the last 12 months`);
