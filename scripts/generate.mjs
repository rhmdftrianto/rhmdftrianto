import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROFILE, PROJECT_CARDS, STACK_CARDS } from './profile-data.mjs';
import { generateBannerSvg } from './lib/banner.mjs';
import {
  generateAboutSvg,
  generateFooterSvg,
  generateHeaderSvg,
  generateProjectCardSvg,
  generateStackCardSvg,
} from './lib/cards.mjs';
import { fetchGitHubContributions, generateActivitySvg } from './lib/activity.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');

function writeOut(relPath, content) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  console.log(`✓ Generated ${relPath} (${(Buffer.byteLength(content, 'utf8') / 1024).toFixed(1)} KB)`);
}

const LINKEDIN_LOGO_DATA = encodeURIComponent(
  'data:image/svg+xml;base64,' +
    Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#22d3ee"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>'
    ).toString('base64')
);

function buildReadme() {
  const p = PROFILE;
  return `<p align="center">
  <img src="banner.svg" width="100%" alt="${p.fullName}, ${p.degree} — Sistem Informasi · IT Support · System Analyst · UI/UX Design" />
</p>

<p align="center">
  <a href="${p.links.linkedin}"><img src="https://img.shields.io/badge/LinkedIn-0f172a?style=for-the-badge&logo=${LINKEDIN_LOGO_DATA}" alt="LinkedIn" /></a>
  <a href="${p.links.email}"><img src="https://img.shields.io/badge/Email-0f172a?style=for-the-badge&logo=gmail&logoColor=38bdf8" alt="Email" /></a>
  <a href="${p.links.whatsapp}"><img src="https://img.shields.io/badge/WhatsApp-0f172a?style=for-the-badge&logo=whatsapp&logoColor=34d399" alt="WhatsApp" /></a>
  <a href="${p.links.faznetFigma}"><img src="https://img.shields.io/badge/Figma_Case_Study-0f172a?style=for-the-badge&logo=figma&logoColor=fb7185" alt="Figma Faznet" /></a>
  <a href="${p.links.github}"><img src="https://img.shields.io/badge/GitHub-0f172a?style=for-the-badge&logo=github&logoColor=e2e8f0" alt="GitHub" /></a>
</p>

<h3><img src="assets/header-about.svg" width="100%" alt="About" /></h3>

<p align="center">
  <img src="assets/about.svg" width="99%" alt="Character HUD card of ${p.fullName}, ${p.degree}, Sistem Informasi graduate from Universitas Mulawarman, Samarinda, Indonesia." />
</p>

<h3><img src="assets/header-competencies.svg" width="100%" alt="Competencies &amp; Stack" /></h3>

<p align="center">
  <img src="assets/stack-support.svg" width="49%" alt="IT Support &amp; Network" />
  <img src="assets/stack-analyst.svg" width="49%" alt="System Analyst &amp; Data" />
  <img src="assets/stack-uiux.svg" width="49%" alt="UI/UX Design &amp; Web" />
  <img src="assets/stack-ops.svg" width="49%" alt="Inventory Control &amp; Sales Consultant" />
</p>

<h3><img src="assets/header-projects.svg" width="100%" alt="Featured Projects" /></h3>

<p align="center">
  <a href="${PROJECT_CARDS[0].url}"><img src="assets/project-faznet.svg" width="49%" alt="Faznet Mobile Redesign" /></a>
  <a href="${PROJECT_CARDS[1].url}"><img src="assets/project-portfolio.svg" width="49%" alt="Personal Portfolio SI" /></a>
  <a href="${PROJECT_CARDS[2].url}"><img src="assets/project-telkom-bot.svg" width="49%" alt="Telkom Akses Bot &amp; ODP" /></a>
  <a href="${PROJECT_CARDS[3].url}"><img src="assets/project-datmin.svg" width="49%" alt="ML &amp; Data Mining Labs" /></a>
</p>

<h3><img src="assets/header-activity.svg" width="100%" alt="Activity &amp; Journey" /></h3>

<p align="center">
  <img src="activity.svg" width="99%" alt="Animated pixel platformer activity &amp; journey of @${p.username}" />
</p>

<br />

<p align="center">
  <img src="assets/footer.svg" width="100%" alt="Thanks for visiting" />
</p>

<p align="center"><sub>© 2026 ${p.fullName} (@${p.username}) · Styled after the AG Portfolio</sub></p>
`;
}

function buildPreviewHtml() {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Preview GitHub Profile — @${PROFILE.username}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 28px 16px 60px;
      background: #0d1117;
      color: #e6edf3;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    }
    .gh-readme {
      max-width: 920px;
      margin: 0 auto;
      padding: 28px 32px;
      background: #0d1117;
      border: 1px solid #30363d;
      border-radius: 10px;
    }
    .gh-topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 18px;
      padding-bottom: 12px;
      border-bottom: 1px solid #21262d;
      font-size: 13px;
      color: #8b949e;
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
    .gh-topbar b { color: #e6edf3; }
    .center { text-align: center; }
    .badges { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 14px 0 22px; }
    .badges img { height: 28px; border-radius: 4px; }
    .header-wrap { margin: 22px 0 12px; }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
    }
    .grid-2 img, .grid-2 a { display: block; width: 100%; }
    img { max-width: 100%; height: auto; display: block; margin: 0 auto; }
    .copy {
      margin-top: 14px;
      text-align: center;
      font-size: 12px;
      color: #8b949e;
    }
  </style>
</head>
<body>
  <main class="gh-readme">
    <div class="gh-topbar">
      <span><b>${PROFILE.username}</b> / README.md</span>
      <span>GitHub Dark Preview</span>
    </div>

    <img src="./banner.svg" alt="Banner" />

    <div class="badges">
      <a href="${PROFILE.links.linkedin}" target="_blank"><img src="https://img.shields.io/badge/LinkedIn-0f172a?style=for-the-badge&logo=${LINKEDIN_LOGO_DATA}" alt="LinkedIn" /></a>
      <a href="${PROFILE.links.email}"><img src="https://img.shields.io/badge/Email-0f172a?style=for-the-badge&logo=gmail&logoColor=38bdf8" alt="Email" /></a>
      <a href="${PROFILE.links.whatsapp}" target="_blank"><img src="https://img.shields.io/badge/WhatsApp-0f172a?style=for-the-badge&logo=whatsapp&logoColor=34d399" alt="WhatsApp" /></a>
      <a href="${PROFILE.links.faznetFigma}" target="_blank"><img src="https://img.shields.io/badge/Figma_Case_Study-0f172a?style=for-the-badge&logo=figma&logoColor=fb7185" alt="Figma" /></a>
      <a href="${PROFILE.links.github}" target="_blank"><img src="https://img.shields.io/badge/GitHub-0f172a?style=for-the-badge&logo=github&logoColor=e2e8f0" alt="GitHub" /></a>
    </div>

    <div class="header-wrap"><img src="./assets/header-about.svg" alt="About" /></div>
    <img src="./assets/about.svg" alt="About Card" />

    <div class="header-wrap"><img src="./assets/header-competencies.svg" alt="Competencies & Stack" /></div>
    <div class="grid-2">
      <img src="./assets/stack-support.svg" alt="IT Support & Network" />
      <img src="./assets/stack-analyst.svg" alt="System Analyst & Data" />
      <img src="./assets/stack-uiux.svg" alt="UI/UX Design & Web" />
      <img src="./assets/stack-ops.svg" alt="Inventory & Sales Ops" />
    </div>

    <div class="header-wrap"><img src="./assets/header-projects.svg" alt="Featured Projects" /></div>
    <div class="grid-2">
      <a href="${PROJECT_CARDS[0].url}" target="_blank"><img src="./assets/project-faznet.svg" alt="Faznet Redesign" /></a>
      <a href="${PROJECT_CARDS[1].url}" target="_blank"><img src="./assets/project-portfolio.svg" alt="Portfolio SI" /></a>
      <a href="${PROJECT_CARDS[2].url}" target="_blank"><img src="./assets/project-telkom-bot.svg" alt="Telkom Bot" /></a>
      <a href="${PROJECT_CARDS[3].url}" target="_blank"><img src="./assets/project-datmin.svg" alt="Data Mining" /></a>
    </div>

    <div class="header-wrap"><img src="./assets/header-activity.svg" alt="Activity & Journey" /></div>
    <img src="./activity.svg" alt="Activity Platformer" />

    <div style="margin-top: 22px;"><img src="./assets/footer.svg" alt="Footer" /></div>
    <p class="copy">© 2026 ${PROFILE.fullName} (@${PROFILE.username}) · Styled after the AG Portfolio</p>
  </main>
</body>
</html>
`;
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const useLive = args.has('--live');

  fs.mkdirSync(ASSETS, { recursive: true });

  // 1. Hero Banner
  writeOut('banner.svg', generateBannerSvg());

  // 2. Section Headers
  writeOut('assets/header-about.svg', generateHeaderSvg('ABOUT'));
  writeOut('assets/header-competencies.svg', generateHeaderSvg('COMPETENCIES & STACK'));
  writeOut('assets/header-projects.svg', generateHeaderSvg('FEATURED PROJECTS'));
  writeOut('assets/header-activity.svg', generateHeaderSvg('ACTIVITY & JOURNEY'));

  // 3. About Character Card
  writeOut('assets/about.svg', generateAboutSvg());

  // 4. Competency & Stack Cards
  STACK_CARDS.forEach((card, idx) => {
    writeOut(card.file, generateStackCardSvg(card, idx));
  });

  // 5. Featured Project Cards
  PROJECT_CARDS.forEach((proj, idx) => {
    writeOut(proj.file, generateProjectCardSvg(proj, idx));
  });

  // 6. Activity Platformer Level
  let contribData = null;
  if (useLive) {
    console.log(`→ Fetching live GitHub contributions for @${PROFILE.username}...`);
    contribData = await fetchGitHubContributions(PROFILE.username);
    console.log(
      `  source=${contribData.source}, total=${contribData.total}, activeDays=${contribData.activeDays}`
    );
  }
  writeOut('activity.svg', generateActivitySvg(contribData));

  // 7. Footer
  writeOut('assets/footer.svg', generateFooterSvg());

  // 8. README.md & local preview.html
  writeOut('README.md', buildReadme());
  writeOut('preview.html', buildPreviewHtml());

  console.log('\nDone! All animated SVG assets and README.md are ready.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
