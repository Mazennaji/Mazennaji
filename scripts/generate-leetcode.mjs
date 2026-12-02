// scripts/generate-leetcode.mjs
// Generates an animated LeetCode card -> assets/leetcode.svg
// Run:  node scripts/generate-leetcode.mjs
// Env : LC_USER (default "MazenNaji")  — live data from LeetCode's public GraphQL API.
// If the API is unreachable, the last known numbers below are used so the build never breaks.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "assets");
mkdirSync(OUT, { recursive: true });

const USER = process.env.LC_USER || "MazenNaji";
const LOGO =
  "M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z";

// ───────────────────────── data ─────────────────────────
const FALLBACK = {
  rank: 228902,
  solved: { Easy: 147, Medium: 266, Hard: 78 },
  total: { Easy: 979, Medium: 2154, Hard: 996 },
  calendar: null, // {unixSeconds: count}
  streak: 0,
  activeDays: 0,
  live: false,
};

async function fetchLeetCode(user) {
  const query = `query($u:String!){
    allQuestionsCount{difficulty count}
    matchedUser(username:$u){
      profile{ranking}
      submitStatsGlobal{acSubmissionNum{difficulty count}}
      userCalendar{streak totalActiveDays submissionCalendar}
    }
  }`;
  const r = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json", Referer: "https://leetcode.com", "User-Agent": "Mozilla/5.0 (profile-readme)" },
    body: JSON.stringify({ query, variables: { u: user } }),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const { data } = await r.json();
  const m = data?.matchedUser;
  if (!m) throw new Error("user not found");
  const pick = (arr, d) => arr.find((x) => x.difficulty === d)?.count ?? 0;
  return {
    rank: m.profile.ranking,
    solved: {
      Easy: pick(m.submitStatsGlobal.acSubmissionNum, "Easy"),
      Medium: pick(m.submitStatsGlobal.acSubmissionNum, "Medium"),
      Hard: pick(m.submitStatsGlobal.acSubmissionNum, "Hard"),
    },
    total: { Easy: pick(data.allQuestionsCount, "Easy"), Medium: pick(data.allQuestionsCount, "Medium"), Hard: pick(data.allQuestionsCount, "Hard") },
    calendar: JSON.parse(m.userCalendar.submissionCalendar || "{}"),
    streak: m.userCalendar.streak,
    activeDays: m.userCalendar.totalActiveDays,
    live: true,
  };
}

let d = FALLBACK;
try {
  d = await fetchLeetCode(USER);
  console.log("✓ live LeetCode data");
} catch (e) {
  console.warn(`! LeetCode API unavailable (${e.message}), using fallback numbers`);
}

// ───────────────────────── heatmap grid (53 weeks, Sunday-first) ─────────────────────────
const WEEKS = 53;
const today = new Date();
const todayUTC = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
const DAY = 86400000;
const gridEnd = todayUTC + (6 - new Date(todayUTC).getUTCDay()) * DAY; // end of this week (Saturday)
const gridStart = gridEnd - (WEEKS * 7 - 1) * DAY;

const perDay = new Map();
if (d.calendar) for (const [ts, c] of Object.entries(d.calendar)) {
  const t = Number(ts) * 1000;
  const key = Math.floor(t / DAY) * DAY;
  perDay.set(key, (perDay.get(key) || 0) + c);
}
// deterministic placeholder pattern when offline (keeps the layout reviewable)
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const cells = [];
let totalSubs = 0, maxCount = 0;
for (let w = 0; w < WEEKS; w++) for (let dow = 0; dow < 7; dow++) {
  const t = gridStart + (w * 7 + dow) * DAY;
  let c = t > todayUTC ? -1 : perDay.get(t) || 0;
  if (!d.calendar && t <= todayUTC) c = rnd() > 0.72 ? Math.ceil(rnd() * 9) : 0;
  if (c > 0) { totalSubs += c; maxCount = Math.max(maxCount, c); }
  cells.push({ w, dow, c });
}
const level = (c) => (c <= 0 ? 0 : c >= maxCount * 0.75 ? 4 : c >= maxCount * 0.5 ? 3 : c >= maxCount * 0.25 ? 2 : 1);
const HEAT = ["#171a22", "#4a3210", "#8a5a0e", "#d4880f", "#ffa116"];

// ───────────────────────── layout ─────────────────────────
const W = 900, H = 500;
const FONT = "'Segoe UI','SF Pro Display',-apple-system,'Helvetica Neue',Arial,sans-serif";
const MONO = "'JetBrains Mono','SFMono-Regular',Consolas,'Liberation Mono',monospace";
const COLORS = { Easy: ["#4ade80", "#22c55e"], Medium: ["#ffd166", "#ffa116"], Hard: ["#ff7a7a", "#ef4444"] };
const solvedTotal = d.solved.Easy + d.solved.Medium + d.solved.Hard;

// donut (segments proportional to solved per difficulty)
const CX = 135, CY = 198, R = 62, SW = 14;
const C = 2 * Math.PI * R;
const GAP = 5;
let acc = 0;
const donut = ["Easy", "Medium", "Hard"].map((k, i) => {
  const frac = d.solved[k] / solvedTotal;
  const len = Math.max(frac * C - GAP, 1);
  const rot = -90 + (acc / C) * 360 + (GAP / 2 / C) * 360;
  acc += frac * C;
  return `<circle class="seg" cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="url(#g${k})" stroke-width="${SW}" stroke-linecap="round"
    stroke-dasharray="${len.toFixed(2)} ${C.toFixed(2)}" stroke-dashoffset="0" transform="rotate(${rot.toFixed(2)} ${CX} ${CY})" style="--len:${len.toFixed(2)};animation-delay:${(0.3 + i * 0.35).toFixed(2)}s"/>`;
}).join("\n    ");

// difficulty bars
const BX = 262, BW = 590;
const bars = ["Easy", "Medium", "Hard"].map((k, i) => {
  const y = 128 + i * 50;
  const pct = d.solved[k] / d.total[k];
  const fw = Math.max(pct * BW, 6);
  return `<g>
      <circle cx="${BX + 5}" cy="${y - 5}" r="4" fill="${COLORS[k][1]}"/>
      <text x="${BX + 18}" y="${y}" class="dl">${k}</text>
      <text x="${BX + BW}" y="${y}" text-anchor="end" class="dv" fill="#6b7280">/ ${d.total[k]}</text>
      <text x="${BX + BW - (String(d.total[k]).length + 2) * 8.5}" y="${y}" text-anchor="end" class="dv" fill="#f3f4f6" font-weight="700">${d.solved[k]}</text>
      <rect x="${BX}" y="${y + 12}" width="${BW}" height="8" rx="4" fill="#1b1f2a"/>
      <rect class="bar" x="${BX}" y="${y + 12}" width="${fw.toFixed(1)}" height="8" rx="4" fill="url(#g${k})" style="animation-delay:${(0.5 + i * 0.2).toFixed(2)}s"/>
    </g>`;
}).join("\n    ");

// heatmap
const GX = 28, GY = 336, PITCH = 16, CELL = 13;
const heat = cells.map(({ w, dow, c }) => {
  if (c < 0) return "";
  const l = level(c);
  return `<rect class="hc" x="${GX + w * PITCH}" y="${GY + dow * PITCH}" width="${CELL}" height="${CELL}" rx="3.5" fill="${HEAT[l]}" style="animation-delay:${(0.9 + w * 0.018).toFixed(3)}s"/>`;
}).join("");
const GRIDW = WEEKS * PITCH - (PITCH - CELL);

const legend = HEAT.map((c, i) => `<rect x="${GX + 38 + i * 18}" y="469" width="13" height="13" rx="3.5" fill="${c}"/>`).join("");
const fmt = (n) => Number(n).toLocaleString("en-US");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="LeetCode stats for ${USER}: ${solvedTotal} problems solved">
  <title>LeetCode · ${USER} · ${solvedTotal} solved</title>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121826"/><stop offset="1" stop-color="#090c14"/></linearGradient>
    <linearGradient id="bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffa116" stop-opacity=".7"/><stop offset=".45" stop-color="#ffa116" stop-opacity=".1"/><stop offset="1" stop-color="#ffa116" stop-opacity=".45"/></linearGradient>
    <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="gEasy" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${COLORS.Easy[0]}"/><stop offset="1" stop-color="${COLORS.Easy[1]}"/></linearGradient>
    <linearGradient id="gMedium" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${COLORS.Medium[0]}"/><stop offset="1" stop-color="${COLORS.Medium[1]}"/></linearGradient>
    <linearGradient id="gHard" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${COLORS.Hard[0]}"/><stop offset="1" stop-color="${COLORS.Hard[1]}"/></linearGradient>
    <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
    <clipPath id="gridclip"><rect x="${GX}" y="${GY}" width="${GRIDW}" height="${7 * PITCH - 3}"/></clipPath>
  </defs>
  <style>
    text{font-family:${FONT}}
    .card{animation:enter .8s cubic-bezier(.2,.8,.2,1) both}
    .halo{animation:breathe 5s ease-in-out infinite}
    .seg{animation:draw 1.1s cubic-bezier(.3,.7,.2,1) both}
    .bar{transform-box:fill-box;transform-origin:left center;animation:grow 1.1s cubic-bezier(.3,.7,.2,1) both}
    .hc{animation:pop .5s ease-out both}
    .sweep{animation:slide 7s cubic-bezier(.4,0,.2,1) 3s infinite both}
    .ring{transform-box:fill-box;transform-origin:center;animation:ping 2.6s ease-out infinite}
    .num{font-family:${MONO};font-weight:800;font-size:38px;fill:#f9fafb;animation:fade .8s ease-out .9s both}
    .cap{font-size:10px;font-weight:700;letter-spacing:.2em;fill:#7c8599}
    .user{font-size:24px;font-weight:800;fill:#f9fafb;letter-spacing:-.01em}
    .sub{font-size:11px;font-weight:600;letter-spacing:.16em;fill:#7c8599}
    .rank{font-family:${MONO};font-size:22px;font-weight:800;fill:#ffa116}
    .dl{font-size:14px;font-weight:600;fill:#cbd2e0}
    .dv{font-family:${MONO};font-size:14px}
    .meta{font-size:12px;font-weight:600;fill:#8a93a6}
        @keyframes enter{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
    @keyframes breathe{0%,100%{opacity:.10}50%{opacity:.22}}
    @keyframes draw{from{stroke-dashoffset:var(--len)}to{stroke-dashoffset:0}}
    @keyframes grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
    @keyframes pop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:scale(1)}}
    @keyframes slide{0%{transform:translateX(-160px)}30%{transform:translateX(${GRIDW + 160}px)}100%{transform:translateX(${GRIDW + 160}px)}}
    @keyframes ping{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.9);opacity:0}}
    @keyframes fade{from{opacity:0}to{opacity:1}}
    .hc{transform-box:fill-box;transform-origin:center}
    @media (prefers-reduced-motion:reduce){.card,.halo,.seg,.bar,.hc,.sweep,.ring,.num{animation:none}.seg{stroke-dashoffset:0}}
  </style>

  <g class="card">
    <rect class="halo" x="20" y="20" width="${W - 40}" height="${H - 40}" rx="24" fill="#ffa116" filter="url(#blur)" opacity=".14"/>
    <rect width="${W}" height="${H}" rx="22" fill="url(#bg)"/>
    <rect width="${W}" height="${H / 2.4}" rx="22" fill="url(#gloss)"/>
    <rect x=".7" y=".7" width="${W - 1.4}" height="${H - 1.4}" rx="21.3" fill="none" stroke="url(#bd)" stroke-width="1.4"/>

    <!-- header -->
    <rect class="ring" x="28" y="26" width="48" height="48" rx="14" fill="none" stroke="#ffa116" stroke-width="1.5"/>
    <rect x="28" y="26" width="48" height="48" rx="14" fill="#1a1510"/>
    <g transform="translate(40 38) scale(1)"><path d="${LOGO}" fill="#ffa116" transform="scale(1)"/></g>
    <text class="user" x="92" y="49">${USER}</text>
    <text class="sub" x="92" y="67">LEETCODE · GLOBAL PROFILE</text>
    <text class="cap" x="${W - 28}" y="42" text-anchor="end">GLOBAL RANK</text>
    <text class="rank" x="${W - 28}" y="68" text-anchor="end">#${fmt(d.rank)}</text>
    <rect x="28" y="92" width="${W - 56}" height="1" fill="#ffffff" opacity=".07"/>

    <!-- donut -->
    <circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#1b1f2a" stroke-width="${SW}"/>
    ${donut}
    <text class="num" x="${CX}" y="${CY + 10}" text-anchor="middle">${solvedTotal}</text>
    <text class="cap" x="${CX}" y="${CY + 30}" text-anchor="middle">SOLVED</text>

    <!-- bars -->
    ${bars}

    <rect x="28" y="296" width="${W - 56}" height="1" fill="#ffffff" opacity=".07"/>

    <!-- heatmap -->
    <text class="cap" x="28" y="321">SUBMISSION ACTIVITY · LAST 52 WEEKS</text>
    ${heat}
    <g clip-path="url(#gridclip)"><rect class="sweep" x="${GX}" y="${GY}" width="120" height="${7 * PITCH}" fill="url(#sweep)"/></g>

    <!-- footer -->
    <text class="meta" x="28" y="480">Less</text>
    ${legend}
    <text class="meta" x="${GX + 38 + 5 * 18 + 6}" y="480">More</text>
    <text class="meta" x="${W - 28}" y="480" text-anchor="end">${fmt(totalSubs)} submissions  ·  ${fmt(d.activeDays || cells.filter((x) => x.c > 0).length)} active days  ·  ${d.streak || 0} day streak</text>
  </g>
</svg>
`;

writeFileSync(join(OUT, "leetcode.svg"), svg);
console.log(`✓ assets/leetcode.svg (${solvedTotal} solved, rank #${d.rank}${d.live ? ", live" : ", fallback"})`);