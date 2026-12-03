import { useMemo, useRef, useState } from 'react';
import {
  GLYPHS,
  GLYPH_KEYS,
  LUCIDE_KEYS,
  PHOSPHOR_KEYS,
} from '../../core/glyphs.generated';
import { importImageFile } from '../../core/image';
import { DEFAULT_SPEC } from '../../core/presets';
import { Segmented, Slider } from '../ui';
import type { PanelProps } from '../panel-types';

type GlyphSource = 'all' | 'lucide' | 'phosphor';

export function GlyphPanel({ spec, update, updateStyle }: PanelProps) {
  const [query, setQuery] = useState('');
  const [source, setSource] = useState<GlyphSource>('all');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const image = spec.image;
  const selectedDef = spec.glyph ? GLYPHS[spec.glyph] : undefined;

  const keys = useMemo(() => {
    const base =
      source === 'all' ? GLYPH_KEYS : source === 'lucide' ? LUCIDE_KEYS : PHOSPHOR_KEYS;
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter((k) => k.includes(q));
  }, [query, source]);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const src = await importImageFile(file);
      update({ image: { src, x: 0, y: 0, scale: 0.55 }, glyph: null });
    } catch (err) {
      setError(err instanceof Error ? err.message : '이미지를 불러오지 못했습니다.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <div className="section-head">
        <span className="field-label">이미지</span>
        {image && (
          <button type="button" className="mini danger" onClick={() => update({ image: null })}>
            제거
          </button>
        )}
      </div>

      {image ? (
        <>
          <div className="image-preview">
            <img src={image.src} alt="가져온 이미지" />
          </div>
          <Slider
            label="이미지 크기"
            value={Math.round(image.scale * 100)}
            min={5}
            max={100}
            suffix="%"
            onChange={(v) => update({ image: { ...image, scale: v / 100 } })}
            defaultValue={55}
          />
          <Slider
            label="이미지 가로 위치"
            value={image.x}
            min={-300}
            max={300}
            onChange={(x) => update({ image: { ...image, x } })}
            defaultValue={0}
          />
          <Slider
            label="이미지 세로 위치"
            value={image.y}
            min={-300}
            max={300}
            onChange={(y) => update({ image: { ...image, y } })}
            defaultValue={0}
          />
          <p className="panel-note tight">이미지는 도형 안쪽에 맞춰 잘립니다.</p>
        </>
      ) : (
        <>
          <button
            type="button"
            className="btn block"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
          >
            {busy ? '불러오는 중…' : '이미지 가져오기'}
          </button>
          <p className="panel-note tight">PNG · JPG · SVG · WebP · GIF</p>
        </>
      )}
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
      {error && <p className="panel-note error">{error}</p>}

      <div className="divider" />

      <span className="field-label">글리프</span>
      <Segmented
        value={source}
        onChange={setSource}
        options={[
          { value: 'all', label: '전체' },
          { value: 'lucide', label: '기본' },
          { value: 'phosphor', label: 'Phosphor' },
        ]}
      />
      <input
        className="search"
        placeholder="글리프 검색 (영문)"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        spellCheck={false}
      />

      <div className="glyph-grid">
        <button
          type="button"
          className={`glyph-card ${spec.glyph === null ? 'sel' : ''}`}
          onClick={() => update({ glyph: null })}
          title="글리프 없음"
        >
          <span className="glyph-none">∅</span>
        </button>
        {keys.map((key) => {
          const def = GLYPHS[key];
          return (
            <button
              key={key}
              type="button"
              className={`glyph-card ${spec.glyph === key ? 'sel' : ''}`}
              onClick={() => update({ glyph: key })}
              title={key}
            >
              <svg
                viewBox={`0 0 ${def.viewBox} ${def.viewBox}`}
                fill={def.fill ? 'currentColor' : 'none'}
                stroke={def.fill ? 'none' : 'currentColor'}
                strokeWidth={def.fill ? undefined : 1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                dangerouslySetInnerHTML={{ __html: def.markup }}
              />
            </button>
          );
        })}
      </div>
      {keys.length === 0 && <p className="panel-note">검색 결과가 없습니다.</p>}

      <div className="divider" />
      <span className="field-label">글리프 조절</span>
      <Slider
        label="글리프 크기"
        value={spec.style.glyphScale}
        min={0.15}
        max={0.85}
        step={0.01}
        digits={2}
        onChange={(glyphScale) => updateStyle({ glyphScale })}
        defaultValue={DEFAULT_SPEC.style.glyphScale}
      />
      {selectedDef?.fill ? (
        <p className="panel-note tight">
          Phosphor 아이콘은 면(fill) 형태라 선 두께 대신 크기·위치로 조정합니다.
        </p>
      ) : (
        <Slider
          label="글리프 선 두께"
          value={spec.style.glyphStroke}
          min={12}
          max={110}
          onChange={(glyphStroke) => updateStyle({ glyphStroke })}
          defaultValue={DEFAULT_SPEC.style.glyphStroke}
        />
      )}
      <Slider
        label="가로 위치"
        value={spec.style.glyphX}
        min={-300}
        max={300}
        onChange={(glyphX) => updateStyle({ glyphX })}
        defaultValue={0}
      />
      <Slider
        label="세로 위치"
        value={spec.style.glyphY}
        min={-300}
        max={300}
        onChange={(glyphY) => updateStyle({ glyphY })}
        defaultValue={0}
      />
    </div>
  );
}
