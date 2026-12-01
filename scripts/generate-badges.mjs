import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "assets", "badges");
mkdirSync(OUT, { recursive: true });

// ───────────────────────── real brand logos (Simple Icons, 24x24) ─────────────────────────
const ICONS = {siVercel:"M24 22.525H0l12-21.05 12 21.05z",siLinkedin:"M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",siGmail:"M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z",siLeetcode:"M13.483 0a1.374 1.374 0 0 0-.961.438L7.116 6.226l-3.854 4.126a5.266 5.266 0 0 0-1.209 2.104 5.35 5.35 0 0 0-.125.513 5.527 5.527 0 0 0 .062 2.362 5.83 5.83 0 0 0 .349 1.017 5.938 5.938 0 0 0 1.271 1.818l4.277 4.193.039.038c2.248 2.165 5.852 2.133 8.063-.074l2.396-2.392c.54-.54.54-1.414.003-1.955a1.378 1.378 0 0 0-1.951-.003l-2.396 2.392a3.021 3.021 0 0 1-4.205.038l-.02-.019-4.276-4.193c-.652-.64-.972-1.469-.948-2.263a2.68 2.68 0 0 1 .066-.523 2.545 2.545 0 0 1 .619-1.164L9.13 8.114c1.058-1.134 3.204-1.27 4.43-.278l3.501 2.831c.593.48 1.461.387 1.94-.207a1.384 1.384 0 0 0-.207-1.943l-3.5-2.831c-.8-.647-1.766-1.045-2.774-1.202l2.015-2.158A1.384 1.384 0 0 0 13.483 0zm-2.866 12.815a1.38 1.38 0 0 0-1.38 1.382 1.38 1.38 0 0 0 1.38 1.382H20.79a1.38 1.38 0 0 0 1.38-1.382 1.38 1.38 0 0 0-1.38-1.382z",siHackerrank:"M0 0v24h24V0zm9.95 8.002h1.805c.061 0 .111.05.111.111v7.767c0 .061-.05.111-.11.111H9.95c-.061 0-.111-.05-.111-.11v-2.87H7.894v2.87c0 .06-.05.11-.11.11H5.976a.11.11 0 01-.11-.11V8.112c0-.06.05-.11.11-.11h1.806c.061 0 .11.05.11.11v2.869H9.84v-2.87c0-.06.05-.11.11-.11zm2.999 0h5.778c.061 0 .111.05.111.11v7.767a.11.11 0 01-.11.112h-5.78a.11.11 0 01-.11-.11V8.111c0-.06.05-.11.11-.11z",siGithub:"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"};

// Hand-drawn stroke icons for the non-brand badges (24x24, Lucide-style)
const STROKE = {
  eye: `<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>`,
  pin: `<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>`,
};

// ───────────────────────── live data (falls back to defaults) ─────────────────────────
const data = {
  views: process.env.PROFILE_VIEWS || "694",
  followers: "13",
};
try {
  const user = process.env.GH_LOGIN || process.env.GITHUB_USER || "Mazennaji";
  if (user) {
    const headers = { "User-Agent": "badge-generator" };
    const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
    if (token) headers.Authorization = `Bearer ${token}`;
    const r = await fetch(`https://api.github.com/users/${user}`, { headers });
    if (r.ok) data.followers = String((await r.json()).followers);
  }
} catch {
  /* keep fallback */
}

// ───────────────────────── badge definitions ─────────────────────────
// tile   : icon tile background        ink   : logo colour on the tile
// from/to: value-segment gradient      text  : value text colour
// glow   : border + halo colour
const BADGES = [
  {
    file: "portfolio", label: "MAZENNAJI.DEV", value: "PORTFOLIO",
    icon: { type: "brand", path: ICONS.siVercel }, tile: "#ffffff", ink: "#000000",
    from: "#ffffff", to: "#c9ced6", text: "#05070b", glow: "#e5e7eb",
  },
  {
    file: "linkedin", label: "MAZEN NAJI", value: "LINKEDIN",
    icon: { type: "brand", path: ICONS.siLinkedin }, tile: "#ffffff", ink: "#0A66C2",
    from: "#2f8ae0", to: "#0A66C2", text: "#ffffff", glow: "#2f8ae0",
  },
  {
    file: "gmail", label: "MAZEN.NAJI.1", value: "GMAIL",
    icon: { type: "brand", path: ICONS.siGmail }, tile: "#ffffff", ink: "#EA4335",
    from: "#ff6a58", to: "#d93025", text: "#ffffff", glow: "#ff6a58",
  },
  {
    file: "leetcode", label: "MAZENNAJI", value: "LEETCODE",
    icon: { type: "brand", path: ICONS.siLeetcode }, tile: "#1a1a1a", ink: "#FFA116",
    from: "#ffc04d", to: "#ff9a00", text: "#1a1205", glow: "#FFA116",
  },
  {
    file: "hackerrank", label: "MAZEN__NAJI__1", value: "HACKERRANK",
    icon: { type: "brand", path: ICONS.siHackerrank }, tile: "#0e141b", ink: "#00EA64",
    from: "#3df08f", to: "#00c853", text: "#03170c", glow: "#00EA64",
  },
  {
    file: "views", label: "PROFILE VIEWS", value: data.views,
    icon: { type: "stroke", body: STROKE.eye }, tile: "#0e1a24", ink: "#22d3ee",
    from: "#22d3ee", to: "#3b82f6", text: "#04121c", glow: "#22d3ee",
  },
  {
    file: "followers", label: "FOLLOWERS", value: data.followers,
    icon: { type: "brand", path: ICONS.siGithub }, tile: "#ffffff", ink: "#181717",
    from: "#f4f6f8", to: "#aeb6c1", text: "#0b0f17", glow: "#c9d1d9",
  },
  {
    file: "location", label: "BASED IN", value: "LEBANON",
    icon: { type: "stroke", body: STROKE.pin }, tile: "#1c0f12", ink: "#ff5a64",
    from: "#ff5a64", to: "#d4202c", text: "#ffffff", glow: "#ff5a64",
  },
  {
    file: "open", label: "OPEN TO", value: "WORK / COLLABS", live: true,
    icon: { type: "pulse" }, tile: "#0b1a12", ink: "#34d399",
    from: "#34d399", to: "#10b981", text: "#03150d", glow: "#34d399",
  },
];

// ───────────────────────── rendering ─────────────────────────
const FONT = "'Segoe UI','SF Pro Display',-apple-system,BlinkMacSystemFont,'Helvetica Neue',Arial,sans-serif";
const H = 44;          // badge height
const PAD = 8;         // room for halo
const INSET = 5;       // inner inset
const TILE = H - INSET * 2;
const CHAR = 8.6;      // avg px per uppercase char at 12px + tracking

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

function renderIcon(b, cx, cy) {
  const size = 18;
  const s = size / 24;
  const tx = cx - size / 2, ty = cy - size / 2;
  if (b.icon.type === "brand")
    return `<g transform="translate(${tx} ${ty}) scale(${s})"><path d="${b.icon.path}" fill="${b.ink}"/></g>`;
  if (b.icon.type === "stroke")
    return `<g transform="translate(${tx} ${ty}) scale(${s})" fill="none" stroke="${b.ink}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${b.icon.body}</g>`;
  // live pulse dot
  return `<circle class="ring" cx="${cx}" cy="${cy}" r="4" fill="none" stroke="${b.ink}" stroke-width="1.6"/>
    <circle cx="${cx}" cy="${cy}" r="4.2" fill="${b.ink}"/>`;
}

function badge(b, index) {
  const labelW = Math.round(b.label.length * CHAR);
  const valueW = Math.round(b.value.length * CHAR) + 30;
  const xLabel = INSET + TILE + 14;
  const xValue = xLabel + labelW + 12;
  const W = xValue + valueW + INSET;
  const SW = W + PAD * 2, SH = H + PAD * 2;
  const delay = (index * 0.09).toFixed(2);
  const shimmerDelay = (1.2 + (index % 5) * 0.7).toFixed(2);
  const vy = INSET + TILE / 2;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}" role="img" aria-label="${esc(b.label)} ${esc(b.value)}">
  <title>${esc(b.label)} · ${esc(b.value)}</title>
  <defs>
    <linearGradient id="val" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b.from}"/><stop offset="1" stop-color="${b.to}"/></linearGradient>
    <linearGradient id="bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b.glow}" stop-opacity=".85"/><stop offset=".5" stop-color="${b.glow}" stop-opacity=".18"/><stop offset="1" stop-color="${b.glow}" stop-opacity=".6"/></linearGradient>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121826"/><stop offset="1" stop-color="#090c14"/></linearGradient>
    <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="halo" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="6"/></filter>
    <clipPath id="vclip"><rect x="${xValue}" y="${INSET}" width="${valueW}" height="${TILE}" rx="9"/></clipPath>
  </defs>
  <style>
    .b{font-family:${FONT};transform-box:fill-box;animation:enter .7s cubic-bezier(.2,.8,.2,1) ${delay}s both}
    .halo{animation:breathe 4.5s ease-in-out ${delay}s infinite}
    .sweep{animation:sweep 6s cubic-bezier(.4,0,.2,1) ${shimmerDelay}s infinite}
    .ring{transform-box:fill-box;transform-origin:center;animation:ping 1.9s ease-out infinite}
    .lbl{font-size:12px;font-weight:600;letter-spacing:.09em;fill:#aab3c5}
    .val{font-size:12px;font-weight:800;letter-spacing:.09em}
    @keyframes enter{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}
    @keyframes breathe{0%,100%{opacity:.18}50%{opacity:.42}}
    @keyframes sweep{0%{transform:translateX(${-valueW}px)}22%{transform:translateX(${valueW * 1.6}px)}100%{transform:translateX(${valueW * 1.6}px)}}
    @keyframes ping{0%{transform:scale(1);opacity:.9}100%{transform:scale(2.6);opacity:0}}
    @media (prefers-reduced-motion:reduce){.b,.halo,.sweep,.ring{animation:none}}
  </style>
  <g class="b">
    <rect class="halo" x="${PAD}" y="${PAD}" width="${W}" height="${H}" rx="13" fill="${b.glow}" filter="url(#halo)" opacity=".25"/>
    <g transform="translate(${PAD} ${PAD})">
      <rect width="${W}" height="${H}" rx="13" fill="url(#bg)"/>
      <rect width="${W}" height="${H / 2}" rx="13" fill="url(#gloss)"/>
      <rect x=".6" y=".6" width="${W - 1.2}" height="${H - 1.2}" rx="12.4" fill="none" stroke="url(#bd)" stroke-width="1.2"/>

      <rect x="${INSET}" y="${INSET}" width="${TILE}" height="${TILE}" rx="9" fill="${b.tile}"/>
      <rect x="${INSET}" y="${INSET}" width="${TILE}" height="${TILE / 2}" rx="9" fill="url(#gloss)" opacity=".6"/>
      ${renderIcon(b, INSET + TILE / 2, vy)}

      <text class="lbl" x="${xLabel}" y="${vy + 4.2}">${esc(b.label)}</text>

      <rect x="${xValue}" y="${INSET}" width="${valueW}" height="${TILE}" rx="9" fill="url(#val)"/>
      <rect x="${xValue}" y="${INSET}" width="${valueW}" height="${TILE / 2}" rx="9" fill="url(#gloss)" opacity=".5"/>
      <g clip-path="url(#vclip)"><rect class="sweep" x="${xValue - 40}" y="${INSET}" width="40" height="${TILE}" fill="url(#sweep)"/></g>
      <text class="val" x="${xValue + valueW / 2}" y="${vy + 4.2}" text-anchor="middle" fill="${b.text}">${esc(b.value)}</text>
    </g>
  </g>
</svg>
`;
}

BADGES.forEach((b, i) => {
  writeFileSync(join(OUT, `${b.file}.svg`), badge(b, i));
  console.log(`✓ assets/badges/${b.file}.svg`);
});