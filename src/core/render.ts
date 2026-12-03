import { isSafeImageSrc } from './presets';
import { GLYPHS } from './glyphs.generated';
import { buildShape, shapeScaleFactor } from './shapes';
import { FONTS, layoutText, lineOffsets, textAnchor } from './text';
import type { IconSpec, TextLayer } from './types';

export interface RenderOptions {
  /** 출력 width/height 속성 (viewBox 는 항상 1024) */
  size?: number;
  /** 텍스트 레이어 포함 여부. PNG 래스터화 시에는 Canvas 로 따로 그린다. */
  includeText?: boolean;
  /** SVG 내부 id 충돌 방지용 접두사 */
  idPrefix?: string;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/** 저장된 데이터가 변조되어도 SVG 속성 주입이 불가능하도록 색상을 검증한다. */
function safeColor(value: unknown, fallback: string): string {
  return typeof value === 'string' && HEX_RE.test(value.trim()) ? value.trim() : fallback;
}

function gradientCoords(angle: number) {
  const rad = (angle * Math.PI) / 180;
  const ux = Math.sin(rad);
  const uy = Math.cos(rad);
  const c = 512;
  return {
    x1: c - ux * c,
    y1: c - uy * c,
    x2: c + ux * c,
    y2: c + uy * c,
  };
}

function renderTextLayer(layer: TextLayer, maxWidthCap: number): string {
  const layout = layoutText(layer, maxWidthCap);
  const anchors = textAnchor(layer.align);
  const parts: string[] = [];
  parts.push(
    `<g transform="translate(${round(layer.x)} ${round(layer.y)}) rotate(${round(layer.rotation)})">`,
  );

  if (layout.pill) {
    const p = layout.pill;
    parts.push(
      `<rect x="${round(p.x)}" y="${round(p.y)}" width="${round(p.w)}" height="${round(
        p.h,
      )}" rx="${round(p.r)}" fill="${safeColor(layer.pillColor, '#0B1220')}" fill-opacity="${round(
        layer.pillOpacity,
      )}"/>`,
    );
  }

  const offsets = lineOffsets(layout);
  const outline =
    layer.outline && layer.outlineWidth > 0
      ? ` stroke="${safeColor(layer.outlineColor, '#0B1220')}" stroke-width="${round(
          layer.outlineWidth,
        )}" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"`
      : '';
  layout.lines.forEach((line, i) => {
    if (!line) return;
    parts.push(
      `<text x="0" y="${round(offsets[i])}" text-anchor="${anchors}" ` +
        `font-family="${esc(FONTS[layer.font].css)}" font-size="${round(layout.size)}" ` +
        `font-weight="${layer.weight}" letter-spacing="${round(layer.letterSpacing)}"` +
        `${outline} ` +
        `fill="${safeColor(layer.color, '#FFFFFF')}" dominant-baseline="central" xml:space="preserve">${esc(line)}</text>`,
    );
  });

  parts.push('</g>');
  return parts.join('');
}

const round = (v: number) => Math.round(v * 100) / 100;

export function renderSvg(spec: IconSpec, options: RenderOptions = {}): string {
  const { size = 1024, includeText = true, idPrefix = 'icf' } = options;
  const ids = {
    grad: `${idPrefix}-grad`,
    shadow: `${idPrefix}-shadow`,
    grain: `${idPrefix}-grain`,
    clip: `${idPrefix}-clip`,
  };

  const shape = buildShape(spec.shape, spec.style.radius);
  const base = safeColor(spec.colors.base, '#3B82F6');
  const accent = safeColor(spec.colors.accent, '#1D4ED8');
  const ink = safeColor(spec.colors.ink, '#FFFFFF');
  const mode = spec.colors.mode;
  const angle = spec.colors.angle;
  const grad = gradientCoords(angle);
  const bodyFill = mode === 'gradient' ? `url(#${ids.grad})` : base;

  const visibleTexts = spec.texts.filter((t) => t.visible && t.text.trim().length > 0);
  const hasBadge = visibleTexts.some((t) => t.y > 680);
  const baseCy = hasBadge ? 432 : 512;
  const glyphCx = 512 + (spec.style.glyphX ?? 0);
  const glyphCy = baseCy + (spec.style.glyphY ?? 0);
  const glyphDef = spec.glyph ? GLYPHS[spec.glyph] : undefined;
  const image = spec.image && isSafeImageSrc(spec.image.src) ? spec.image : null;

  const k = shapeScaleFactor(spec.style.shapeScale);
  const t = `translate(512 512) scale(${round(k)}) translate(-512 -512)`;
  const outlineWidth = spec.style.shapeOutline;

  const defs: string[] = [
    `<clipPath id="${ids.clip}"><path d="${shape.body}" transform="${t}"/></clipPath>`,
  ];

  if (mode === 'gradient') {
    defs.push(
      `<linearGradient id="${ids.grad}" gradientUnits="userSpaceOnUse" x1="${round(
        grad.x1,
      )}" y1="${round(grad.y1)}" x2="${round(grad.x2)}" y2="${round(grad.y2)}">` +
        `<stop offset="0" stop-color="${base}"/><stop offset="1" stop-color="${accent}"/>` +
        `</linearGradient>`,
    );
  }

  if (spec.style.shadow > 0) {
    defs.push(
      `<filter id="${ids.shadow}" x="-25%" y="-25%" width="150%" height="160%">` +
        `<feDropShadow dx="0" dy="${round(8 + 12 * spec.style.shadow)}" stdDeviation="${round(
          8 + 8 * spec.style.shadow,
        )}" flood-color="#000000" flood-opacity="${round(0.5 * spec.style.shadow)}"/>` +
        `</filter>`,
    );
  }

  if (spec.style.grain > 0) {
    defs.push(
      `<filter id="${ids.grain}" x="0" y="0" width="100%" height="100%">` +
        `<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" stitchTiles="stitch" result="n"/>` +
        `<feColorMatrix type="saturate" values="0"/>` +
        `</filter>`,
    );
  }

  const outlineStroke =
    outlineWidth > 0
      ? ` stroke="${safeColor(spec.style.shapeOutlineColor, '#0B1220')}"` +
        ` stroke-width="${round(outlineWidth)}" stroke-linejoin="round" paint-order="stroke"`
      : ' stroke="#ffffff" stroke-opacity="0.12" stroke-width="3"';

  const body: string[] = [
    `<g transform="${t}"${
      spec.style.shadow > 0 ? ` filter="url(#${ids.shadow})"` : ''
    }>`,
    `<path d="${shape.body}" fill="${bodyFill}"${outlineStroke}/>`,
  ];

  if (shape.fold && spec.style.fold) {
    body.push(`<path d="${shape.fold}" fill="#ffffff" fill-opacity="0.26"/>`);
  }

  body.push('</g>');

  if (spec.style.grain > 0) {
    body.push(
      `<g clip-path="url(#${ids.clip})"><rect width="1024" height="1024" filter="url(#${ids.grain})" ` +
        `opacity="${round(spec.style.grain)}" style="mix-blend-mode:overlay"/></g>`,
    );
  }

  const glyph = glyphDef
    ? (() => {
        const box = 1024 * spec.style.glyphScale;
        const vb = glyphDef.viewBox;
        const k = box / vb;
        const half = vb / 2;
        const color = safeColor(spec.glyphColor, ink);
        const transform =
          `translate(${round(glyphCx)} ${round(glyphCy)}) scale(${round(k)}) ` +
          `translate(${-half} ${-half})`;

        if (glyphDef.fill) {
          return `<g transform="${transform}" fill="${color}">${glyphDef.markup}</g>`;
        }

        const stroke = Math.max(0.5, spec.style.glyphStroke) / k;
        return (
          `<g transform="${transform}" fill="none" stroke="${color}" ` +
          `stroke-width="${round(stroke)}" stroke-linecap="round" stroke-linejoin="round">` +
          `${glyphDef.markup}</g>`
        );
      })()
    : '';

  const imageEl = image
    ? (() => {
        const box = 1024 * Math.min(1, Math.max(0.05, image.scale));
        const cx = 512 + image.x;
        const cy = baseCy + image.y;
        return (
          `<g clip-path="url(#${ids.clip})">` +
          `<image href="${image.src}" x="${round(cx - box / 2)}" y="${round(cy - box / 2)}" ` +
          `width="${round(box)}" height="${round(box)}" preserveAspectRatio="xMidYMid meet"/>` +
          `</g>`
        );
      })()
    : '';

  const texts = includeText
    ? visibleTexts.map((layer) => renderTextLayer(layer, shape.textWidth * k)).join('')
    : '';

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1024 1024" ` +
    `role="img" aria-label="file icon">` +
    `<defs>${defs.join('')}</defs>` +
    body.join('') +
    imageEl +
    glyph +
    texts +
    `</svg>`
  );
}
