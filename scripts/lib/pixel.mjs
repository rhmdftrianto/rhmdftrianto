// Utility library untuk pixel-art font, sprite matrix renderer, dan helper SVG
export function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// 5x5 crisp pixel font (lebar adaptif untuk I, 1, spasi, simbol)
export const PIXEL_FONT = {
  A: ['.###.', '#...#', '#####', '#...#', '#...#'],
  B: ['####.', '#...#', '####.', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '####.', '#....', '#####'],
  F: ['#####', '#....', '####.', '#....', '#....'],
  G: ['.####', '#....', '#..##', '#...#', '.###.'],
  H: ['#...#', '#...#', '#####', '#...#', '#...#'],
  I: ['###', '.#.', '.#.', '.#.', '###'],
  J: ['..###', '...#.', '...#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '###..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '####.', '#....', '#....'],
  Q: ['.###.', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '####.', '#..#.', '#...#'],
  S: ['.####', '#....', '.###.', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
  Y: ['#...#', '.#.#.', '..#..', '..#..', '..#..'],
  Z: ['#####', '...#.', '..#..', '.#...', '#####'],
  '0': ['.###.', '#..##', '#.#.#', '##..#', '.###.'],
  '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['####.', '....#', '.###.', '#....', '#####'],
  '3': ['####.', '....#', '.###.', '....#', '####.'],
  '4': ['#..#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '####.'],
  '6': ['.###.', '#....', '####.', '#...#', '.###.'],
  '7': ['#####', '...#.', '..#..', '.#...', '.#...'],
  '8': ['.###.', '#...#', '.###.', '#...#', '.###.'],
  '9': ['.###.', '#...#', '.####', '....#', '.###.'],
  '&': ['.##..', '#..#.', '.##.#', '#..#.', '.##.#'],
  '.': ['.', '.', '.', '.', '#'],
  '-': ['...', '...', '###', '...', '...'],
  '/': ['...#', '..#.', '.#..', '#...', '#...'],
  '+': ['...', '.#.', '###', '.#.', '...'],
  ':': ['.', '#', '.', '#', '.'],
  ' ': ['..', '..', '..', '..', '..'],
};

/**
 * Render string menjadi array koordinat piksel { gx, gy, x, y }
 */
export function layoutPixelText(text, startX, startY, pitch, tileSize) {
  const pixels = [];
  let cursorCol = 0;
  const upper = text.toUpperCase();
  for (let ci = 0; ci < upper.length; ci++) {
    const ch = upper[ci];
    const glyph = PIXEL_FONT[ch] || PIXEL_FONT[' '];
    const glyphW = glyph[0].length;
    for (let row = 0; row < glyph.length; row++) {
      for (let col = 0; col < glyphW; col++) {
        if (glyph[row][col] === '#') {
          pixels.push({
            gx: cursorCol + col,
            gy: row,
            x: startX + (cursorCol + col) * pitch,
            y: startY + row * pitch,
            size: tileSize,
          });
        }
      }
    }
    cursorCol += glyphW + 1;
  }
  const totalWidth = Math.max(0, (cursorCol - 1) * pitch + tileSize);
  return { pixels, totalCols: Math.max(0, cursorCol - 1), width: totalWidth, height: 4 * pitch + tileSize };
}

/**
 * Render sprite pixel matrix menjadi string <rect> SVG (menggabungkan piksel horizontal sewarna agar ringan!)
 */
export function renderSpriteMatrix(matrix, palette, { x = 0, y = 0, scale = 3, rx = 0 } = {}) {
  const rects = [];
  for (let row = 0; row < matrix.length; row++) {
    const line = matrix[row];
    let col = 0;
    while (col < line.length) {
      const key = line[col];
      const color = palette[key];
      if (!color) {
        col++;
        continue;
      }
      let run = 1;
      while (col + run < line.length && line[col + run] === key) {
        run++;
      }
      const rxAttr = rx ? ` rx="${rx}"` : '';
      rects.push(
        `<rect x="${x + col * scale}" y="${y + row * scale}" width="${run * scale}" height="${scale}"${rxAttr} fill="${color}"/>`
      );
      col += run;
    }
  }
  return rects.join('');
}

// Palet sprite AG Robot Mascot (berbasis NavMascot dari AG/frontend/src/components/Navbar.jsx)
export const ROBOT_PALETTE = {
  W: '#f8fafc', // putih kepala robot
  S: '#cbd5e1', // shading kepala
  D: '#0f172a', // visor gelap
  N: '#1e293b', // shading visor / badan
  C: '#22d3ee', // cyan neon (antena & senyum)
  K: '#38bdf8', // sky neon (mata)
  H: '#ffffff', // glint mata & antena
  B: '#3b82f6', // telinga biru samping
  I: '#6366f1', // aksen indigo
  F: '#06b6d4', // jetpack flame outer
  Y: '#a5f3fc', // jetpack flame core
  G: '#64748b', // tiang antena
};

// 14x15 pixel AG Robot Mascot — berbagai pose untuk animasi step-end!
export const ROBOT_FRAMES = {
  idle: [
    '......CH......',
    '......CC......',
    '......G.......',
    '...WWWWWWWW...',
    '..WWWWWWWWWW..',
    '.BWWDDDDDDWWB.',
    '.BWDDKHDKHDWB.',
    '.BWDDKKDKKDWB.',
    '.BWWDDCCDDWWB.',
    '..SWWWWWWWWS..',
    '...SSWWWWSS...',
    '....WW..WW....',
    '.....F..F.....',
    '..............',
  ],
  blink: [
    '......CH......',
    '......CC......',
    '......G.......',
    '...WWWWWWWW...',
    '..WWWWWWWWWW..',
    '.BWWDDDDDDWWB.',
    '.BWWDDDDDDWWB.',
    '.BWDDKKDKKDWB.',
    '.BWWDDCCDDWWB.',
    '..SWWWWWWWWS..',
    '...SSWWWWSS...',
    '....WW..WW....',
    '.....F..F.....',
    '..............',
  ],
  flyA: [
    '......CH......',
    '......CC......',
    '......G.......',
    '...WWWWWWWW...',
    '..WWWWWWWWWW..',
    '.BWWDDDDDDWWB.',
    '.BWDDKHDKHDWB.',
    '.BWDDKKDKKDWB.',
    '.BWWDDCCDDWWB.',
    '..SWWWWWWWWS..',
    '...SSWWWWSS...',
    '...WW....WW...',
    '....FYYYYF....',
    '.....F..F.....',
  ],
  flyB: [
    '......HC......',
    '......CC......',
    '......G.......',
    '...WWWWWWWW...',
    '..WWWWWWWWWW..',
    '.BWWDDDDDDWWB.',
    '.BWDDKHDKHDWB.',
    '.BWDDKKDKKDWB.',
    '.BWWDDCCDDWWB.',
    '..SWWWWWWWWS..',
    '...SSWWWWSS...',
    '....WW..WW....',
    '.....YYYY.....',
    '....F.FF.F....',
  ],
  happy: [
    '....C.CH.C....',
    '......CC......',
    '......G.......',
    '...WWWWWWWW...',
    '..WWWWWWWWWW..',
    '.BWWDDDDDDWWB.',
    '.BWDKDKDKDKWB.',
    '.BWKDDKKDDKWB.',
    '.BWWDDCCDDWWB.',
    '..SWWWWWWWWS..',
    '..WWSSWWSSWW..',
    '..W........W..',
    '.....YYYY.....',
    '......FF......',
  ],
};

// Pixel-art potret orisinal Rahmad Fitrianto (22x22) terinspirasi dari foto profil AG
// Rambut hitam belah samping rapi, kulit hangat natural, kemeja putih berkerah dengan aksen garis biru
export const PORTRAIT_PALETTE = {
  H: '#18181b', // rambut utama
  h: '#27272a', // highlight rambut
  s: '#3f3f46', // kilau rambut
  K: '#e6b89c', // kulit utama
  L: '#f2ccb4', // highlight kulit
  M: '#cf9b7c', // shading kulit
  N: '#b68061', // bayangan leher/telinga
  E: '#111827', // mata & alis
  w: '#ffffff', // glint mata / kemeja terang
  P: '#b87662', // bibir
  W: '#f8fafc', // kemeja putih
  G: '#e2e8f0', // lipatan kemeja
  Q: '#cbd5e1', // bayangan kerah
  B: '#3b82f6', // aksen garis biru kerah (ciri khas kemeja di foto!)
  C: '#93c5fd', // garis biru muda kerah
};

export const PORTRAIT_OPEN = [
  '.......HHHHHH.........',
  '.....HHhhsHHHHH.......',
  '....HHhsHHHHHHHh......',
  '...HHhHHHHHHHHHHH.....',
  '...HHHHHHHHHHHHHH.....',
  '...HHKKLLLLLLKKHH.....',
  '...HKLLLLLLLLLLKH.....',
  '...HKLLKLLLLKLLKH.....',
  '..MHKLEELKKLEELKHM....',
  '..MKLLwELLLLwELLKM....',
  '..MKKLLLLMMLLLLKKM....',
  '...MKKLLLMMLLLKKM.....',
  '...MKKLLMMMMLLKKM.....',
  '....MKKLPPPPKLKM......',
  '.....MKKLLLLKKM.......',
  '......MMKKKKMM........',
  '.....WWMMNNMMWW.......',
  '...WWWWQMBBMQWWWW.....',
  '..WWWWWWQCBQWWWWWW....',
  '.WWWWGWWWBBWWWGWWWW...',
  '.WWWWGWWWCWWWWGWWWW...',
  '.WWWWWWWWWWWWWWWWWW...',
];

export const PORTRAIT_BLINK = PORTRAIT_OPEN.map((row, i) => {
  if (i === 8) return '..MHKLLLLKKLLLLKHM....';
  if (i === 9) return '..MKLLEELLLLEELLKM....';
  return row;
});

/**
 * Helper deterministik pseudo-random (LCG) agar output SVG reproducible
 */
export function makeRng(seed = 2026) {
  let s = seed >>> 0;
  return () => {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
