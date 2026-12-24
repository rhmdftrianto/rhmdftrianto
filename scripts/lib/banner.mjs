import { PROFILE, THEME } from '../profile-data.mjs';
import {
  esc,
  layoutPixelText,
  makeRng,
  renderSpriteMatrix,
  ROBOT_FRAMES,
  ROBOT_PALETTE,
} from './pixel.mjs';

/**
 * Helper: ubah daftar keyframe [{t, val}] dalam detik menjadi CSS @keyframes string
 */
function buildPercentKeyframes(name, points, totalDur) {
  const body = points
    .map(({ t, css }) => {
      const pct = Math.max(0, Math.min(100, (t / totalDur) * 100)).toFixed(3);
      return `${pct}%{${css}}`;
    })
    .join('');
  return `@keyframes ${name}{${body}}`;
}

/**
 * Helper: buat keyframe step-end opacity (0 atau 1) untuk frame sprite tertentu
 */
function buildStepVisibility(name, activeIntervals, totalDur) {
  const events = new Map();
  events.set(0, 0);
  for (const [start, end] of activeIntervals) {
    events.set(Number(start.toFixed(3)), 1);
    if (end < totalDur) {
      events.set(Number(end.toFixed(3)), 0);
    }
  }
  const sorted = [...events.entries()].sort((a, b) => a[0] - b[0]);
  const pts = sorted.map(([t, op]) => ({ t, css: `opacity:${op}` }));
  if (pts[pts.length - 1].t < totalDur) {
    pts.push({ t: totalDur, css: `opacity:${sorted[sorted.length - 1][1]}` });
  }
  return buildPercentKeyframes(name, pts, totalDur);
}

/**
 * Interpolasi warna linear cyan -> sky -> blue -> indigo berdasarkan posisi horizontal
 */
function gradientTileColor(ratio) {
  if (ratio < 0.35) return '#22d3ee';
  if (ratio < 0.65) return '#38bdf8';
  if (ratio < 0.85) return '#60a5fa';
  return '#818cf8';
}

export function generateBannerSvg() {
  const W = 1200;
  const H = 320;
  const rng = makeRng(202604);

  // 1. Pixel-art hero title (2 baris: RAHMAD + FITRIANTO)
  const line1 = layoutPixelText('RAHMAD', 52, 74, 11, 9);
  const line2 = layoutPixelText('FITRIANTO', 52, 140, 11, 9);
  const allNamePixels = [
    ...line1.pixels.map((p) => ({ ...p, rowGroup: 0, maxCol: line1.totalCols })),
    ...line2.pixels.map((p) => ({ ...p, rowGroup: 1, maxCol: line2.totalCols })),
  ];

  // Pilih ~58 paket data SMIL terbang dari workstation HUD (955, 130) menuju piksel huruf
  const flyingPackets = [];
  const nameRects = [];

  allNamePixels.forEach((p, idx) => {
    const ratio = p.gx / Math.max(1, p.maxCol);
    const baseColor = gradientTileColor(ratio);
    const arriveDelay = 0.08 + p.rowGroup * 0.28 + p.gx * 0.015 + p.gy * 0.01;
    const shineDelay = (p.gx * 0.055 + p.rowGroup * 0.35).toFixed(2);

    nameRects.push(
      `<rect class="px-tile" x="${p.x}" y="${p.y}" width="${p.size}" height="${p.size}" rx="2" fill="${baseColor}" style="animation-delay:${arriveDelay.toFixed(2)}s,${shineDelay}s"/>`
    );

    if (idx % 3 === 0 || idx === allNamePixels.length - 1) {
      const startX = 955 + Math.round((rng() - 0.5) * 40);
      const startY = 132 + Math.round((rng() - 0.5) * 30);
      const ctrlX = Math.round((startX + p.x) * 0.52 + (rng() - 0.5) * 60);
      const ctrlY = Math.round(Math.min(startY, p.y) - 42 - rng() * 55);
      const launch = Math.max(0.02, arriveDelay - 0.42);
      flyingPackets.push(
        `<rect width="7" height="7" rx="1.5" fill="${baseColor}" opacity="0">` +
          `<animateMotion path="M${startX} ${startY} Q${ctrlX} ${ctrlY} ${p.x + 1} ${p.y + 1}" begin="${launch.toFixed(2)}s" dur="0.46s" fill="freeze"/>` +
          `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.88;1" begin="${launch.toFixed(2)}s" dur="0.46s" fill="freeze"/>` +
          `</rect>`
      );
    }
  });

  // 2. Twinkling background tiles (meniru nuansa tech grid AG + contribution squares)
  const twinkleTiles = [];
  const twColors = ['#0c4a6e', '#0284c7', '#22d3ee', '#3b82f6', '#6366f1'];
  for (let i = 0; i < 42; i++) {
    const gx = Math.floor(rng() * 98) * 12 + 12;
    const gy = Math.floor(rng() * 24) * 12 + 12;
    // Hindari area judul utama & layar monitor agar tetap bersih
    if (gx > 40 && gx < 680 && gy > 60 && gy < 270) continue;
    if (gx > 815 && gx < 1125 && gy > 52 && gy < 228) continue;
    const col = twColors[Math.floor(rng() * twColors.length)];
    const dur = (3.2 + rng() * 3.8).toFixed(1);
    const delay = (-rng() * 5.0).toFixed(1);
    twinkleTiles.push(
      `<rect x="${gx}" y="${gy}" width="9" height="9" rx="2" fill="${col}" opacity="0.14" style="animation:twTile ${dur}s ease-in-out ${delay}s infinite"/>`
    );
  }

  // 3. Cycling Role Badges (5 peran dari typing_roles Portfolio AG)
  const roles = PROFILE.typingRoles;
  const roleCycleDur = 15; // 3 detik per role
  const roleSlice = 100 / roles.length;
  const roleKeyframes = roles
    .map((_, idx) => {
      const s = idx * roleSlice;
      const inEnd = s + 2.2;
      const outStart = s + roleSlice - 2.4;
      const outEnd = s + roleSlice;
      return (
        `@keyframes role${idx}{` +
        `0%,${Math.max(0, s - 0.1).toFixed(2)}%{opacity:0;transform:translateY(6px)}` +
        `${inEnd.toFixed(2)}%,${outStart.toFixed(2)}%{opacity:1;transform:translateY(0)}` +
        `${Math.min(100, outEnd).toFixed(2)}%,100%{opacity:0;transform:translateY(-6px)}` +
        `}`
      );
    })
    .join('\n');

  const roleElements = roles
    .map(
      (role, idx) =>
        `<g style="animation:role${idx} ${roleCycleDur}s ease-in-out infinite;opacity:0">` +
        `<text class="role-txt" x="80" y="256">${esc(role)}</text>` +
        `</g>`
    )
    .join('\n');

  // 4. Master Story Loop untuk AG Robot Mascot & Workstation (durasi 14 detik)
  const D = 14.0;
  // Posisi X, Y Robot Mascot (scale 3 -> ukuran 42x42px)
  // Dock kiri monitor: (770, 148) -> Terbang ke depan monitor (820, 114) saat alert -> Scan -> Happy -> Kembali dock
  const robotPath = [
    { t: 0.0, css: 'transform:translate(768px,146px)' },
    { t: 1.4, css: 'transform:translate(768px,139px)' },
    { t: 2.8, css: 'transform:translate(768px,146px)' },
    { t: 4.2, css: 'transform:translate(768px,140px)' },
    { t: 4.9, css: 'transform:translate(768px,144px)' }, // alert muncul!
    { t: 5.5, css: 'transform:translate(788px,118px)' }, // terbang mendekati monitor
    { t: 6.3, css: 'transform:translate(804px,112px)' }, // posisi scan
    { t: 7.4, css: 'transform:translate(804px,118px)' }, // hover sambil scan
    { t: 8.2, css: 'transform:translate(804px,106px)' }, // loncat happy saat resolved!
    { t: 8.8, css: 'transform:translate(804px,115px)' },
    { t: 9.5, css: 'transform:translate(804px,108px)' },
    { t: 10.6, css: 'transform:translate(784px,132px)' }, // glide kembali ke dock
    { t: 11.8, css: 'transform:translate(768px,146px)' },
    { t: 13.0, css: 'transform:translate(768px,140px)' },
    { t: 14.0, css: 'transform:translate(768px,146px)' },
  ];

  // Interval frame sprite (step-end, saling eksklusif!)
  // Idle: 0..1.8, 2.0..4.9, 11.8..12.8, 13.0..14.0
  // Blink: 1.8..2.0, 12.8..13.0
  // FlyA / FlyB (alternating tiap 0.25s selama 4.9..8.0 dan 10.2..11.8)
  // Happy: 8.0..10.2
  const idleIntervals = [
    [0.0, 1.8],
    [2.0, 4.9],
    [11.8, 12.8],
    [13.0, 14.0],
  ];
  const blinkIntervals = [
    [1.8, 2.0],
    [12.8, 13.0],
  ];
  const flyAIntervals = [];
  const flyBIntervals = [];
  const addFlyToggle = (from, to) => {
    let toggle = true;
    for (let t = from; t < to - 0.01; t += 0.22) {
      const end = Math.min(to, t + 0.22);
      if (toggle) flyAIntervals.push([t, end]);
      else flyBIntervals.push([t, end]);
      toggle = !toggle;
    }
  };
  addFlyToggle(4.9, 8.0);
  addFlyToggle(10.2, 11.8);
  const happyIntervals = [[8.0, 10.2]];

  const kfRobotMove = buildPercentKeyframes('rmove', robotPath, D);
  const kfIdle = buildStepVisibility('r_idle', idleIntervals, D);
  const kfBlink = buildStepVisibility('r_blink', blinkIntervals, D);
  const kfFlyA = buildStepVisibility('r_flyA', flyAIntervals, D);
  const kfFlyB = buildStepVisibility('r_flyB', flyBIntervals, D);
  const kfHappy = buildStepVisibility('r_happy', happyIntervals, D);

  // State monitor & efek sinkron dengan loop 14s
  const kfAlertPop = buildStepVisibility('alertPop', [[4.8, 5.7]], D);
  const kfScanBeam = buildPercentKeyframes(
    'scanBeam',
    [
      { t: 0.0, css: 'opacity:0' },
      { t: 5.9, css: 'opacity:0' },
      { t: 6.1, css: 'opacity:0.85' },
      { t: 7.7, css: 'opacity:0.85' },
      { t: 8.0, css: 'opacity:0' },
      { t: 14.0, css: 'opacity:0' },
    ],
    D
  );
  const kfScrNormal = buildStepVisibility(
    'scrNormal',
    [
      [0.0, 4.7],
      [11.2, 14.0],
    ],
    D
  );
  const kfScrAlert = buildStepVisibility('scrAlert', [[4.7, 7.9]], D);
  const kfScrOk = buildStepVisibility('scrOk', [[7.9, 11.2]], D);
  const kfPlusPop = buildPercentKeyframes(
    'plusPop',
    [
      { t: 0.0, css: 'opacity:0;transform:translateY(6px)' },
      { t: 7.9, css: 'opacity:0;transform:translateY(6px)' },
      { t: 8.2, css: 'opacity:1;transform:translateY(0)' },
      { t: 9.6, css: 'opacity:1;transform:translateY(-14px)' },
      { t: 10.2, css: 'opacity:0;transform:translateY(-20px)' },
      { t: 14.0, css: 'opacity:0;transform:translateY(6px)' },
    ],
    D
  );

  const robotScale = 3;
  const rIdleSvg = renderSpriteMatrix(ROBOT_FRAMES.idle, ROBOT_PALETTE, { scale: robotScale, rx: 0.5 });
  const rBlinkSvg = renderSpriteMatrix(ROBOT_FRAMES.blink, ROBOT_PALETTE, { scale: robotScale, rx: 0.5 });
  const rFlyASvg = renderSpriteMatrix(ROBOT_FRAMES.flyA, ROBOT_PALETTE, { scale: robotScale, rx: 0.5 });
  const rFlyBSvg = renderSpriteMatrix(ROBOT_FRAMES.flyB, ROBOT_PALETTE, { scale: robotScale, rx: 0.5 });
  const rHappySvg = renderSpriteMatrix(ROBOT_FRAMES.happy, ROBOT_PALETTE, { scale: robotScale, rx: 0.5 });

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Rahmad Fitrianto, S.Kom. — Sistem Informasi, IT Support, System Analyst &amp; UI/UX Design">
<title>Rahmad Fitrianto, S.Kom. — GitHub Profile Banner</title>
<style>
.pill-txt{font:600 11px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;fill:#67e8f9;letter-spacing:.06em}
.sub-txt{font:500 13.5px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;fill:#94a3b8}
.sub-hi{font:600 13.5px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;fill:#e2e8f0}
.role-txt{font:600 15px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;fill:#e0f2fe}
.mono-xs{font:600 10px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:#94a3b8}
.mono-cyan{font:700 10.5px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:#22d3ee}
.mono-ok{font:700 11px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:#34d399}
.mono-err{font:700 11px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;fill:#fb7185}
.lg{font:500 11px -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;fill:#64748b}

.px-tile{animation:pxGrow .5s ease-out both,pxShine 7.5s ease-in-out infinite}
@keyframes pxGrow{0%{opacity:.28;fill:#38bdf8}45%{opacity:1;fill:#e0f2fe}100%{opacity:1}}
@keyframes pxShine{0%,88%,100%{filter:none}93%{fill:#e0f2fe}}
@keyframes twTile{0%,100%{opacity:.1}50%{opacity:.65}}
@keyframes pingRing{0%{transform:scale(1);opacity:.85}80%,100%{transform:scale(2.4);opacity:0}}
@keyframes cursorBlink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes sparkFlow{0%{stroke-dashoffset:220}100%{stroke-dashoffset:-220}}
@keyframes orbDrift{0%,100%{transform:translate(0,0)}50%{transform:translate(14px,-10px)}}
@keyframes codeScroll{0%{transform:translateY(0)}100%{transform:translateY(-28px)}}
@keyframes steamRise{0%{opacity:0;transform:translate(0,0)}30%{opacity:.7}100%{opacity:0;transform:translate(4px,-18px)}}
@keyframes ledBlink{0%,49%{opacity:1}50%,100%{opacity:.25}}
@keyframes scanSweep{0%,100%{transform:translateY(0)}50%{transform:translateY(52px)}}
${roleKeyframes}
${kfRobotMove}
${kfIdle}
${kfBlink}
${kfFlyA}
${kfFlyB}
${kfHappy}
${kfAlertPop}
${kfScanBeam}
${kfScrNormal}
${kfScrAlert}
${kfScrOk}
${kfPlusPop}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>

<defs>
  <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="${THEME.bgDeep}"/>
    <stop offset="55%" stop-color="${THEME.bg}"/>
    <stop offset="100%" stop-color="#0f172a"/>
  </linearGradient>
  <pattern id="techGrid" width="24" height="24" patternUnits="userSpaceOnUse">
    <path d="M24 0H0V24" fill="none" stroke="#38bdf8" stroke-opacity=".07" stroke-width="1"/>
    <rect x="10.5" y="10.5" width="3" height="3" rx=".7" fill="#38bdf8" fill-opacity=".06"/>
  </pattern>
  <radialGradient id="orbCyan" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#22d3ee" stop-opacity=".22"/>
    <stop offset="100%" stop-color="#22d3ee" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="orbBlue" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#3b82f6" stop-opacity=".24"/>
    <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="accentBar" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#22d3ee"/>
    <stop offset="50%" stop-color="#3b82f6"/>
    <stop offset="100%" stop-color="#6366f1"/>
  </linearGradient>
  <linearGradient id="beamGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#22d3ee" stop-opacity=".48"/>
    <stop offset="100%" stop-color="#38bdf8" stop-opacity=".05"/>
  </linearGradient>
  <clipPath id="bannerClip"><rect width="${W}" height="${H}" rx="16"/></clipPath>
  <clipPath id="monitorClip"><rect x="874" y="88" width="206" height="106" rx="4"/></clipPath>
</defs>

<g clip-path="url(#bannerClip)">
  <!-- Background & AG Tech Grid -->
  <rect width="${W}" height="${H}" fill="url(#bgGrad)"/>
  <rect width="${W}" height="${H}" fill="url(#techGrid)"/>

  <!-- Drifting Aurora Orbs (dari Hero AG Portfolio) -->
  <circle cx="190" cy="70" r="190" fill="url(#orbCyan)" style="animation:orbDrift 9s ease-in-out infinite"/>
  <circle cx="980" cy="145" r="220" fill="url(#orbBlue)" style="animation:orbDrift 11s ease-in-out -4s infinite"/>

  <!-- Top Neon Hairline -->
  <rect x="0" y="0" width="${W}" height="3" fill="url(#accentBar)" opacity=".85"/>

  <!-- Twinkling Pixel Grid Tiles -->
  ${twinkleTiles.join('')}

  <!-- JARVIS HUD Concentric Rotating Rings (di belakang workstation, terinspirasi AG) -->
  <g opacity=".55">
    <circle cx="976" cy="146" r="118" fill="none" stroke="#22d3ee" stroke-width="1" stroke-opacity=".26" stroke-dasharray="8 7">
      <animateTransform attributeName="transform" type="rotate" from="0 976 146" to="360 976 146" dur="28s" repeatCount="indefinite"/>
    </circle>
    <circle cx="976" cy="146" r="94" fill="none" stroke="#3b82f6" stroke-width="1.2" stroke-opacity=".3" stroke-dasharray="18 10 4 10">
      <animateTransform attributeName="transform" type="rotate" from="360 976 146" to="0 976 146" dur="20s" repeatCount="indefinite"/>
    </circle>
  </g>

  <!-- STATUS PILL (Terbuka untuk Peluang Kerja & Kolaborasi TI) -->
  <g>
    <rect x="52" y="28" width="290" height="26" rx="13" fill="#0f172a" fill-opacity=".9" stroke="#22d3ee" stroke-opacity=".35"/>
    <circle cx="68" cy="41" r="4" fill="#34d399" opacity=".7" style="transform-origin:68px 41px;animation:pingRing 2.2s ease-out infinite"/>
    <circle cx="68" cy="41" r="3.5" fill="#34d399"/>
    <text class="pill-txt" x="81" y="45">OPEN FOR IT OPPORTUNITIES &amp; COLLAB</text>
  </g>

  <!-- PIXEL-ART HERO NAME: RAHMAD FITRIANTO -->
  <g aria-label="Rahmad Fitrianto">
    ${nameRects.join('')}
  </g>
  <!-- SMIL Flying Data Packets assembling the pixel name -->
  <g>${flyingPackets.join('')}</g>

  <!-- SUBTITLE: S.Kom · Universitas Mulawarman · Handle -->
  <text class="sub-hi" x="52" y="216">S.Kom.<tspan class="sub-txt"> · Sistem Informasi · Universitas Mulawarman · </tspan><tspan fill="#38bdf8">@rhmdftrianto</tspan></text>

  <!-- CYCLING TYPING ROLE PILL (5 Peran Utama dari Portfolio AG) -->
  <g>
    <rect x="52" y="232" width="290" height="36" rx="12" fill="#0f172a" fill-opacity=".92" stroke="#38bdf8" stroke-opacity=".35"/>
    <rect x="52" y="232" width="290" height="1" fill="#22d3ee" opacity=".35"/>
    <circle cx="68" cy="250" r="4" fill="#22d3ee" style="transform-origin:68px 250px;animation:pingRing 2.4s ease-out infinite"/>
    <circle cx="68" cy="250" r="3.5" fill="#22d3ee"/>
    ${roleElements}
    <rect x="322" y="242" width="2.5" height="16" rx="1" fill="#22d3ee" style="animation:cursorBlink .9s step-end infinite"/>
  </g>

  <!-- Quick Location + GPA Chips beside Role Pill -->
  <g>
    <rect x="354" y="232" width="134" height="36" rx="12" fill="#0f172a" fill-opacity=".75" stroke="#1e293b"/>
    <circle cx="370" cy="250" r="3.5" fill="#38bdf8"/>
    <text class="sub-txt" x="381" y="254" style="font-size:12.5px">Samarinda, ID</text>

    <rect x="498" y="232" width="138" height="36" rx="12" fill="#0f172a" fill-opacity=".75" stroke="#1e293b"/>
    <text class="mono-cyan" x="567" y="254" text-anchor="middle" style="font-size:12px">IPK 3.98 / 4.00</text>
  </g>

  <!-- RIGHT ANIMATED SCENE: WORKSTATION + SERVER + AG ROBOT MASCOT -->
  <g id="workstation">
    <!-- Desk Surface -->
    <rect x="752" y="218" width="398" height="10" rx="4" fill="#1e293b" stroke="#334155" stroke-width="1"/>
    <rect x="756" y="220" width="390" height="2" rx="1" fill="#38bdf8" opacity=".28"/>
    <!-- Desk Legs / Underglow -->
    <rect x="780" y="228" width="10" height="44" rx="2" fill="#0f172a" stroke="#1e293b"/>
    <rect x="1116" y="228" width="10" height="44" rx="2" fill="#0f172a" stroke="#1e293b"/>

    <!-- Monitor Stand -->
    <rect x="965" y="200" width="24" height="18" fill="#1e293b"/>
    <rect x="942" y="213" width="70" height="6" rx="3" fill="#334155"/>

    <!-- Monitor Outer Frame -->
    <rect x="866" y="66" width="222" height="136" rx="10" fill="#0f172a" stroke="#334155" stroke-width="2"/>
    <rect x="870" y="70" width="214" height="128" rx="7" fill="#020617"/>

    <!-- Monitor Top Window Chrome -->
    <rect x="874" y="74" width="206" height="14" rx="3" fill="#0f172a"/>
    <circle cx="882" cy="81" r="2.6" fill="#fb7185"/>
    <circle cx="891" cy="81" r="2.6" fill="#f59e0b"/>
    <circle cx="900" cy="81" r="2.6" fill="#34d399"/>
    <text class="mono-xs" x="912" y="84" style="font-size:8.5px">SI-MONITOR · @rhmdftrianto</text>

    <!-- Monitor Inner Animated Screen -->
    <g clip-path="url(#monitorClip)">
      <rect x="874" y="88" width="206" height="106" fill="#071021"/>

      <!-- STATE 1: Live Network & System Analysis Dashboard -->
      <g style="animation:scrNormal ${D}s step-end infinite">
        <!-- Scrolling Code / Telemetry Lines -->
        <g style="animation:codeScroll 4.5s linear infinite">
          <rect x="884" y="96" width="54" height="4" rx="2" fill="#22d3ee" opacity=".8"/>
          <rect x="944" y="96" width="42" height="4" rx="2" fill="#334155"/>
          <rect x="884" y="106" width="88" height="4" rx="2" fill="#38bdf8" opacity=".6"/>
          <rect x="884" y="116" width="42" height="4" rx="2" fill="#818cf8" opacity=".8"/>
          <rect x="932" y="116" width="60" height="4" rx="2" fill="#334155"/>
          <rect x="884" y="126" width="72" height="4" rx="2" fill="#34d399" opacity=".7"/>
          <rect x="884" y="136" width="50" height="4" rx="2" fill="#22d3ee" opacity=".5"/>
        </g>
        <!-- Live Sparkline Pulse (ciri khas AG index.css!) -->
        <path d="M884 168 L908 160 L928 164 L952 146 L976 154 L1004 136 L1030 144 L1068 128" fill="none" stroke="#1e3a5f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M884 168 L908 160 L928 164 L952 146 L976 154 L1004 136 L1030 144 L1068 128" fill="none" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="36 180" style="animation:sparkFlow 2.6s linear infinite"/>
        <text class="mono-cyan" x="884" y="186">VLAN: OK · SLA 99.9%</text>
      </g>

      <!-- STATE 2: Ticket / Bug Alert -->
      <g opacity="0" style="animation:scrAlert ${D}s step-end infinite">
        <rect x="874" y="88" width="206" height="106" fill="#240b16"/>
        <!-- Pixel Warning Icon -->
        <rect x="971" y="102" width="12" height="12" rx="2" fill="#fb7185"/>
        <rect x="965" y="114" width="24" height="12" rx="2" fill="#fb7185"/>
        <rect x="959" y="126" width="36" height="10" rx="2" fill="#fb7185"/>
        <rect x="975" y="108" width="4" height="12" fill="#0f172a"/>
        <rect x="975" y="124" width="4" height="4" fill="#0f172a"/>
        <text class="mono-err" x="977" y="156" text-anchor="middle">TICKET #404 · ALERT</text>
        <text class="mono-xs" x="977" y="172" text-anchor="middle" fill="#fda4af">SCANNING ODP NODE...</text>
        <!-- Scanning Horizontal Laser Bar -->
        <rect x="874" y="96" width="206" height="4" fill="#22d3ee" opacity=".75" style="animation:scanSweep 1.1s ease-in-out infinite"/>
      </g>

      <!-- STATE 3: Resolved + UI/UX Wireframe Success -->
      <g opacity="0" style="animation:scrOk ${D}s step-end infinite">
        <rect x="874" y="88" width="206" height="106" fill="#06211c"/>
        <!-- Mini Wireframe + Checkmark -->
        <rect x="888" y="100" width="66" height="46" rx="5" fill="#0f172a" stroke="#34d399" stroke-width="1.2"/>
        <rect x="895" y="108" width="34" height="5" rx="2" fill="#22d3ee"/>
        <rect x="895" y="118" width="52" height="4" rx="2" fill="#334155"/>
        <rect x="895" y="126" width="24" height="12" rx="3" fill="#34d399" opacity=".35"/>
        <rect x="923" y="126" width="24" height="12" rx="3" fill="#38bdf8" opacity=".35"/>
        <text class="mono-ok" x="968" y="118">RESOLVED ✓</text>
        <text class="mono-cyan" x="968" y="135">UX SUS 93 (A)</text>
        <text class="mono-xs" x="888" y="176" fill="#6ee7b7">ALL SYSTEMS NOMINAL</text>
      </g>
    </g>

    <!-- Mini Server Rack Tower (kanan monitor) -->
    <g>
      <rect x="1098" y="132" width="38" height="86" rx="5" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
      <rect x="1104" y="142" width="26" height="12" rx="2" fill="#1e293b"/>
      <circle cx="1110" cy="148" r="2" fill="#34d399" style="animation:ledBlink 1.4s step-end infinite"/>
      <circle cx="1117" cy="148" r="2" fill="#22d3ee" style="animation:ledBlink 2.1s step-end -.7s infinite"/>
      <rect x="1104" y="160" width="26" height="12" rx="2" fill="#1e293b"/>
      <circle cx="1110" cy="166" r="2" fill="#38bdf8" style="animation:ledBlink 1.8s step-end -.3s infinite"/>
      <circle cx="1117" cy="166" r="2" fill="#34d399"/>
      <rect x="1104" y="178" width="26" height="12" rx="2" fill="#1e293b"/>
      <circle cx="1110" cy="184" r="2" fill="#f59e0b" style="animation:ledBlink 2.6s step-end -1.1s infinite"/>
      <rect x="1104" y="198" width="26" height="4" rx="2" fill="#334155"/>
      <rect x="1104" y="206" width="18" height="4" rx="2" fill="#334155"/>
    </g>

    <!-- Coffee Mug + Animated Steam (kiri bawah meja) -->
    <g>
      <rect x="830" y="198" width="18" height="20" rx="3" fill="#e2e8f0"/>
      <rect x="833" y="201" width="12" height="5" rx="1" fill="#38bdf8" opacity=".6"/>
      <path d="M848 202 h5 a3 3 0 0 1 0 9 h-5" fill="none" stroke="#cbd5e1" stroke-width="2.5"/>
      <rect x="834" y="191" width="3" height="5" rx="1" fill="#94a3b8" style="animation:steamRise 2.4s ease-out infinite"/>
      <rect x="841" y="192" width="3" height="5" rx="1" fill="#94a3b8" style="animation:steamRise 2.4s ease-out -1.2s infinite"/>
    </g>

    <!-- Cyan Scan Beam dari Robot ke Monitor -->
    <polygon points="844,132 874,98 874,184" fill="url(#beamGrad)" opacity="0" style="animation:scanBeam ${D}s linear infinite"/>

    <!-- AG ROBOT MASCOT (Animated Movement + Step-End Sprite Frames!) -->
    <g style="animation:rmove ${D}s linear infinite">
      <!-- Hover Shadow / Cyan Thruster Halo -->
      <ellipse cx="21" cy="48" rx="12" ry="3.5" fill="#22d3ee" opacity=".25"/>
      <!-- Pose Frames -->
      <g style="animation:r_idle ${D}s step-end infinite">${rIdleSvg}</g>
      <g opacity="0" style="animation:r_blink ${D}s step-end infinite">${rBlinkSvg}</g>
      <g opacity="0" style="animation:r_flyA ${D}s step-end infinite">${rFlyASvg}</g>
      <g opacity="0" style="animation:r_flyB ${D}s step-end infinite">${rFlyBSvg}</g>
      <g opacity="0" style="animation:r_happy ${D}s step-end infinite">${rHappySvg}</g>

      <!-- Alert "!" Bubble saat Ticket Muncul -->
      <g opacity="0" style="animation:alertPop ${D}s step-end infinite">
        <rect x="13" y="-22" width="16" height="16" rx="4" fill="#fb7185"/>
        <rect x="20" y="-19" width="2.5" height="7" fill="#ffffff"/>
        <rect x="20" y="-10" width="2.5" height="2.5" fill="#ffffff"/>
      </g>

      <!-- Floating "+1 OK" Popup saat Resolved -->
      <g opacity="0" style="animation:plusPop ${D}s linear infinite">
        <text class="mono-ok" x="21" y="-10" text-anchor="middle">+1 SLA ✓</text>
      </g>
    </g>
  </g>

  <!-- BOTTOM CIRCUIT SPARKLINE + AG COLOR LEGEND -->
  <g>
    <path d="M52 292 H340 L352 284 H560 L572 292 H735" fill="none" stroke="#1e293b" stroke-width="1.5"/>
    <path d="M52 292 H340 L352 284 H560 L572 292 H735" fill="none" stroke="#22d3ee" stroke-width="1.8" stroke-dasharray="44 260" stroke-linecap="round" style="animation:sparkFlow 4.2s linear infinite"/>
    <circle cx="52" cy="292" r="3" fill="#22d3ee"/>
    <circle cx="735" cy="292" r="3" fill="#6366f1"/>

    <text class="lg" x="1032" y="296" text-anchor="end">Less</text>
    ${THEME.levels
      .map(
        (c, i) =>
          `<rect x="${1040 + i * 13}" y="286" width="10" height="10" rx="2" fill="${c}"/>`
      )
      .join('')}
    <text class="lg" x="1112" y="296">More</text>
  </g>

  <!-- Outer Crisp Border -->
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="#1e293b" stroke-width="1.2"/>
</g>
</svg>`;
}
