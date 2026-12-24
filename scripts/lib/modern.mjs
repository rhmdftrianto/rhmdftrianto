// Modern SVG helpers: smooth vector AG Robot Mascot (berbasis Navbar.jsx),
// reusable glassmorphism defs, animated border tracers, dan keyframe builders.

export function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function makeRng(seed = 2026) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Konversi array [{t, css}] (detik) menjadi CSS @keyframes persentase
 */
export function buildPercentKeyframes(name, points, totalDur) {
  const body = points
    .map(({ t, css }) => `${Math.max(0, Math.min(100, (t / totalDur) * 100)).toFixed(3)}%{${css}}`)
    .join('');
  return `@keyframes ${name}{${body}}`;
}

/**
 * Konversi interval aktif [[start, end], ...] menjadi @keyframes opacity 0/1 (dipakai dgn step-end)
 */
export function buildStepVisibility(name, intervals, totalDur) {
  const ev = new Map([[0, 0]]);
  for (const [s, e] of intervals) {
    ev.set(Number(s.toFixed(3)), 1);
    if (e < totalDur) ev.set(Number(e.toFixed(3)), 0);
  }
  const sorted = [...ev.entries()].sort((a, b) => a[0] - b[0]);
  const pts = sorted.map(([t, op]) => ({ t, css: `opacity:${op}` }));
  if (pts[pts.length - 1].t < totalDur) {
    pts.push({ t: totalDur, css: `opacity:${sorted[sorted.length - 1][1]}` });
  }
  return buildPercentKeyframes(name, pts, totalDur);
}

/**
 * Smooth Vector AG Robot Mascot (terinspirasi langsung dari NavMascot di AG/frontend/src/components/Navbar.jsx)
 * Koordinat native: 0..48 x 0..52 (pusat horizontal x=24).
 * mode: 'normal' | 'blink' | 'happy' | 'alert' | 'fly'
 */
export function renderVectorMascot(mode = 'normal', { scale = 1, x = 0, y = 0 } = {}) {
  const antennaColor = mode === 'alert' ? '#fb7185' : mode === 'happy' ? '#34d399' : '#22d3ee';
  const eyeColor = mode === 'alert' ? '#fb7185' : mode === 'happy' ? '#34d399' : '#38bdf8';
  const smileColor = mode === 'alert' ? '#f59e0b' : mode === 'happy' ? '#34d399' : '#22d3ee';

  let eyes = '';
  if (mode === 'blink') {
    eyes =
      `<rect x="16.5" y="21.2" width="5" height="1.5" rx=".75" fill="${eyeColor}"/>` +
      `<rect x="26.5" y="21.2" width="5" height="1.5" rx=".75" fill="${eyeColor}"/>`;
  } else if (mode === 'happy') {
    eyes =
      `<path d="M16.5 22.5 Q19 19 21.5 22.5" fill="none" stroke="${eyeColor}" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M26.5 22.5 Q29 19 31.5 22.5" fill="none" stroke="${eyeColor}" stroke-width="2" stroke-linecap="round"/>`;
  } else if (mode === 'alert') {
    eyes =
      `<circle cx="19" cy="21.5" r="2.6" fill="${eyeColor}"/>` +
      `<circle cx="29" cy="21.5" r="2.6" fill="${eyeColor}"/>` +
      `<circle cx="19.8" cy="20.7" r=".9" fill="#ffffff"/>` +
      `<circle cx="29.8" cy="20.7" r=".9" fill="#ffffff"/>`;
  } else {
    eyes =
      `<ellipse cx="19" cy="21.5" rx="2.3" ry="2.6" fill="${eyeColor}"/>` +
      `<ellipse cx="29" cy="21.5" rx="2.3" ry="2.6" fill="${eyeColor}"/>` +
      `<circle cx="19.8" cy="20.6" r=".85" fill="#ffffff"/>` +
      `<circle cx="29.8" cy="20.6" r=".85" fill="#ffffff"/>`;
  }

  const smile =
    mode === 'alert'
      ? `<circle cx="24" cy="26.5" r="1.7" fill="none" stroke="${smileColor}" stroke-width="1.5"/>`
      : mode === 'happy'
        ? `<path d="M20 25.5 Q24 29 28 25.5" fill="none" stroke="${smileColor}" stroke-width="1.7" stroke-linecap="round"/>`
        : `<path d="M20.6 26 Q24 28.4 27.4 26" fill="none" stroke="${smileColor}" stroke-width="1.5" stroke-linecap="round"/>`;

  const flame =
    mode === 'fly' || mode === 'happy'
      ? `<path d="M19 42 L24 51 L29 42 Z" fill="#06b6d4" opacity=".85"/>` +
        `<path d="M21 42 L24 47.5 L27 42 Z" fill="#cffafe"/>`
      : `<ellipse cx="24" cy="45" rx="6.5" ry="2.2" fill="#22d3ee" opacity=".32"/>`;

  const hands =
    mode === 'happy'
      ? `<rect x="6" y="28" width="6" height="4" rx="2" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".9" transform="rotate(-32 9 30)"/>` +
        `<rect x="36" y="28" width="6" height="4" rx="2" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".9" transform="rotate(32 39 30)"/>`
      : `<rect x="13" y="34" width="6.5" height="4.5" rx="2.2" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".9"/>` +
        `<rect x="28.5" y="34" width="6.5" height="4.5" rx="2.2" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".9"/>`;

  const inner =
    `<!-- Antena & Beacon -->` +
    `<line x1="24" y1="6.5" x2="24" y2="12" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/>` +
    `<circle cx="24" cy="5" r="3.4" fill="${antennaColor}"/>` +
    `<circle cx="23.2" cy="4.2" r="1.2" fill="#ffffff"/>` +
    `<!-- Jetpack Thruster / Hover Aura -->` +
    `${flame}` +
    `<!-- Body Pod -->` +
    `<rect x="16" y="32" width="16" height="10" rx="5" fill="#e2e8f0" stroke="#94a3b8" stroke-width=".9"/>` +
    `<rect x="20.5" y="35.5" width="7" height="3.2" rx="1.6" fill="#0f172a"/>` +
    `<circle cx="24" cy="37.1" r="1.2" fill="${antennaColor}"/>` +
    `<!-- Telinga Samping -->` +
    `<rect x="6.5" y="18.5" width="3.8" height="8.5" rx="1.9" fill="#3b82f6"/>` +
    `<rect x="37.7" y="18.5" width="3.8" height="8.5" rx="1.9" fill="#3b82f6"/>` +
    `<!-- Kepala Robot Membulat -->` +
    `<rect x="9.5" y="11.5" width="29" height="22" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>` +
    `<path d="M15 13.5 H33" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>` +
    `<!-- Visor Kaca Gelap -->` +
    `<rect x="13" y="15.5" width="22" height="14.5" rx="6" fill="#0f172a" stroke="#1e293b" stroke-width="1"/>` +
    `<path d="M15.5 17.5 H26" stroke="#38bdf8" stroke-width=".9" stroke-linecap="round" opacity=".28"/>` +
    `<!-- Mata & Senyum Digital -->` +
    `${eyes}${smile}` +
    `<!-- Tangan -->` +
    `${hands}`;

  if (scale === 1 && x === 0 && y === 0) return `<g>${inner}</g>`;
  return `<g transform="translate(${x},${y}) scale(${scale})">${inner}</g>`;
}

/**
 * Reusable Top Specular Glass Highlight + Animated Perimeter Light Tracer
 */
export function renderGlassFrame(W, H, rx, accent, tracerDur = '9s', tracerDelay = '0s', idPrefix = 'gf') {
  const perimeter = Math.round(2 * (W + H));
  const seg = Math.round(perimeter * 0.14);
  const gap = perimeter - seg;
  return {
    defs:
      `<linearGradient id="${idPrefix}Spec" x1="0" y1="0" x2="1" y2="0">` +
      `<stop offset="0%" stop-color="${accent}" stop-opacity="0"/>` +
      `<stop offset="50%" stop-color="${accent}" stop-opacity=".75"/>` +
      `<stop offset="100%" stop-color="${accent}" stop-opacity="0"/>` +
      `</linearGradient>`,
    elements:
      `<!-- Base Glass Border -->` +
      `<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="${rx}" fill="none" stroke="#1e293b" stroke-width="1.2"/>` +
      `<!-- Animated Neon Perimeter Tracer -->` +
      `<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="${rx}" fill="none" stroke="${accent}" stroke-opacity=".55" stroke-width="1.4" stroke-dasharray="${seg} ${gap}" stroke-linecap="round">` +
      `<animate attributeName="stroke-dashoffset" from="${perimeter}" to="0" dur="${tracerDur}" begin="${tracerDelay}" repeatCount="indefinite"/>` +
      `</rect>` +
      `<!-- Top Specular Highlight (dari AG HomePage.jsx) -->` +
      `<rect x="28" y=".5" width="${W - 56}" height="1.5" rx=".75" fill="url(#${idPrefix}Spec)"/>`,
  };
}
