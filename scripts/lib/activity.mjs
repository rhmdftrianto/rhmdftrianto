import { PROFILE, THEME } from '../profile-data.mjs';
import {
  buildPercentKeyframes,
  buildStepVisibility,
  esc,
  makeRng,
  renderGlassFrame,
  renderVectorMascot,
} from './modern.mjs';

const FONT_SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif`;
const FONT_MONO = `ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;

/**
 * Ambil data kontribusi GitHub 52 minggu terakhir secara live.
 */
export async function fetchGitHubContributions(username) {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

  if (token) {
    try {
      const query = `
        query($login: String!) {
          user(login: $login) {
            contributionsCollection {
              contributionCalendar {
                totalContributions
                weeks {
                  contributionDays {
                    contributionCount
                    contributionLevel
                    date
                  }
                }
              }
            }
          }
        }`;
      const res = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'User-Agent': 'rhmdftrianto-profile-generator',
        },
        body: JSON.stringify({ query, variables: { login: username } }),
      });
      if (res.ok) {
        const json = await res.json();
        const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
        if (cal && Array.isArray(cal.weeks)) {
          const levelMap = {
            NONE: 0,
            FIRST_QUARTILE: 1,
            SECOND_QUARTILE: 2,
            THIRD_QUARTILE: 3,
            FOURTH_QUARTILE: 4,
          };
          const weeks = cal.weeks.slice(-52).map((w) => {
            const count = w.contributionDays.reduce((s, d) => s + d.contributionCount, 0);
            const maxLv = w.contributionDays.reduce(
              (m, d) => Math.max(m, levelMap[d.contributionLevel] || 0),
              0
            );
            return { count, level: maxLv };
          });
          const activeDays = cal.weeks.reduce(
            (s, w) => s + w.contributionDays.filter((d) => d.contributionCount > 0).length,
            0
          );
          return { source: 'graphql', total: cal.totalContributions, activeDays, weeks };
        }
      }
    } catch {
      // fallback
    }
  }

  try {
    const res = await fetch(`https://github.com/users/${username}/contributions`, {
      headers: { 'User-Agent': 'rhmdftrianto-profile-generator' },
    });
    if (res.ok) {
      const html = await res.text();
      const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
      const total = totalMatch ? Number(totalMatch[1].replace(/,/g, '')) : 0;

      const cellRegex = /data-date="([^"]+)"[^>]*data-level="(\d)"/g;
      const days = [];
      let m;
      while ((m = cellRegex.exec(html)) !== null) {
        days.push({ date: m[1], level: Number(m[2]) });
      }
      days.sort((a, b) => a.date.localeCompare(b.date));

      const weeks = [];
      for (let i = 0; i < days.length; i += 7) {
        const slice = days.slice(i, i + 7);
        const maxLv = slice.reduce((acc, d) => Math.max(acc, d.level), 0);
        const approxCount = slice.reduce((acc, d) => acc + d.level * 2, 0);
        weeks.push({ count: approxCount, level: maxLv });
      }
      const activeDays = days.filter((d) => d.level > 0).length;
      return { source: 'public', total, activeDays, weeks: weeks.slice(-52) };
    }
  } catch {
    // offline
  }

  return { source: 'offline', total: 0, activeDays: 0, weeks: [] };
}

/**
 * 8 Titik Perjalanan Akademik & Karir nyata disinkronkan persis dari Portfolio AG (http://localhost:5173/)
 * Urutan kronologis 2018 -> 2026:
 * 1. Jul 2018 – Jun 2021 : SMK Negeri 7 Samarinda (TKJ)
 * 2. Jan 2020 – Apr 2020 : IT Support (PKL) · BPKAD Kota Samarinda
 * 3. Agu 2021 – Des 2025 : S1 Sistem Informasi · Universitas Mulawarman
 * 4. Feb 2022 – Des 2025 : Staf KPSDM (INFORSA) & Staf Mobile Legends (UKM E-Sports)
 * 5. Agu 2023 – Des 2023 : UI/UX Bootcamp (MSIB 5) · PT. GreatEdu Global Mahardika
 * 6. Feb 2024 – Jun 2024 : Helpdesk (MSIB 6) · PT. Telkom Akses Balikpapan
 * 7. Des 2025            : Lulus S.Kom. (IPK 3.98 / 4.00) · Universitas Mulawarman
 * 8. Feb 2026 – Sekarang : Sales Consultant · PT. Subur Makmur Jaya
 */
const CAREER_MILESTONES = [
  { col: 3, year: '2018', short: 'SMKN 7', popup: 'SMKN 7 TKJ', color: '#f59e0b', peak: 2 },
  { col: 9, year: '2020', short: 'BPKAD', popup: 'IT Support BPKAD', color: '#38bdf8', peak: 2 },
  { col: 15, year: '2021', short: 'UNMUL', popup: 'UNMUL S1 SI', color: '#60a5fa', peak: 3 },
  { col: 22, year: '2022', short: 'INFORSA', popup: 'INFORSA & E-Sports', color: '#818cf8', peak: 3 },
  { col: 29, year: '2023', short: 'GreatEdu', popup: 'UI/UX GreatEdu', color: '#fb7185', peak: 3 },
  { col: 35, year: '2024', short: 'Telkom', popup: 'Helpdesk Telkom', color: '#f59e0b', peak: 4 },
  { col: 42, year: '2025', short: 'S.Kom', popup: 'S.Kom · IPK 3.98', color: '#22d3ee', peak: 4 },
  { col: 49, year: '2026', short: 'Subur MJ', popup: 'Sales Consultant', color: '#34d399', peak: 4 },
];

function buildCareerTerrain() {
  const heights = new Array(52).fill(0);
  const milestoneMap = new Map();

  for (const m of CAREER_MILESTONES) {
    milestoneMap.set(m.col, m);
    heights[m.col] = Math.max(heights[m.col], m.peak);
    if (m.col - 1 >= 0) heights[m.col - 1] = Math.max(heights[m.col - 1], Math.max(1, m.peak - 1));
    if (m.col + 1 < 52) heights[m.col + 1] = Math.max(heights[m.col + 1], Math.max(1, m.peak - 1));
    if (m.col - 2 >= 0) heights[m.col - 2] = Math.max(heights[m.col - 2], Math.max(1, m.peak - 2));
    if (m.col + 2 < 52) heights[m.col + 2] = Math.max(heights[m.col + 2], Math.max(1, m.peak - 2));
  }

  return heights.map((level, idx) => ({
    level,
    count: level,
    milestone: milestoneMap.get(idx) || null,
  }));
}

/**
 * Generate modern interactive activity.svg (900 x 294)
 * Menampilkan titik karir kronologis dari Portfolio AG (2018-2026) + sinkronisasi live GitHub commits!
 */
export function generateActivitySvg(contribData) {
  const W = 900;
  const H = 294;
  const rng = makeRng(202612);
  const frame = renderGlassFrame(W, H, 16, '#34d399', '11s', '-3s', 'ac');

  const hasAnyLive = Boolean(contribData && contribData.total > 0);
  const isFullLive = Boolean(contribData && contribData.activeDays >= 20 && contribData.weeks.length >= 20);

  const columns = isFullLive
    ? Array.from({ length: 52 }, (_, i) => {
        const src = contribData.weeks[contribData.weeks.length - 52 + i] || { count: 0, level: 0 };
        const matchedMilestone = CAREER_MILESTONES.find((m) => m.col === i) || null;
        return {
          level: Math.max(0, Math.min(4, src.level)),
          count: src.count,
          milestone: matchedMilestone,
        };
      })
    : buildCareerTerrain();

  const START_X = 46;
  const COL_PITCH = 15;
  const COL_W = 12;
  const GROUND_Y = 212;
  const BLOCK_H = 14;
  const BOT_SCALE = 0.66; // ~32x34px
  const BOT_H = 34;
  const BOT_HALF_W = 16;

  const colCenterX = (c) => START_X + c * COL_PITCH + COL_W / 2;
  const surfaceY = (c) => GROUND_Y - columns[c].level * BLOCK_H;

  // 8 Career Milestone Orbs (sinkron persis dengan Portfolio AG http://localhost:5173/)
  const gems = CAREER_MILESTONES.map((m) => ({
    col: m.col,
    x: colCenterX(m.col),
    y: surfaceY(m.col) - 20,
    year: m.year,
    short: m.short,
    label: m.popup,
    color: m.color,
  }));

  const gemByCol = new Map(gems.map((g, idx) => [g.col, { ...g, idx }]));

  // === PHYSICS SIMULATION FOR SMOOTH HOVER-BOT ===
  const movePts = [];
  const collectTimes = new Map();
  let t = 0;

  // Mulai di kolom 0 (langsung terlihat sejak frame ke-0)
  const startY = surfaceY(0) - BOT_H - 1;
  movePts.push({ t: 0, x: colCenterX(0) - BOT_HALF_W, y: startY });
  t += 0.35;
  movePts.push({ t, x: colCenterX(0) - BOT_HALF_W, y: startY - 5 });
  t += 0.25;
  movePts.push({ t, x: colCenterX(0) - BOT_HALF_W, y: startY });

  for (let c = 0; c < 51; c++) {
    const x0 = colCenterX(c) - BOT_HALF_W;
    const y0 = surfaceY(c) - BOT_H - 1;
    const x1 = colCenterX(c + 1) - BOT_HALF_W;
    const y1 = surfaceY(c + 1) - BOT_H - 1;
    const nextHasGem = gemByCol.has(c + 1);
    const heightDiff = Math.abs(columns[c + 1].level - columns[c].level);

    if (heightDiff > 0 || nextHasGem) {
      const segDur = 0.28 + heightDiff * 0.04;
      const arc = 12 + heightDiff * 6 + (nextHasGem ? 7 : 0);
      const steps = 4;
      for (let s = 1; s <= steps; s++) {
        const u = s / steps;
        const x = x0 + (x1 - x0) * u;
        const baseY = y0 + (y1 - y0) * u;
        const parabola = 4 * arc * u * (1 - u);
        movePts.push({ t: t + segDur * u, x, y: baseY - parabola });
      }
      t += segDur;
    } else {
      const segDur = 0.19;
      t += segDur;
      movePts.push({ t, x: x1, y: y1 });
    }

    if (nextHasGem) collectTimes.set(c + 1, t);
  }

  // Tiba di Portal Beacon (x = 830)
  const goalX = 830;
  const goalY = GROUND_Y - BOT_H - 1;
  t += 0.35;
  movePts.push({ t, x: goalX, y: goalY });
  const tGoal = t;

  // Selebrasi di garis finis
  movePts.push({ t: t + 0.32, x: goalX, y: goalY - 14 });
  movePts.push({ t: t + 0.64, x: goalX, y: goalY });
  movePts.push({ t: t + 0.96, x: goalX, y: goalY - 14 });
  movePts.push({ t: t + 1.28, x: goalX, y: goalY });
  movePts.push({ t: t + 1.85, x: goalX, y: goalY });
  t += 1.85;

  // Terbang keluar kanan agar loop mulus
  t += 0.8;
  movePts.push({ t, x: W + 36, y: goalY - 18 });
  const totalDur = Number(t.toFixed(3));

  const kfMove = buildPercentKeyframes(
    'rmv',
    movePts.map((p) => ({
      t: p.t,
      css: `transform:translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`,
    })),
    totalDur
  );
  const kfFly = buildStepVisibility('rfFly', [[0, tGoal]], totalDur);
  const kfHappy = buildStepVisibility('rfHap', [[tGoal, totalDur]], totalDur);

  const kfProg = buildPercentKeyframes(
    'progBar',
    [
      { t: 0, css: 'transform:scaleX(0.02)' },
      { t: tGoal, css: 'transform:scaleX(1)' },
      { t: totalDur - 0.15, css: 'transform:scaleX(1)' },
      { t: totalDur, css: 'transform:scaleX(0.02)' },
    ],
    totalDur
  );

  // Build Gems, Shockwaves, Rising Career Role Popups, AND Timeline Nodes on Bottom Rail!
  const gemKeyframes = [];
  const gemElements = [];
  const shockElements = [];
  const popupElements = [];
  const timelineNodes = [];

  gems.forEach((g, idx) => {
    const tc = collectTimes.get(g.col) ?? totalDur * 0.5;
    gemKeyframes.push(buildStepVisibility(`gm${idx}`, [[0, tc]], totalDur));
    // Titik milestone di rel bawah menyala terang permanen setelah robot melewatinya!
    gemKeyframes.push(buildStepVisibility(`nd${idx}`, [[tc, totalDur]], totalDur));

    const shEnd = Math.min(totalDur - 0.05, tc + 0.85);
    gemKeyframes.push(
      buildPercentKeyframes(
        `sh${idx}`,
        [
          { t: 0, css: 'opacity:0;transform:scale(0.25)' },
          { t: Math.max(0.01, tc - 0.01), css: 'opacity:0;transform:scale(0.25)' },
          { t: tc + 0.12, css: 'opacity:0.95;transform:scale(0.95)' },
          { t: shEnd, css: 'opacity:0;transform:scale(2.6)' },
          { t: totalDur, css: 'opacity:0;transform:scale(0.25)' },
        ],
        totalDur
      )
    );

    const popEnd = Math.min(totalDur - 0.05, tc + 1.6);
    gemKeyframes.push(
      buildPercentKeyframes(
        `pp${idx}`,
        [
          { t: 0, css: 'opacity:0;transform:translateY(4px)' },
          { t: Math.max(0.01, tc - 0.01), css: 'opacity:0;transform:translateY(4px)' },
          { t: tc + 0.25, css: 'opacity:1;transform:translateY(-8px)' },
          { t: popEnd, css: 'opacity:0;transform:translateY(-28px)' },
          { t: totalDur, css: 'opacity:0;transform:translateY(4px)' },
        ],
        totalDur
      )
    );

    // Floating holographic milestone orb
    gemElements.push(
      `<g style="animation:gm${idx} ${totalDur}s step-end infinite">` +
        `<g class="bob" style="animation-delay:${(-idx * 0.35).toFixed(2)}s">` +
        `<circle cx="${g.x}" cy="${g.y}" r="8.5" fill="${g.color}" opacity=".2"/>` +
        `<rect x="${g.x - 4.3}" y="${g.y - 4.3}" width="8.6" height="8.6" rx="2" fill="${g.color}" transform="rotate(45 ${g.x} ${g.y})"/>` +
        `<circle cx="${g.x}" cy="${g.y}" r="1.8" fill="#ffffff"/>` +
        `</g></g>`
    );

    // Expanding shockwave ring on pickup
    shockElements.push(
      `<circle cx="${g.x}" cy="${g.y}" r="11" fill="none" stroke="${g.color}" stroke-width="2" opacity="0" style="transform-origin:${g.x}px ${g.y}px;animation:sh${idx} ${totalDur}s ease-out infinite"/>`
    );

    // Rising career popup pill (clamped horizontally inside canvas!)
    const tagW = Math.round(g.label.length * 6.4 + 16);
    const popX = Math.max(tagW / 2 + 16, Math.min(W - tagW / 2 - 16, g.x));
    popupElements.push(
      `<g opacity="0" style="animation:pp${idx} ${totalDur}s linear infinite">` +
        `<rect x="${popX - tagW / 2}" y="${g.y - 22}" width="${tagW}" height="17" rx="5.5" fill="#070e1f" stroke="${g.color}" stroke-opacity=".75"/>` +
        `<text class="pop" x="${popX}" y="${g.y - 10}" text-anchor="middle" fill="${g.color}">${esc(g.label)}</text>` +
        `</g>`
    );

    // Permanent Career Timeline Node + Year + Short Label along Bottom Rail (y=225)
    timelineNodes.push(
      `<g>` +
        `<!-- Garis penghubung halus ke titik puncak -->` +
        `<line x1="${g.x}" y1="${GROUND_Y + 9}" x2="${g.x}" y2="225" stroke="${g.color}" stroke-opacity=".35" stroke-width="1"/>` +
        `<!-- Titik node default (dim) -->` +
        `<circle cx="${g.x}" cy="225" r="4.5" fill="#0b1428" stroke="${g.color}" stroke-opacity=".55" stroke-width="1.5"/>` +
        `<!-- Titik node aktif menyala saat robot melewati tahun ini! -->` +
        `<g opacity="0" style="animation:nd${idx} ${totalDur}s step-end infinite">` +
        `<circle cx="${g.x}" cy="225" r="7.5" fill="${g.color}" opacity=".25"/>` +
        `<circle cx="${g.x}" cy="225" r="4.5" fill="${g.color}"/>` +
        `<circle cx="${g.x}" cy="225" r="1.7" fill="#ffffff"/>` +
        `</g>` +
        `<text class="yr" x="${g.x}" y="242" text-anchor="middle" fill="${g.color}">${esc(g.year)}</text>` +
        `<text class="lbl" x="${g.x}" y="255" text-anchor="middle">${esc(g.short)}</text>` +
        `</g>`
    );
  });

  // Portal Beacon Activation at tGoal
  const kfPortalLit = buildStepVisibility('pLit', [[tGoal, totalDur]], totalDur);
  const kfPortalWave = buildPercentKeyframes(
    'pWave',
    [
      { t: 0, css: 'opacity:0;transform:scale(0.3)' },
      { t: Math.max(0.01, tGoal - 0.01), css: 'opacity:0;transform:scale(0.3)' },
      { t: tGoal + 0.25, css: 'opacity:0.95;transform:scale(1.1)' },
      { t: Math.min(totalDur - 0.05, tGoal + 1.3), css: 'opacity:0;transform:scale(2.4)' },
      { t: totalDur, css: 'opacity:0;transform:scale(0.3)' },
    ],
    totalDur
  );

  // Render 52 neon glass columns
  const terrainRects = [];
  for (let c = 0; c < 52; c++) {
    const lv = columns[c].level;
    const bx = START_X + c * COL_PITCH;
    const m = columns[c].milestone;
    terrainRects.push(
      `<rect x="${bx}" y="${GROUND_Y}" width="${COL_W}" height="8" rx="2" fill="#131f36"/>`
    );
    for (let h = 1; h <= lv; h++) {
      const by = GROUND_Y - h * BLOCK_H + 2;
      const colorIdx = Math.min(4, h);
      const isTop = h === lv;
      const fillCol = isTop && m ? m.color : THEME.levels[colorIdx];
      terrainRects.push(
        `<rect x="${bx}" y="${by}" width="${COL_W}" height="11" rx="2.5" fill="${fillCol}" fill-opacity="${isTop ? '1' : '.82'}"${isTop ? ' stroke="#f8fafc" stroke-opacity=".42" stroke-width=".7"' : ''}/>`
      );
    }
  }

  // Ambient stars
  const stars = [];
  for (let i = 0; i < 28; i++) {
    const sx = 24 + Math.floor(rng() * 85) * 10;
    const sy = 58 + Math.floor(rng() * 8) * 11;
    const col = ['#0284c7', '#22d3ee', '#38bdf8', '#818cf8'][Math.floor(rng() * 4)];
    const dur = (3.0 + rng() * 3.0).toFixed(1);
    const delay = (-rng() * 5.0).toFixed(1);
    stars.push(
      `<circle cx="${sx}" cy="${sy}" r="1.5" fill="${col}" opacity=".2" style="animation:twStar ${dur}s ease-in-out ${delay}s infinite"/>`
    );
  }

  const botFlySvg = renderVectorMascot('fly', { scale: BOT_SCALE });
  const botHappySvg = renderVectorMascot('happy', { scale: BOT_SCALE });

  const subtitleText = hasAnyLive
    ? `Career Timeline 2018–2026 · ${contribData.total} Live Commits · IPK ${PROFILE.stats.gpa}`
    : `Career Timeline 2018–2026 · ${PROFILE.stats.publicRepos} Repos · ${PROFILE.stats.certifications} Certs · IPK ${PROFILE.stats.gpa}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Rahmad Fitrianto career timeline 2018 to 2026: SMKN 7 Samarinda, BPKAD IT Support, Universitas Mulawarman SI, INFORSA and E-Sports, GreatEdu UI/UX, Telkom Akses Helpdesk, S.Kom IPK 3.98, Sales Consultant PT Subur Makmur Jaya">
<title>Career Journey 2018–2026 &amp; Activity Arena — @rhmdftrianto</title>
<style>
.st{font:500 12px ${FONT_SANS};fill:#94a3b8}
.hi{font:700 12.2px ${FONT_MONO};fill:#22d3ee}
.m{font:500 10.5px ${FONT_SANS};fill:#64748b}
.pop{font:700 9.2px ${FONT_MONO}}
.yr{font:700 9.8px ${FONT_MONO}}
.lbl{font:600 9.5px ${FONT_SANS};fill:#cbd5e1}
.bob{animation:bob 1.5s ease-in-out infinite alternate}
@keyframes bob{to{transform:translateY(-4.5px)}}
@keyframes twStar{50%{opacity:.9}}
${kfMove}
${kfFly}
${kfHappy}
${kfProg}
${kfPortalLit}
${kfPortalWave}
${gemKeyframes.join('\n')}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>

<defs>
  <linearGradient id="aBg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#030816"/>
    <stop offset="100%" stop-color="#0d172c"/>
  </linearGradient>
  <linearGradient id="railGlow" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#f59e0b" stop-opacity=".45"/>
    <stop offset="35%" stop-color="#38bdf8" stop-opacity=".6"/>
    <stop offset="68%" stop-color="#fb7185" stop-opacity=".55"/>
    <stop offset="100%" stop-color="#34d399" stop-opacity=".7"/>
  </linearGradient>
  <linearGradient id="progG" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#22d3ee"/>
    <stop offset="60%" stop-color="#3b82f6"/>
    <stop offset="100%" stop-color="#34d399"/>
  </linearGradient>
  ${frame.defs}
  <clipPath id="aClip"><rect width="${W}" height="${H}" rx="16"/></clipPath>
</defs>

<g clip-path="url(#aClip)">
  <rect width="${W}" height="${H}" fill="url(#aBg)"/>

  <!-- Top Telemetry HUD Bar -->
  <rect x="0" y="0" width="${W}" height="46" fill="#091326" fill-opacity=".92"/>
  <line x1="0" y1="46" x2="${W}" y2="46" stroke="#1e293b"/>
  <circle cx="24" cy="23" r="4" fill="#22d3ee"/>
  <text class="hi" x="36" y="27">@${esc(PROFILE.username)}</text>
  <text class="m" x="148" y="27" text-anchor="middle">·</text>
  <text class="st" x="160" y="27">${esc(subtitleText)}</text>

  <!-- Synced Progress Bar -->
  <rect x="614" y="19" width="110" height="8" rx="4" fill="#131f36" stroke="#1e293b"/>
  <rect x="614" y="19" width="110" height="8" rx="4" fill="url(#progG)" style="transform-origin:614px 23px;animation:progBar ${totalDur}s linear infinite"/>

  <!-- Legend -->
  <text class="m" x="762" y="27" text-anchor="end">Less</text>
  ${THEME.levels
    .map((c, i) => `<rect x="${770 + i * 13}" y="17" width="10" height="10" rx="2.2" fill="${c}"/>`)
    .join('')}
  <text class="m" x="840" y="27">More</text>

  <!-- Ambient Sky Stars -->
  ${stars.join('')}

  <!-- 52-Column Career Terrain -->
  <g>${terrainRects.join('')}</g>

  <!-- Horizontal Career Milestone Timeline Rail (2018 -> 2026) -->
  <rect x="46" y="224" width="796" height="2" rx="1" fill="url(#railGlow)"/>
  <g>${timelineNodes.join('')}</g>

  <!-- Holographic Portal Goal Beacon -->
  <g transform="translate(852,154)">
    <rect x="4" y="4" width="3.5" height="54" rx="1.75" fill="#334155"/>
    <circle cx="5.75" cy="4" r="7" fill="#0f172a" stroke="#475569" stroke-width="1.5"/>
    <polygon points="9,8 27,16 9,24" fill="#1e293b"/>
    <g opacity="0" style="animation:pLit ${totalDur}s step-end infinite">
      <rect x="4" y="4" width="3.5" height="54" rx="1.75" fill="#22d3ee"/>
      <polygon points="9,8 28,16 9,24" fill="#34d399"/>
      <circle cx="5.75" cy="4" r="7" fill="#062922" stroke="#34d399" stroke-width="2"/>
      <circle cx="5.75" cy="4" r="3" fill="#22d3ee"/>
    </g>
    <circle cx="5.75" cy="4" r="14" fill="none" stroke="#34d399" stroke-width="2" opacity="0" style="transform-origin:5.75px 4px;animation:pWave ${totalDur}s ease-out infinite"/>
  </g>

  <!-- Collectible Career Milestone Orbs, Shockwaves & Rising Popups -->
  <g>${gemElements.join('')}</g>
  <g>${shockElements.join('')}</g>
  <g>${popupElements.join('')}</g>

  <!-- Smooth Vector AG Hover-Bot Runner -->
  <g style="animation:rmv ${totalDur}s linear infinite">
    <g style="animation:rfFly ${totalDur}s step-end infinite">${botFlySvg}</g>
    <g opacity="0" style="animation:rfHap ${totalDur}s step-end infinite">${botHappySvg}</g>
  </g>

  <!-- Footer Caption -->
  <text class="m" x="46" y="279">Perjalanan Akademik &amp; Karir (Portfolio AG) · 8 Milestone · Auto-synced via GitHub Actions</text>
  <text class="m" x="854" y="279" text-anchor="end">Live Cycle · ${totalDur.toFixed(1)}s</text>

  ${frame.elements}
</g>
</svg>`;
}
