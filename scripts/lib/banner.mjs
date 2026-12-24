import { PROFILE } from '../profile-data.mjs';
import {
  buildPercentKeyframes,
  buildStepVisibility,
  esc,
  makeRng,
  renderGlassFrame,
  renderVectorMascot,
} from './modern.mjs';

const FONT_SANS = `-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif`;
const FONT_DISPLAY = `'Segoe UI',-apple-system,BlinkMacSystemFont,Roboto,Helvetica,Arial,sans-serif`;
const FONT_MONO = `ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;

export function generateBannerSvg() {
  const W = 1200;
  const H = 340;
  const D = 16.0; // Master interactive story loop (16 detik)
  const rng = makeRng(202699);

  const frame = renderGlassFrame(W, H, 18, '#22d3ee', '10s', '0s', 'bn');

  // 1. Subtle Ambient Constellation Particles
  const particles = [];
  for (let i = 0; i < 28; i++) {
    const px = Math.round(30 + rng() * (W - 60));
    const py = Math.round(24 + rng() * (H - 48));
    if (px > 42 && px < 640 && py > 65 && py < 275) continue;
    if (px > 795 && px < 1125 && py > 50 && py < 245) continue;
    const r = (1.2 + rng() * 1.8).toFixed(1);
    const col = ['#22d3ee', '#38bdf8', '#6366f1', '#34d399'][Math.floor(rng() * 4)];
    const dur = (3.4 + rng() * 3.2).toFixed(1);
    const delay = (-rng() * 5).toFixed(1);
    particles.push(
      `<circle cx="${px}" cy="${py}" r="${r}" fill="${col}" opacity=".18" style="animation:twDot ${dur}s ease-in-out ${delay}s infinite"/>`
    );
  }

  // 2. Animated Typewriter-Wipe Role Bar (5 peran dari typing_roles AG Portfolio)
  const roles = PROFILE.typingRoles;
  const roleCycleDur = 15; // 3s per role
  const slice = 100 / roles.length; // 20%
  const roleColors = ['#22d3ee', '#818cf8', '#fb7185', '#34d399', '#38bdf8'];

  const roleKfs = [];
  const roleClipDefs = [];
  const roleNodes = [];

  roles.forEach((role, idx) => {
    const s = idx * slice;
    const estW = Math.min(248, Math.round(role.length * 8.6 + 16));
    const color = roleColors[idx % roleColors.length];

    // Clip-rect melebar seperti efek ketik (typewriter reveal) lalu menyusut
    roleKfs.push(
      `@keyframes rWipe${idx}{` +
        `0%,${Math.max(0, s).toFixed(2)}%{width:0px}` +
        `${(s + 5.5).toFixed(2)}%,${(s + 15.2).toFixed(2)}%{width:${estW}px}` +
        `${Math.min(100, s + 19.2).toFixed(2)}%,100%{width:0px}` +
        `}`
    );
    roleKfs.push(
      `@keyframes rCur${idx}{` +
        `0%,${Math.max(0, s - 0.1).toFixed(2)}%{opacity:0;transform:translateX(0px)}` +
        `${(s + 0.1).toFixed(2)}%{opacity:1;transform:translateX(0px)}` +
        `${(s + 5.5).toFixed(2)}%,${(s + 15.2).toFixed(2)}%{opacity:1;transform:translateX(${estW}px)}` +
        `${Math.min(100, s + 19.2).toFixed(2)}%{opacity:1;transform:translateX(0px)}` +
        `${Math.min(100, s + 19.4).toFixed(2)}%,100%{opacity:0;transform:translateX(0px)}` +
        `}`
    );

    roleClipDefs.push(
      `<clipPath id="rc${idx}"><rect x="92" y="216" height="36" width="0" style="animation:rWipe${idx} ${roleCycleDur}s ease-in-out infinite"/></clipPath>`
    );

    roleNodes.push(
      `<g clip-path="url(#rc${idx})">` +
        `<text class="role-txt" x="94" y="241" fill="${color}">${esc(role)}</text>` +
        `</g>` +
        `<rect x="94" y="226" width="2.5" height="19" rx="1.2" fill="${color}" opacity="0" style="animation:rCur${idx} ${roleCycleDur}s ease-in-out infinite"/>`
    );
  });

  // 3. Synchronized 16-second Interactive Story: AG Robot Mascot + Holographic Monitor
  // Scene 1 (0..4.5s): Network Equalizer + Live Sparkline
  // Scene 2 (4.5..9.0s): UI/UX Figma Interactive Prototype + Moving Cursor Click + Ripple
  // Scene 3 (9.0..12.4s): Ticket #404 Alert + Robot Dashes In + Cyan Laser Scan
  // Scene 4 (12.4..16.0s): Resolved Checkmark Draw + Sparkle Burst + Robot Cheers!
  const kfSc1 = buildStepVisibility('sc1', [[0, 4.5]], D);
  const kfSc2 = buildStepVisibility('sc2', [[4.5, 9.0]], D);
  const kfSc3 = buildStepVisibility('sc3', [[9.0, 12.4]], D);
  const kfSc4 = buildStepVisibility('sc4', [[12.4, 16.0]], D);

  // Interactive Cursor Animation inside Scene 2 (4.5s..9.0s)
  const kfCursor = buildPercentKeyframes(
    'uiCur',
    [
      { t: 0.0, css: 'opacity:0;transform:translate(840px,190px)' },
      { t: 4.5, css: 'opacity:0;transform:translate(840px,190px)' },
      { t: 4.8, css: 'opacity:1;transform:translate(868px,175px)' },
      { t: 5.8, css: 'opacity:1;transform:translate(946px,138px)' },
      { t: 6.4, css: 'opacity:1;transform:translate(1018px,162px)' }, // hover button
      { t: 6.7, css: 'opacity:1;transform:translate(1018px,164px) scale(0.88)' }, // click press!
      { t: 7.0, css: 'opacity:1;transform:translate(1018px,162px) scale(1)' },
      { t: 8.6, css: 'opacity:1;transform:translate(1035px,148px)' },
      { t: 9.0, css: 'opacity:0;transform:translate(1035px,148px)' },
      { t: 16.0, css: 'opacity:0;transform:translate(840px,190px)' },
    ],
    D
  );

  // Click Ripple Ring at (1018, 162) triggered at t=6.7s
  const kfClickRipple = buildPercentKeyframes(
    'clkRip',
    [
      { t: 0.0, css: 'opacity:0;transform:scale(0.2)' },
      { t: 6.65, css: 'opacity:0;transform:scale(0.2)' },
      { t: 6.85, css: 'opacity:0.95;transform:scale(0.9)' },
      { t: 7.6, css: 'opacity:0;transform:scale(2.4)' },
      { t: 16.0, css: 'opacity:0;transform:scale(0.2)' },
    ],
    D
  );

  // Button turns highlighted after click (6.7s..9.0s)
  const kfBtnActive = buildStepVisibility('btnAct', [[6.75, 9.0]], D);

  // AG Robot Mascot Flight Path (scale=1.35 -> 65x70px)
  const robotMove = buildPercentKeyframes(
    'botMv',
    [
      { t: 0.0, css: 'transform:translate(716px,148px) rotate(0deg)' },
      { t: 2.0, css: 'transform:translate(716px,138px) rotate(-2deg)' },
      { t: 4.0, css: 'transform:translate(716px,148px) rotate(2deg)' },
      { t: 6.5, css: 'transform:translate(722px,136px) rotate(4deg)' }, // leans in watching UI click
      { t: 8.8, css: 'transform:translate(716px,146px) rotate(0deg)' },
      { t: 9.3, css: 'transform:translate(712px,140px) rotate(-6deg)' }, // alert recoil!
      { t: 10.1, css: 'transform:translate(744px,112px) rotate(7deg)' }, // dash to monitor!
      { t: 11.2, css: 'transform:translate(744px,120px) rotate(5deg)' }, // hovering & scanning
      { t: 12.2, css: 'transform:translate(744px,112px) rotate(3deg)' },
      { t: 12.6, css: 'transform:translate(740px,100px) rotate(0deg)' }, // victory hop!
      { t: 13.1, css: 'transform:translate(740px,114px) rotate(0deg)' },
      { t: 13.6, css: 'transform:translate(740px,102px) rotate(0deg)' },
      { t: 14.2, css: 'transform:translate(740px,116px) rotate(0deg)' },
      { t: 15.2, css: 'transform:translate(722px,140px) rotate(-3deg)' }, // glide back
      { t: 16.0, css: 'transform:translate(716px,148px) rotate(0deg)' },
    ],
    D
  );

  const kfBotNorm = buildStepVisibility(
    'bNorm',
    [
      [0.0, 2.3],
      [2.5, 6.6],
      [6.8, 9.0],
      [15.0, 16.0],
    ],
    D
  );
  const kfBotBlink = buildStepVisibility(
    'bBlnk',
    [
      [2.3, 2.5],
      [6.6, 6.8],
    ],
    D
  );
  const kfBotAlert = buildStepVisibility('bAlrt', [[9.0, 9.8]], D);
  const kfBotFly = buildStepVisibility(
    'bFly',
    [
      [9.8, 12.4],
      [14.3, 15.0],
    ],
    D
  );
  const kfBotHappy = buildStepVisibility('bHap', [[12.4, 14.3]], D);

  const kfScanCone = buildPercentKeyframes(
    'scanCn',
    [
      { t: 0.0, css: 'opacity:0' },
      { t: 10.1, css: 'opacity:0' },
      { t: 10.35, css: 'opacity:0.9' },
      { t: 12.15, css: 'opacity:0.9' },
      { t: 12.4, css: 'opacity:0' },
      { t: 16.0, css: 'opacity:0' },
    ],
    D
  );

  const kfCheckDraw = buildPercentKeyframes(
    'chkDrw',
    [
      { t: 0.0, css: 'stroke-dashoffset:48' },
      { t: 12.45, css: 'stroke-dashoffset:48' },
      { t: 13.1, css: 'stroke-dashoffset:0' },
      { t: 15.9, css: 'stroke-dashoffset:0' },
      { t: 16.0, css: 'stroke-dashoffset:48' },
    ],
    D
  );

  const kfPlusFloat = buildPercentKeyframes(
    'plsFlt',
    [
      { t: 0.0, css: 'opacity:0;transform:translateY(8px)' },
      { t: 12.4, css: 'opacity:0;transform:translateY(8px)' },
      { t: 12.8, css: 'opacity:1;transform:translateY(0px)' },
      { t: 14.0, css: 'opacity:1;transform:translateY(-14px)' },
      { t: 14.6, css: 'opacity:0;transform:translateY(-22px)' },
      { t: 16.0, css: 'opacity:0;transform:translateY(8px)' },
    ],
    D
  );

  // Equalizer bars for Scene 1
  const eqBars = [22, 38, 28, 46, 32, 42, 26, 36].map((h, i) => {
    const bx = 834 + i * 14;
    const dur = (1.1 + (i % 4) * 0.28).toFixed(2);
    const delay = (-i * 0.22).toFixed(2);
    return (
      `<rect x="${bx}" y="${164 - h}" width="8" height="${h}" rx="3" fill="url(#eqGrad)" ` +
      `style="transform-origin:${bx + 4}px 164px;animation:eqPulse ${dur}s ease-in-out ${delay}s infinite"/>`
    );
  });

  // Render 5 smooth vector poses of AG Robot Mascot (scale=1.35)
  const botOpts = { scale: 1.35 };
  const botNormal = renderVectorMascot('normal', botOpts);
  const botBlink = renderVectorMascot('blink', botOpts);
  const botAlert = renderVectorMascot('alert', botOpts);
  const botFly = renderVectorMascot('fly', botOpts);
  const botHappy = renderVectorMascot('happy', botOpts);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Rahmad Fitrianto, S.Kom. — Sistem Informasi · IT Support · System Analyst · UI/UX Design">
<title>Rahmad Fitrianto, S.Kom. — Interactive Modern GitHub Profile Banner</title>
<style>
.pill-txt{font:700 10.5px ${FONT_MONO};fill:#67e8f9;letter-spacing:.08em}
.eyebrow{font:700 15px ${FONT_SANS};letter-spacing:.02em}
.hero-name{font:800 48px ${FONT_DISPLAY};letter-spacing:-.03em}
.deg-txt{font:700 13px ${FONT_MONO};fill:#22d3ee}
.sub-txt{font:500 14px ${FONT_SANS};fill:#94a3b8}
.sub-hi{font:600 14px ${FONT_SANS};fill:#e2e8f0}
.role-txt{font:700 16px ${FONT_SANS}}
.chip-txt{font:600 11.5px ${FONT_SANS};fill:#cbd5e1}
.chip-mono{font:700 11.5px ${FONT_MONO};fill:#22d3ee}
.mono-xs{font:600 9.5px ${FONT_MONO};fill:#94a3b8}
.mono-c{font:700 10.5px ${FONT_MONO};fill:#22d3ee}
.mono-ok{font:700 12px ${FONT_MONO};fill:#34d399}
.mono-err{font:700 12px ${FONT_MONO};fill:#fb7185}
.float-txt{font:700 10.5px ${FONT_MONO};fill:#e2e8f0}
.tag-sm{font:700 9.5px ${FONT_MONO};fill:#64748b;letter-spacing:.08em}

@keyframes twDot{0%,100%{opacity:.12}50%{opacity:.85}}
@keyframes orbA{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(22px,-14px) scale(1.08)}}
@keyframes orbB{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-18px,14px) scale(1.06)}}
@keyframes pingRing{0%{transform:scale(1);opacity:.9}85%,100%{transform:scale(2.5);opacity:0}}
@keyframes sheen{0%{transform:translateX(-180px)}35%,100%{transform:translateX(680px)}}
@keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes eqPulse{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}
@keyframes sparkFlow{0%{stroke-dashoffset:240}100%{stroke-dashoffset:-240}}
@keyframes scanBar{0%,100%{transform:translateY(0)}50%{transform:translateY(112px)}}
@keyframes pillLit1{0%,28%,100%{fill:#64748b}8%,20%{fill:#22d3ee}}
@keyframes pillLit2{0%,30%,64%,100%{fill:#64748b}40%,54%{fill:#818cf8}}
@keyframes pillLit3{0%,64%,100%{fill:#64748b}72%,88%{fill:#fb7185}}
${roleKfs.join('\n')}
${kfSc1}
${kfSc2}
${kfSc3}
${kfSc4}
${kfCursor}
${kfClickRipple}
${kfBtnActive}
${robotMove}
${kfBotNorm}
${kfBotBlink}
${kfBotAlert}
${kfBotFly}
${kfBotHappy}
${kfScanCone}
${kfCheckDraw}
${kfPlusFloat}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>

<defs>
  <linearGradient id="bgMesh" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#020617"/>
    <stop offset="50%" stop-color="#071124"/>
    <stop offset="100%" stop-color="#0d182e"/>
  </linearGradient>
  <pattern id="agGrid" width="32" height="32" patternUnits="userSpaceOnUse">
    <path d="M32 0H0V32" fill="none" stroke="#38bdf8" stroke-opacity=".075" stroke-width="1"/>
    <circle cx="0" cy="0" r="1.2" fill="#38bdf8" fill-opacity=".18"/>
  </pattern>
  <radialGradient id="gridMaskGrad" cx="50%" cy="42%" r="60%">
    <stop offset="25%" stop-color="#fff" stop-opacity="1"/>
    <stop offset="100%" stop-color="#fff" stop-opacity=".08"/>
  </radialGradient>
  <mask id="gridFade"><rect width="${W}" height="${H}" fill="url(#gridMaskGrad)"/></mask>

  <radialGradient id="auroraCyan" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#06b6d4" stop-opacity=".26"/>
    <stop offset="100%" stop-color="#06b6d4" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="auroraIndigo" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#3b82f6" stop-opacity=".26"/>
    <stop offset="55%" stop-color="#6366f1" stop-opacity=".12"/>
    <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="gradTitle" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#22d3ee"/>
    <stop offset="48%" stop-color="#38bdf8"/>
    <stop offset="100%" stop-color="#818cf8"/>
  </linearGradient>
  <linearGradient id="gradWhite" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#ffffff"/>
    <stop offset="70%" stop-color="#e2e8f0"/>
    <stop offset="100%" stop-color="#bae6fd"/>
  </linearGradient>
  <linearGradient id="eqGrad" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stop-color="#22d3ee"/>
    <stop offset="100%" stop-color="#3b82f6" stop-opacity=".4"/>
  </linearGradient>
  <linearGradient id="coneGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#22d3ee" stop-opacity=".45"/>
    <stop offset="100%" stop-color="#22d3ee" stop-opacity=".04"/>
  </linearGradient>
  <linearGradient id="sheenGrad" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0%" stop-color="#fff" stop-opacity="0"/>
    <stop offset="50%" stop-color="#e0f2fe" stop-opacity=".55"/>
    <stop offset="100%" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
  ${frame.defs}
  ${roleClipDefs.join('\n  ')}
  <clipPath id="bannerClip"><rect width="${W}" height="${H}" rx="18"/></clipPath>
  <clipPath id="screenClip"><rect x="818" y="84" width="280" height="142" rx="6"/></clipPath>
  <clipPath id="nameMask"><text class="hero-name" x="52" y="156">${esc(PROFILE.fullName)}</text></clipPath>
</defs>

<g clip-path="url(#bannerClip)">
  <!-- Deep Slate Mesh & Fading AG Tech Grid -->
  <rect width="${W}" height="${H}" fill="url(#bgMesh)"/>
  <rect width="${W}" height="${H}" fill="url(#agGrid)" mask="url(#gridFade)"/>

  <!-- Breathing Aurora Orbs -->
  <circle cx="170" cy="60" r="220" fill="url(#auroraCyan)" style="animation:orbA 10s ease-in-out infinite"/>
  <circle cx="965" cy="165" r="250" fill="url(#auroraIndigo)" style="animation:orbB 12s ease-in-out infinite"/>

  <!-- Twinkling Ambient Stars -->
  ${particles.join('')}

  <!-- ==================== LEFT HERO COLUMN ==================== -->
  <!-- Live Status Glass Pill -->
  <g>
    <rect x="52" y="30" width="292" height="28" rx="14" fill="#0f172a" fill-opacity=".86" stroke="#22d3ee" stroke-opacity=".35"/>
    <circle cx="69" cy="44" r="4" fill="#34d399" style="transform-origin:69px 44px;animation:pingRing 2.2s ease-out infinite"/>
    <circle cx="69" cy="44" r="3.5" fill="#34d399"/>
    <text class="pill-txt" x="83" y="47.5">OPEN FOR IT OPPORTUNITIES &amp; COLLAB</text>
  </g>

  <!-- Modern AG Hero Greeting + Display Name + Animated Sheen -->
  <text class="eyebrow" x="54" y="102" fill="url(#gradTitle)">HALO, SAYA</text>
  <text class="hero-name" x="52" y="156" fill="url(#gradWhite)">${esc(PROFILE.fullName)}</text>
  <!-- Gliding Specular Light Sheen over Name -->
  <g clip-path="url(#nameMask)">
    <polygon points="0,104 96,104 42,172 -54,172" fill="url(#sheenGrad)" style="animation:sheen 6.5s ease-in-out 1s infinite"/>
  </g>

  <!-- S.Kom. Glass Pill next to Hero Name -->
  <rect x="466" y="124" width="74" height="28" rx="9" fill="#0f172a" fill-opacity=".9" stroke="#22d3ee" stroke-opacity=".48"/>
  <text class="deg-txt" x="503" y="142.5" text-anchor="middle">${esc(PROFILE.degree)}</text>

  <!-- Subtitle -->
  <text class="sub-txt" x="54" y="190">Lulusan S1 <tspan class="sub-hi">Sistem Informasi</tspan> · Universitas Mulawarman · <tspan fill="#38bdf8">@${esc(PROFILE.username)}</tspan></text>

  <!-- Interactive Typewriter Role Command Pill -->
  <g>
    <rect x="52" y="214" width="318" height="40" rx="12" fill="#0b1224" fill-opacity=".92" stroke="#38bdf8" stroke-opacity=".4"/>
    <rect x="64" y="214.5" width="294" height="1" fill="#38bdf8" opacity=".45"/>
    <circle cx="71" cy="234" r="4" fill="#22d3ee" style="transform-origin:71px 234px;animation:pingRing 2.5s ease-out infinite"/>
    <circle cx="71" cy="234" r="3.2" fill="#22d3ee"/>
    <text class="mono-c" x="82" y="238" style="font-size:13px">›</text>
    ${roleNodes.join('\n    ')}
  </g>

  <!-- Glass Quick-Info Chips -->
  <g>
    <rect x="382" y="214" width="134" height="40" rx="12" fill="#0f172a" fill-opacity=".8" stroke="#1e293b"/>
    <circle cx="398" cy="234" r="3.2" fill="#38bdf8"/>
    <text class="chip-txt" x="409" y="238">Samarinda, ID</text>

    <rect x="526" y="214" width="128" height="40" rx="12" fill="#0f172a" fill-opacity=".8" stroke="#1e293b"/>
    <text class="chip-mono" x="590" y="238" text-anchor="middle">IPK 3.98 / 4.00</text>
  </g>

  <!-- Live Fiber-Optic Signal Track & Sequential Pillar Tags -->
  <g>
    <path id="heroBus" d="M52 292 H256 L268 282 H460 L472 292 H654" fill="none" stroke="#1e293b" stroke-width="1.6"/>
    <path d="M52 292 H256 L268 282 H460 L472 292 H654" fill="none" stroke="#22d3ee" stroke-width="2" stroke-dasharray="48 260" stroke-linecap="round" style="animation:sparkFlow 3.8s linear infinite"/>
    <!-- Traveling glowing data orb along the fiber bus -->
    <circle r="3.5" fill="#22d3ee">
      <animateMotion path="M52 292 H256 L268 282 H460 L472 292 H654" dur="3.8s" repeatCount="indefinite"/>
    </circle>
    <circle cx="52" cy="292" r="3" fill="#22d3ee"/>
    <circle cx="654" cy="292" r="3" fill="#818cf8"/>
    <text class="tag-sm" x="54" y="314" style="animation:pillLit1 4.5s ease-in-out infinite">01 IT SUPPORT</text>
    <text class="tag-sm" x="284" y="314" style="animation:pillLit2 4.5s ease-in-out infinite">02 SYSTEM ANALYST</text>
    <text class="tag-sm" x="518" y="314" style="animation:pillLit3 4.5s ease-in-out infinite">03 UI/UX DESIGN</text>
  </g>

  <!-- ==================== RIGHT INTERACTIVE HOLOGRAPHIC STUDIO ==================== -->
  <!-- Concentric Rotating JARVIS HUD Rings -->
  <g opacity=".65">
    <circle cx="956" cy="162" r="144" fill="none" stroke="#22d3ee" stroke-opacity=".22" stroke-width="1" stroke-dasharray="6 8">
      <animateTransform attributeName="transform" type="rotate" from="0 956 162" to="360 956 162" dur="32s" repeatCount="indefinite"/>
    </circle>
    <circle cx="956" cy="162" r="118" fill="none" stroke="#3b82f6" stroke-opacity=".3" stroke-width="1.3" stroke-dasharray="22 12 6 12">
      <animateTransform attributeName="transform" type="rotate" from="360 956 162" to="0 956 162" dur="22s" repeatCount="indefinite"/>
    </circle>
  </g>

  <!-- Holographic Glass Monitor Card -->
  <g>
    <!-- Soft Glow Under Monitor -->
    <ellipse cx="958" cy="242" rx="126" ry="12" fill="#22d3ee" opacity=".16"/>
    <!-- Monitor Glass Frame -->
    <rect x="810" y="54" width="296" height="182" rx="14" fill="#091326" fill-opacity=".95" stroke="#334155" stroke-width="1.4"/>
    <rect x="832" y="54.5" width="252" height="1.2" fill="url(#gradTitle)" opacity=".6"/>

    <!-- Window Top Chrome -->
    <rect x="818" y="61" width="280" height="20" rx="5" fill="#0f172a"/>
    <circle cx="829" cy="71" r="3" fill="#fb7185"/>
    <circle cx="839" cy="71" r="3" fill="#f59e0b"/>
    <circle cx="849" cy="71" r="3" fill="#34d399"/>
    <text class="mono-xs" x="862" y="74.5">AG-HUD · LIVE STUDIO</text>
    <rect x="1044" y="65" width="48" height="12" rx="6" fill="#062c24" stroke="#34d399" stroke-opacity=".45"/>
    <circle cx="1052" cy="71" r="2.2" fill="#34d399"/>
    <text class="mono-xs" x="1058" y="74" style="font-size:7.5px;fill:#34d399">LIVE</text>

    <!-- Monitor Animated Screen Content (4 Synchronized Interactive Scenes) -->
    <g clip-path="url(#screenClip)">
      <rect x="818" y="84" width="280" height="142" fill="#030917"/>

      <!-- SCENE 1: Live Network Equalizer & Flowing Sparkline (0..4.5s) -->
      <g style="animation:sc1 ${D}s step-end infinite">
        <text class="mono-xs" x="832" y="102" fill="#64748b">NETWORK TELEMETRY · VLAN &amp; SLA</text>
        ${eqBars.join('')}
        <!-- Flowing Live Sparkline -->
        <path d="M956 164 L978 148 L998 156 L1022 126 L1046 138 L1068 112 L1086 118" fill="none" stroke="#1e3a5f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M956 164 L978 148 L998 156 L1022 126 L1046 138 L1068 112 L1086 118" fill="none" stroke="#22d3ee" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="42 200" style="animation:sparkFlow 2.2s linear infinite"/>
        <circle cx="1086" cy="118" r="3.5" fill="#22d3ee"/>
        <rect x="832" y="182" width="118" height="28" rx="7" fill="#0b172b" stroke="#1e293b"/>
        <text class="mono-c" x="844" y="200">PING 12ms</text>
        <rect x="960" y="182" width="124" height="28" rx="7" fill="#062c24" stroke="#34d399" stroke-opacity=".35"/>
        <text class="mono-ok" x="972" y="200" style="font-size:10.5px">SLA 99.9% ✓</text>
      </g>

      <!-- SCENE 2: Interactive UI/UX Figma Click Prototype (4.5..9.0s) -->
      <g opacity="0" style="animation:sc2 ${D}s step-end infinite">
        <text class="mono-xs" x="832" y="102" fill="#fb7185">FIGMA PROTOTYPE · DOUBLE DIAMOND</text>
        <!-- Left Mini Mobile Frame -->
        <rect x="832" y="112" width="110" height="98" rx="8" fill="#0f172a" stroke="#334155"/>
        <rect x="842" y="122" width="56" height="7" rx="3" fill="#22d3ee"/>
        <rect x="842" y="135" width="90" height="24" rx="5" fill="#1e293b"/>
        <rect x="848" y="142" width="44" height="4" rx="2" fill="#94a3b8"/>
        <rect x="848" y="150" width="66" height="4" rx="2" fill="#475569"/>
        <rect x="842" y="167" width="42" height="32" rx="5" fill="#fb7185" fill-opacity=".22" stroke="#fb7185" stroke-opacity=".5"/>
        <rect x="890" y="167" width="42" height="32" rx="5" fill="#38bdf8" fill-opacity=".2" stroke="#38bdf8" stroke-opacity=".5"/>

        <!-- Right Interactive Component Panel -->
        <rect x="954" y="112" width="130" height="98" rx="8" fill="#0f172a" stroke="#334155"/>
        <text class="mono-xs" x="966" y="130" fill="#94a3b8">USABILITY TEST</text>
        <text class="mono-c" x="966" y="146" style="font-size:11px">FAZNET MOBILE</text>
        <!-- Clickable CTA Button -->
        <rect x="966" y="156" width="104" height="26" rx="7" fill="#1e293b" stroke="#38bdf8" stroke-opacity=".55"/>
        <text class="mono-xs" x="1018" y="172.5" text-anchor="middle" fill="#e0f2fe">VERIFY UX →</text>
        <!-- Highlighted State After Cursor Click -->
        <g opacity="0" style="animation:btnAct ${D}s step-end infinite">
          <rect x="966" y="156" width="104" height="26" rx="7" fill="#059669" stroke="#34d399"/>
          <text class="mono-xs" x="1018" y="172.5" text-anchor="middle" fill="#ffffff">SUS 93 (A) ✓</text>
        </g>
        <text class="mono-xs" x="966" y="200" fill="#64748b">MAZE SCORE: 95</text>

        <!-- Click Ripple Ring at (1018, 168) -->
        <circle cx="1018" cy="168" r="14" fill="none" stroke="#22d3ee" stroke-width="2" opacity="0" style="transform-origin:1018px 168px;animation:clkRip ${D}s ease-out infinite"/>
      </g>

      <!-- SCENE 3: Ticket #404 Alert + Cyan Laser Scan (9.0..12.4s) -->
      <g opacity="0" style="animation:sc3 ${D}s step-end infinite">
        <rect x="818" y="84" width="280" height="142" fill="#230a15"/>
        <!-- Alert Badge -->
        <rect x="850" y="102" width="216" height="44" rx="10" fill="#3b0f22" stroke="#fb7185" stroke-width="1.3"/>
        <circle cx="872" cy="124" r="9" fill="#fb7185"/>
        <rect x="870.8" y="118" width="2.4" height="7" rx="1" fill="#0f172a"/>
        <circle cx="872" cy="128.5" r="1.4" fill="#0f172a"/>
        <text class="mono-err" x="890" y="122">TICKET #404 · ALERT</text>
        <text class="mono-xs" x="890" y="136" fill="#fda4af">ODP NODE LATENCY SPIKE</text>
        <text class="mono-c" x="958" y="172" text-anchor="middle">AG-BOT DIAGNOSTIC SCANNING...</text>
        <!-- Progress Scan Bar -->
        <rect x="858" y="184" width="200" height="7" rx="3.5" fill="#1e293b"/>
        <rect x="858" y="184" width="136" height="7" rx="3.5" fill="#22d3ee"/>
        <!-- Sweeping Cyan Laser Line -->
        <rect x="818" y="90" width="280" height="4" fill="#22d3ee" opacity=".8" style="animation:scanBar 1.1s ease-in-out infinite"/>
      </g>

      <!-- SCENE 4: Resolved Checkmark Draw (12.4..16.0s) -->
      <g opacity="0" style="animation:sc4 ${D}s step-end infinite">
        <rect x="818" y="84" width="280" height="142" fill="#05211a"/>
        <circle cx="958" cy="134" r="24" fill="#064e3b" stroke="#34d399" stroke-width="2"/>
        <path d="M947 134 L955 142 L970 126" fill="none" stroke="#34d399" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="48" style="animation:chkDrw ${D}s ease-out infinite"/>
        <text class="mono-ok" x="958" y="178" text-anchor="middle">INCIDENT RESOLVED · SLA OK</text>
        <text class="mono-xs" x="958" y="196" text-anchor="middle" fill="#6ee7b7">ALL SYSTEMS NOMINAL · 99.9%</text>
      </g>
    </g>

    <!-- Animated White Vector Cursor Overlay (Scene 2) -->
    <g opacity="0" style="animation:uiCur ${D}s ease-in-out infinite">
      <path d="M0 0 L0 16 L4.5 12.2 L8.2 19 L10.6 17.8 L7 11 L12.5 11 Z" fill="#ffffff" stroke="#0f172a" stroke-width="1.2" stroke-linejoin="round"/>
    </g>
  </g>

  <!-- Floating Glass Micro-Badges for 3D Layered Depth -->
  <g style="animation:floatY 4.2s ease-in-out infinite">
    <rect x="1032" y="26" width="124" height="30" rx="10" fill="#0f172a" fill-opacity=".92" stroke="#22d3ee" stroke-opacity=".45"/>
    <circle cx="1047" cy="41" r="3.5" fill="#22d3ee"/>
    <text class="float-txt" x="1057" y="44.5">SLA 99.9% OK</text>
  </g>
  <g style="animation:floatY 4.8s ease-in-out -2.1s infinite">
    <rect x="1008" y="254" width="148" height="30" rx="10" fill="#0f172a" fill-opacity=".92" stroke="#fb7185" stroke-opacity=".45"/>
    <circle cx="1023" cy="269" r="3.5" fill="#fb7185"/>
    <text class="float-txt" x="1033" y="272.5">MAZE 95 · SUS 93</text>
  </g>
  <g style="animation:floatY 5.2s ease-in-out -1.1s infinite">
    <rect x="780" y="254" width="156" height="30" rx="10" fill="#0f172a" fill-opacity=".92" stroke="#818cf8" stroke-opacity=".45"/>
    <circle cx="795" cy="269" r="3.5" fill="#818cf8"/>
    <text class="float-txt" x="805" y="272.5">BNSP · CCNA · SQL</text>
  </g>

  <!-- Cyan Holographic Scan Cone from AG Robot to Monitor -->
  <polygon points="794,148 820,96 820,214" fill="url(#coneGrad)" opacity="0" style="animation:scanCn ${D}s linear infinite"/>

  <!-- SMOOTH VECTOR AG ROBOT MASCOT (Animated Movement + Poses) -->
  <g style="animation:botMv ${D}s ease-in-out infinite">
    <g style="animation:bNorm ${D}s step-end infinite">${botNormal}</g>
    <g opacity="0" style="animation:bBlnk ${D}s step-end infinite">${botBlink}</g>
    <g opacity="0" style="animation:bAlrt ${D}s step-end infinite">${botAlert}</g>
    <g opacity="0" style="animation:bFly ${D}s step-end infinite">${botFly}</g>
    <g opacity="0" style="animation:bHap ${D}s step-end infinite">${botHappy}</g>

    <!-- Alert Bubble when Ticket #404 triggers -->
    <g opacity="0" style="animation:bAlrt ${D}s step-end infinite">
      <rect x="22" y="-22" width="20" height="20" rx="6" fill="#fb7185"/>
      <rect x="30.8" y="-17.5" width="2.4" height="7" rx="1" fill="#ffffff"/>
      <circle cx="32" cy="-7.5" r="1.4" fill="#ffffff"/>
    </g>

    <!-- Floating "+1 SLA ✓" Victory Popup -->
    <g opacity="0" style="animation:plsFlt ${D}s linear infinite">
      <text class="mono-ok" x="32" y="-8" text-anchor="middle">+1 SLA ✓</text>
    </g>
  </g>

  <!-- Modern Glass Frame + Neon Perimeter Light Tracer -->
  ${frame.elements}
</g>
</svg>`;
}
