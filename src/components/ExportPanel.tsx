import { useRef, useState } from 'react';
import {
  downloadBlob,
  exportIcns,
  exportIco,
  exportPng,
  exportSvg,
  exportZip,
  PNG_SIZES,
  safeName,
  specJson,
} from '../core/export';
import type { IconSpec } from '../core/types';

export function ExportPanel({
  spec,
  fileName,
  onFileName,
}: {
  spec: IconSpec;
  fileName: string;
  onFileName: (v: string) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number | null>(null);
  const name = safeName(fileName);

  const run = async (label: string, task: () => Promise<void>) => {
    if (busy) return;
    setBusy(label);
    setMessage(null);
    try {
      await task();
      setMessage(`${label} 저장 완료`);
    } catch (err) {
      setMessage(`실패: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusy(null);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setMessage(null), 3200);
    }
  };

  return (
    <aside className="panel export-panel">
      <h2 className="panel-title">내보내기</h2>

      <label className="name-field">
        <span>파일 이름</span>
        <input
          value={fileName}
          onChange={(e) => onFileName(e.target.value)}
          spellCheck={false}
          placeholder="my-icon"
        />
      </label>

      <button
        type="button"
        className="btn primary block"
        disabled={busy !== null}
        onClick={() => run('ZIP', async () => downloadBlob(await exportZip(spec, name), `${name}.zip`))}
      >
        {busy === 'ZIP' ? '만드는 중…' : '전체 ZIP 묶음'}
      </button>
      <p className="panel-note tight">SVG + PNG 9종 + ICO + ICNS + 디자인 JSON</p>

      <div className="divider" />

      <span className="field-label">벡터</span>
      <button
        type="button"
        className="btn block"
        disabled={busy !== null}
        onClick={() => run('SVG', async () => downloadBlob(exportSvg(spec), `${name}.svg`))}
      >
        SVG 원본 저장
      </button>

      <span className="field-label">PNG</span>
      <div className="size-chips">
        {PNG_SIZES.map((size) => (
          <button
            key={size}
            type="button"
            className="chip"
            disabled={busy !== null}
            onClick={() =>
              run(`PNG ${size}`, async () =>
                downloadBlob(await exportPng(spec, size), `${name}-${size}.png`),
              )
            }
          >
            {size}
          </button>
        ))}
      </div>

      <span className="field-label">아이콘 패키지</span>
      <button
        type="button"
        className="btn block"
        disabled={busy !== null}
        onClick={() => run('ICO', async () => downloadBlob(await exportIco(spec), `${name}.ico`))}
      >
        ICO · Windows (16–256)
      </button>
      <button
        type="button"
        className="btn block"
        disabled={busy !== null}
        onClick={() => run('ICNS', async () => downloadBlob(await exportIcns(spec), `${name}.icns`))}
      >
        ICNS · macOS (16–1024)
      </button>

      <div className="divider" />

      <button
        type="button"
        className="btn ghost block"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(specJson(spec));
            setMessage('디자인 JSON 을 복사했습니다');
          } catch {
            setMessage('클립보드에 복사하지 못했습니다');
          }
        }}
      >
        디자인 JSON 복사
      </button>

      <p className="panel-note tight">
        모든 파일은 브라우저에서 만들어지며 서버로 전송되지 않습니다. PNG 배경은 투명입니다.
      </p>

      <div className="status" aria-live="polite">
        {busy ? `${busy} 만드는 중…` : message ?? ''}
      </div>
    </aside>
  );
}
