import type { ShapeKey } from './types';

const SIZE = 1024;
const PAD = 60;

type Pt = [number, number];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function roundedPolygon(pts: Pt[], radius: number): string {
  const n = pts.length;
  if (n < 3) return '';
  const r = Math.max(0, radius);
  let d = '';

  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const cur = pts[i];
    const next = pts[(i + 1) % n];

    const v1x = prev[0] - cur[0];
    const v1y = prev[1] - cur[1];
    const v2x = next[0] - cur[0];
    const v2y = next[1] - cur[1];
    const l1 = Math.hypot(v1x, v1y) || 1;
    const l2 = Math.hypot(v2x, v2y) || 1;
    const t = Math.min(r, l1 / 2, l2 / 2);

    const ax = cur[0] + (v1x / l1) * t;
    const ay = cur[1] + (v1y / l1) * t;
    const bx = cur[0] + (v2x / l2) * t;
    const by = cur[1] + (v2y / l2) * t;

    d += `${i === 0 ? 'M' : 'L'} ${round(ax)} ${round(ay)} Q ${round(cur[0])} ${round(cur[1])} ${round(bx)} ${round(by)} `;
  }

  return d + 'Z';
}

const round = (v: number) => Math.round(v * 100) / 100;

function squirclePath(n: number, exponent = 0.5, steps = 128): string {
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const a = n - PAD;
  const pts: string[] = [];
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const x = cx + a * Math.sign(c) * Math.abs(c) ** exponent;
    const y = cy + a * Math.sign(s) * Math.abs(s) ** exponent;
    pts.push(`${i === 0 ? 'M' : 'L'} ${round(x)} ${round(y)}`);
  }
  return pts.join(' ') + ' Z';
}

function circlePath(): string {
  const r = SIZE / 2 - PAD;
  const c = SIZE / 2;
  return `M ${c - r} ${c} a ${r} ${r} 0 1 0 ${r * 2} 0 a ${r} ${r} 0 1 0 ${-r * 2} 0 Z`;
}

export interface ShapeGeometry {
  body: string;
  /** 접힌 모서리(문서형) 채움 경로 */
  fold: string | null;
  /** 텍스트(알약 배경 포함)가 넘지 않아야 하는 권장 최대 폭 */
  textWidth: number;
}

const TEXT_WIDTH: Record<ShapeKey, number> = {
  document: 860,
  portrait: 560,
  folder: 840,
  rounded: 860,
  squircle: 780,
  circle: 620,
  hexagon: 700,
  shield: 660,
  tag: 700,
};

export function buildShape(shape: ShapeKey, radiusPct = 30): ShapeGeometry {
  return { ...buildShapeGeometry(shape, radiusPct), textWidth: TEXT_WIDTH[shape] };
}

const BASE_PAD = 60;
/** shapeScale 88% 일 때 기본 여백(60)이 되도록 맞춘 선형 구간 */
const SCALE_SPAN = 12;

/** 도형 크기(%) → 중심 기준 확대 계수. 100% 면 캔버스를 꽉 채운다. */
export function shapeScaleFactor(sizePct: number): number {
  const pct = Math.min(100, Math.max(50, sizePct));
  const pad = ((100 - pct) / SCALE_SPAN) * BASE_PAD;
  return (SIZE / 2 - Math.max(0, pad)) / (SIZE / 2 - BASE_PAD);
}

function buildShapeGeometry(
  shape: ShapeKey,
  radiusPct = 30,
): { body: string; fold: string | null } {
  const min = PAD;
  const max = SIZE - PAD;
  const rBase = clamp(radiusPct, 0, 100) / 100;
  const corner = (lo: number, hi: number) => lo + (hi - lo) * rBase;

  switch (shape) {
    case 'circle':
      return { body: circlePath(), fold: null };

    case 'squircle':
      return { body: squirclePath(SIZE / 2, 0.5), fold: null };

    case 'hexagon': {
      const cx = SIZE / 2;
      const cy = SIZE / 2;
      const rad = SIZE / 2 - PAD + 10;
      const pts: Pt[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (-90 + i * 60) * (Math.PI / 180);
        pts.push([cx + rad * Math.cos(a), cy + rad * Math.sin(a)]);
      }
      return { body: roundedPolygon(pts, corner(20, 90)), fold: null };
    }

    case 'shield': {
      const pts: Pt[] = [
        [512, 62],
        [944, 226],
        [944, 566],
        [512, 972],
        [80, 566],
        [80, 226],
      ];
      return { body: roundedPolygon(pts, corner(30, 110)), fold: null };
    }

    case 'tag': {
      const pts: Pt[] = [
        [232, min],
        [max, min],
        [max, max],
        [232, max],
        [min - 4, 512],
      ];
      return { body: roundedPolygon(pts, corner(20, 80)), fold: null };
    }

    case 'folder': {
      const top = min + 40;
      const lip = min + 300;
      const pts: Pt[] = [
        [min, max],
        [min, lip],
        [min + 300, lip],
        [min + 392, top],
        [max, top],
        [max, max],
      ];
      return { body: roundedPolygon(pts, corner(18, 70)), fold: null };
    }

    case 'portrait': {
      const width = 640;
      const x0 = (SIZE - width) / 2;
      const pts: Pt[] = [
        [x0, min],
        [x0 + width, min],
        [x0 + width, max],
        [x0, max],
      ];
      return { body: roundedPolygon(pts, corner(18, 140)), fold: null };
    }

    case 'rounded':
      return {
        body: roundedPolygon(
          [
            [min, min],
            [max, min],
            [max, max],
            [min, max],
          ],
          corner(0, 250),
        ),
        fold: null,
      };

    case 'document':
    default: {
      const fold = 264;
      const r = corner(26, 120);
      const pts: Pt[] = [
        [min, min],
        [max - fold, min],
        [max, min + fold],
        [max, max],
        [min, max],
      ];
      const foldPath =
        `M ${max - fold} ${min} L ${max} ${min + fold} L ${max - fold} ${min + fold} Z`;
      return { body: roundedPolygon(pts, r), fold: foldPath };
    }
  }
}

export const SHAPE_LABEL: Record<ShapeKey, string> = {
  document: '문서',
  portrait: '세로 사각',
  folder: '폴더',
  rounded: '둥근 사각',
  squircle: '스쿼클',
  circle: '원',
  hexagon: '육각형',
  shield: '방패',
  tag: '태그',
};
