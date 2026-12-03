import { describe, expect, it } from 'vitest';
import { GLYPHS, PHOSPHOR_KEYS } from '../glyphs.generated';
import { createText, DEFAULT_SPEC, normalizeSpec } from '../presets';
import { renderSvg } from '../render';
import { buildShape, shapeScaleFactor } from '../shapes';
import { layoutText } from '../text';
import type { IconSpec, ShapeKey } from '../types';

const SHAPES: ShapeKey[] = [
  'document',
  'portrait',
  'folder',
  'rounded',
  'squircle',
  'circle',
  'hexagon',
  'shield',
  'tag',
];

describe('buildShape', () => {
  it.each(SHAPES)('%s 는 닫힌 path 를 만든다', (shape) => {
    const geo = buildShape(shape, 40);
    expect(geo.body.startsWith('M')).toBe(true);
    expect(geo.body.endsWith('Z')).toBe(true);
    expect(geo.body.length).toBeGreaterThan(20);
  });

  it('문서형만 접힌 모서리를 가진다', () => {
    expect(buildShape('document', 30).fold).toBeTruthy();
    expect(buildShape('circle', 30).fold).toBeNull();
  });

  it('모양 크기 100% 는 캔버스를 꽉 채운다', () => {
    expect(shapeScaleFactor(88)).toBeCloseTo(1, 5);
    expect(shapeScaleFactor(100)).toBeGreaterThan(1.1);
    expect(shapeScaleFactor(50)).toBeLessThan(0.8);
  });
});

describe('layoutText', () => {
  it('자동 맞춤이 최대 너비를 넘지 않는다', () => {
    const layer = createText({ text: 'VERYLONGCAPTION', size: 300, maxWidth: 500, autoFit: true });
    const layout = layoutText(layer);
    expect(layout.width).toBeLessThanOrEqual(500 + 1);
    expect(layout.size).toBeLessThan(300);
  });

  it('여러 줄을 처리한다', () => {
    const layout = layoutText(createText({ text: 'A\nB\nC', size: 100, lineHeight: 1.2, autoFit: false }));
    expect(layout.lines).toHaveLength(3);
    expect(layout.height).toBeCloseTo(360, 0);
  });
});

describe('renderSvg', () => {
  const spec: IconSpec = structuredClone(DEFAULT_SPEC);

  it('유효한 svg 루트와 그라디언트를 포함한다', () => {
    const svg = renderSvg(spec);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('linearGradient');
    expect(svg).toContain('</svg>');
  });

  it('includeText=false 면 텍스트를 그리지 않는다', () => {
    const withText = renderSvg(spec);
    const without = renderSvg(spec, { includeText: false });
    expect(withText).toContain('<text');
    expect(without).not.toContain('<text');
  });

  it('아웃라인을 켜면 stroke 와 paint-order 가 추가된다', () => {
    const outlined = structuredClone(spec);
    outlined.texts[0].outline = true;
    outlined.texts[0].outlineWidth = 12;
    outlined.texts[0].outlineColor = '#000000';
    const svg = renderSvg(outlined);
    expect(svg).toContain('stroke-width="12"');
    expect(svg).toContain('paint-order="stroke"');
    expect(renderSvg(spec)).not.toContain('paint-order="stroke"');
  });

  it('글리프 위치 오프셋이 transform 에 반영된다', () => {
    const moved = structuredClone(spec);
    moved.style.glyphX = 100;
    moved.style.glyphY = -50;
    expect(renderSvg(moved)).toContain('translate(612 382)');
  });

  it('Phosphor 글리프는 fill 로 렌더링된다', () => {
    expect(GLYPHS['file'].fill).toBe(false);
    expect(GLYPHS['ph-image'].fill).toBe(true);
    expect(PHOSPHOR_KEYS).toContain('ph-image');

    const filled = structuredClone(spec);
    filled.glyph = 'ph-image';
    expect(renderSvg(filled)).toMatch(
      /<g transform="translate\(512 432\) scale\(2\) translate\(-128 -128\)" fill="#FFFFFF">/,
    );
  });

  it('이미지를 <image> 로 그린다', () => {
    const withImage = structuredClone(spec);
    withImage.image = {
      src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg==',
      x: 0,
      y: 0,
      scale: 0.5,
    };
    expect(renderSvg(withImage)).toContain('<image');
  });

  it('안전하지 않은 이미지 src 는 무시한다', () => {
    const bad = structuredClone(spec);
    bad.image = { src: 'javascript:alert(1)', x: 0, y: 0, scale: 0.5 };
    expect(renderSvg(bad)).not.toContain('<image');
  });

  it('도형 아웃라인을 켜면 body 에 stroke 가 그려진다', () => {
    const outlined = structuredClone(spec);
    outlined.style.shapeOutline = 10;
    outlined.style.shapeOutlineColor = '#111111';
    const svg = renderSvg(outlined);
    expect(svg).toContain('stroke-width="10"');
    expect(svg).toContain('paint-order="stroke"');
  });

  it('id 접두사로 defs 충돌을 막는다', () => {
    const svg = renderSvg(spec, { idPrefix: 'abc' });
    expect(svg).toContain('id="abc-grad"');
    expect(svg).toContain('url(#abc-grad)');
  });
});

describe('normalizeSpec', () => {
  it('잘못된 입력을 거부한다', () => {
    expect(normalizeSpec(null)).toBeNull();
    expect(normalizeSpec({})).toBeNull();
  });

  it('부분 데이터를 기본값과 병합한다', () => {
    const spec = normalizeSpec({ colors: { base: '#ff0000' }, style: {} });
    expect(spec?.colors.base).toBe('#ff0000');
    expect(spec?.shape).toBe(DEFAULT_SPEC.shape);
    expect(spec?.texts.length).toBeGreaterThan(0);
  });
});
