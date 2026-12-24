import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROFILE, PROJECT_CARDS, STACK_CARDS, THEME } from '../profile-data.mjs';
import {
  esc,
  layoutPixelText,
  makeRng,
  PORTRAIT_BLINK,
  PORTRAIT_OPEN,
  PORTRAIT_PALETTE,
  renderSpriteMatrix,
  ROBOT_FRAMES,
  ROBOT_PALETTE,
} from './pixel.mjs';

const __cardsDir = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.resolve(__cardsDir, '../../assets');

/**
 * Cari file avatar custom (assets/avatar.jpg|jpeg|png|webp) lalu ubah ke Base64 data URI
 * agar 100% tampil di dalam <img src="assets/about.svg"> GitHub tanpa terblokir sandbox!
 */
function loadCustomAvatarDataUri() {
  const candidates = [
    { file: 'avatar.jpg', mime: 'image/jpeg' },
    { file: 'avatar.jpeg', mime: 'image/jpeg' },
    { file: 'avatar.png', mime: 'image/png' },
    { file: 'avatar.webp', mime: 'image/webp' },
  ];
  for (const c of candidates) {
    const full = path.join(ASSETS_DIR, c.file);
    if (fs.existsSync(full)) {
      const b64 = fs.readFileSync(full).toString('base64');
      return { file: c.file, uri: `data:${c.mime};base64,${b64}` };
    }
  }
  return null;
}

const FONT_SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif`;
const FONT_MONO = `ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;

/**
 * 1. Animated Pixel Section Header (900 x 36)
 */
export function generateHeaderSvg(label) {
  const W = 900;
  const H = 36;
  const layout = layoutPixelText(label, 22, 8, 4, 3);

  const tiles = layout.pixels
    .map((p) => {
      const ratio = p.gx / Math.max(1, layout.totalCols);
      const col = ratio < 0.45 ? '#22d3ee' : ratio < 0.8 ? '#38bdf8' : '#818cf8';
      const delay = (p.gx * 0.045).toFixed(2);
      return `<rect x="${p.x}" y="${p.y}" width="${p.size}" height="${p.size}" rx=".6" fill="${col}" fill-opacity=".68" style="animation-delay:${delay}s"/>`;
    })
    .join('');

  const lineStart = Math.min(W - 60, layout.width + 38);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">
<style>
.px rect{animation:wave 5.5s ease-in-out infinite}
@keyframes wave{0%,86%,100%{fill-opacity:.68}92%{fill-opacity:1;fill:#e0f2fe}}
.pulseLine{stroke-dasharray:42 260;animation:flow 4s linear infinite}
@keyframes flow{0%{stroke-dashoffset:302}100%{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
  <linearGradient id="bar" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#22d3ee"/>
    <stop offset="100%" stop-color="#3b82f6"/>
  </linearGradient>
  <linearGradient id="fadeLine" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#22d3ee" stop-opacity=".5"/>
    <stop offset="65%" stop-color="#3b82f6" stop-opacity=".28"/>
    <stop offset="100%" stop-color="#3b82f6" stop-opacity=".06"/>
  </linearGradient>
</defs>
<rect x="0" y="5" width="7" height="26" rx="2" fill="url(#bar)"/>
<g class="px">${tiles}</g>
<line x1="${lineStart}" y1="18" x2="${W - 8}" y2="18" stroke="url(#fadeLine)" stroke-width="1.5"/>
<line class="pulseLine" x1="${lineStart}" y1="18" x2="${W - 8}" y2="18" stroke="#22d3ee" stroke-width="1.8" stroke-linecap="round"/>
<circle cx="${lineStart}" cy="18" r="2.8" fill="#22d3ee"/>
</svg>`;
}

/**
 * 2. Animated About / Character HUD Card (900 x 296)
 */
export function generateAboutSvg() {
  const W = 900;
  const H = 296;
  const rng = makeRng(202607);

  // Cek apakah ada foto custom assets/avatar.{jpg,jpeg,png,webp}
  const customAvatar = loadCustomAvatarDataUri();

  // Fallback pixel portrait jika assets/avatar.* tidak ada
  const pScale = 5;
  const px0 = 138 - (22 * pScale) / 2; // 83
  const py0 = 130 - (22 * pScale) / 2 + 4; // 79
  const portraitContent = customAvatar
    ? `<image href="${customAvatar.uri}" x="74" y="66" width="128" height="128" preserveAspectRatio="xMidYMid slice"/>` +
      `<circle cx="138" cy="130" r="64" fill="url(#photoVignette)"/>`
    : `<g class="blink-open">${renderSpriteMatrix(PORTRAIT_OPEN, PORTRAIT_PALETTE, {
        x: px0,
        y: py0,
        scale: pScale,
      })}</g>` +
      `<g class="blink-closed" opacity="0">${renderSpriteMatrix(PORTRAIT_BLINK, PORTRAIT_PALETTE, {
        x: px0,
        y: py0,
        scale: pScale,
      })}</g>`;

  // Mini AG Robot companion melayang di kanan bawah potret
  const miniRobot = renderSpriteMatrix(ROBOT_FRAMES.idle, ROBOT_PALETTE, {
    x: 0,
    y: 0,
    scale: 2.2,
    rx: 0.4,
  });

  // Twinkle dots dekorasi sudut
  const twDots = [];
  for (let i = 0; i < 16; i++) {
    const x = 18 + Math.floor(rng() * 86) * 10;
    const y = 16 + Math.floor(rng() * 26) * 10;
    if (x > 255 && x < 865 && y > 30 && y < 265) continue;
    if (x > 55 && x < 225 && y > 40 && y < 245) continue;
    twDots.push(
      `<rect class="tw" x="${x}" y="${y}" width="5" height="5" rx="1" fill="#38bdf8" style="animation-delay:${(-rng() * 4).toFixed(1)}s"/>`
    );
  }

  const stats = [
    { k: 'BASE', v: PROFILE.location, col: '#22d3ee' },
    { k: 'GUILD · EDUCATION', v: 'Universitas Mulawarman (S1 SI)', col: '#38bdf8' },
    { k: 'CURRENT ROLE', v: 'Sales Consultant · PT. Subur Makmur Jaya', col: '#34d399' },
    { k: 'CERTIFICATIONS', v: PROFILE.certHighlight, col: '#f59e0b' },
    { k: 'EXPERIENCE', v: PROFILE.experienceHighlight, col: '#818cf8' },
    { k: 'SPEAKS', v: PROFILE.languages, col: '#fb7185' },
  ];

  const statCells = stats
    .map((s, idx) => {
      const colIdx = idx % 2;
      const rowIdx = Math.floor(idx / 2);
      const sx = 282 + colIdx * 298;
      const sy = 128 + rowIdx * 48;
      return (
        `<g>` +
        `<rect x="${sx}" y="${sy}" width="286" height="40" rx="9" fill="#0b1120" stroke="#1e293b"/>` +
        `<rect x="${sx}" y="${sy + 8}" width="3" height="24" rx="1.5" fill="${s.col}"/>` +
        `<text class="k" x="${sx + 13}" y="${sy + 16}">${esc(s.k)}</text>` +
        `<text class="v" x="${sx + 13}" y="${sy + 32}">${esc(s.v)}</text>` +
        `</g>`
      );
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="About Rahmad Fitrianto, S.Kom., Sistem Informasi graduate from Universitas Mulawarman, Samarinda, Indonesia">
<style>
.h{font:700 23px ${FONT_SANS};fill:#f8fafc}
.r{font:600 13.5px ${FONT_SANS};fill:#38bdf8}
.d{font:400 13px ${FONT_SANS};fill:#94a3b8}
.k{font:700 9.5px ${FONT_MONO};fill:#64748b;letter-spacing:.09em}
.v{font:600 12px ${FONT_SANS};fill:#e2e8f0}
.badge{font:700 10.5px ${FONT_MONO};fill:#22d3ee}
.tw{opacity:.15;animation:tw 3.8s ease-in-out infinite}
@keyframes tw{50%{opacity:.75}}
.gloss{animation:gloss 8s ease-in-out 1.5s infinite}
@keyframes gloss{0%{transform:translateX(-280px)}28%,100%{transform:translateX(1180px)}}
.blink-open{animation:bOpen 4.8s step-end infinite}
.blink-closed{animation:bClosed 4.8s step-end infinite}
@keyframes bOpen{0%,94%{opacity:1}95%,100%{opacity:0}}
@keyframes bClosed{0%,94%{opacity:0}95%,100%{opacity:1}}
.bob{animation:bob 2.6s ease-in-out infinite}
@keyframes bob{0%,100%{transform:translate(184px,162px)}50%{transform:translate(184px,154px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>

<defs>
  <linearGradient id="cardBg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#0f172a"/>
    <stop offset="100%" stop-color="#0b1120"/>
  </linearGradient>
  <linearGradient id="hudRing" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#22d3ee"/>
    <stop offset="50%" stop-color="#3b82f6"/>
    <stop offset="100%" stop-color="#6366f1"/>
  </linearGradient>
  <linearGradient id="glossGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#38bdf8" stop-opacity="0"/>
    <stop offset="50%" stop-color="#38bdf8" stop-opacity=".09"/>
    <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="avatarGlow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#22d3ee" stop-opacity=".28"/>
    <stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="photoVignette" cx="50%" cy="46%" r="54%">
    <stop offset="68%" stop-color="#020617" stop-opacity="0"/>
    <stop offset="100%" stop-color="#020617" stop-opacity=".42"/>
  </radialGradient>
  <clipPath id="aboutClip"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  <clipPath id="portraitCircle"><circle cx="138" cy="130" r="64"/></clipPath>
</defs>

<g clip-path="url(#aboutClip)">
  <rect width="${W}" height="${H}" fill="url(#cardBg)"/>
  ${twDots.join('')}

  <!-- Left Portrait Panel -->
  <rect x="22" y="22" width="232" height="252" rx="12" fill="#020617" fill-opacity=".65" stroke="#1e293b"/>
  <circle cx="138" cy="130" r="82" fill="url(#avatarGlow)"/>

  <!-- Rotating JARVIS / Conic HUD Rings (dari AG Portfolio!) -->
  <circle cx="138" cy="130" r="76" fill="none" stroke="url(#hudRing)" stroke-width="2" stroke-dasharray="34 14 8 14">
    <animateTransform attributeName="transform" type="rotate" from="0 138 130" to="360 138 130" dur="14s" repeatCount="indefinite"/>
  </circle>
  <circle cx="138" cy="130" r="84" fill="none" stroke="#38bdf8" stroke-opacity=".28" stroke-width="1" stroke-dasharray="4 6">
    <animateTransform attributeName="transform" type="rotate" from="360 138 130" to="0 138 130" dur="22s" repeatCount="indefinite"/>
  </circle>

  <!-- Portrait Rahmad Fitrianto (Otomatis embed assets/avatar.* atau fallback pixel-art) -->
  <circle cx="138" cy="130" r="64" fill="#0f172a"/>
  <g clip-path="url(#portraitCircle)">
    ${portraitContent}
  </g>
  <circle cx="138" cy="130" r="64" fill="none" stroke="#22d3ee" stroke-opacity=".45" stroke-width="1.5"/>

  <!-- Mini AG Robot Mascot hovering near portrait -->
  <g class="bob">${miniRobot}</g>

  <!-- GPA & Status Pill under Portrait -->
  <rect x="44" y="224" width="188" height="30" rx="8" fill="#0f172a" stroke="#22d3ee" stroke-opacity=".35"/>
  <circle cx="62" cy="239" r="3.5" fill="#34d399"/>
  <text class="badge" x="144" y="243" text-anchor="middle">S.KOM · IPK ${esc(PROFILE.gpa)}</text>

  <!-- Right Bio & Stats HUD -->
  <text class="h" x="282" y="49">${esc(PROFILE.fullName)}, ${esc(PROFILE.degree)}</text>
  <text class="r" x="282" y="71">${esc(PROFILE.headline)}</text>
  <text class="d" x="282" y="95">${esc(PROFILE.bioLine1)}</text>
  <text class="d" x="282" y="113">${esc(PROFILE.bioLine2)}</text>

  <!-- 2x3 HUD Stat Grid -->
  ${statCells}

  <!-- Sweeping Light Gloss -->
  <polygon class="gloss" points="0,0 160,0 90,${H} -70,${H}" fill="url(#glossGrad)"/>

  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="#1e293b" stroke-width="1.2"/>
</g>
</svg>`;
}

/**
 * Animated Mini Pixel Icon per Stack Card
 */
function renderStackIcon(type, accent) {
  if (type === 'network') {
    return (
      `<g transform="translate(376,22)">` +
      `<rect x="0" y="0" width="42" height="42" rx="10" fill="#0b1120" stroke="${accent}" stroke-opacity=".35"/>` +
      `<circle cx="21" cy="14" r="4" fill="${accent}"/>` +
      `<circle cx="11" cy="29" r="3.5" fill="#38bdf8"/>` +
      `<circle cx="31" cy="29" r="3.5" fill="#38bdf8"/>` +
      `<line x1="21" y1="18" x2="12" y2="26" stroke="${accent}" stroke-width="1.6" stroke-dasharray="3 2"/>` +
      `<line x1="21" y1="18" x2="30" y2="26" stroke="${accent}" stroke-width="1.6" stroke-dasharray="3 2"/>` +
      `<circle cx="21" cy="14" r="8" fill="none" stroke="${accent}" stroke-width="1" class="pulse"/>` +
      `</g>`
    );
  }
  if (type === 'diagram') {
    return (
      `<g transform="translate(376,22)">` +
      `<rect x="0" y="0" width="42" height="42" rx="10" fill="#0b1120" stroke="${accent}" stroke-opacity=".35"/>` +
      `<rect x="14" y="8" width="14" height="8" rx="2" fill="${accent}"/>` +
      `<rect x="7" y="26" width="12" height="8" rx="2" fill="#38bdf8"/>` +
      `<rect x="23" y="26" width="12" height="8" rx="2" fill="#22d3ee"/>` +
      `<path d="M21 16 V21 H13 V26 M21 21 H29 V26" fill="none" stroke="#94a3b8" stroke-width="1.5"/>` +
      `<circle cx="21" cy="21" r="2.2" fill="#f8fafc" class="pulse"/>` +
      `</g>`
    );
  }
  if (type === 'uiux') {
    return (
      `<g transform="translate(376,22)">` +
      `<rect x="0" y="0" width="42" height="42" rx="10" fill="#0b1120" stroke="${accent}" stroke-opacity=".35"/>` +
      `<rect x="8" y="9" width="26" height="24" rx="4" fill="#1e293b" stroke="${accent}" stroke-width="1.3"/>` +
      `<rect x="12" y="13" width="10" height="5" rx="1.5" fill="${accent}"/>` +
      `<rect x="12" y="21" width="18" height="3" rx="1" fill="#38bdf8" opacity=".7"/>` +
      `<rect x="12" y="26" width="12" height="3" rx="1" fill="#94a3b8" opacity=".6"/>` +
      `<circle cx="30" cy="27" r="3" fill="#22d3ee" class="pulse"/>` +
      `</g>`
    );
  }
  // ops
  return (
    `<g transform="translate(376,22)">` +
    `<rect x="0" y="0" width="42" height="42" rx="10" fill="#0b1120" stroke="${accent}" stroke-opacity=".35"/>` +
    `<rect x="9" y="24" width="6" height="10" rx="1.5" fill="#38bdf8"/>` +
    `<rect x="18" y="18" width="6" height="16" rx="1.5" fill="${accent}"/>` +
    `<rect x="27" y="11" width="6" height="23" rx="1.5" fill="#22d3ee" class="pulse"/>` +
    `</g>`
  );
}

/**
 * 3. Animated Competency & Stack Card (440 x 192)
 */
export function generateStackCardSvg(card, cardIndex) {
  const W = 440;
  const H = 192;
  const glossDelay = (cardIndex * 1.1).toFixed(1);

  // 2 kolom x 3 baris skill chips (dengan 3-bar proficiency dot ala AG Portfolio!)
  const chips = card.skills
    .map((sk, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 22 + col * 202;
      const cy = 78 + row * 33;
      const dots = [0, 1, 2]
        .map((d) => {
          const lit = d < sk.level;
          return `<rect x="${cx + 162 + d * 8}" y="${cy + 10}" width="5" height="6" rx="1.5" fill="${lit ? card.accent : '#1e293b'}"/>`;
        })
        .join('');
      return (
        `<g>` +
        `<rect x="${cx}" y="${cy}" width="192" height="26" rx="7" fill="#0b1120" stroke="#1e293b"/>` +
        `<text class="chip" x="${cx + 10}" y="${cy + 17}">${esc(sk.name)}</text>` +
        dots +
        `</g>`
      );
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(card.ariaLabel)}">
<style>
.badge{font:700 9.5px ${FONT_MONO};fill:${card.accent};letter-spacing:.09em}
.title{font:700 18px ${FONT_SANS};fill:#f8fafc}
.chip{font:500 11px ${FONT_SANS};fill:#cbd5e1}
.pulse{animation:pulse 2.6s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}
.gloss{animation:gloss 7.5s ease-in-out ${glossDelay}s infinite}
@keyframes gloss{0%{transform:translateX(-160px)}30%,100%{transform:translateX(600px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#0f172a"/>
    <stop offset="100%" stop-color="#0b1120"/>
  </linearGradient>
  <linearGradient id="gl" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="${card.accent}" stop-opacity="0"/>
    <stop offset="50%" stop-color="${card.accent}" stop-opacity=".1"/>
    <stop offset="100%" stop-color="${card.accent}" stop-opacity="0"/>
  </linearGradient>
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="14"/></clipPath>
</defs>

<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <!-- Top Accent Hairline -->
  <rect x="0" y="0" width="${W}" height="3" fill="${card.accent}" opacity=".85"/>

  <text class="badge" x="22" y="34">${esc(card.badge)}</text>
  <text class="title" x="22" y="58">${esc(card.title)}</text>

  ${renderStackIcon(card.icon, card.accent)}
  ${chips}

  <polygon class="gloss" points="0,0 110,0 55,${H} -55,${H}" fill="url(#gl)"/>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="#1e293b" stroke-width="1.2"/>
</g>
</svg>`;
}

/**
 * Animated Mini Icon per Project Card
 */
function renderProjectIcon(type, accent) {
  if (type === 'phone') {
    return (
      `<g transform="translate(378,22)">` +
      `<rect x="0" y="0" width="40" height="44" rx="9" fill="#0b1120" stroke="${accent}" stroke-opacity=".4"/>` +
      `<rect x="11" y="7" width="18" height="30" rx="3" fill="#1e293b" stroke="${accent}" stroke-width="1.3"/>` +
      `<rect x="14" y="12" width="12" height="6" rx="1.5" fill="${accent}" class="pulse"/>` +
      `<rect x="14" y="21" width="12" height="3" rx="1" fill="#38bdf8"/>` +
      `<rect x="14" y="26" width="8" height="3" rx="1" fill="#94a3b8"/>` +
      `<circle cx="20" cy="33" r="1.2" fill="#e2e8f0"/>` +
      `</g>`
    );
  }
  if (type === 'browser') {
    return (
      `<g transform="translate(378,22)">` +
      `<rect x="0" y="0" width="40" height="44" rx="9" fill="#0b1120" stroke="${accent}" stroke-opacity=".4"/>` +
      `<rect x="6" y="10" width="28" height="24" rx="3" fill="#1e293b" stroke="${accent}" stroke-width="1.3"/>` +
      `<circle cx="10" cy="14" r="1.2" fill="#fb7185"/>` +
      `<circle cx="14" cy="14" r="1.2" fill="#f59e0b"/>` +
      `<circle cx="18" cy="14" r="1.2" fill="#34d399"/>` +
      `<path d="M11 26 L16 22 L21 25 L29 19" fill="none" stroke="${accent}" stroke-width="1.6" stroke-linecap="round" class="pulse"/>` +
      `</g>`
    );
  }
  if (type === 'bot') {
    return (
      `<g transform="translate(378,22)">` +
      `<rect x="0" y="0" width="40" height="44" rx="9" fill="#0b1120" stroke="${accent}" stroke-opacity=".4"/>` +
      `<line x1="20" y1="9" x2="20" y2="14" stroke="#94a3b8" stroke-width="1.5"/>` +
      `<circle cx="20" cy="8" r="2.2" fill="${accent}" class="pulse"/>` +
      `<rect x="9" y="14" width="22" height="17" rx="5" fill="#f8fafc"/>` +
      `<rect x="12" y="17" width="16" height="10" rx="3" fill="#0f172a"/>` +
      `<circle cx="16.5" cy="21.5" r="1.7" fill="#22d3ee"/>` +
      `<circle cx="23.5" cy="21.5" r="1.7" fill="#22d3ee"/>` +
      `<path d="M17 24.5 Q20 26.5 23 24.5" fill="none" stroke="${accent}" stroke-width="1.2"/>` +
      `</g>`
    );
  }
  // chart / datmin
  return (
    `<g transform="translate(378,22)">` +
    `<rect x="0" y="0" width="40" height="44" rx="9" fill="#0b1120" stroke="${accent}" stroke-opacity=".4"/>` +
    `<circle cx="13" cy="29" r="3" fill="#22d3ee"/>` +
    `<circle cx="19" cy="17" r="3" fill="${accent}" class="pulse"/>` +
    `<circle cx="28" cy="26" r="3" fill="#34d399"/>` +
    `<circle cx="27" cy="14" r="2.5" fill="#38bdf8"/>` +
    `<line x1="13" y1="29" x2="19" y2="17" stroke="#475569" stroke-width="1.2"/>` +
    `<line x1="19" y1="17" x2="28" y2="26" stroke="#475569" stroke-width="1.2"/>` +
    `<line x1="19" y1="17" x2="27" y2="14" stroke="#475569" stroke-width="1.2"/>` +
    `</g>`
  );
}

/**
 * 4. Animated Featured Project Card (440 x 186)
 */
export function generateProjectCardSvg(proj, cardIndex) {
  const W = 440;
  const H = 186;
  const glossDelay = (0.6 + cardIndex * 1.15).toFixed(1);

  // Tool pills di baris bawah dengan lebar dinamis berdasarkan panjang teks
  let tx = 22;
  const toolPills = proj.tools
    .map((t) => {
      const pw = Math.round(t.length * 6.5 + 18);
      const pill =
        `<rect x="${tx}" y="142" width="${pw}" height="24" rx="6" fill="#0b1120" stroke="#1e293b"/>` +
        `<text class="tool" x="${tx + pw / 2}" y="158" text-anchor="middle">${esc(t)}</text>`;
      tx += pw + 7;
      return pill;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(proj.title)} — ${esc(proj.desc1)} ${esc(proj.desc2)}">
<style>
.tag{font:700 9.5px ${FONT_MONO};fill:${proj.accent};letter-spacing:.09em}
.title{font:700 18px ${FONT_SANS};fill:#f8fafc}
.desc{font:400 12.5px ${FONT_SANS};fill:#94a3b8}
.metric{font:700 10.5px ${FONT_MONO};fill:#34d399}
.tool{font:600 10.5px ${FONT_SANS};fill:#cbd5e1}
.pulse{animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
.gloss{animation:gloss 8s ease-in-out ${glossDelay}s infinite}
@keyframes gloss{0%{transform:translateX(-160px)}28%,100%{transform:translateX(600px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#0f172a"/>
    <stop offset="100%" stop-color="#0b1120"/>
  </linearGradient>
  <linearGradient id="gl" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="${proj.accent}" stop-opacity="0"/>
    <stop offset="50%" stop-color="${proj.accent}" stop-opacity=".1"/>
    <stop offset="100%" stop-color="${proj.accent}" stop-opacity="0"/>
  </linearGradient>
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="14"/></clipPath>
</defs>

<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect x="0" y="0" width="4" height="${H}" fill="${proj.accent}" opacity=".85"/>

  <text class="tag" x="22" y="34">${esc(proj.tag)}</text>
  <text class="title" x="22" y="58">${esc(proj.title)}</text>
  <text class="desc" x="22" y="82">${esc(proj.desc1)}</text>
  <text class="desc" x="22" y="99">${esc(proj.desc2)}</text>

  <!-- Impact Metric Pill -->
  <rect x="22" y="111" width="${Math.round(proj.metric.length * 7.2 + 26)}" height="21" rx="6" fill="#062922" stroke="#34d399" stroke-opacity=".35"/>
  <circle cx="33" cy="121.5" r="2.8" fill="#34d399" class="pulse"/>
  <text class="metric" x="42" y="125">${esc(proj.metric)}</text>

  ${renderProjectIcon(proj.icon, proj.accent)}
  ${toolPills}

  <polygon class="gloss" points="0,0 110,0 55,${H} -55,${H}" fill="url(#gl)"/>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="#1e293b" stroke-width="1.2"/>
</g>
</svg>`;
}

/**
 * 5. Animated Footer Banner (900 x 106)
 */
export function generateFooterSvg() {
  const W = 900;
  const H = 106;
  const rHappy = renderSpriteMatrix(ROBOT_FRAMES.happy, ROBOT_PALETTE, { scale: 2.8, rx: 0.4 });
  const rIdle = renderSpriteMatrix(ROBOT_FRAMES.idle, ROBOT_PALETTE, { scale: 2.8, rx: 0.4 });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Thanks for visiting Rahmad Fitrianto GitHub profile">
<style>
.title{font:700 17px ${FONT_SANS};fill:#f8fafc}
.sub{font:500 12.5px ${FONT_SANS};fill:#94a3b8}
.tag{font:600 11px ${FONT_MONO};fill:#22d3ee}
.bob{animation:bob 2.8s ease-in-out infinite}
@keyframes bob{0%,100%{transform:translate(82px,30px)}50%{transform:translate(82px,23px)}}
.swapA{animation:sA 3.2s step-end infinite}
.swapB{animation:sB 3.2s step-end infinite}
@keyframes sA{0%,60%{opacity:1}61%,100%{opacity:0}}
@keyframes sB{0%,60%{opacity:0}61%,100%{opacity:1}}
.wave{animation:waveUp 2.6s ease-out infinite}
@keyframes waveUp{0%{opacity:0;transform:translate(0,0)}30%{opacity:.95}100%{opacity:0;transform:translate(10px,-18px)}}
.flow{stroke-dasharray:46 280;animation:flow 4.4s linear infinite}
@keyframes flow{0%{stroke-dashoffset:326}100%{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
  <linearGradient id="fBg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#020617"/>
    <stop offset="100%" stop-color="#0f172a"/>
  </linearGradient>
  <pattern id="fGrid" width="16" height="16" patternUnits="userSpaceOnUse">
    <rect x="2" y="2" width="12" height="12" rx="2.5" fill="#162033" fill-opacity=".45"/>
  </pattern>
  <linearGradient id="fLine" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#22d3ee"/>
    <stop offset="50%" stop-color="#3b82f6"/>
    <stop offset="100%" stop-color="#6366f1"/>
  </linearGradient>
  <clipPath id="fClip"><rect width="${W}" height="${H}" rx="14"/></clipPath>
</defs>

<g clip-path="url(#fClip)">
  <rect width="${W}" height="${H}" fill="url(#fBg)"/>
  <rect width="${W}" height="${H}" fill="url(#fGrid)" opacity=".45"/>
  <rect x="0" y="${H - 3}" width="${W}" height="3" fill="url(#fLine)"/>

  <!-- Animated AG Robot Mascot Waving Goodbye -->
  <g class="bob">
    <g class="swapA">${rIdle}</g>
    <g class="swapB" opacity="0">${rHappy}</g>
    <text class="tag wave" x="42" y="10">✦</text>
    <text class="tag wave" x="48" y="4" style="animation-delay:-1.3s;fill:#34d399">HI!</text>
  </g>

  <text class="title" x="450" y="45" text-anchor="middle">Thanks for Visiting!</text>
  <text class="sub" x="450" y="68" text-anchor="middle">Open for IT Support, System Analyst, UI/UX Design &amp; Tech Collaboration</text>
  <text class="tag" x="450" y="88" text-anchor="middle">Samarinda, Indonesia · @rhmdftrianto</text>

  <!-- Right Side Pulsing Telemetry Wave -->
  <path d="M720 56 L748 56 L758 38 L770 72 L782 46 L794 56 L846 56" fill="none" stroke="#334155" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="flow" d="M720 56 L748 56 L758 38 L770 72 L782 46 L794 56 L846 56" fill="none" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="#1e293b" stroke-width="1.2"/>
</g>
</svg>`;
}
