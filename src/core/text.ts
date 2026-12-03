import type { Align, FontKey, TextLayer } from './types';

export const FONTS: Record<FontKey, { label: string; css: string }> = {
  sans: {
    label: '고딕',
    css: "system-ui, 'Segoe UI', 'Malgun Gothic', 'Apple SD Gothic Neo', Roboto, sans-serif",
  },
  rounded: {
    label: '라운드',
    css: "ui-rounded, 'SF Pro Rounded', 'Segoe UI Variable Display', 'Segoe UI', system-ui, sans-serif",
  },
  serif: {
    label: '명조',
    css: "Georgia, 'Times New Roman', 'Nanum Myeongjo', serif",
  },
  mono: {
    label: '고정폭',
    css: "ui-monospace, 'Cascadia Mono', Consolas, 'D2Coding', monospace",
  },
  condensed: {
    label: '좁은',
    css: "'Arial Narrow', 'Helvetica Neue', 'Segoe UI', system-ui, sans-serif",
  },
};

export const FONT_KEYS: FontKey[] = ['sans', 'rounded', 'serif', 'mono', 'condensed'];

export interface TextBox {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}

export interface TextLayout {
  lines: string[];
  size: number;
  lineHeightPx: number;
  /** 가장 긴 줄의 폭 */
  width: number;
  /** 전체 텍스트 높이 */
  height: number;
  pill: TextBox | null;
}

let measureCtx: CanvasRenderingContext2D | null | undefined;

function getMeasureCtx(): CanvasRenderingContext2D | null {
  if (measureCtx !== undefined) return measureCtx;
  if (typeof document === 'undefined') {
    measureCtx = null;
    return null;
  }
  const canvas = document.createElement('canvas');
  measureCtx = canvas.getContext('2d');
  return measureCtx;
}

const NARROW = new Set(['i', 'l', 'I', 'j', 't', 'f', 'r', '1', '.', ',', ':', ';', "'", '|']);
const WIDE = new Set(['W', 'M', 'm', 'w', 'Q', 'O', '@', '%']);

function estimateWidth(text: string, size: number, weight: number, mono: boolean): number {
  let units = 0;
  for (const ch of text) {
    if (mono) units += 0.62;
    else if (NARROW.has(ch)) units += 0.32;
    else if (WIDE.has(ch)) units += 0.86;
    else if (ch === ' ') units += 0.3;
    else if (/[A-Z0-9]/.test(ch)) units += 0.62;
    else if (/[\u3131-\uD79D\u4E00-\u9FFF\u3040-\u30FF]/.test(ch)) units += 1;
    else units += 0.54;
  }
  return units * size * (weight >= 700 ? 1.02 : 1);
}

export function measureLine(
  text: string,
  size: number,
  weight: number,
  font: FontKey,
  letterSpacing: number,
): number {
  const chars = [...text];
  if (!chars.length) return 0;
  const spacing = Math.max(0, chars.length - 1) * letterSpacing;
  const ctx = getMeasureCtx();
  if (ctx) {
    ctx.font = `${weight} ${size}px ${FONTS[font].css}`;
    return ctx.measureText(text).width + spacing;
  }
  return estimateWidth(text, size, weight, font === 'mono') + spacing;
}

export function layoutText(layer: TextLayer, maxWidthCap = Infinity): TextLayout {
  const raw = layer.uppercase ? layer.text.toUpperCase() : layer.text;
  const lines = raw.split('\n');
  let size = Math.max(8, layer.size);

  const widthOf = (s: number) =>
    Math.max(0, ...lines.map((l) => measureLine(l, s, layer.weight, layer.font, layer.letterSpacing)));

  // 알약 배경은 글자 폭보다 넓으므로, 도형 폭에서 배경 여백만큼 빼고 맞춘다.
  const pillPad = layer.pill ? Math.max(0, layer.size) * 0.72 : 0;
  const limit = layer.autoFit
    ? Math.max(
        80,
        Math.min(layer.maxWidth > 0 ? layer.maxWidth : Infinity, maxWidthCap) - pillPad,
      )
    : 0;

  let width = widthOf(size);
  if (limit > 0) {
    let guard = 0;
    while (width > limit && guard < 6) {
      size = Math.max(8, Math.floor((size * limit * 0.98) / width));
      width = widthOf(size);
      guard++;
      if (size <= 8) break;
    }
  }

  const lineHeightPx = size * layer.lineHeight;
  const height = lineHeightPx * lines.length;

  let pill: TextBox | null = null;
  if (layer.pill) {
    const padX = size * 0.36;
    const padY = size * 0.2;
    const w = width + padX * 2;
    const h = height + padY * 2;
    const x = layer.align === 'center' ? -w / 2 : layer.align === 'right' ? -w + padX : -padX;
    pill = { x, y: -h / 2, w, h, r: Math.min(h / 2, size * 0.34) };
  }

  return { lines, size, lineHeightPx, width, height, pill };
}

/** 각 줄의 세로 중심 오프셋 (블록 중심 기준) */
export function lineOffsets(layout: TextLayout): number[] {
  const first = -layout.height / 2 + layout.lineHeightPx / 2;
  return layout.lines.map((_, i) => first + i * layout.lineHeightPx);
}

export function textAnchor(align: Align): 'start' | 'middle' | 'end' {
  return align === 'left' ? 'start' : align === 'right' ? 'end' : 'middle';
}
