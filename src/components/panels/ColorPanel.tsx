import { DEFAULT_SPEC, PALETTES } from '../../core/presets';
import { ColorField, Segmented, Slider } from '../ui';
import type { PanelProps } from '../panel-types';

export function ColorPanel({ spec, updateColors }: PanelProps) {
  const { colors } = spec;
  const gradient = colors.mode === 'gradient';

  return (
    <div className="stack">
      <Segmented
        value={colors.mode}
        onChange={(mode) => updateColors({ mode })}
        options={[
          { value: 'solid', label: '단색' },
          { value: 'gradient', label: '그라디언트' },
        ]}
      />

      <ColorField label="본문 색" value={colors.base} onChange={(base) => updateColors({ base })} />
      {gradient && (
        <>
          <ColorField
            label="그라디언트 끝 색"
            value={colors.accent}
            onChange={(accent) => updateColors({ accent })}
          />
          <Slider
            label="각도"
            value={colors.angle}
            min={0}
            max={360}
            onChange={(angle) => updateColors({ angle })}
            suffix="°"
            defaultValue={DEFAULT_SPEC.colors.angle}
          />
        </>
      )}

      <ColorField label="글자/아이콘 색" value={colors.ink} onChange={(ink) => updateColors({ ink })} />

      <div className="divider" />
      <span className="field-label">팔레트</span>
      <div className="palette-grid">
        {PALETTES.map((p) => (
          <button
            key={p.name}
            type="button"
            className="palette"
            title={p.name}
            style={{ background: `linear-gradient(140deg, ${p.base}, ${p.accent})` }}
            onClick={() =>
              updateColors({ base: p.base, accent: p.accent, mode: 'gradient' })
            }
          >
            <span>{p.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
