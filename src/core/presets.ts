import type { IconSpec, ImageLayer, ShapeKey, TextLayer } from './types';

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID().slice(0, 8);
  }
  return Math.random().toString(36).slice(2, 10);
}

export const TEXT_DEFAULTS: Omit<TextLayer, 'id'> = {
  text: 'TEXT',
  x: 512,
  y: 790,
  size: 150,
  weight: 800,
  font: 'sans',
  color: '#FFFFFF',
  align: 'center',
  letterSpacing: 6,
  lineHeight: 1.08,
  uppercase: true,
  rotation: 0,
  visible: true,
  pill: true,
  pillColor: '#0B1220',
  pillOpacity: 0.3,
  outline: false,
  outlineWidth: 10,
  outlineColor: '#0B1220',
  autoFit: true,
  maxWidth: 640,
};

export function createText(partial: Partial<TextLayer> = {}): TextLayer {
  return {
    ...TEXT_DEFAULTS,
    ...partial,
    // 복제/가져오기 시에도 항상 새 id 를 보장한다.
    id: uid(),
  };
}

export const DEFAULT_SPEC: IconSpec = {
  version: 1,
  shape: 'document',
  colors: {
    base: '#3B82F6',
    accent: '#1D4ED8',
    ink: '#FFFFFF',
    mode: 'gradient',
    angle: 155,
  },
  style: {
    radius: 28,
    shapeScale: 88,
    shapeOutline: 0,
    shapeOutlineColor: '#0B1220',
    glyphScale: 0.5,
    glyphStroke: 44,
    glyphX: 0,
    glyphY: 0,
    grain: 0.05,
    shadow: 0.45,
    fold: true,
  },
  glyph: 'file-text',
  glyphColor: null,
  image: null,
  texts: [createText({ text: 'FILE' })],
};

export interface Preset {
  id: string;
  name: string;
  spec: IconSpec;
}

interface PresetInput {
  id: string;
  name: string;
  base: string;
  accent: string;
  glyph: string | null;
  label?: string;
  shape?: ShapeKey;
  ink?: string;
  radius?: number;
  glyphScale?: number;
  mode?: 'solid' | 'gradient';
  labelSize?: number;
  labelY?: number;
  pill?: boolean;
}

function makePreset(o: PresetInput): Preset {
  const spec: IconSpec = {
    version: 1,
    shape: o.shape ?? 'document',
    colors: {
      base: o.base,
      accent: o.accent,
      ink: o.ink ?? '#FFFFFF',
      mode: o.mode ?? 'gradient',
      angle: 155,
    },
    style: {
      radius: o.radius ?? 28,
      shapeScale: 88,
      shapeOutline: 0,
      shapeOutlineColor: '#0B1220',
      glyphScale: o.glyphScale ?? 0.48,
      glyphStroke: 44,
      glyphX: 0,
      glyphY: 0,
      grain: 0.05,
      shadow: 0.45,
      fold: (o.shape ?? 'document') === 'document',
    },
    glyph: o.glyph,
    glyphColor: null,
    image: null,
    texts: o.label
      ? [
          createText({
            text: o.label,
            size: o.labelSize ?? 150,
            y: o.labelY ?? 798,
            pill: o.pill ?? true,
          }),
        ]
      : [],
  };
  return { id: o.id, name: o.name, spec };
}

export const PRESETS: Preset[] = [
  makePreset({ id: 'pdf', name: 'PDF', base: '#F05252', accent: '#B91C1C', glyph: 'file-text', label: 'PDF' }),
  makePreset({ id: 'doc', name: 'DOC', base: '#3B82F6', accent: '#1E40AF', glyph: 'file-text', label: 'DOC' }),
  makePreset({ id: 'xls', name: 'XLS', base: '#22C55E', accent: '#15803D', glyph: 'table', label: 'XLS' }),
  makePreset({ id: 'ppt', name: 'PPT', base: '#F97316', accent: '#C2410C', glyph: 'presentation', label: 'PPT' }),
  makePreset({ id: 'txt', name: 'TXT', base: '#64748B', accent: '#334155', glyph: 'file', label: 'TXT' }),
  makePreset({ id: 'md', name: 'MD', base: '#6366F1', accent: '#4338CA', glyph: 'file-code', label: 'MD' }),
  makePreset({ id: 'json', name: 'JSON', base: '#F59E0B', accent: '#B45309', glyph: 'braces', label: 'JSON', labelSize: 132 }),
  makePreset({ id: 'code', name: 'CODE', base: '#06B6D4', accent: '#0E7490', glyph: 'code', label: 'CODE', shape: 'rounded', labelSize: 132 }),
  makePreset({ id: 'zip', name: 'ZIP', base: '#8B5CF6', accent: '#6D28D9', glyph: 'file-archive', label: 'ZIP' }),
  makePreset({ id: 'img', name: 'IMG', base: '#EC4899', accent: '#BE185D', glyph: 'image', label: 'IMG', shape: 'squircle', glyphScale: 0.42 }),
  makePreset({ id: 'psd', name: 'PSD', base: '#0EA5E9', accent: '#0369A1', glyph: 'pen-tool', label: 'PSD', shape: 'squircle', glyphScale: 0.42 }),
  makePreset({ id: 'fig', name: 'FIG', base: '#A855F7', accent: '#7E22CE', glyph: 'layers', label: 'FIG', shape: 'squircle', glyphScale: 0.42 }),
  makePreset({ id: 'mp4', name: 'MP4', base: '#F43F5E', accent: '#BE123C', glyph: 'file-video-camera', label: 'MP4' }),
  makePreset({ id: 'mp3', name: 'MP3', base: '#10B981', accent: '#047857', glyph: 'file-music', label: 'MP3' }),
  makePreset({ id: 'exe', name: 'EXE', base: '#475569', accent: '#1E293B', glyph: 'app-window', label: 'EXE', shape: 'rounded', glyphScale: 0.4, radius: 34 }),
  makePreset({ id: 'apk', name: 'APK', base: '#84CC16', accent: '#4D7C0F', glyph: 'smartphone', label: 'APK', shape: 'rounded', glyphScale: 0.42, radius: 34 }),
  makePreset({ id: 'iso', name: 'ISO', base: '#94A3B8', accent: '#475569', glyph: 'disc', label: 'ISO', shape: 'circle', glyphScale: 0.4, labelY: 700 }),
  makePreset({ id: 'dmg', name: 'DMG', base: '#A1A1AA', accent: '#52525B', glyph: 'box', label: 'DMG', shape: 'rounded', glyphScale: 0.4 }),
  makePreset({ id: 'font', name: 'FONT', base: '#FBBF24', accent: '#B45309', glyph: 'type', label: 'FONT', labelSize: 128 }),
  makePreset({ id: 'svg', name: 'SVG', base: '#FB923C', accent: '#C2410C', glyph: 'shapes', label: 'SVG', shape: 'hexagon', glyphScale: 0.38, labelY: 770 }),
  makePreset({ id: 'csv', name: 'CSV', base: '#14B8A6', accent: '#0F766E', glyph: 'table', label: 'CSV' }),
  makePreset({ id: 'sql', name: 'SQL', base: '#0D9488', accent: '#115E59', glyph: 'database', label: 'SQL', shape: 'shield', glyphScale: 0.4, labelY: 760 }),
  makePreset({ id: 'folder', name: 'FOLDER', base: '#FBBF24', accent: '#D97706', glyph: null, label: 'FILES', shape: 'folder', labelSize: 118, labelY: 820, pill: false }),
  makePreset({ id: 'game', name: 'GAME', base: '#8B5CF6', accent: '#5B21B6', glyph: 'gamepad-2', label: 'GAME', shape: 'squircle', glyphScale: 0.4 }),
  makePreset({ id: 'key', name: 'KEY', base: '#EF4444', accent: '#991B1B', glyph: 'key', label: 'KEY', shape: 'shield', glyphScale: 0.4, labelY: 760 }),
  makePreset({ id: 'url', name: 'URL', base: '#0EA5E9', accent: '#075985', glyph: 'link', label: 'URL', shape: 'tag', glyphScale: 0.38, labelY: 770 }),
  makePreset({ id: 'music', name: 'MUSIC', base: '#10B981', accent: '#065F46', glyph: 'audio-lines', shape: 'squircle', glyphScale: 0.5 }),
  makePreset({ id: 'app', name: 'APP', base: '#6366F1', accent: '#312E81', glyph: 'sparkles', shape: 'squircle', glyphScale: 0.46 }),
];

export interface Palette {
  name: string;
  base: string;
  accent: string;
}

export const PALETTES: Palette[] = [
  { name: '파랑', base: '#3B82F6', accent: '#1D4ED8' },
  { name: '하늘', base: '#0EA5E9', accent: '#0369A1' },
  { name: '청록', base: '#14B8A6', accent: '#0F766E' },
  { name: '초록', base: '#22C55E', accent: '#15803D' },
  { name: '라임', base: '#84CC16', accent: '#4D7C0F' },
  { name: '노랑', base: '#FACC15', accent: '#CA8A04' },
  { name: '주황', base: '#F97316', accent: '#C2410C' },
  { name: '빨강', base: '#EF4444', accent: '#B91C1C' },
  { name: '분홍', base: '#EC4899', accent: '#BE185D' },
  { name: '보라', base: '#A855F7', accent: '#7E22CE' },
  { name: '남색', base: '#6366F1', accent: '#3730A3' },
  { name: '회색', base: '#64748B', accent: '#334155' },
  { name: '흑백', base: '#3F3F46', accent: '#18181B' },
];

export function cloneSpec(spec: IconSpec): IconSpec {
  return structuredClone(spec);
}

const IMAGE_SRC_RE = /^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,[a-z0-9+/=\s]+$/i;

export function isSafeImageSrc(src: unknown): src is string {
  return typeof src === 'string' && IMAGE_SRC_RE.test(src);
}

/** JSON 가져오기 결과를 안전하게 보정 */
export function normalizeSpec(input: unknown): IconSpec | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Partial<IconSpec>;
  if (!raw.colors || !raw.style) return null;
  const base = cloneSpec(DEFAULT_SPEC);
  const num = (v: unknown, fallback: number) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };
  const imageRaw = raw.image as Partial<ImageLayer> | null | undefined;
  const image: ImageLayer | null =
    imageRaw && isSafeImageSrc(imageRaw.src)
      ? {
          src: imageRaw.src,
          x: num(imageRaw.x, 0),
          y: num(imageRaw.y, 0),
          scale: Math.min(1, Math.max(0.05, num(imageRaw.scale, 0.55))),
        }
      : null;

  const spec: IconSpec = {
    version: 1,
    shape: raw.shape ?? base.shape,
    colors: { ...base.colors, ...raw.colors },
    style: { ...base.style, ...raw.style },
    glyph: raw.glyph === undefined ? base.glyph : raw.glyph,
    glyphColor: raw.glyphColor ?? null,
    image,
    texts: Array.isArray(raw.texts)
      ? raw.texts.map((t) => createText(t as Partial<TextLayer>))
      : base.texts,
  };
  return spec;
}
