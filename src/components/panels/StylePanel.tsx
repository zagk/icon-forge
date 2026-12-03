import { DEFAULT_SPEC } from '../../core/presets';
import { Slider } from '../ui';
import type { PanelProps } from '../panel-types';

export function StylePanel({ spec, updateStyle }: PanelProps) {
  const { style } = spec;
  const d = DEFAULT_SPEC.style;
  return (
    <div className="stack">
      <Slider
        label="글리프 크기"
        value={style.glyphScale}
        min={0.15}
        max={0.85}
        step={0.01}
        digits={2}
        onChange={(glyphScale) => updateStyle({ glyphScale })}
        defaultValue={d.glyphScale}
      />
      <Slider
        label="글리프 선 두께"
        value={style.glyphStroke}
        min={12}
        max={110}
        onChange={(glyphStroke) => updateStyle({ glyphStroke })}
        defaultValue={d.glyphStroke}
      />
      <Slider
        label="노이즈 질감"
        value={style.grain}
        min={0}
        max={0.35}
        step={0.01}
        digits={2}
        onChange={(grain) => updateStyle({ grain })}
        defaultValue={d.grain}
      />
      <Slider
        label="그림자"
        value={style.shadow}
        min={0}
        max={1}
        step={0.01}
        digits={2}
        onChange={(shadow) => updateStyle({ shadow })}
        defaultValue={d.shadow}
      />
      <p className="panel-note">
        아이콘은 16px에서도 구분되어야 합니다. 크기를 줄여 미리보기로 확인해 보세요.
      </p>
    </div>
  );
}
