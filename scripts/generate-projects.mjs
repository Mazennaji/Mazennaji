// scripts/generate-projects.mjs
// Animated project cards for "Selected Work" -> assets/projects/*.svg
// and rewrites the block between <!--PROJECTS:START--> and <!--PROJECTS:END--> in README.md.
//
// Run AFTER generate-sections.mjs in the workflow so this block wins.
// Env: GH_LOGIN (default "Mazennaji"), GH_TOKEN (optional, for live stars / language)

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "assets", "projects");
mkdirSync(OUT, { recursive: true });

const LOGIN = process.env.GH_LOGIN || "Mazennaji";
const TOKEN = process.env.GH_TOKEN;

// ───────────────────────── your projects (edit freely) ─────────────────────────
const PROJECTS = [
  {
    repo: "ai-intelligence-platform-java-ml", lang: "Java", stars: 1,
    text: "An all-in-one Java machine learning platform: fraud detection, regression, NLP, recommendations and deep learning behind Spring Boot REST APIs.",
    chips: ["Java", "Spring Boot", "ML", "NLP"],
  },
  {
    repo: "developers-community-platform", lang: "TypeScript", stars: 0,
    text: "A full-stack developer community with GitHub authentication, MongoDB and server-side rendering, built on Next.js 16.",
    chips: ["Next.js 16", "MongoDB", "GitHub Auth", "SSR"],
  },
  {
    repo: "mindmap-ai", lang: "TypeScript", stars: 0,
    text: "AI-powered 3D knowledge maps. Turn PDFs into interactive concept maps, study with an AI tutor and collaborate in real time.",
    chips: ["Next.js", "Three.js", "Supabase", "React Native"],
  },
  {
    repo: "cedar-chatbot", lang: "Python", stars: 0,
    text: "A trilingual chatbot (English, Arabic, Lebanese dialect) with Arabizi normalization, conversation memory and a FastAPI backend.",
    chips: ["Transformers", "FastAPI", "Streamlit"],
  },
  {
    repo: "it-helpdesk-ticketing-system", lang: "C#", stars: 0,
    text: "Full-stack IT help desk: ticket tracking, agent assignment, JWT auth, real-time notifications and OpenAI-powered categorization.",
    chips: ["React", "ASP.NET Core", "SQL Server", "OpenAI"],
  },
  {
    repo: "ridepin-platform", lang: "Dart", stars: 0,
    text: "A ride-booking platform connecting riders and drivers: secure APIs, ride lifecycle, payments, ratings and role-based workflows.",
    chips: ["Laravel", "Flutter", "Filament"],
  },
];

const LANG = {
  Java: { color: "#f89820", glow: "#ff9d2e" },
  TypeScript: { color: "#3b9cff", glow: "#3b9cff" },
  JavaScript: { color: "#f7df1e", glow: "#f7df1e" },
  Python: { color: "#ffd43b", glow: "#4b8bbe" },
  "C#": { color: "#b36bd6", glow: "#9b59d0" },
  Dart: { color: "#2cc4ff", glow: "#0fb5f0" },
};
const FALLBACK_LANG = { color: "#9ca3af", glow: "#9ca3af" };

// ───────────────────────── live repo data (stars / language) ─────────────────────────
async function live(repo) {
  const headers = { "User-Agent": "readme-projects", Accept: "application/vnd.github+json" };
  if (TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  const r = await fetch(`https://api.github.com/repos/${LOGIN}/${repo}`, { headers });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  return { stars: j.stargazers_count, lang: j.language };
}
for (const p of PROJECTS) {
  try {
    const d = await live(p.repo);
    p.stars = d.stars;
    if (d.lang) p.lang = d.lang;
  } catch (e) {
    console.warn(`! ${p.repo}: using built-in values (${e.message})`);
  }
}

// ───────────────────────── rendering ─────────────────────────
const FONT = "'Segoe UI','SF Pro Display',-apple-system,'Helvetica Neue',Arial,sans-serif";
const MONO = "'JetBrains Mono','SFMono-Regular',Consolas,'Liberation Mono',monospace";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

const W = 440, H = 212, PAD = 8;
const TEXT_W = W - 64;           // text column width
const CHAR = 6.55;               // avg px per char at 13px

function wrap(text, maxChars, maxLines) {
  const words = text.split(/\s+/);
  const lines = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars) { lines.push(cur); cur = w; } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = lines[maxLines - 1].replace(/[\s,.;:]+\S*$/, "") + "…";
  }
  return lines;
}

function card(p, i) {
  const L = LANG[p.lang] || FALLBACK_LANG;
  const lines = wrap(p.text, Math.floor(TEXT_W / CHAR), 3);
  const delay = (i * 0.12).toFixed(2);
  const sweepDelay = (2.5 + (i % 3) * 1.1).toFixed(1);

  // chips
  let cx = 32;
  const chips = p.chips.map((c) => {
    const w = Math.round(c.length * 6.9 + 22);
    const g = `<g><rect x="${cx}" y="170" width="${w}" height="24" rx="12" fill="${L.glow}" fill-opacity=".10" stroke="${L.glow}" stroke-opacity=".35"/>
      <text class="chip" x="${cx + w / 2}" y="186" text-anchor="middle">${esc(c)}</text></g>`;
    cx += w + 8;
    return g;
  }).join("\n      ");

  const stars = p.stars > 0
    ? `<text class="meta" x="${32 + 18 + p.lang.length * 7.6 + 18}" y="39"><tspan fill="#fbbf24">★</tspan> ${p.stars}</text>`
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W + PAD * 2}" height="${H + PAD * 2}" viewBox="0 0 ${W + PAD * 2} ${H + PAD * 2}" role="img" aria-label="${esc(p.repo)}: ${esc(p.text)}">
  <title>${esc(p.repo)}</title>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121826"/><stop offset="1" stop-color="#090c14"/></linearGradient>
    <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${L.glow}" stop-opacity=".85"/><stop offset=".5" stop-color="${L.glow}" stop-opacity=".14"/><stop offset="1" stop-color="${L.glow}" stop-opacity=".55"/></linearGradient>
    <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="top" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${L.glow}" stop-opacity="0"/><stop offset=".5" stop-color="${L.glow}"/><stop offset="1" stop-color="${L.glow}" stop-opacity="0"/></linearGradient>
    <filter id="halo" x="-20%" y="-30%" width="140%" height="160%"><feGaussianBlur stdDeviation="12"/></filter>
    <clipPath id="clip"><rect width="${W}" height="${H}" rx="20"/></clipPath>
  </defs>
  <style>
    .b{animation:enter .8s cubic-bezier(.2,.8,.2,1) ${delay}s both}
    .halo{animation:breathe 5s ease-in-out ${delay}s infinite}
    .sweep{animation:slide 7s cubic-bezier(.4,0,.2,1) ${sweepDelay}s infinite both}
    .arrow{animation:nudge 2.4s ease-in-out ${(1 + i * .25).toFixed(2)}s infinite}
    .dot{animation:pulse 2.6s ease-in-out ${delay}s infinite}
    .name{font-family:${FONT};font-size:20px;font-weight:800;fill:#f9fafb;letter-spacing:-.01em}
    .desc{font-family:${FONT};font-size:13px;fill:#aab3c5}
    .meta{font-family:${MONO};font-size:12px;font-weight:700;fill:#8a93a6;letter-spacing:.06em}
    .lang{font-family:${MONO};font-size:12px;font-weight:700;letter-spacing:.08em;fill:${L.color}}
    .chip{font-family:${MONO};font-size:11px;font-weight:600;fill:#d6dbe6}
    @keyframes enter{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
    @keyframes breathe{0%,100%{opacity:.08}50%{opacity:.2}}
    @keyframes slide{0%{transform:translateX(-200px)}30%{transform:translateX(${W + 200}px)}100%{transform:translateX(${W + 200}px)}}
    @keyframes nudge{0%,60%,100%{transform:translateX(0)}30%{transform:translateX(3px)}}
    @keyframes pulse{0%,100%{opacity:.45}50%{opacity:1}}
    @media (prefers-reduced-motion:reduce){.b,.halo,.sweep,.arrow,.dot{animation:none}}
  </style>
  <g class="b">
    <rect class="halo" x="${PAD + 6}" y="${PAD + 6}" width="${W - 12}" height="${H - 12}" rx="22" fill="${L.glow}" filter="url(#halo)" opacity=".12"/>
    <g transform="translate(${PAD} ${PAD})">
      <rect width="${W}" height="${H}" rx="20" fill="url(#bg)"/>
      <rect width="${W}" height="${H * 0.45}" rx="20" fill="url(#gloss)"/>
      <rect x=".7" y=".7" width="${W - 1.4}" height="${H - 1.4}" rx="19.3" fill="none" stroke="url(#bd)" stroke-width="1.4"/>
      <rect x="40" y="1" width="${W - 80}" height="2" fill="url(#top)" opacity=".8"/>

      <circle class="dot" cx="38" cy="35" r="4.5" fill="${L.color}"/>
      <text class="lang" x="50" y="39">${esc(p.lang.toUpperCase())}</text>
      ${stars}

      <circle cx="${W - 44}" cy="36" r="16" fill="${L.glow}" fill-opacity=".14" stroke="${L.glow}" stroke-opacity=".5"/>
      <g class="arrow"><path d="M${W - 50} 36h12m-5-5 5 5-5 5" fill="none" stroke="${L.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>

      <text class="name" x="32" y="84">${esc(p.repo)}</text>
      ${lines.map((l, k) => `<text class="desc" x="32" y="${112 + k * 19}">${esc(l)}</text>`).join("\n      ")}

      ${chips}

      <g clip-path="url(#clip)"><rect class="sweep" x="-80" y="0" width="80" height="${H}" fill="url(#sweep)"/></g>
    </g>
  </g>
</svg>
`;
}

PROJECTS.forEach((p, i) => {
  writeFileSync(join(OUT, `${p.repo}.svg`), card(p, i));
  console.log(`✓ assets/projects/${p.repo}.svg`);
});

// ───────────────────────── README block ─────────────────────────
const img = (p) =>
  `<a href="https://github.com/${LOGIN}/${p.repo}"><img src="./assets/projects/${p.repo}.svg" alt="${p.repo}" width="49%"/></a>`;
const rows = [];
for (let i = 0; i < PROJECTS.length; i += 2) {
  rows.push(PROJECTS.slice(i, i + 2).map(img).join("&nbsp;"));
}
const block = `<!--PROJECTS:START-->\n\n${rows.join("\n<br/>\n")}\n\n<!--PROJECTS:END-->`;

const readmePath = join(ROOT, "README.md");
try {
  const md = readFileSync(readmePath, "utf8");
  const next = md.replace(/<!--PROJECTS:START-->[\s\S]*?<!--PROJECTS:END-->/, block);
  if (next !== md) { writeFileSync(readmePath, next); console.log("✓ README.md projects block updated"); }
  else console.log("• README.md projects block unchanged (or markers missing)");
} catch (e) {
  console.warn(`! could not update README.md (${e.message})`);
}