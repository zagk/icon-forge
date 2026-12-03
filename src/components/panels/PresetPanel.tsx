import { renderSvg } from '../../core/render';
import { cloneSpec, DEFAULT_SPEC, PRESETS } from '../../core/presets';
import type { IconSpec } from '../../core/types';

export function PresetPanel({ onApply }: { onApply: (spec: IconSpec) => void }) {
  const blank: IconSpec = { ...cloneSpec(DEFAULT_SPEC), glyph: null, texts: [] };

  return (
    <div className="stack">
      <p className="panel-note">마음에 드는 템플릿에서 시작한 뒤 자유롭게 바꿔보세요.</p>
      <div className="preset-grid">
        <button
          type="button"
          className="preset-card"
          onClick={() => onApply(blank)}
          title="빈 아이콘에서 시작"
        >
          <span
            className="preset-icon"
            dangerouslySetInnerHTML={{
              __html: renderSvg(blank, { size: 112, idPrefix: 'pre-blank' }),
            }}
          />
          <span className="preset-name">빈 아이콘</span>
        </button>
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            className="preset-card"
            onClick={() => onApply(cloneSpec(p.spec))}
            title={`${p.name} 템플릿`}
          >
            <span
              className="preset-icon"
              dangerouslySetInnerHTML={{
                __html: renderSvg(p.spec, { size: 112, idPrefix: `pre-${p.id}` }),
              }}
            />
            <span className="preset-name">{p.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
