import { PROFILE, THEME } from '../profile-data.mjs';
import { esc, makeRng, renderSpriteMatrix, ROBOT_FRAMES, ROBOT_PALETTE } from './pixel.mjs';

const FONT_SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif`;
const FONT_MONO = `ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;

/**
 * Ambil data kontribusi GitHub 52 minggu terakhir secara live.
 * Prioritas 1: GitHub GraphQL API (jika GITHUB_TOKEN tersedia — ideal di GitHub Actions).
 * Prioritas 2: Halaman publik https://github.com/users/{username}/contributions.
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
          return {
            source: 'graphql',
            total: cal.totalContributions,
            activeDays,
            weeks,
          };
        }
      }
    } catch {
      // Fallback ke scraping publik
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
      return {
        source: 'public',
        total,
        activeDays,
        weeks: weeks.slice(-52),
      };
    }
  } catch {
    // Fallback offline
  }

  return { source: 'offline', total: 0, activeDays: 0, weeks: [] };
}

/**
 * Terrain Showcase orisinal (dipakai otomatis jika kontribusi 12 bulan terakhir = 0)
 * Menampilkan perjalanan & milestone nyata Rahmad Fitrianto secara jujur.
 */
function buildShowcaseTerrain() {
  // 52 kolom undulating cyber-terrain dengan 8 puncak milestone nyata
  const heights = [
    0, 0, 1, 1, 2, 2, 1, 1, 0, 1,
    2, 3, 2, 1, 1, 0, 1, 2, 2, 3,
    3, 2, 1, 0, 1, 2, 3, 4, 3, 2,
    1, 1, 2, 3, 3, 2, 1, 0, 1, 2,
    3, 4, 3, 2, 2, 3, 4, 3, 2, 1,
    1, 0,
  ];
  const milestones = new Map([
    [5, { label: 'SMK TKJ', color: '#f59e0b' }],
    [11, { label: 'CCNA', color: '#38bdf8' }],
    [19, { label: 'SQL DB', color: '#818cf8' }],
    [27, { label: 'UI/UX', color: '#fb7185' }],
    [34, { label: 'TELKOM', color: '#f59e0b' }],
    [41, { label: 'BNSP', color: '#34d399' }],
    [46, { label: 'SUS 93', color: '#22d3ee' }],
  ]);

  return heights.map((level, idx) => ({
    level,
    count: level,
    milestone: milestones.get(idx) || null,
  }));
}

function buildPercentKeyframes(name, points, totalDur) {
  const body = points
    .map(({ t, css }) => `${Math.max(0, Math.min(100, (t / totalDur) * 100)).toFixed(3)}%{${css}}`)
    .join('');
  return `@keyframes ${name}{${body}}`;
}

function buildStepVisibility(name, intervals, totalDur) {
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
 * Generate activity.svg (900 x 264) dengan simulasi fisika platformer yang di-bake ke CSS @keyframes
 */
export function generateActivitySvg(contribData) {
  const W = 900;
  const H = 264;
  const rng = makeRng(202612);

  const isLive = Boolean(contribData && contribData.total > 0 && contribData.weeks.length >= 20);
  const columns = isLive
    ? Array.from({ length: 52 }, (_, i) => {
        const src = contribData.weeks[contribData.weeks.length - 52 + i] || { count: 0, level: 0 };
        return {
          level: Math.max(0, Math.min(4, src.level)),
          count: src.count,
          milestone: null,
        };
      })
    : buildShowcaseTerrain();

  const START_X = 48;
  const COL_PITCH = 15;
  const COL_W = 12;
  const GROUND_Y = 218;
  const BLOCK_H = 14;
  const ROBOT_SCALE = 2; // 14x14 -> 28x28px
  const ROBOT_H = 28;
  const ROBOT_HALF_W = 14;

  const colCenterX = (c) => START_X + c * COL_PITCH + COL_W / 2;
  const surfaceY = (c) => GROUND_Y - columns[c].level * BLOCK_H;

  // Tentukan gem/item yang bisa dikumpulkan di atas puncak kolom
  const gems = [];
  if (isLive) {
    let lastGemCol = -5;
    for (let c = 2; c < 50; c++) {
      const lv = columns[c].level;
      if (lv >= 2 && c - lastGemCol >= 4) {
        const isLocalPeak = lv >= columns[c - 1].level && lv >= columns[c + 1].level;
        if (isLocalPeak || c - lastGemCol >= 7) {
          gems.push({
            col: c,
            x: colCenterX(c),
            y: surfaceY(c) - 18,
            label: `+${Math.max(1, columns[c].count)}`,
            color: lv >= 4 ? '#22d3ee' : lv === 3 ? '#38bdf8' : '#34d399',
          });
          lastGemCol = c;
        }
      }
    }
  } else {
    columns.forEach((col, c) => {
      if (col.milestone) {
        gems.push({
          col: c,
          x: colCenterX(c),
          y: surfaceY(c) - 19,
          label: col.milestone.label,
          color: col.milestone.color,
        });
      }
    });
  }

  const gemByCol = new Map(gems.map((g, idx) => [g.col, { ...g, idx }]));

  // === SIMULASI FISIKA JALAN & LOMPAT PARABOLA ===
  const movePts = [];
  const collectTimes = new Map();
  let t = 0;

  // Mulai langsung di atas blok awal (kolom 0) agar robot langsung terlihat sejak frame ke-0!
  const startY = surfaceY(0) - ROBOT_H - 1;
  movePts.push({ t: 0, x: colCenterX(0) - ROBOT_HALF_W, y: startY });
  t += 0.35;
  movePts.push({ t, x: colCenterX(0) - ROBOT_HALF_W, y: startY - 4 });
  t += 0.25;
  movePts.push({ t, x: colCenterX(0) - ROBOT_HALF_W, y: startY });

  for (let c = 0; c < 51; c++) {
    const x0 = colCenterX(c) - ROBOT_HALF_W;
    const y0 = surfaceY(c) - ROBOT_H - 1;
    const x1 = colCenterX(c + 1) - ROBOT_HALF_W;
    const y1 = surfaceY(c + 1) - ROBOT_H - 1;
    const nextHasGem = gemByCol.has(c + 1);
    const heightDiff = Math.abs(columns[c + 1].level - columns[c].level);

    if (heightDiff > 0 || nextHasGem) {
      const segDur = 0.28 + heightDiff * 0.04;
      const arc = 12 + heightDiff * 6 + (nextHasGem ? 6 : 0);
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
      const segDur = 0.2;
      t += segDur;
      movePts.push({ t, x: x1, y: y1 });
    }

    if (nextHasGem) {
      collectTimes.set(c + 1, t);
    }
  }

  // Lanjut ke Goal Flag Beacon (x = 842)
  const goalX = 834;
  const goalY = GROUND_Y - ROBOT_H - 1;
  t += 0.35;
  movePts.push({ t, x: goalX, y: goalY });
  const tGoal = t;

  // Selebrasi melompat happy di depan flag (1.8 detik)
  movePts.push({ t: t + 0.3, x: goalX, y: goalY - 12 });
  movePts.push({ t: t + 0.6, x: goalX, y: goalY });
  movePts.push({ t: t + 0.9, x: goalX, y: goalY - 12 });
  movePts.push({ t: t + 1.2, x: goalX, y: goalY });
  movePts.push({ t: t + 1.8, x: goalX, y: goalY });
  t += 1.8;

  // Terbang keluar kanan agar loop mulus
  t += 0.85;
  movePts.push({ t, x: W + 36, y: goalY - 14 });

  const totalDur = Number(t.toFixed(3));

  // Keyframe gerak robot (linear)
  const kfRobotMove = buildPercentKeyframes(
    'rmv',
    movePts.map((p) => ({
      t: p.t,
      css: `transform:translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`,
    })),
    totalDur
  );

  // Keyframe pose sprite (step-end): alternating flyA / flyB saat bergerak, happy saat di goal!
  const flyAIntervals = [];
  const flyBIntervals = [];
  let toggle = true;
  for (let time = 0; time < tGoal; time += 0.18) {
    const end = Math.min(tGoal, time + 0.18);
    if (toggle) flyAIntervals.push([time, end]);
    else flyBIntervals.push([time, end]);
    toggle = !toggle;
  }
  const happyIntervals = [[tGoal, totalDur]];
  const kfFlyA = buildStepVisibility('rfA', flyAIntervals, totalDur);
  const kfFlyB = buildStepVisibility('rfB', flyBIntervals, totalDur);
  const kfHappy = buildStepVisibility('rfH', happyIntervals, totalDur);

  // Keyframe untuk tiap gem & floating popup labelnya
  const gemKeyframes = [];
  const gemElements = [];
  const popupElements = [];

  gems.forEach((g, idx) => {
    const tc = collectTimes.get(g.col) ?? totalDur * 0.5;
    // Gem terlihat dari 0..tc lalu hilang (step-end)
    gemKeyframes.push(buildStepVisibility(`gm${idx}`, [[0, tc]], totalDur));
    // Popup muncul dari tc..tc+1.25s melayang ke atas (linear)
    const popEnd = Math.min(totalDur - 0.05, tc + 1.25);
    const popMid = tc + (popEnd - tc) * 0.25;
    gemKeyframes.push(
      buildPercentKeyframes(
        `pp${idx}`,
        [
          { t: 0, css: 'opacity:0;transform:translateY(4px)' },
          { t: Math.max(0.01, tc - 0.01), css: 'opacity:0;transform:translateY(4px)' },
          { t: popMid, css: 'opacity:1;transform:translateY(-6px)' },
          { t: popEnd, css: 'opacity:0;transform:translateY(-22px)' },
          { t: totalDur, css: 'opacity:0;transform:translateY(4px)' },
        ],
        totalDur
      )
    );

    // Diamond pixel gem + halo
    gemElements.push(
      `<g style="animation:gm${idx} ${totalDur}s step-end infinite">` +
        `<g class="bob" style="animation-delay:${(-idx * 0.35).toFixed(2)}s">` +
        `<rect x="${g.x - 4}" y="${g.y - 4}" width="8" height="8" rx="1.5" fill="${g.color}" transform="rotate(45 ${g.x} ${g.y})"/>` +
        `<rect x="${g.x - 1.5}" y="${g.y - 1.5}" width="3" height="3" fill="#ffffff" opacity=".85"/>` +
        `</g></g>`
    );

    popupElements.push(
      `<text class="pop" x="${g.x}" y="${g.y - 6}" text-anchor="middle" fill="${g.color}" opacity="0" style="animation:pp${idx} ${totalDur}s linear infinite">${esc(g.label)}</text>`
    );
  });

  // Flag & celebration spark keyframes saat tGoal tercapai
  const kfFlagLit = buildStepVisibility('flagLit', [[tGoal, totalDur]], totalDur);
  const kfBurst = buildPercentKeyframes(
    'burst',
    [
      { t: 0, css: 'opacity:0;transform:scale(0.3)' },
      { t: Math.max(0.01, tGoal - 0.01), css: 'opacity:0;transform:scale(0.3)' },
      { t: tGoal + 0.25, css: 'opacity:1;transform:scale(1.1)' },
      { t: Math.min(totalDur - 0.05, tGoal + 1.1), css: 'opacity:0;transform:scale(1.6)' },
      { t: totalDur, css: 'opacity:0;transform:scale(0.3)' },
    ],
    totalDur
  );

  // Render 52 kolom terrain blok
  const terrainRects = [];
  for (let c = 0; c < 52; c++) {
    const lv = columns[c].level;
    const bx = START_X + c * COL_PITCH;
    // Base tile di lantai
    terrainRects.push(
      `<rect x="${bx}" y="${GROUND_Y}" width="${COL_W}" height="10" rx="2" fill="${THEME.levels[0]}"/>`
    );
    for (let h = 1; h <= lv; h++) {
      const by = GROUND_Y - h * BLOCK_H + 2;
      const colorIdx = Math.min(4, h);
      const isTop = h === lv;
      terrainRects.push(
        `<rect x="${bx}" y="${by}" width="${COL_W}" height="11" rx="2.2" fill="${THEME.levels[colorIdx]}"${isTop ? ' stroke="#a5f3fc" stroke-opacity=".35" stroke-width=".7"' : ''}/>`
      );
    }
  }

  // Twinkling cyber stars di langit arena
  const stars = [];
  for (let i = 0; i < 34; i++) {
    const sx = 24 + Math.floor(rng() * 85) * 10;
    const sy = 56 + Math.floor(rng() * 9) * 11;
    const col = ['#0c4a6e', '#0284c7', '#38bdf8', '#818cf8'][Math.floor(rng() * 4)];
    const dur = (3.0 + rng() * 3.0).toFixed(1);
    const delay = (-rng() * 5.0).toFixed(1);
    stars.push(
      `<rect x="${sx}" y="${sy}" width="4" height="4" rx="1" fill="${col}" opacity=".2" style="animation:twStar ${dur}s ease-in-out ${delay}s infinite"/>`
    );
  }

  const rFlyASvg = renderSpriteMatrix(ROBOT_FRAMES.flyA, ROBOT_PALETTE, { scale: ROBOT_SCALE, rx: 0.4 });
  const rFlyBSvg = renderSpriteMatrix(ROBOT_FRAMES.flyB, ROBOT_PALETTE, { scale: ROBOT_SCALE, rx: 0.4 });
  const rHappySvg = renderSpriteMatrix(ROBOT_FRAMES.happy, ROBOT_PALETTE, { scale: ROBOT_SCALE, rx: 0.4 });

  const subtitleText = isLive
    ? `${contribData.total.toLocaleString('en-US')} contributions in the last year · ${contribData.activeDays} active days`
    : `SI Career Quest · ${PROFILE.stats.publicRepos} GitHub Repos · ${PROFILE.stats.certifications} Certs · IPK ${PROFILE.stats.gpa}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Rahmad Fitrianto activity platformer level — ${esc(subtitleText)}">
<title>Activity &amp; Journey Platformer — @rhmdftrianto</title>
<style>
.st{font:500 12.5px ${FONT_SANS};fill:#94a3b8}
.hi{font:700 12.5px ${FONT_MONO};fill:#22d3ee}
.m{font:500 11px ${FONT_SANS};fill:#64748b}
.pop{font:700 10.5px ${FONT_MONO}}
.bob{animation:bob 1.5s ease-in-out infinite alternate}
@keyframes bob{to{transform:translateY(-4px)}}
@keyframes twStar{50%{opacity:.85}}
${kfRobotMove}
${kfFlyA}
${kfFlyB}
${kfHappy}
${kfFlagLit}
${kfBurst}
${gemKeyframes.join('\n')}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>

<defs>
  <linearGradient id="aBg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#020617"/>
    <stop offset="100%" stop-color="#0f172a"/>
  </linearGradient>
  <linearGradient id="floorGlow" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#22d3ee" stop-opacity=".1"/>
    <stop offset="50%" stop-color="#38bdf8" stop-opacity=".55"/>
    <stop offset="100%" stop-color="#6366f1" stop-opacity=".1"/>
  </linearGradient>
  <clipPath id="aClip"><rect width="${W}" height="${H}" rx="14"/></clipPath>
</defs>

<g clip-path="url(#aClip)">
  <rect width="${W}" height="${H}" fill="url(#aBg)"/>

  <!-- Top Telemetry Header -->
  <rect x="0" y="0" width="${W}" height="42" fill="#0f172a" fill-opacity=".85"/>
  <line x1="0" y1="42" x2="${W}" y2="42" stroke="#1e293b"/>
  <circle cx="24" cy="21" r="4" fill="#22d3ee"/>
  <text class="hi" x="36" y="25">@${esc(PROFILE.username)}</text>
  <text class="m" x="148" y="25" text-anchor="middle">·</text>
  <text class="st" x="160" y="25">${esc(subtitleText)}</text>

  <!-- Legend -->
  <text class="m" x="762" y="25" text-anchor="end">Less</text>
  ${THEME.levels
    .map((c, i) => `<rect x="${770 + i * 13}" y="15" width="10" height="10" rx="2" fill="${c}"/>`)
    .join('')}
  <text class="m" x="840" y="25">More</text>

  <!-- Sky Cyber Stars -->
  ${stars.join('')}

  <!-- 52-Column Contribution / Quest Terrain -->
  <g>${terrainRects.join('')}</g>

  <!-- Ground Neon Rail -->
  <rect x="30" y="${GROUND_Y + 12}" width="${W - 60}" height="2" rx="1" fill="url(#floorGlow)"/>

  <!-- Goal Beacon Flag di ujung kanan -->
  <g transform="translate(852,164)">
    <rect x="4" y="0" width="3" height="54" rx="1.5" fill="#475569"/>
    <polygon points="7,3 26,11 7,19" fill="#334155"/>
    <g opacity="0" style="animation:flagLit ${totalDur}s step-end infinite">
      <rect x="4" y="0" width="3" height="54" rx="1.5" fill="#22d3ee"/>
      <polygon points="7,3 27,11 7,19" fill="#34d399"/>
      <circle cx="5.5" cy="0" r="4" fill="#22d3ee"/>
    </g>
    <!-- Victory Spark Burst -->
    <g opacity="0" style="transform-origin:6px 6px;animation:burst ${totalDur}s ease-out infinite">
      <rect x="-12" y="-12" width="4" height="4" rx="1" fill="#22d3ee"/>
      <rect x="20" y="-10" width="4" height="4" rx="1" fill="#34d399"/>
      <rect x="-10" y="18" width="4" height="4" rx="1" fill="#38bdf8"/>
      <rect x="22" y="16" width="4" height="4" rx="1" fill="#f59e0b"/>
    </g>
  </g>

  <!-- Collectible Gems & Floating Popups -->
  <g>${gemElements.join('')}</g>
  <g>${popupElements.join('')}</g>

  <!-- Animated AG Robot Mascot Runner -->
  <g style="animation:rmv ${totalDur}s linear infinite">
    <g style="animation:rfA ${totalDur}s step-end infinite">${rFlyASvg}</g>
    <g opacity="0" style="animation:rfB ${totalDur}s step-end infinite">${rFlyBSvg}</g>
    <g opacity="0" style="animation:rfH ${totalDur}s step-end infinite">${rHappySvg}</g>
  </g>

  <!-- Footer Caption inside Activity Card -->
  <text class="m" x="48" y="250">${isLive ? 'Auto-synced with GitHub contributions · Powered by Animated SVG + CSS Physics' : 'Auto-switches to live GitHub commits via GitHub Actions once new commits are pushed'}</text>
  <text class="m" x="852" y="250" text-anchor="end">Loop ${totalDur.toFixed(1)}s</text>

  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="#1e293b" stroke-width="1.2"/>
</g>
</svg>`;
}
