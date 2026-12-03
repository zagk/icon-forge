// lucide(선) + Phosphor(면) 글리프를 추출해 src/core/glyphs.generated.ts 를 만든다.
// 사용: npm run glyphs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const require = createRequire(import.meta.url);
const lucideNodes = require('lucide-static/icon-nodes.json');

/* ── lucide (stroke, viewBox 24) ─────────────────────────── */
const LUCIDE = [
  'file', 'file-text', 'file-code', 'file-image', 'file-video-camera', 'file-music',
  'file-archive', 'file-lock', 'file-key', 'file-search', 'file-check', 'file-x',
  'folder', 'folder-open', 'package', 'archive', 'box', 'boxes', 'database',
  'terminal', 'code', 'braces', 'binary', 'hash', 'table', 'chart-bar',
  'chart-line', 'calculator', 'git-branch', 'bug', 'cpu', 'server', 'hard-drive',
  'audio-lines', 'headphones', 'mic', 'video', 'film', 'camera', 'image', 'images',
  'clapperboard', 'disc', 'radio', 'speaker',
  'palette', 'pen-tool', 'brush', 'layers', 'type', 'ruler', 'shapes', 'sparkles',
  'book', 'book-open', 'newspaper', 'presentation', 'briefcase', 'clipboard-list',
  'lock', 'key', 'shield', 'settings', 'wrench', 'plug', 'battery', 'wifi', 'cloud',
  'flask-conical', 'atom', 'dna', 'stethoscope', 'pill',
  'globe', 'map', 'compass', 'plane', 'car', 'house', 'building', 'rocket', 'anchor',
  'gamepad-2', 'dice-5', 'trophy', 'target', 'star', 'heart', 'zap', 'flame',
  'mail', 'link', 'search', 'bell', 'user', 'users', 'calendar', 'clock',
  'droplet', 'leaf', 'coffee', 'pizza', 'cake', 'shopping-cart', 'printer', 'scan',
  'qr-code', 'smartphone', 'monitor', 'keyboard', 'mouse', 'app-window', 'layout-grid',
  'save', 'download', 'upload', 'graduation-cap', 'scale', 'sun', 'moon',
  'mountain', 'paw-print', 'fish', 'video-off', 'bookmark', 'pin', 'waves-horizontal',
];

/* ── Phosphor regular (fill, viewBox 256) — 큐레이션 ─────── */
const PHOSPHOR = [
  // 파일
  'file', 'file-text', 'file-pdf', 'file-doc', 'file-xls', 'file-ppt', 'file-txt',
  'file-md', 'file-csv', 'file-html', 'file-css', 'file-js', 'file-jsx', 'file-ts',
  'file-tsx', 'file-vue', 'file-py', 'file-rs', 'file-sql', 'file-code', 'file-zip',
  'file-archive', 'file-image', 'file-jpg', 'file-png', 'file-svg', 'file-video',
  'file-audio', 'file-lock', 'file-cloud', 'file-arrow-down', 'file-arrow-up',
  'file-magnifying-glass', 'file-plus', 'file-minus', 'file-x', 'file-dashed', 'files',
  'file-c', 'file-cpp', 'file-c-sharp', 'file-ini',
  // 폴더
  'folder', 'folder-open', 'folder-simple', 'folder-simple-star', 'folder-star',
  'folder-lock', 'folder-plus', 'folder-minus', 'folders',
  // 이미지 / 영상 / 오디오
  'image', 'image-square', 'images', 'images-square', 'camera', 'image-broken',
  'camera-plus', 'camera-rotate', 'video-conference',
  'video', 'video-camera', 'film-strip', 'film-slate', 'film-reel', 'film-script',
  'music-note', 'music-notes', 'music-notes-simple', 'headphones', 'speaker-high',
  'speaker-low', 'microphone', 'radio', 'waveform',
  // 코드 / 개발
  'code', 'code-simple', 'code-block', 'terminal', 'terminal-window', 'brackets-curly',
  'brackets-angle', 'brackets-square', 'binary', 'hash', 'git-branch', 'git-commit',
  'git-merge', 'git-pull-request', 'git-diff', 'bug', 'browser', 'browsers',
  'app-window', 'qr-code', 'barcode',
  // 인프라
  'database', 'cloud', 'cloud-arrow-down', 'hard-drive', 'hard-drives', 'floppy-disk',
  // 문서 / 사무
  'article', 'newspaper', 'newspaper-clipping', 'book', 'book-open', 'books',
  'notebook', 'notepad', 'note', 'note-pencil', 'clipboard-text', 'presentation',
  'presentation-chart', 'projector-screen', 'table', 'chart-bar', 'chart-line',
  'chart-pie', 'chart-donut', 'chart-scatter', 'calendar', 'calendar-blank',
  'archive', 'package', 'box-arrow-down', 'box-arrow-up', 'textbox', 'text-columns',
  'list-bullets', 'list-numbers', 'list-checks',
  // 디자인
  'palette', 'pen-nib', 'pen', 'pencil', 'pencil-ruler', 'pencil-simple',
  'paint-brush', 'paint-bucket', 'paint-roller', 'shapes', 'vector-two', 'vector-three',
  'bezier-curve', 'ruler', 'crop', 'selection', 'selection-all', 'selection-background',
  'selection-plus', 'magic-wand', 'sparkle', 'pentagon', 'pentagram', 'bounding-box',
  'paint-brush-broad', 'paint-brush-household',
  // 시스템 / 보안
  'lock', 'lock-simple', 'key', 'shield', 'shield-check', 'gear', 'gear-six',
  'wrench', 'plug', 'battery-full', 'wifi-high', 'cpu', 'desktop', 'laptop',
  'monitor', 'keyboard', 'mouse', 'printer', 'scan', 'device-mobile', 'device-tablet',
  // 생활 / 기타
  'house', 'buildings', 'map-pin', 'compass', 'airplane', 'car', 'rocket',
  'game-controller', 'trophy', 'star', 'heart', 'lightning', 'flame', 'drop',
  'leaf', 'coffee', 'pizza', 'cake', 'shopping-cart', 'link', 'magnifying-glass',
  'bell', 'user', 'users', 'clock', 'globe', 'sun', 'moon',
  // 브랜드 / 로고
  'figma-logo', 'framer-logo', 'open-ai-logo', 'android-logo', 'apple-logo',
  'windows-logo', 'gitlab-logo', 'github-logo', 'codepen-logo', 'kanban',
  'clock-clockwise',
];

const escapeAttr = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function lucideMarkup(node) {
  return node
    .map(([tag, attrs]) => {
      const kept = Object.entries(attrs).filter(
        ([k]) => !['stroke', 'fill', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'].includes(k),
      );
      const a = kept.map(([k, v]) => `${k}="${escapeAttr(v)}"`).join(' ');
      return `<${tag}${a ? ' ' + a : ''}/>`;
    })
    .join('');
}

const entries = [];
const lucideKeys = [];
const phosphorKeys = [];
const missing = [];

for (const key of LUCIDE) {
  const node = lucideNodes[key];
  if (!node) {
    missing.push(`lucide:${key}`);
    continue;
  }
  lucideKeys.push(key);
  entries.push(
    `  ${JSON.stringify(key)}: { markup: ${JSON.stringify(lucideMarkup(node))}, viewBox: 24, fill: false },`,
  );
}

const phosphorDir = resolve(root, 'node_modules/@phosphor-icons/core/assets/regular');
for (const name of PHOSPHOR) {
  const file = resolve(phosphorDir, `${name}.svg`);
  if (!existsSync(file)) {
    missing.push(`phosphor:${name}`);
    continue;
  }
  const svg = readFileSync(file, 'utf8');
  const inner = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
  const key = `ph-${name}`;
  phosphorKeys.push(key);
  entries.push(
    `  ${JSON.stringify(key)}: { markup: ${JSON.stringify(inner)}, viewBox: 256, fill: true },`,
  );
}

const out = `// AUTO-GENERATED by scripts/build-glyphs.mjs — 직접 수정하지 마세요.
// Stroke glyphs: lucide (ISC License) — https://lucide.dev
// Fill glyphs: Phosphor Icons (MIT License) — https://phosphoricons.com
/* eslint-disable */
export interface GlyphDef {
  markup: string;
  /** SVG viewBox 한 변의 길이 */
  viewBox: number;
  /** true 면 stroke 대신 fill 로 그린다 */
  fill: boolean;
}

export const GLYPHS: Record<string, GlyphDef> = {
${entries.join('\n')}
};

export const LUCIDE_KEYS: string[] = ${JSON.stringify(lucideKeys)};
export const PHOSPHOR_KEYS: string[] = ${JSON.stringify(phosphorKeys)};
export const GLYPH_KEYS: string[] = [...LUCIDE_KEYS, ...PHOSPHOR_KEYS];
`;

mkdirSync(resolve(root, 'src/core'), { recursive: true });
writeFileSync(resolve(root, 'src/core/glyphs.generated.ts'), out, 'utf8');

console.log(`generated ${entries.length} glyphs (${lucideKeys.length} lucide + ${phosphorKeys.length} phosphor)`);
if (missing.length) console.warn(`missing (${missing.length}): ${missing.join(', ')}`);
