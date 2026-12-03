import { useMemo, useState } from 'react';
import { GLYPHS, GLYPH_KEYS } from '../../core/glyphs.generated';
import type { PanelProps } from '../panel-types';

export function GlyphPanel({ spec, update }: PanelProps) {
  const [query, setQuery] = useState('');
  const keys = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return GLYPH_KEYS;
    return GLYPH_KEYS.filter((k) => k.includes(q));
  }, [query]);

  return (
    <div className="stack">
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
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            className={`glyph-card ${spec.glyph === key ? 'sel' : ''}`}
            onClick={() => update({ glyph: key })}
            title={key}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              dangerouslySetInnerHTML={{ __html: GLYPHS[key] }}
            />
          </button>
        ))}
      </div>
      {keys.length === 0 && <p className="panel-note">검색 결과가 없습니다.</p>}
    </div>
  );
}
