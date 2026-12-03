import { useCallback, useEffect, useState } from 'react';
import { ExportPanel } from './components/ExportPanel';
import { Preview, type PreviewBg } from './components/Preview';
import { ColorPanel } from './components/panels/ColorPanel';
import { GlyphPanel } from './components/panels/GlyphPanel';
import { PresetPanel } from './components/panels/PresetPanel';
import { ShapePanel } from './components/panels/ShapePanel';
import { StylePanel } from './components/panels/StylePanel';
import { TextPanel } from './components/panels/TextPanel';
import { cloneSpec, createText, DEFAULT_SPEC, normalizeSpec } from './core/presets';
import type { IconColors, IconSpec, IconStyle, TextLayer } from './core/types';

const STORAGE_KEY = 'icon-forge:v1';

// 배포 후 본인 저장소 주소로 바꾸거나, 빌드 시 VITE_REPO_URL 로 지정하세요.
const REPO_URL =
  (import.meta.env.VITE_REPO_URL as string | undefined) ?? 'https://github.com/zagk/icon-forge';

type Tab = 'preset' | 'shape' | 'glyph' | 'color' | 'text' | 'style';

const TABS: Array<{ key: Tab; label: string }> = [
  { key: 'preset', label: '프리셋' },
  { key: 'shape', label: '모양' },
  { key: 'glyph', label: '글리프' },
  { key: 'color', label: '색상' },
  { key: 'text', label: '텍스트' },
  { key: 'style', label: '스타일' },
];

function loadSaved(): { spec: IconSpec; fileName: string } | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as { spec?: unknown; fileName?: unknown };
    const spec = normalizeSpec(data.spec);
    if (!spec) return null;
    return {
      spec,
      fileName: typeof data.fileName === 'string' && data.fileName ? data.fileName : 'my-icon',
    };
  } catch {
    return null;
  }
}

const BOOT = loadSaved();

export default function App() {
  const [spec, setSpec] = useState<IconSpec>(() => BOOT?.spec ?? cloneSpec(DEFAULT_SPEC));
  const [fileName, setFileName] = useState(() => BOOT?.fileName ?? 'my-icon');
  const [tab, setTab] = useState<Tab>('preset');
  const [bg, setBg] = useState<PreviewBg>('checker');
  const [selectedTextId, setSelectedTextId] = useState<string | null>(
    () => (BOOT?.spec ?? DEFAULT_SPEC).texts[0]?.id ?? null,
  );

  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ spec, fileName }));
      } catch {
        /* 저장 공간 부족 등은 무시 */
      }
    }, 250);
    return () => window.clearTimeout(t);
  }, [spec, fileName]);

  const update = useCallback((patch: Partial<IconSpec>) => {
    setSpec((s) => ({ ...s, ...patch }));
  }, []);

  const updateColors = useCallback((patch: Partial<IconColors>) => {
    setSpec((s) => ({ ...s, colors: { ...s.colors, ...patch } }));
  }, []);

  const updateStyle = useCallback((patch: Partial<IconStyle>) => {
    setSpec((s) => ({ ...s, style: { ...s.style, ...patch } }));
  }, []);

  const updateText = useCallback((id: string, patch: Partial<TextLayer>) => {
    setSpec((s) => ({
      ...s,
      texts: s.texts.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const addText = useCallback(() => {
    const layer = createText({ text: 'NEW' });
    setSpec((s) => ({ ...s, texts: [...s.texts, layer] }));
    setSelectedTextId(layer.id);
    setTab('text');
  }, []);

  const removeText = useCallback(
    (id: string) => {
      const rest = spec.texts.filter((t) => t.id !== id);
      setSpec((s) => ({ ...s, texts: rest }));
      setSelectedTextId((prev) => (prev === id ? (rest[0]?.id ?? null) : prev));
    },
    [spec.texts],
  );

  const duplicateText = useCallback(
    (id: string) => {
      const src = spec.texts.find((t) => t.id === id);
      if (!src) return;
      const copy = createText({ ...src, y: Math.min(960, src.y + 70) });
      setSpec((s) => ({ ...s, texts: [...s.texts, copy] }));
      setSelectedTextId(copy.id);
    },
    [spec.texts],
  );

  const applyPreset = useCallback((next: IconSpec) => {
    setSpec(next);
    setSelectedTextId(next.texts[0]?.id ?? null);
    setTab('shape');
  }, []);

  const moveText = useCallback(
    (id: string, x: number, y: number) => updateText(id, { x, y }),
    [updateText],
  );

  const reset = useCallback(() => {
    setSpec(cloneSpec(DEFAULT_SPEC));
    setSelectedTextId(DEFAULT_SPEC.texts[0]?.id ?? null);
    setTab('preset');
  }, []);

  const panelProps = { spec, update, updateColors, updateStyle };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden>
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="3" y="3" width="18" height="18" rx="5" fill="url(#bm)" />
              <path d="M9 7h4.5L17 10.5V17H9z" fill="#fff" fillOpacity="0.92" />
              <defs>
                <linearGradient id="bm" x1="3" y1="3" x2="21" y2="21">
                  <stop stopColor="#7C9CFF" />
                  <stop offset="1" stopColor="#8B5CF6" />
                </linearGradient>
              </defs>
            </svg>
          </span>
          <h1 className="brand-name">
            Icon Forge
            <span className="brand-sub">파일 아이콘 스튜디오</span>
          </h1>
        </div>

        <div className="topbar-actions">
          <span className="badge">100% 브라우저 · 서버 전송 없음</span>
          <button type="button" className="btn ghost small" onClick={reset}>
            초기화
          </button>
          <a className="btn ghost small" href={REPO_URL} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </div>
      </header>

      <div className="shell">
        <aside className="panel controls-panel">
          <nav className="tabs">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                className={tab === t.key ? 'on' : ''}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="panel-body">
            {tab === 'preset' && <PresetPanel onApply={applyPreset} />}
            {tab === 'shape' && <ShapePanel {...panelProps} />}
            {tab === 'glyph' && <GlyphPanel {...panelProps} />}
            {tab === 'color' && <ColorPanel {...panelProps} />}
            {tab === 'text' && (
              <TextPanel
                {...panelProps}
                selectedId={selectedTextId}
                onSelect={setSelectedTextId}
                updateText={updateText}
                addText={addText}
                removeText={removeText}
                duplicateText={duplicateText}
              />
            )}
            {tab === 'style' && <StylePanel {...panelProps} />}
          </div>
        </aside>

        <Preview
          spec={spec}
          bg={bg}
          onBgChange={setBg}
          editing={tab === 'text'}
          selectedTextId={selectedTextId}
          onSelectText={setSelectedTextId}
          onMoveText={moveText}
        />

        <ExportPanel spec={spec} fileName={fileName} onFileName={setFileName} />
      </div>

      <footer className="footer">
        <span>Icon Forge · MIT License</span>
        <span>글리프: lucide (ISC) · Phosphor (MIT)</span>
      </footer>
    </div>
  );
}
