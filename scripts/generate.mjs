import crypto from 'node:crypto';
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
const GENERATED_DIR = path.join(ROOT, 'assets', 'generated');

function shortHash(content) {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex').slice(0, 8);
}

/**
 * Bersihkan SVG hasil build lama di assets/generated/ sebelum menulis hash terbaru
 * (tidak menyentuh assets/avatar.jpg atau file manual lain di assets/).
 */
function cleanGeneratedDir() {
  fs.mkdirSync(GENERATED_DIR, { recursive: true });
  for (const entry of fs.readdirSync(GENERATED_DIR)) {
    if (entry.endsWith('.svg')) {
      fs.unlinkSync(path.join(GENERATED_DIR, entry));
    }
  }
}

/**
 * Tulis SVG dengan nama ber-hash konten otomatis (mis. assets/generated/banner-a1b2c3d4.svg)
 * agar GitHub CDN & browser 0% menahan cache lama setiap kali ada perubahan!
 */
function writeHashedSvg(baseName, content) {
  const hash = shortHash(content);
  const relPath = `assets/generated/${baseName}-${hash}.svg`;
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  console.log(`✓ Generated ${relPath} (${(Buffer.byteLength(content, 'utf8') / 1024).toFixed(1)} KB)`);
  return relPath;
}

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

function buildReadme(files) {
  const p = PROFILE;
  return `<p align="center">
  <img src="${files.banner}" width="100%" alt="${p.fullName}, ${p.degree} — Sistem Informasi · IT Support · System Analyst · UI/UX Design" />
</p>

<p align="center">
  <a href="${p.links.linkedin}"><img src="https://img.shields.io/badge/LinkedIn-0f172a?style=for-the-badge&logo=${LINKEDIN_LOGO_DATA}" alt="LinkedIn" /></a>
  <a href="${p.links.email}"><img src="https://img.shields.io/badge/Email-0f172a?style=for-the-badge&logo=gmail&logoColor=38bdf8" alt="Email" /></a>
  <a href="${p.links.whatsapp}"><img src="https://img.shields.io/badge/WhatsApp-0f172a?style=for-the-badge&logo=whatsapp&logoColor=34d399" alt="WhatsApp" /></a>
  <a href="${p.links.faznetFigma}"><img src="https://img.shields.io/badge/Figma_Case_Study-0f172a?style=for-the-badge&logo=figma&logoColor=fb7185" alt="Figma Faznet" /></a>
  <a href="${p.links.github}"><img src="https://img.shields.io/badge/GitHub-0f172a?style=for-the-badge&logo=github&logoColor=e2e8f0" alt="GitHub" /></a>
</p>

<h3><img src="${files.headerAbout}" width="100%" alt="About" /></h3>

<p align="center">
  <img src="${files.about}" width="99%" alt="Character HUD card of ${p.fullName}, ${p.degree}, Sistem Informasi graduate from Universitas Mulawarman, Samarinda, Indonesia." />
</p>

<h3><img src="${files.headerCompetencies}" width="100%" alt="Competencies &amp; Stack" /></h3>

<p align="center">
  <img src="${files.stacks.support}" width="49%" alt="IT Support &amp; Network" />
  <img src="${files.stacks.analyst}" width="49%" alt="System Analyst &amp; Data" />
  <img src="${files.stacks.uiux}" width="49%" alt="UI/UX Design &amp; Web" />
  <img src="${files.stacks.ops}" width="49%" alt="Inventory Control &amp; Sales Consultant" />
</p>

<h3><img src="${files.headerProjects}" width="100%" alt="Featured Projects" /></h3>

<p align="center">
  <a href="${PROJECT_CARDS[0].url}"><img src="${files.projects.faznet}" width="49%" alt="Faznet Mobile Redesign" /></a>
  <a href="${PROJECT_CARDS[1].url}"><img src="${files.projects.portfolio}" width="49%" alt="Personal Portfolio SI" /></a>
  <a href="${PROJECT_CARDS[2].url}"><img src="${files.projects['telkom-bot']}" width="49%" alt="Telkom Akses Bot &amp; ODP" /></a>
  <a href="${PROJECT_CARDS[3].url}"><img src="${files.projects.datmin}" width="49%" alt="ML &amp; Data Mining Labs" /></a>
</p>

<h3><img src="${files.headerActivity}" width="100%" alt="Activity &amp; Journey" /></h3>

<p align="center">
  <img src="${files.activity}" width="99%" alt="Interactive activity &amp; journey arena of @${p.username}" />
</p>

<br />

<p align="center">
  <img src="${files.footer}" width="100%" alt="Thanks for visiting" />
</p>

<p align="center"><sub>© 2026 ${p.fullName} (@${p.username}) · Modern Interactive GitHub Profile</sub></p>
`;
}

function buildPreviewHtml(files) {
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
      border-radius: 12px;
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
    .badges { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin: 14px 0 22px; }
    .badges img { height: 28px; border-radius: 5px; }
    .header-wrap { margin: 24px 0 12px; }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 12px;
    }
    .grid-2 img, .grid-2 a { display: block; width: 100%; transition: transform .2s ease; }
    .grid-2 a:hover { transform: translateY(-2px); }
    img { max-width: 100%; height: auto; display: block; margin: 0 auto; }
    .copy {
      margin-top: 16px;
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
      <span>Auto-Hashed Instant Preview</span>
    </div>

    <img src="./${files.banner}" alt="Banner" />

    <div class="badges">
      <a href="${PROFILE.links.linkedin}" target="_blank"><img src="https://img.shields.io/badge/LinkedIn-0f172a?style=for-the-badge&logo=${LINKEDIN_LOGO_DATA}" alt="LinkedIn" /></a>
      <a href="${PROFILE.links.email}"><img src="https://img.shields.io/badge/Email-0f172a?style=for-the-badge&logo=gmail&logoColor=38bdf8" alt="Email" /></a>
      <a href="${PROFILE.links.whatsapp}" target="_blank"><img src="https://img.shields.io/badge/WhatsApp-0f172a?style=for-the-badge&logo=whatsapp&logoColor=34d399" alt="WhatsApp" /></a>
      <a href="${PROFILE.links.faznetFigma}" target="_blank"><img src="https://img.shields.io/badge/Figma_Case_Study-0f172a?style=for-the-badge&logo=figma&logoColor=fb7185" alt="Figma" /></a>
      <a href="${PROFILE.links.github}" target="_blank"><img src="https://img.shields.io/badge/GitHub-0f172a?style=for-the-badge&logo=github&logoColor=e2e8f0" alt="GitHub" /></a>
    </div>

    <div class="header-wrap"><img src="./${files.headerAbout}" alt="About" /></div>
    <img src="./${files.about}" alt="About Card" />

    <div class="header-wrap"><img src="./${files.headerCompetencies}" alt="Competencies & Stack" /></div>
    <div class="grid-2">
      <img src="./${files.stacks.support}" alt="IT Support & Network" />
      <img src="./${files.stacks.analyst}" alt="System Analyst & Data" />
      <img src="./${files.stacks.uiux}" alt="UI/UX Design & Web" />
      <img src="./${files.stacks.ops}" alt="Inventory & Sales Ops" />
    </div>

    <div class="header-wrap"><img src="./${files.headerProjects}" alt="Featured Projects" /></div>
    <div class="grid-2">
      <a href="${PROJECT_CARDS[0].url}" target="_blank"><img src="./${files.projects.faznet}" alt="Faznet Redesign" /></a>
      <a href="${PROJECT_CARDS[1].url}" target="_blank"><img src="./${files.projects.portfolio}" alt="Portfolio SI" /></a>
      <a href="${PROJECT_CARDS[2].url}" target="_blank"><img src="./${files.projects['telkom-bot']}" alt="Telkom Bot" /></a>
      <a href="${PROJECT_CARDS[3].url}" target="_blank"><img src="./${files.projects.datmin}" alt="Data Mining" /></a>
    </div>

    <div class="header-wrap"><img src="./${files.headerActivity}" alt="Activity & Journey" /></div>
    <img src="./${files.activity}" alt="Activity Arena" />

    <div style="margin-top: 24px;"><img src="./${files.footer}" alt="Footer" /></div>
    <p class="copy">© 2026 ${PROFILE.fullName} (@${PROFILE.username}) · Modern Interactive GitHub Profile</p>
  </main>
</body>
</html>
`;
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const useLive = args.has('--live');

  // Bersihkan SVG ber-hash lama di assets/generated/
  cleanGeneratedDir();

  const files = {
    stacks: {},
    projects: {},
  };

  // 1. Hero Banner
  files.banner = writeHashedSvg('banner', generateBannerSvg());

  // 2. Modern Numbered Section Headers
  files.headerAbout = writeHashedSvg('header-about', generateHeaderSvg('ABOUT', '01', '#22d3ee'));
  files.headerCompetencies = writeHashedSvg(
    'header-competencies',
    generateHeaderSvg('COMPETENCIES & STACK', '02', '#38bdf8')
  );
  files.headerProjects = writeHashedSvg(
    'header-projects',
    generateHeaderSvg('FEATURED PROJECTS', '03', '#818cf8')
  );
  files.headerActivity = writeHashedSvg(
    'header-activity',
    generateHeaderSvg('ACTIVITY & JOURNEY', '04', '#34d399')
  );

  // 3. About Character Card
  files.about = writeHashedSvg('about', generateAboutSvg());

  // 4. Competency & Stack Cards
  STACK_CARDS.forEach((card, idx) => {
    files.stacks[card.id] = writeHashedSvg(`stack-${card.id}`, generateStackCardSvg(card, idx));
  });

  // 5. Featured Project Cards
  PROJECT_CARDS.forEach((proj, idx) => {
    files.projects[proj.id] = writeHashedSvg(
      `project-${proj.id}`,
      generateProjectCardSvg(proj, idx)
    );
  });

  // 6. Activity Arena
  let contribData = null;
  if (useLive) {
    console.log(`→ Fetching live GitHub contributions for @${PROFILE.username}...`);
    contribData = await fetchGitHubContributions(PROFILE.username);
    console.log(
      `  source=${contribData.source}, total=${contribData.total}, activeDays=${contribData.activeDays}`
    );
  }
  files.activity = writeHashedSvg('activity', generateActivitySvg(contribData));

  // 7. Footer
  files.footer = writeHashedSvg('footer', generateFooterSvg());

  // 8. README.md & local preview.html (otomatis menunjuk ke nama file ber-hash terbaru!)
  writeOut('README.md', buildReadme(files));
  writeOut('preview.html', buildPreviewHtml(files));

  console.log('\nDone! All auto-hashed SVG assets and README.md are ready (0-second CDN cache).');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
