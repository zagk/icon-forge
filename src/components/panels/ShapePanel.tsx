import { buildShape, SHAPE_LABEL } from '../../core/shapes';
import { DEFAULT_SPEC } from '../../core/presets';
import type { ShapeKey } from '../../core/types';
import { ColorField, Slider, Toggle } from '../ui';
import type { PanelProps } from '../panel-types';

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

export function ShapePanel({ spec, update, updateStyle }: PanelProps) {
  return (
    <div className="stack">
      <div className="shape-grid">
        {SHAPES.map((key) => {
          const geo = buildShape(key, spec.style.radius);
          return (
            <button
              key={key}
              type="button"
              className={`shape-card ${spec.shape === key ? 'sel' : ''}`}
              onClick={() => update({ shape: key })}
              title={SHAPE_LABEL[key]}
            >
              <span className="shape-preview">
                <svg viewBox="0 0 1024 1024" aria-hidden>
                  <path d={geo.body} fill="currentColor" />
                  {geo.fold && spec.style.fold && (
                    <path d={geo.fold} fill="#000" fillOpacity={0.18} />
                  )}
                </svg>
              </span>
              <span className="shape-name">{SHAPE_LABEL[key]}</span>
            </button>
          );
        })}
      </div>

      <Slider
        label="모서리 둥글기"
        value={spec.style.radius}
        min={0}
        max={100}
        onChange={(radius) => updateStyle({ radius })}
        defaultValue={DEFAULT_SPEC.style.radius}
      />
      <Slider
        label="모양 크기"
        value={spec.style.shapeScale}
        min={50}
        max={100}
        onChange={(shapeScale) => updateStyle({ shapeScale })}
        suffix="%"
        defaultValue={DEFAULT_SPEC.style.shapeScale}
      />
      <p className="panel-note tight">100% 로 올리면 여백 없이 캔버스를 꽉 채웁니다.</p>

      <Toggle
        label="모양 아웃라인"
        checked={spec.style.shapeOutline > 0}
        onChange={(on) => updateStyle({ shapeOutline: on ? 12 : 0 })}
      />
      {spec.style.shapeOutline > 0 && (
        <>
          <ColorField
            label="아웃라인 색"
            value={spec.style.shapeOutlineColor}
            onChange={(shapeOutlineColor) => updateStyle({ shapeOutlineColor })}
          />
          <Slider
            label="아웃라인 두께"
            value={spec.style.shapeOutline}
            min={2}
            max={48}
            onChange={(shapeOutline) => updateStyle({ shapeOutline })}
            defaultValue={12}
          />
        </>
      )}

      <Toggle
        label="문서 모서리 접기"
        checked={spec.style.fold}
        onChange={(fold) => updateStyle({ fold })}
      />
    </div>
  );
}
