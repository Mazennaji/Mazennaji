// scripts/generate-cta.mjs
// Animated "Let's Build Something" buttons + quote card -> assets/cta/*.svg
// Run: node scripts/generate-cta.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets", "cta");
mkdirSync(OUT, { recursive: true });

// Real brand logos (Simple Icons, 24x24)
const ICONS = {siGmail: "M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L5.455 4.64 12 9.548l6.545-4.91 1.528-1.145C21.69 2.28 24 3.434 24 5.457z", siLinkedin: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z", siVercel: "M24 22.525H0l12-21.05 12 21.05z"};

const FONT = "'Segoe UI','SF Pro Display',-apple-system,'Helvetica Neue',Arial,sans-serif";
const MONO = "'JetBrains Mono','SFMono-Regular',Consolas,'Liberation Mono',monospace";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

const BUTTONS = [
  { file: "email", title: "Email me", sub: "mazen.naji.1@gmail.com", path: ICONS.siGmail, tile: "#ffffff", ink: "#EA4335", from: "#ff6a58", to: "#d93025", glow: "#ff6a58" },
  { file: "linkedin", title: "Connect on LinkedIn", sub: "in/mazen-naji", path: ICONS.siLinkedin, tile: "#ffffff", ink: "#0A66C2", from: "#3b97ee", to: "#0A66C2", glow: "#3b97ee" },
  { file: "portfolio", title: "View portfolio", sub: "mazennaji.dev", path: ICONS.siVercel, tile: "#ffffff", ink: "#000000", from: "#ffffff", to: "#aeb6c1", glow: "#e5e7eb" },
];

const H = 60, PAD = 10;

function button(b, i) {
  const textW = Math.max(b.title.length * 8.9, b.sub.length * 6.9);
  const tx = 8 + 44 + 16;
  const W = Math.round(tx + textW + 22 + 38 + 10);
  const SW = W + PAD * 2, SH = H + PAD * 2;
  const delay = (i * 0.12).toFixed(2);
  const ax = W - 10 - 19, ay = H / 2; // arrow disc centre
  const arrowInk = b.file === "portfolio" ? "#05070b" : "#ffffff";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}" role="img" aria-label="${esc(b.title)}">
  <title>${esc(b.title)}</title>
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121826"/><stop offset="1" stop-color="#090c14"/></linearGradient>
    <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <linearGradient id="bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b.glow}" stop-opacity=".9"/><stop offset=".5" stop-color="${b.glow}" stop-opacity=".18"/><stop offset="1" stop-color="${b.glow}" stop-opacity=".65"/></linearGradient>
    <linearGradient id="acc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${b.from}"/><stop offset="1" stop-color="${b.to}"/></linearGradient>
    <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <filter id="halo" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="9"/></filter>
    <clipPath id="clip"><rect width="${W}" height="${H}" rx="17"/></clipPath>
  </defs>
  <style>
    .b{transform-box:fill-box;animation:enter .7s cubic-bezier(.2,.8,.2,1) ${delay}s both}
    .halo{animation:breathe 4.5s ease-in-out ${delay}s infinite}
    .sweep{animation:slide 5.5s cubic-bezier(.4,0,.2,1) ${(2 + i * .8).toFixed(1)}s infinite both}
    .arrow{animation:nudge 2.2s ease-in-out ${(1 + i * .3).toFixed(1)}s infinite}
    .t{font-family:${FONT};font-size:16px;font-weight:700;fill:#f3f4f6}
    .s{font-family:${MONO};font-size:11px;fill:#8a93a6}
    @keyframes enter{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:none}}
    @keyframes breathe{0%,100%{opacity:.15}50%{opacity:.38}}
    @keyframes slide{0%{transform:translateX(-120px)}28%{transform:translateX(${W + 120}px)}100%{transform:translateX(${W + 120}px)}}
    @keyframes nudge{0%,60%,100%{transform:translateX(0)}30%{transform:translateX(3px)}}
    @media (prefers-reduced-motion:reduce){.b,.halo,.sweep,.arrow{animation:none}}
  </style>
  <g class="b">
    <rect class="halo" x="${PAD}" y="${PAD}" width="${W}" height="${H}" rx="17" fill="${b.glow}" filter="url(#halo)" opacity=".25"/>
    <g transform="translate(${PAD} ${PAD})">
      <rect width="${W}" height="${H}" rx="17" fill="url(#bg)"/>
      <rect width="${W}" height="${H / 2}" rx="17" fill="url(#gloss)"/>
      <rect x=".7" y=".7" width="${W - 1.4}" height="${H - 1.4}" rx="16.3" fill="none" stroke="url(#bd)" stroke-width="1.4"/>
      <rect x="8" y="8" width="44" height="44" rx="12" fill="${b.tile}"/>
      <g transform="translate(19 19) scale(.9167)"><path d="${b.path}" fill="${b.ink}"/></g>
      <text class="t" x="${tx}" y="${H / 2 - 3}">${esc(b.title)}</text>
      <text class="s" x="${tx}" y="${H / 2 + 14}">${esc(b.sub)}</text>
      <circle cx="${ax}" cy="${ay}" r="19" fill="url(#acc)"/>
      <g class="arrow"><path d="M${ax - 6} ${ay}h12m-5-5 5 5-5 5" fill="none" stroke="${arrowInk}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>
      <g clip-path="url(#clip)"><rect class="sweep" x="-60" y="0" width="60" height="${H}" fill="url(#sweep)"/></g>
    </g>
  </g>
</svg>
`;
}

function quote() {
  const W = 760, H = 150;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="The best way to predict the future is to invent it. Alan Kay">
  <title>“The best way to predict the future is to invent it.” — Alan Kay</title>
  <defs>
    <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#3b82f6"/></linearGradient>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#121826"/><stop offset="1" stop-color="#090c14"/></linearGradient>
    <linearGradient id="bd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee" stop-opacity=".6"/><stop offset=".5" stop-color="#3b82f6" stop-opacity=".1"/><stop offset="1" stop-color="#22d3ee" stop-opacity=".4"/></linearGradient>
    <linearGradient id="who" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#3b82f6"/></linearGradient>
  </defs>
  <style>
    .card{animation:enter .9s cubic-bezier(.2,.8,.2,1) both}
    .bar{transform-box:fill-box;transform-origin:top;animation:grow .9s cubic-bezier(.3,.7,.2,1) .3s both}
    .mark{font-family:Georgia,'Times New Roman',serif;font-size:96px;fill:url(#who);opacity:.9;animation:fade 1s ease-out .5s both}
    .q{font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:25px;fill:#e5e7eb;animation:rise .9s ease-out .7s both}
    .a{font-family:'Segoe UI',-apple-system,Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:.2em;fill:url(#who);animation:rise .9s ease-out 1.1s both}
    .dot{animation:pulse 3s ease-in-out infinite}
    @keyframes enter{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
    @keyframes grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
    @keyframes fade{from{opacity:0}to{opacity:.9}}
    @keyframes rise{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
    @keyframes pulse{0%,100%{opacity:.35}50%{opacity:1}}
    @media (prefers-reduced-motion:reduce){.card,.bar,.mark,.q,.a,.dot{animation:none}}
  </style>
  <g class="card">
    <rect width="${W}" height="${H}" rx="20" fill="url(#bg)"/>
    <rect x=".7" y=".7" width="${W - 1.4}" height="${H - 1.4}" rx="19.3" fill="none" stroke="url(#bd)" stroke-width="1.4"/>
    <rect class="bar" x="30" y="30" width="4" height="${H - 60}" rx="2" fill="url(#bar)"/>
    <text class="mark" x="52" y="92">“</text>
    <text class="q" x="102" y="72">The best way to predict the future</text>
    <text class="q" x="102" y="104">is to invent it.</text>
    <text class="a" x="${W - 40}" y="118" text-anchor="end">— ALAN KAY</text>
    <circle class="dot" cx="${W - 40}" cy="34" r="3" fill="#22d3ee"/>
  </g>
</svg>
`;
}

BUTTONS.forEach((b, i) => { writeFileSync(join(OUT, `${b.file}.svg`), button(b, i)); console.log(`✓ assets/cta/${b.file}.svg`); });
writeFileSync(join(OUT, "quote.svg"), quote());
console.log("✓ assets/cta/quote.svg");