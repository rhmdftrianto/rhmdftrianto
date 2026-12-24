import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROFILE } from '../profile-data.mjs';
import { PORTRAIT_BLINK, PORTRAIT_OPEN, PORTRAIT_PALETTE, renderSpriteMatrix } from './pixel.mjs';
import { esc, makeRng, renderGlassFrame, renderVectorMascot } from './modern.mjs';

const FONT_SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif`;
const FONT_MONO = `ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;

const __cardsDir = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.resolve(__cardsDir, '../../assets');

/**
 * Muat foto custom assets/avatar.{jpg,jpeg,png,webp} menjadi Base64 data URI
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

/**
 * 1. Modern Sleek Section Header (900 x 44) — Unified Dark Glass Pill + Animated Signal Rail
 * Terbaca 100% tajam di GitHub Light Mode (background putih) MAUPUN Dark Mode!
 */
export function generateHeaderSvg(label, num = '01', accent = '#22d3ee') {
  const W = 900;
  const H = 44;
  const titleEstW = Math.round(label.length * 10.6);
  const pillW = Math.min(W - 140, 56 + titleEstW + 18);
  const lineStart = pillW + 16;
  const lineEnd = W - 12;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(label)}">
<style>
.num{font:700 11px ${FONT_MONO};fill:${accent};letter-spacing:.06em}
.ttl{font:800 13.5px ${FONT_SANS};letter-spacing:.14em}
.pulse{stroke-dasharray:56 360;animation:flow 3.8s linear infinite}
@keyframes flow{0%{stroke-dashoffset:416}100%{stroke-dashoffset:0}}
@keyframes dotGlow{0%,100%{opacity:.45}50%{opacity:1}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
  <linearGradient id="pillBg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#0f172a"/>
    <stop offset="100%" stop-color="#091326"/>
  </linearGradient>
  <linearGradient id="ttlGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#ffffff"/>
    <stop offset="72%" stop-color="#e0f2fe"/>
    <stop offset="100%" stop-color="${accent}"/>
  </linearGradient>
  <linearGradient id="railGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="${accent}" stop-opacity=".75"/>
    <stop offset="55%" stop-color="#3b82f6" stop-opacity=".45"/>
    <stop offset="100%" stop-color="#6366f1" stop-opacity=".18"/>
  </linearGradient>
</defs>

<!-- Unified Dark Glass Header Pill (100% terbaca di Light Mode & Dark Mode!) -->
<rect x="0.75" y="5" width="${pillW}" height="34" rx="10" fill="url(#pillBg)" stroke="${accent}" stroke-opacity=".62" stroke-width="1.3"/>
<!-- Number Sub-Badge inside Pill -->
<rect x="6" y="10" width="32" height="24" rx="7" fill="#020617" stroke="${accent}" stroke-opacity=".42" stroke-width="1"/>
<text class="num" x="22" y="25.5" text-anchor="middle">${esc(num)}</text>

<!-- Sleek Uppercase Title inside Dark Pill -->
<text class="ttl" x="50" y="26.5" fill="url(#ttlGrad)">${esc(label)}</text>

<!-- Trailing Animated Signal Rail (pakai rect agar linearGradient horizontal terender mulus di Light & Dark Mode!) -->
<rect x="${lineStart}" y="21.2" width="${lineEnd - lineStart}" height="1.6" rx="0.8" fill="url(#railGrad)"/>
<line class="pulse" x1="${lineStart}" y1="22" x2="${lineEnd}" y2="22" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>
<circle r="3.4" fill="${accent}">
  <animateMotion path="M${lineStart} 22 H${lineEnd}" dur="3.8s" repeatCount="indefinite"/>
</circle>
<circle cx="${lineStart}" cy="22" r="2.8" fill="${accent}" style="animation:dotGlow 2.4s ease-in-out infinite"/>
<circle cx="${lineEnd}" cy="22" r="2.4" fill="#6366f1" opacity=".8"/>
</svg>`;
}

/**
 * 2. Modern Interactive About HUD Card (900 x 304)
 */
export function generateAboutSvg() {
  const W = 900;
  const H = 304;
  const rng = makeRng(202607);
  const frame = renderGlassFrame(W, H, 16, '#22d3ee', '11s', '-1s', 'ab');

  const customAvatar = loadCustomAvatarDataUri();
  const pScale = 5;
  const px0 = 138 - (22 * pScale) / 2;
  const py0 = 132 - (22 * pScale) / 2 + 4;

  const portraitContent = customAvatar
    ? `<image href="${customAvatar.uri}" x="72" y="66" width="132" height="132" preserveAspectRatio="xMidYMid slice"/>` +
      `<circle cx="138" cy="132" r="66" fill="url(#photoVignette)"/>` +
      `<!-- Gentle Holographic Scanline over Photo -->` +
      `<rect x="72" y="66" width="132" height="18" fill="url(#scanSheen)" style="animation:photoScan 6.5s ease-in-out infinite"/>`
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

  // Smooth Vector AG Robot Mascot bobbing & blinking near bottom-right of portrait
  const miniBotNorm = renderVectorMascot('normal', { scale: 0.78 });
  const miniBotBlink = renderVectorMascot('blink', { scale: 0.78 });

  const twDots = [];
  for (let i = 0; i < 18; i++) {
    const x = 18 + Math.floor(rng() * 86) * 10;
    const y = 16 + Math.floor(rng() * 27) * 10;
    if (x > 255 && x < 875 && y > 28 && y < 274) continue;
    if (x > 50 && x < 230 && y > 35 && y < 255) continue;
    twDots.push(
      `<circle class="tw" cx="${x}" cy="${y}" r="1.8" fill="#38bdf8" style="animation-delay:${(-rng() * 4).toFixed(1)}s"/>`
    );
  }

  const stats = [
    { k: 'BASE', v: PROFILE.location, col: '#22d3ee' },
    { k: 'EDUCATION', v: 'Universitas Mulawarman (S1 SI)', col: '#38bdf8' },
    { k: 'CURRENT ROLE', v: 'Sales Consultant · PT. Subur Makmur Jaya', col: '#34d399' },
    { k: 'CERTIFICATIONS', v: PROFILE.certHighlight, col: '#f59e0b' },
    { k: 'EXPERIENCE', v: PROFILE.experienceHighlight, col: '#818cf8' },
    { k: 'LANGUAGES', v: PROFILE.languages, col: '#fb7185' },
  ];

  const statCells = stats
    .map((s, idx) => {
      const colIdx = idx % 2;
      const rowIdx = Math.floor(idx / 2);
      const sx = 282 + colIdx * 300;
      const sy = 132 + rowIdx * 50;
      const d = (idx * 0.45).toFixed(2);
      return (
        `<g>` +
        `<rect x="${sx}" y="${sy}" width="290" height="42" rx="10" fill="#081022" fill-opacity=".92" stroke="#1e293b"/>` +
        `<rect x="${sx}" y="${sy + 9}" width="3.2" height="24" rx="1.6" fill="${s.col}" style="animation:barPulse 4s ease-in-out ${d}s infinite"/>` +
        `<text class="k" x="${sx + 14}" y="${sy + 16.5}">${esc(s.k)}</text>` +
        `<text class="v" x="${sx + 14}" y="${sy + 33}">${esc(s.v)}</text>` +
        `</g>`
      );
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="About Rahmad Fitrianto, S.Kom., Sistem Informasi graduate from Universitas Mulawarman, Samarinda, Indonesia">
<style>
.h{font:800 24px ${FONT_SANS};fill:#f8fafc;letter-spacing:-.02em}
.r{font:600 13.5px ${FONT_SANS};fill:#38bdf8}
.d{font:400 13px ${FONT_SANS};fill:#94a3b8}
.k{font:700 9.5px ${FONT_MONO};fill:#64748b;letter-spacing:.09em}
.v{font:600 12px ${FONT_SANS};fill:#e2e8f0}
.badge{font:700 10.5px ${FONT_MONO};fill:#22d3ee}
.online{font:700 9.5px ${FONT_MONO};fill:#34d399;letter-spacing:.08em}
.tw{opacity:.15;animation:tw 3.8s ease-in-out infinite}
@keyframes tw{50%{opacity:.85}}
@keyframes pingR{0%{transform:scale(1);opacity:.8}85%,100%{transform:scale(1.26);opacity:0}}
@keyframes dotPing{0%{transform:scale(1);opacity:.85}85%,100%{transform:scale(2.4);opacity:0}}
@keyframes barPulse{0%,100%{opacity:.65}50%{opacity:1}}
@keyframes photoScan{0%,60%{transform:translateY(-26px);opacity:0}72%{opacity:.75}92%{transform:translateY(138px);opacity:.45}100%{transform:translateY(144px);opacity:0}}
.gloss{animation:gloss 8.5s ease-in-out 1.5s infinite}
@keyframes gloss{0%{transform:translateX(-280px)}28%,100%{transform:translateX(1180px)}}
.blink-open{animation:bOpen 4.2s step-end infinite}
.blink-closed{animation:bClosed 4.2s step-end infinite}
@keyframes bOpen{0%,93%{opacity:1}94%,100%{opacity:0}}
@keyframes bClosed{0%,93%{opacity:0}94%,100%{opacity:1}}
.botBob{animation:botBob 2.8s ease-in-out infinite}
@keyframes botBob{0%,100%{transform:translate(174px,162px)}50%{transform:translate(174px,154px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>

<defs>
  <linearGradient id="cardBg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#0d172c"/>
    <stop offset="100%" stop-color="#070d1d"/>
  </linearGradient>
  <radialGradient id="topGlow" cx="15%" cy="15%" r="55%">
    <stop offset="0%" stop-color="#22d3ee" stop-opacity=".14"/>
    <stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="hudRing" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#22d3ee"/>
    <stop offset="50%" stop-color="#3b82f6"/>
    <stop offset="100%" stop-color="#818cf8"/>
  </linearGradient>
  <linearGradient id="glossGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#38bdf8" stop-opacity="0"/>
    <stop offset="50%" stop-color="#38bdf8" stop-opacity=".08"/>
    <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="scanSheen" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#22d3ee" stop-opacity="0"/>
    <stop offset="50%" stop-color="#22d3ee" stop-opacity=".28"/>
    <stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="avatarGlow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#22d3ee" stop-opacity=".32"/>
    <stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="photoVignette" cx="50%" cy="46%" r="54%">
    <stop offset="66%" stop-color="#020617" stop-opacity="0"/>
    <stop offset="100%" stop-color="#020617" stop-opacity=".46"/>
  </radialGradient>
  ${frame.defs}
  <clipPath id="aboutClip"><rect width="${W}" height="${H}" rx="16"/></clipPath>
  <clipPath id="portraitCircle"><circle cx="138" cy="132" r="66"/></clipPath>
</defs>

<g clip-path="url(#aboutClip)">
  <rect width="${W}" height="${H}" fill="url(#cardBg)"/>
  <rect width="${W}" height="${H}" fill="url(#topGlow)"/>
  ${twDots.join('')}

  <!-- Left Portrait Glass Panel -->
  <rect x="22" y="22" width="234" height="260" rx="14" fill="#030816" fill-opacity=".75" stroke="#1e293b"/>
  <circle cx="138" cy="132" r="88" fill="url(#avatarGlow)"/>

  <!-- Expanding Sonar Pulse behind Portrait -->
  <circle cx="138" cy="132" r="70" fill="none" stroke="#22d3ee" stroke-width="1.2" opacity="0" style="transform-origin:138px 132px;animation:pingR 3.8s ease-out infinite"/>

  <!-- Dual Counter-Rotating JARVIS HUD Rings -->
  <circle cx="138" cy="132" r="78" fill="none" stroke="url(#hudRing)" stroke-width="2.2" stroke-dasharray="38 14 10 14" stroke-linecap="round">
    <animateTransform attributeName="transform" type="rotate" from="0 138 132" to="360 138 132" dur="14s" repeatCount="indefinite"/>
  </circle>
  <circle cx="138" cy="132" r="86" fill="none" stroke="#38bdf8" stroke-opacity=".3" stroke-width="1" stroke-dasharray="4 6">
    <animateTransform attributeName="transform" type="rotate" from="360 138 132" to="0 138 132" dur="22s" repeatCount="indefinite"/>
  </circle>

  <!-- Embedded Portrait / Fallback Pixel Art -->
  <circle cx="138" cy="132" r="66" fill="#0f172a"/>
  <g clip-path="url(#portraitCircle)">
    ${portraitContent}
  </g>
  <circle cx="138" cy="132" r="66" fill="none" stroke="#22d3ee" stroke-opacity=".6" stroke-width="1.8"/>

  <!-- Smooth Vector AG Robot Mascot hovering beside Portrait -->
  <g class="botBob">
    <g class="blink-open">${miniBotNorm}</g>
    <g class="blink-closed" opacity="0">${miniBotBlink}</g>
  </g>

  <!-- GPA Glass Pill -->
  <rect x="44" y="230" width="188" height="32" rx="10" fill="#0b1428" stroke="#22d3ee" stroke-opacity=".4"/>
  <circle cx="62" cy="246" r="3.5" fill="#34d399"/>
  <text class="badge" x="144" y="250" text-anchor="middle">S.KOM · IPK ${esc(PROFILE.gpa)}</text>

  <!-- Top-Right Live Status Chip -->
  <g>
    <rect x="716" y="24" width="156" height="26" rx="13" fill="#062922" stroke="#34d399" stroke-opacity=".4"/>
    <circle cx="732" cy="37" r="3.5" fill="#34d399" style="transform-origin:732px 37px;animation:dotPing 2.2s ease-out infinite"/>
    <circle cx="732" cy="37" r="3" fill="#34d399"/>
    <text class="online" x="744" y="40.5">ONLINE · UTC+8</text>
  </g>

  <!-- Right Bio & Stats HUD -->
  <text class="h" x="282" y="50">${esc(PROFILE.fullName)}, ${esc(PROFILE.degree)}</text>
  <text class="r" x="282" y="73">${esc(PROFILE.headline)}</text>
  <text class="d" x="282" y="97">${esc(PROFILE.bioLine1)}</text>
  <text class="d" x="282" y="115">${esc(PROFILE.bioLine2)}</text>

  <!-- 2x3 Glass Stat Grid -->
  ${statCells}

  <!-- Sweeping Light Gloss -->
  <polygon class="gloss" points="0,0 160,0 90,${H} -70,${H}" fill="url(#glossGrad)"/>

  ${frame.elements}
</g>
</svg>`;
}

/**
 * Interactive-style Animated Micro-Scene Icon for Stack Cards (50x50 glass box)
 */
function renderStackMicroScene(type, accent) {
  if (type === 'network') {
    return (
      `<g transform="translate(368,20)">` +
      `<rect width="50" height="50" rx="12" fill="#070e1f" stroke="${accent}" stroke-opacity=".4"/>` +
      `<line x1="25" y1="15" x2="13" y2="35" stroke="#334155" stroke-width="1.6"/>` +
      `<line x1="25" y1="15" x2="37" y2="35" stroke="#334155" stroke-width="1.6"/>` +
      `<line x1="13" y1="35" x2="37" y2="35" stroke="#334155" stroke-width="1.4" stroke-dasharray="3 2"/>` +
      `<!-- Traveling Data Packets along network wires -->` +
      `<circle r="2.2" fill="${accent}"><animateMotion path="M25 15 L13 35 L37 35 Z" dur="2.8s" repeatCount="indefinite"/></circle>` +
      `<circle r="2" fill="#22d3ee"><animateMotion path="M37 35 L25 15 L13 35 Z" dur="2.8s" begin="-1.4s" repeatCount="indefinite"/></circle>` +
      `<circle cx="25" cy="15" r="4.2" fill="${accent}"/>` +
      `<circle cx="13" cy="35" r="3.6" fill="#38bdf8"/>` +
      `<circle cx="37" cy="35" r="3.6" fill="#34d399"/>` +
      `<circle cx="25" cy="15" r="9" fill="none" stroke="${accent}" stroke-width="1" class="sonar"/>` +
      `</g>`
    );
  }
  if (type === 'diagram') {
    return (
      `<g transform="translate(368,20)">` +
      `<rect width="50" height="50" rx="12" fill="#070e1f" stroke="${accent}" stroke-opacity=".4"/>` +
      `<path d="M25 18 V26 H14 V33 M25 26 H36 V33" fill="none" stroke="#475569" stroke-width="1.6"/>` +
      `<circle r="2.2" fill="#22d3ee"><animateMotion path="M25 18 V26 H14 V33" dur="2.2s" repeatCount="indefinite"/></circle>` +
      `<circle r="2.2" fill="${accent}"><animateMotion path="M25 18 V26 H36 V33" dur="2.2s" begin="-1.1s" repeatCount="indefinite"/></circle>` +
      `<rect x="16" y="9" width="18" height="9" rx="2.5" fill="${accent}"/>` +
      `<rect x="7" y="33" width="14" height="9" rx="2.5" fill="#38bdf8"/>` +
      `<rect x="29" y="33" width="14" height="9" rx="2.5" fill="#22d3ee"/>` +
      `</g>`
    );
  }
  if (type === 'uiux') {
    return (
      `<g transform="translate(368,20)">` +
      `<rect width="50" height="50" rx="12" fill="#070e1f" stroke="${accent}" stroke-opacity=".4"/>` +
      `<rect x="9" y="10" width="32" height="30" rx="5" fill="#131e36" stroke="${accent}" stroke-width="1.2"/>` +
      `<rect x="14" y="15" width="14" height="5" rx="2" fill="${accent}"/>` +
      `<rect x="14" y="23" width="22" height="3.5" rx="1.5" fill="#38bdf8" opacity=".65"/>` +
      `<rect x="14" y="30" width="15" height="6" rx="2" fill="${accent}" opacity=".45"/>` +
      `<!-- Interactive Mini Cursor Clicking Button -->` +
      `<circle cx="24" cy="33" r="6" fill="none" stroke="#22d3ee" stroke-width="1.2" class="clickRip"/>` +
      `<path d="M24 33 L24 42 L26.5 39.8 L28.6 43.2 L30 42.4 L27.9 39 L31 39 Z" fill="#ffffff" class="miniCur"/>` +
      `</g>`
    );
  }
  // ops: Live Animated Bar Chart + Flowing Trend Arrow
  return (
    `<g transform="translate(368,20)">` +
    `<rect width="50" height="50" rx="12" fill="#070e1f" stroke="${accent}" stroke-opacity=".4"/>` +
    `<rect x="9" y="28" width="6" height="13" rx="2" fill="#38bdf8" style="transform-origin:12px 41px;animation:bGrow 2.4s ease-in-out infinite"/>` +
    `<rect x="18" y="22" width="6" height="19" rx="2" fill="${accent}" style="transform-origin:21px 41px;animation:bGrow 2.4s ease-in-out -.6s infinite"/>` +
    `<rect x="27" y="16" width="6" height="25" rx="2" fill="#22d3ee" style="transform-origin:30px 41px;animation:bGrow 2.4s ease-in-out -1.2s infinite"/>` +
    `<rect x="36" y="11" width="6" height="30" rx="2" fill="${accent}" style="transform-origin:39px 41px;animation:bGrow 2.4s ease-in-out -1.8s infinite"/>` +
    `</g>`
  );
}

/**
 * 3. Modern Competency & Stack Card (440 x 214) — Animated Progress Bars + Shimmer + Border Tracer
 */
export function generateStackCardSvg(card, cardIndex) {
  const W = 440;
  const H = 214;
  const glossDelay = (cardIndex * 1.1).toFixed(1);
  const frame = renderGlassFrame(W, H, 16, card.accent, '9s', `${(-cardIndex * 2.2).toFixed(1)}s`, `st${cardIndex}`);

  const chips = card.skills
    .map((sk, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 20 + col * 204;
      const cy = 84 + row * 39;
      const pct = sk.level === 3 ? 0.88 : sk.level === 2 ? 0.68 : 0.45;
      const barW = Math.round(172 * pct);
      const levelTxt = sk.level === 3 ? 'PRO' : 'MID';
      const shimDelay = (idx * 0.45).toFixed(2);
      return (
        `<g>` +
        `<rect x="${cx}" y="${cy}" width="196" height="32" rx="8" fill="#070e1f" fill-opacity=".92" stroke="#1e293b"/>` +
        `<text class="chip" x="${cx + 10}" y="${cy + 14.5}">${esc(sk.name)}</text>` +
        `<text class="lvl" x="${cx + 186}" y="${cy + 14.5}" text-anchor="end">${levelTxt}</text>` +
        `<!-- Animated Progress Bar Track -->` +
        `<rect x="${cx + 10}" y="${cy + 21.5}" width="176" height="4.5" rx="2.2" fill="#162238"/>` +
        `<rect x="${cx + 10}" y="${cy + 21.5}" width="${barW}" height="4.5" rx="2.2" fill="url(#barG)"/>` +
        `<rect x="${cx + 10}" y="${cy + 21.5}" width="26" height="4.5" rx="2.2" fill="#ffffff" opacity="0" style="animation:barSweep 3.8s ease-in-out ${shimDelay}s infinite"/>` +
        `</g>`
      );
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(card.ariaLabel)}">
<style>
.badge{font:700 9.5px ${FONT_MONO};fill:${card.accent};letter-spacing:.1em}
.title{font:800 18.5px ${FONT_SANS};fill:#f8fafc;letter-spacing:-.01em}
.chip{font:600 10.8px ${FONT_SANS};fill:#e2e8f0}
.lvl{font:700 8.5px ${FONT_MONO};fill:${card.accent};opacity:.85}
.sonar{transform-origin:25px 15px;animation:sonar 2.6s ease-out infinite}
@keyframes sonar{0%{transform:scale(.6);opacity:.9}100%{transform:scale(1.8);opacity:0}}
.clickRip{transform-origin:24px 33px;animation:clickRip 2.8s ease-out infinite}
@keyframes clickRip{0%,50%{transform:scale(.3);opacity:0}62%{transform:scale(.8);opacity:.95}100%{transform:scale(1.9);opacity:0}}
.miniCur{animation:miniCur 2.8s ease-in-out infinite}
@keyframes miniCur{0%,100%{transform:translate(8px,-10px)}52%,68%{transform:translate(0,0)}}
@keyframes bGrow{0%,100%{transform:scaleY(.55)}50%{transform:scaleY(1)}}
@keyframes barSweep{0%{transform:translateX(0);opacity:0}20%{opacity:.55}55%{transform:translateX(125px);opacity:0}100%{transform:translateX(125px);opacity:0}}
.gloss{animation:gloss 8s ease-in-out ${glossDelay}s infinite}
@keyframes gloss{0%{transform:translateX(-160px)}28%,100%{transform:translateX(600px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#0d172c"/>
    <stop offset="100%" stop-color="#070d1d"/>
  </linearGradient>
  <radialGradient id="cGlow" cx="88%" cy="14%" r="48%">
    <stop offset="0%" stop-color="${card.accent}" stop-opacity=".18"/>
    <stop offset="100%" stop-color="${card.accent}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="barG" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="${card.accent}" stop-opacity=".75"/>
    <stop offset="100%" stop-color="#22d3ee"/>
  </linearGradient>
  <linearGradient id="gl" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="${card.accent}" stop-opacity="0"/>
    <stop offset="50%" stop-color="${card.accent}" stop-opacity=".09"/>
    <stop offset="100%" stop-color="${card.accent}" stop-opacity="0"/>
  </linearGradient>
  ${frame.defs}
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="16"/></clipPath>
</defs>

<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#cGlow)"/>

  <text class="badge" x="22" y="34">${esc(card.badge)}</text>
  <text class="title" x="22" y="59">${esc(card.title)}</text>

  ${renderStackMicroScene(card.icon, card.accent)}
  ${chips}

  <polygon class="gloss" points="0,0 110,0 55,${H} -55,${H}" fill="url(#gl)"/>
  ${frame.elements}
</g>
</svg>`;
}

/**
 * Live Animated Mini App Mockup Window (110x106px) on right side of each Project Card!
 */
function renderProjectMockup(type, accent) {
  if (type === 'phone') {
    // Faznet Mobile Redesign: Sleek Phone + Animated SUS 93 Radial Ring + Tap Ripple
    return (
      `<g transform="translate(310,24)">` +
      `<rect width="108" height="108" rx="14" fill="#060c1b" stroke="${accent}" stroke-opacity=".38"/>` +
      `<!-- Phone Frame -->` +
      `<rect x="26" y="10" width="56" height="88" rx="10" fill="#0f172a" stroke="#334155" stroke-width="1.4"/>` +
      `<rect x="44" y="14" width="20" height="3" rx="1.5" fill="#1e293b"/>` +
      `<!-- Animated SUS 93 Donut Arc inside Phone -->` +
      `<circle cx="54" cy="44" r="15" fill="none" stroke="#1e293b" stroke-width="4"/>` +
      `<circle cx="54" cy="44" r="15" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round" stroke-dasharray="94" transform="rotate(-90 54 44)" class="arcDraw"/>` +
      `<text x="54" y="47.5" text-anchor="middle" style="font:800 10px ${FONT_MONO};fill:#f8fafc">93</text>` +
      `<!-- UI Cards & Tap Ripple -->` +
      `<rect x="33" y="66" width="42" height="8" rx="3" fill="#1e293b"/>` +
      `<rect x="33" y="78" width="42" height="12" rx="4" fill="${accent}" fill-opacity=".28" stroke="${accent}" stroke-opacity=".6"/>` +
      `<circle cx="54" cy="84" r="8" fill="none" stroke="#22d3ee" stroke-width="1.2" class="tapRip"/>` +
      `</g>`
    );
  }
  if (type === 'browser') {
    // Personal Portfolio SI: Live Browser + Flowing Sparkline + Orbiting HUD
    return (
      `<g transform="translate(310,24)">` +
      `<rect width="108" height="108" rx="14" fill="#060c1b" stroke="${accent}" stroke-opacity=".38"/>` +
      `<rect x="10" y="16" width="88" height="76" rx="8" fill="#0f172a" stroke="#334155" stroke-width="1.3"/>` +
      `<circle cx="18" cy="24" r="2" fill="#fb7185"/>` +
      `<circle cx="25" cy="24" r="2" fill="#f59e0b"/>` +
      `<circle cx="32" cy="24" r="2" fill="#34d399"/>` +
      `<line x1="10" y1="31" x2="98" y2="31" stroke="#1e293b"/>` +
      `<rect x="18" y="38" width="38" height="6" rx="2.5" fill="${accent}"/>` +
      `<rect x="18" y="48" width="28" height="4" rx="2" fill="#475569"/>` +
      `<circle cx="78" cy="46" r="9" fill="#0b1428" stroke="${accent}" stroke-width="1.3" stroke-dasharray="10 4"><animateTransform attributeName="transform" type="rotate" from="0 78 46" to="360 78 46" dur="8s" repeatCount="indefinite"/></circle>` +
      `<path d="M18 80 L34 72 L48 76 L64 62 L78 68 L90 58" fill="none" stroke="#1e3a5f" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M18 80 L34 72 L48 76 L64 62 L78 68 L90 58" fill="none" stroke="${accent}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="28 110" class="spFlow"/>` +
      `</g>`
    );
  }
  if (type === 'bot') {
    // Telkom Akses Telegram Bot: Sequential Animated Chat Bubbles!
    return (
      `<g transform="translate(310,24)">` +
      `<rect width="108" height="108" rx="14" fill="#060c1b" stroke="${accent}" stroke-opacity=".38"/>` +
      `<rect x="10" y="12" width="88" height="18" rx="6" fill="#0f172a"/>` +
      `<circle cx="20" cy="21" r="3.5" fill="${accent}"/>` +
      `<text x="28" y="24" style="font:700 8px ${FONT_MONO};fill:#e2e8f0">ODP-BOT</text>` +
      `<!-- Chat Bubble 1 (User command) -->` +
      `<g class="msg1">` +
      `<rect x="34" y="36" width="62" height="18" rx="6" fill="#1e3a5f"/>` +
      `<text x="41" y="48" style="font:700 8.5px ${FONT_MONO};fill:#bae6fd">/cek odp04</text>` +
      `</g>` +
      `<!-- Chat Bubble 2 (Bot fetching) -->` +
      `<g class="msg2">` +
      `<rect x="12" y="59" width="58" height="16" rx="6" fill="#1e293b"/>` +
      `<text x="19" y="70" style="font:600 8px ${FONT_MONO};fill:#94a3b8">Query DB...</text>` +
      `</g>` +
      `<!-- Chat Bubble 3 (Bot OK response) -->` +
      `<g class="msg3">` +
      `<rect x="12" y="80" width="82" height="18" rx="6" fill="#062c24" stroke="#34d399" stroke-opacity=".5"/>` +
      `<text x="19" y="92" style="font:700 8.5px ${FONT_MONO};fill:#34d399">42m · VALID ✓</text>` +
      `</g>` +
      `</g>`
    );
  }
  // chart / datmin: Live ML Cluster Scatter + Rotating Radar Sweep
  return (
    `<g transform="translate(310,24)">` +
    `<rect width="108" height="108" rx="14" fill="#060c1b" stroke="${accent}" stroke-opacity=".38"/>` +
    `<circle cx="54" cy="54" r="36" fill="none" stroke="#1e293b" stroke-width="1" stroke-dasharray="3 3"/>` +
    `<circle cx="54" cy="54" r="20" fill="none" stroke="#1e293b" stroke-width="1"/>` +
    `<!-- Rotating Radar Line -->` +
    `<line x1="54" y1="54" x2="54" y2="18" stroke="${accent}" stroke-width="1.6" stroke-linecap="round" opacity=".75">` +
    `<animateTransform attributeName="transform" type="rotate" from="0 54 54" to="360 54 54" dur="5s" repeatCount="indefinite"/>` +
    `</line>` +
    `<!-- Cluster Points -->` +
    `<circle cx="34" cy="42" r="4" fill="#22d3ee" class="ndPulse"/>` +
    `<circle cx="42" cy="34" r="3" fill="#38bdf8"/>` +
    `<circle cx="72" cy="40" r="4" fill="${accent}" class="ndPulse" style="animation-delay:-1s"/>` +
    `<circle cx="68" cy="68" r="4.2" fill="#34d399" class="ndPulse" style="animation-delay:-2s"/>` +
    `<circle cx="36" cy="70" r="3.5" fill="#fb7185"/>` +
    `<circle cx="54" cy="54" r="3" fill="#f8fafc"/>` +
    `</g>`
  );
}

/**
 * 4. Modern Featured Project Card (440 x 202) — Live Mini App Preview + CTA Nudge
 */
export function generateProjectCardSvg(proj, cardIndex) {
  const W = 440;
  const H = 202;
  const glossDelay = (0.6 + cardIndex * 1.15).toFixed(1);
  const frame = renderGlassFrame(W, H, 16, proj.accent, '9.5s', `${(-cardIndex * 2.1).toFixed(1)}s`, `pr${cardIndex}`);

  let tx = 22;
  const toolPills = proj.tools
    .map((t) => {
      const pw = Math.round(t.length * 6.4 + 18);
      const pill =
        `<rect x="${tx}" y="158" width="${pw}" height="24" rx="7" fill="#070e1f" stroke="#1e293b"/>` +
        `<text class="tool" x="${tx + pw / 2}" y="174" text-anchor="middle">${esc(t)}</text>`;
      tx += pw + 6;
      return pill;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(proj.title)} — ${esc(proj.desc1)} ${esc(proj.desc2)}">
<style>
.tag{font:700 9.5px ${FONT_MONO};fill:${proj.accent};letter-spacing:.1em}
.title{font:800 18.5px ${FONT_SANS};fill:#f8fafc;letter-spacing:-.01em}
.desc{font:400 12.2px ${FONT_SANS};fill:#94a3b8}
.metric{font:700 10.5px ${FONT_MONO};fill:#34d399}
.tool{font:600 10.5px ${FONT_SANS};fill:#cbd5e1}
.cta{font:700 10px ${FONT_MONO};fill:${proj.accent}}
.pulse{animation:pulse 2.2s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}
.ndPulse{animation:ndP 2.6s ease-in-out infinite}
@keyframes ndP{0%,100%{opacity:.55}50%{opacity:1}}
.arcDraw{animation:arcD 4.5s ease-in-out infinite}
@keyframes arcD{0%{stroke-dashoffset:94}40%,85%{stroke-dashoffset:7}100%{stroke-dashoffset:94}}
.tapRip{transform-origin:54px 84px;animation:tapR 3.2s ease-out infinite}
@keyframes tapR{0%,45%{transform:scale(.3);opacity:0}60%{transform:scale(.9);opacity:.9}100%{transform:scale(1.8);opacity:0}}
.spFlow{animation:spF 2.4s linear infinite}
@keyframes spF{0%{stroke-dashoffset:138}100%{stroke-dashoffset:0}}
.msg1{animation:m1 5.4s ease-out infinite}
.msg2{animation:m2 5.4s ease-out infinite}
.msg3{animation:m3 5.4s ease-out infinite}
@keyframes m1{0%,5%{opacity:0;transform:translateY(5px)}14%,88%{opacity:1;transform:translateY(0)}96%,100%{opacity:0}}
@keyframes m2{0%,24%{opacity:0;transform:translateY(5px)}34%,88%{opacity:1;transform:translateY(0)}96%,100%{opacity:0}}
@keyframes m3{0%,46%{opacity:0;transform:translateY(5px)}56%,88%{opacity:1;transform:translateY(0)}96%,100%{opacity:0}}
.nudge{animation:nudge 2.2s ease-in-out infinite}
@keyframes nudge{0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}}
.gloss{animation:gloss 8.5s ease-in-out ${glossDelay}s infinite}
@keyframes gloss{0%{transform:translateX(-160px)}28%,100%{transform:translateX(600px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#0d172c"/>
    <stop offset="100%" stop-color="#070d1d"/>
  </linearGradient>
  <radialGradient id="pGlow" cx="85%" cy="22%" r="52%">
    <stop offset="0%" stop-color="${proj.accent}" stop-opacity=".18"/>
    <stop offset="100%" stop-color="${proj.accent}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="gl" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="${proj.accent}" stop-opacity="0"/>
    <stop offset="50%" stop-color="${proj.accent}" stop-opacity=".09"/>
    <stop offset="100%" stop-color="${proj.accent}" stop-opacity="0"/>
  </linearGradient>
  ${frame.defs}
  <clipPath id="clip"><rect width="${W}" height="${H}" rx="16"/></clipPath>
</defs>

<g clip-path="url(#clip)">
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#pGlow)"/>

  <!-- Left Content -->
  <text class="tag" x="22" y="34">${esc(proj.tag)}</text>
  <text class="title" x="22" y="59">${esc(proj.title)}</text>
  <text class="desc" x="22" y="84">${esc(proj.desc1)}</text>
  <text class="desc" x="22" y="101">${esc(proj.desc2)}</text>

  <!-- Impact Metric Pill -->
  <rect x="22" y="114" width="${Math.round(proj.metric.length * 7.2 + 28)}" height="23" rx="7" fill="#062922" stroke="#34d399" stroke-opacity=".4"/>
  <circle cx="34" cy="125.5" r="3" fill="#34d399" class="pulse"/>
  <text class="metric" x="44" y="129">${esc(proj.metric)}</text>

  <!-- Live Animated Mini App Mockup on Right -->
  ${renderProjectMockup(proj.icon, proj.accent)}

  <!-- Subtle Interactive CTA Hint -->
  <g class="nudge">
    <text class="cta" x="364" y="149" text-anchor="middle">VIEW ↗</text>
  </g>

  <!-- Bottom Tool Pills -->
  ${toolPills}

  <polygon class="gloss" points="0,0 110,0 55,${H} -55,${H}" fill="url(#gl)"/>
  ${frame.elements}
</g>
</svg>`;
}

/**
 * 5. Modern Aurora-Wave Footer Banner (900 x 122)
 */
export function generateFooterSvg() {
  const W = 900;
  const H = 122;
  const frame = renderGlassFrame(W, H, 16, '#22d3ee', '10s', '-2s', 'ft');
  const botNorm = renderVectorMascot('normal', { scale: 1.05 });
  const botHappy = renderVectorMascot('happy', { scale: 1.05 });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Thanks for visiting Rahmad Fitrianto GitHub profile">
<style>
.title{font:800 18.5px ${FONT_SANS};fill:#f8fafc;letter-spacing:-.01em}
.sub{font:500 12.5px ${FONT_SANS};fill:#94a3b8}
.tag{font:700 10.5px ${FONT_MONO};fill:#22d3ee;letter-spacing:.06em}
.bob{animation:bob 2.8s ease-in-out infinite}
@keyframes bob{0%,100%{transform:translate(70px,30px)}50%{transform:translate(70px,22px)}}
.swapA{animation:sA 3.4s step-end infinite}
.swapB{animation:sB 3.4s step-end infinite}
@keyframes sA{0%,55%{opacity:1}56%,100%{opacity:0}}
@keyframes sB{0%,55%{opacity:0}56%,100%{opacity:1}}
.spark{animation:sparkUp 2.6s ease-out infinite}
@keyframes sparkUp{0%{opacity:0;transform:translate(0,0)}30%{opacity:1}100%{opacity:0;transform:translate(10px,-18px)}}
.waveA{animation:waveSlide 9s linear infinite}
.waveB{animation:waveSlide 13s linear reverse infinite}
@keyframes waveSlide{0%{transform:translateX(0)}100%{transform:translateX(-450px)}}
.flow{stroke-dasharray:46 280;animation:flow 3.8s linear infinite}
@keyframes flow{0%{stroke-dashoffset:326}100%{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs>
  <linearGradient id="fBg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#020617"/>
    <stop offset="100%" stop-color="#0d172c"/>
  </linearGradient>
  <linearGradient id="waveFill1" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#22d3ee" stop-opacity=".18"/>
    <stop offset="50%" stop-color="#3b82f6" stop-opacity=".24"/>
    <stop offset="100%" stop-color="#6366f1" stop-opacity=".18"/>
  </linearGradient>
  <linearGradient id="waveFill2" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#38bdf8" stop-opacity=".12"/>
    <stop offset="50%" stop-color="#22d3ee" stop-opacity=".18"/>
    <stop offset="100%" stop-color="#818cf8" stop-opacity=".12"/>
  </linearGradient>
  ${frame.defs}
  <clipPath id="fClip"><rect width="${W}" height="${H}" rx="16"/></clipPath>
</defs>

<g clip-path="url(#fClip)">
  <rect width="${W}" height="${H}" fill="url(#fBg)"/>

  <!-- Animated Undulating Aurora Waves -->
  <path class="waveA" d="M0 98 Q112 76 225 98 T450 98 T675 98 T900 98 T1125 98 T1350 98 V124 H0 Z" fill="url(#waveFill1)"/>
  <path class="waveB" d="M0 104 Q112 86 225 104 T450 104 T675 104 T900 104 T1125 104 T1350 104 V124 H0 Z" fill="url(#waveFill2)"/>

  <!-- Smooth Vector AG Robot Mascot Waving -->
  <g class="bob">
    <g class="swapA">${botNorm}</g>
    <g class="swapB" opacity="0">${botHappy}</g>
    <text class="tag spark" x="48" y="14">✦</text>
    <text class="tag spark" x="56" y="8" style="animation-delay:-1.3s;fill:#34d399">HI!</text>
  </g>

  <text class="title" x="450" y="42" text-anchor="middle">Let's Connect &amp; Build Something Impactful!</text>
  <text class="sub" x="450" y="65" text-anchor="middle">Open for IT Support, System Analyst, UI/UX Design &amp; Tech Collaboration</text>

  <!-- Centered Glowing Status Pill -->
  <rect x="334" y="76" width="232" height="24" rx="12" fill="#070e1f" fill-opacity=".9" stroke="#22d3ee" stroke-opacity=".38"/>
  <circle cx="349" cy="88" r="3" fill="#34d399"/>
  <text class="tag" x="456" y="91.5" text-anchor="middle">SAMARINDA, ID · @RHMDFTRIANTO</text>

  <!-- Right Side Live Telemetry Pulse -->
  <path d="M726 56 L754 56 L764 36 L776 74 L788 46 L800 56 L852 56" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="flow" d="M726 56 L754 56 L764 36 L776 74 L788 46 L800 56 L852 56" fill="none" stroke="#22d3ee" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>

  ${frame.elements}
</g>
</svg>`;
}
