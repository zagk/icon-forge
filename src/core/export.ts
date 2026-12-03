import { strToU8, zipSync } from 'fflate';
import { buildIcns, buildIco, ICNS_TYPES } from './binary';
import { renderSvg } from './render';
import { buildShape, shapeScaleFactor } from './shapes';
import { FONTS, layoutText, lineOffsets } from './text';
import type { IconSpec, TextLayer } from './types';

export const PNG_SIZES = [16, 24, 32, 48, 64, 128, 256, 512, 1024];
export const ICO_SIZES = [16, 24, 32, 48, 64, 128, 256];

function svgDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('이미지를 불러오지 못했습니다.'));
    img.src = src;
  });
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  layer: TextLayer,
  spacing: number,
  outline: { width: number; color: string } | null,
) {
  if (!text) return;

  if (outline) {
    ctx.lineWidth = outline.width;
    ctx.strokeStyle = outline.color;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
  }

  if (spacing === 0) {
    if (outline) ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
    return;
  }

  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let cursor = layer.align === 'center' ? x - total / 2 : layer.align === 'right' ? x - total : x;
  const xs: number[] = [];
  chars.forEach((_, i) => {
    xs.push(cursor);
    cursor += widths[i] + spacing;
  });

  ctx.textAlign = 'left';
  if (outline) {
    chars.forEach((ch, i) => ctx.strokeText(ch, xs[i], y));
  }
  chars.forEach((ch, i) => ctx.fillText(ch, xs[i], y));
  ctx.textAlign = layer.align;
}

function drawTextLayer(ctx: CanvasRenderingContext2D, layer: TextLayer, maxWidthCap: number) {
  if (!layer.visible || !layer.text.trim()) return;
  const layout = layoutText(layer, maxWidthCap);

  ctx.save();
  ctx.translate(layer.x, layer.y);
  ctx.rotate((layer.rotation * Math.PI) / 180);

  if (layout.pill) {
    const p = layout.pill;
    ctx.globalAlpha = layer.pillOpacity;
    ctx.fillStyle = layer.pillColor;
    roundRect(ctx, p.x, p.y, p.w, p.h, p.r);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  ctx.fillStyle = layer.color;
  ctx.font = `${layer.weight} ${layout.size}px ${FONTS[layer.font].css}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = layer.align === 'left' ? 'left' : layer.align === 'right' ? 'right' : 'center';

  const outline =
    layer.outline && layer.outlineWidth > 0
      ? { width: layer.outlineWidth, color: layer.outlineColor }
      : null;

  const offsets = lineOffsets(layout);
  layout.lines.forEach((line, i) => {
    drawLine(ctx, line, 0, offsets[i], layer, layer.letterSpacing, outline);
  });

  ctx.restore();
}

/** 텍스트를 제외한 몸통을 래스터화한 뒤, Canvas 로 텍스트를 그려 폰트를 정확히 반영한다. */
async function renderCanvas(spec: IconSpec, size: number): Promise<HTMLCanvasElement> {
  const svg = renderSvg(spec, {
    size,
    includeText: false,
    idPrefix: `export-${size}`,
  });
  const img = await loadImage(svgDataUrl(svg));

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 를 사용할 수 없습니다.');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, size, size);

  if (spec.texts.length) {
    ctx.save();
    ctx.scale(size / 1024, size / 1024);
    const cap =
      buildShape(spec.shape, spec.style.radius).textWidth *
      shapeScaleFactor(spec.style.shapeScale);
    for (const layer of spec.texts) drawTextLayer(ctx, layer, cap);
    ctx.restore();
  }

  return canvas;
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('PNG 인코딩에 실패했습니다.'));
    }, 'image/png');
  });
}

async function pngBytes(spec: IconSpec, size: number): Promise<Uint8Array> {
  const canvas = await renderCanvas(spec, size);
  const blob = await canvasToBlob(canvas);
  return new Uint8Array(await blob.arrayBuffer());
}

export async function exportPng(spec: IconSpec, size: number): Promise<Blob> {
  return canvasToBlob(await renderCanvas(spec, size));
}

export async function exportIco(spec: IconSpec): Promise<Blob> {
  const images = await Promise.all(
    ICO_SIZES.map(async (size) => ({ size, png: await pngBytes(spec, size) })),
  );
  return new Blob([buildIco(images)], { type: 'image/x-icon' });
}

export async function exportIcns(spec: IconSpec): Promise<Blob> {
  const images = await Promise.all(
    ICNS_TYPES.map(async ({ size, type }) => ({ type, png: await pngBytes(spec, size) })),
  );
  return new Blob([buildIcns(images)], { type: 'image/icns' });
}

export function exportSvg(spec: IconSpec): Blob {
  return new Blob([renderSvg(spec, { includeText: true })], { type: 'image/svg+xml' });
}

export function specJson(spec: IconSpec): string {
  return JSON.stringify(spec, null, 2);
}

const README = (name: string) => `Icon Forge export: ${name}
=====================================

${name}.svg    원본 벡터 (편집 가능, CSS/웹 사용에 적합)
${name}.png    16~1024px PNG (투명 배경)
${name}.ico    Windows 아이콘 (16/24/32/48/64/128/256)
${name}.icns   macOS 아이콘 (16~1024)
${name}.json   디자인 데이터 (아이콘 포지에서 다시 불러오기)

사용 팁
- Windows 폴더/바로가기 아이콘: .ico 사용
- macOS 앱 아이콘: .icns 사용
- 웹 파비콘: 32px PNG 또는 .ico
- SVG 는 텍스트가 시스템 폰트로 지정되어 있어, 다른 환경에서 열면 글꼴이 달라질 수 있습니다.
`;

export async function exportZip(spec: IconSpec, rawName: string): Promise<Blob> {
  const name = safeName(rawName);
  const files: Record<string, Uint8Array> = {};
  const cache = new Map<number, Uint8Array>();

  const bytes = async (size: number) => {
    const hit = cache.get(size);
    if (hit) return hit;
    const png = await pngBytes(spec, size);
    cache.set(size, png);
    return png;
  };

  files[`${name}.svg`] = strToU8(renderSvg(spec, { includeText: true }));
  files[`${name}.json`] = strToU8(specJson(spec));
  files['README.txt'] = strToU8(README(name));

  for (const size of PNG_SIZES) {
    files[`${name}-${size}.png`] = await bytes(size);
  }

  const ico = await Promise.all(
    ICO_SIZES.map(async (size) => ({ size, png: await bytes(size) })),
  );
  files[`${name}.ico`] = buildIco(ico);

  const icns = await Promise.all(
    ICNS_TYPES.map(async ({ size, type }) => ({ type, png: await bytes(size) })),
  );
  files[`${name}.icns`] = buildIcns(icns);

  return new Blob([zipSync(files, { level: 6 })], { type: 'application/zip' });
}

export function safeName(raw: string): string {
  const base = raw.trim().replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, '-');
  return base || 'icon';
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
