import { FONT_KEYS, FONTS } from '../../core/text';
import { TEXT_DEFAULTS } from '../../core/presets';
import type { TextLayer } from '../../core/types';
import { ColorField, Segmented, Slider, Toggle } from '../ui';
import type { PanelProps } from '../panel-types';

export interface TextPanelProps extends PanelProps {
  selectedId: string | null;
  onSelect: (id: string) => void;
  updateText: (id: string, patch: Partial<TextLayer>) => void;
  addText: () => void;
  removeText: (id: string) => void;
  duplicateText: (id: string) => void;
}

export function TextPanel({
  spec,
  selectedId,
  onSelect,
  updateText,
  addText,
  removeText,
  duplicateText,
}: TextPanelProps) {
  const selected = spec.texts.find((t) => t.id === selectedId) ?? null;
  const set = (patch: Partial<TextLayer>) => selected && updateText(selected.id, patch);

  return (
    <div className="stack">
      <div className="section-head">
        <span className="field-label">텍스트 레이어</span>
        <button type="button" className="mini accent" onClick={addText}>
          + 추가
        </button>
      </div>

      {spec.texts.length === 0 && (
        <p className="panel-note">텍스트가 없습니다. “추가”를 눌러 시작하세요.</p>
      )}

      <div className="layer-list">
        {spec.texts.map((layer) => (
          <div
            key={layer.id}
            className={`layer-row ${layer.id === selectedId ? 'sel' : ''}`}
            onClick={() => onSelect(layer.id)}
          >
            <button
              type="button"
              className={`eye ${layer.visible ? 'on' : ''}`}
              title={layer.visible ? '숨기기' : '보이기'}
              onClick={(e) => {
                e.stopPropagation();
                updateText(layer.id, { visible: !layer.visible });
              }}
            >
              {layer.visible ? '●' : '○'}
            </button>
            <span className="layer-text">{layer.text.replace(/\n/g, ' ') || '(빈 텍스트)'}</span>
            <button
              type="button"
              className="mini"
              onClick={(e) => {
                e.stopPropagation();
                duplicateText(layer.id);
              }}
            >
              복제
            </button>
            <button
              type="button"
              className="mini danger"
              onClick={(e) => {
                e.stopPropagation();
                removeText(layer.id);
              }}
            >
              삭제
            </button>
          </div>
        ))}
      </div>

      {selected && (
        <>
          <div className="divider" />

          <div className="section-head">
            <span className="field-label">선택한 레이어</span>
            <button
              type="button"
              className="mini"
              title="위치·크기·색 등 스타일을 기본값으로 되돌립니다"
              onClick={() => updateText(selected.id, { ...TEXT_DEFAULTS, text: selected.text })}
            >
              초기화
            </button>
          </div>

          <div className="quick-row">
            <button
              type="button"
              className="mini"
              onClick={() => set({ y: 790, size: 150, pill: true, uppercase: true })}
            >
              확장자 배지
            </button>
            <button
              type="button"
              className="mini"
              onClick={() => set({ y: 512, size: 210, pill: false })}
            >
              큰 글자
            </button>
            <button
              type="button"
              className="mini"
              onClick={() => set({ y: 880, size: 68, pill: false })}
            >
              작은 각주
            </button>
          </div>

          <textarea
            className="text-input"
            rows={2}
            value={selected.text}
            placeholder="표시할 텍스트"
            onChange={(e) => set({ text: e.target.value })}
          />

          <div className="two-col">
            <label className="select-field">
              <span>글꼴</span>
              <select
                value={selected.font}
                onChange={(e) => set({ font: e.target.value as TextLayer['font'] })}
              >
                {FONT_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {FONTS[k].label}
                  </option>
                ))}
              </select>
            </label>
            <label className="select-field">
              <span>굵기</span>
              <select
                value={selected.weight}
                onChange={(e) => set({ weight: Number(e.target.value) })}
              >
                {[300, 400, 500, 600, 700, 800, 900].map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <Slider
            label="X 위치"
            value={selected.x}
            min={0}
            max={1024}
            onChange={(x) => set({ x })}
            defaultValue={TEXT_DEFAULTS.x}
          />
          <Slider
            label="Y 위치"
            value={selected.y}
            min={0}
            max={1024}
            onChange={(y) => set({ y })}
            defaultValue={TEXT_DEFAULTS.y}
          />

          <Slider
            label="크기"
            value={selected.size}
            min={20}
            max={340}
            onChange={(size) => set({ size })}
            defaultValue={TEXT_DEFAULTS.size}
          />
          <Slider
            label="자간"
            value={selected.letterSpacing}
            min={-20}
            max={60}
            onChange={(letterSpacing) => set({ letterSpacing })}
            defaultValue={TEXT_DEFAULTS.letterSpacing}
          />
          <Slider
            label="줄 간격"
            value={selected.lineHeight}
            min={0.8}
            max={2}
            step={0.02}
            digits={2}
            onChange={(lineHeight) => set({ lineHeight })}
            defaultValue={TEXT_DEFAULTS.lineHeight}
          />
          <Slider
            label="회전"
            value={selected.rotation}
            min={-180}
            max={180}
            onChange={(rotation) => set({ rotation })}
            suffix="°"
            defaultValue={TEXT_DEFAULTS.rotation}
          />

          <Segmented
            value={selected.align}
            onChange={(align) => set({ align })}
            options={[
              { value: 'left', label: '왼쪽' },
              { value: 'center', label: '가운데' },
              { value: 'right', label: '오른쪽' },
            ]}
          />

          <ColorField label="글자 색" value={selected.color} onChange={(color) => set({ color })} />

          <Toggle label="아웃라인" checked={selected.outline} onChange={(outline) => set({ outline })} />
          {selected.outline && (
            <>
              <ColorField
                label="아웃라인 색"
                value={selected.outlineColor}
                onChange={(outlineColor) => set({ outlineColor })}
              />
              <Slider
                label="아웃라인 두께"
                value={selected.outlineWidth}
                min={0}
                max={48}
                step={0.5}
                digits={1}
                onChange={(outlineWidth) => set({ outlineWidth })}
                defaultValue={TEXT_DEFAULTS.outlineWidth}
              />
            </>
          )}

          <div className="toggle-row">
            <Toggle label="대문자" checked={selected.uppercase} onChange={(uppercase) => set({ uppercase })} />
            <Toggle label="자동 맞춤" checked={selected.autoFit} onChange={(autoFit) => set({ autoFit })} />
          </div>

          {selected.autoFit && (
            <Slider
              label="최대 너비"
              value={selected.maxWidth}
              min={120}
              max={920}
              onChange={(maxWidth) => set({ maxWidth })}
              defaultValue={TEXT_DEFAULTS.maxWidth}
            />
          )}

          <Toggle label="알약 배경" checked={selected.pill} onChange={(pill) => set({ pill })} />
          {selected.pill && (
            <>
              <ColorField
                label="배경 색"
                value={selected.pillColor}
                onChange={(pillColor) => set({ pillColor })}
              />
              <Slider
                label="배경 불투명도"
                value={selected.pillOpacity}
                min={0}
                max={1}
                step={0.02}
                digits={2}
                onChange={(pillOpacity) => set({ pillOpacity })}
                defaultValue={TEXT_DEFAULTS.pillOpacity}
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
