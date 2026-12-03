export type ShapeKey =
  | 'document'
  | 'portrait'
  | 'folder'
  | 'rounded'
  | 'squircle'
  | 'circle'
  | 'hexagon'
  | 'shield'
  | 'tag';

export type ColorMode = 'solid' | 'gradient';

export type FontKey = 'sans' | 'rounded' | 'serif' | 'mono' | 'condensed';

export type Align = 'left' | 'center' | 'right';

export interface IconColors {
  base: string;
  accent: string;
  ink: string;
  mode: ColorMode;
  /** 그라디언트 각도 (0 = 위→아래) */
  angle: number;
}

export interface IconStyle {
  /** 모서리 둥글기 0-100 */
  radius: number;
  /** 도형이 캔버스를 채우는 정도 50-100 (100 = 여백 없이 꽉 참) */
  shapeScale: number;
  /** 도형 아웃라인 두께 (1024 기준, 0 = 없음) */
  shapeOutline: number;
  shapeOutlineColor: string;
  /** 글리프 크기 비율 0.2-0.85 */
  glyphScale: number;
  /** 글리프 선 두께 (1024 기준) */
  glyphStroke: number;
  /** 글리프 가로/세로 오프셋 (1024 기준) */
  glyphX: number;
  glyphY: number;
  /** 노이즈/그레인 0-0.35 */
  grain: number;
  /** 그림자 0-1 */
  shadow: number;
  /** 문서 접힌 모서리 */
  fold: boolean;
}

export interface TextLayer {
  id: string;
  text: string;
  /** 1024 좌표계의 앵커 위치 */
  x: number;
  y: number;
  /** 글자 크기 (1024 기준) */
  size: number;
  weight: number;
  font: FontKey;
  color: string;
  align: Align;
  /** 자간 (1024 기준) */
  letterSpacing: number;
  lineHeight: number;
  uppercase: boolean;
  /** 회전 각도 */
  rotation: number;
  visible: boolean;
  /** 뒤에 알약 배경 */
  pill: boolean;
  pillColor: string;
  pillOpacity: number;
  /** 글자 외곽선 */
  outline: boolean;
  outlineWidth: number;
  outlineColor: string;
  /** 최대 너비에 맞춰 자동 축소 */
  autoFit: boolean;
  maxWidth: number;
}

export interface ImageLayer {
  /** data:image/... URL */
  src: string;
  /** 중심 기준 오프셋 (1024 좌표계) */
  x: number;
  y: number;
  /** 캔버스 대비 크기 0.05-1 */
  scale: number;
}

export interface IconSpec {
  version: 1;
  shape: ShapeKey;
  colors: IconColors;
  style: IconStyle;
  /** GLYPHS 키, null 이면 글리프 없음 */
  glyph: string | null;
  /** null 이면 colors.ink 사용 */
  glyphColor: string | null;
  /** 가져온 이미지 (도형 안쪽에 클립되어 표시) */
  image: ImageLayer | null;
  texts: TextLayer[];
}

export type ExportFormat = 'svg' | 'png' | 'ico' | 'icns' | 'zip';
