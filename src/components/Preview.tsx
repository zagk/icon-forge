import { useMemo, useRef } from 'react';
import { renderSvg } from '../core/render';
import { buildShape, shapeScaleFactor } from '../core/shapes';
import { layoutText } from '../core/text';
import type { IconSpec, TextLayer } from '../core/types';
import { Segmented } from './ui';

export type PreviewBg = 'checker' | 'light' | 'dark';

const STRIP_SIZES = [16, 24, 32, 48, 64, 128, 256];

export function Preview({
  spec,
  bg,
  onBgChange,
  editing,
  selectedTextId,
  onSelectText,
  onMoveText,
}: {
  spec: IconSpec;
  bg: PreviewBg;
  onBgChange: (bg: PreviewBg) => void;
  editing: boolean;
  selectedTextId: string | null;
  onSelectText: (id: string) => void;
  onMoveText: (id: string, x: number, y: number) => void;
}) {
  const svg = useMemo(() => renderSvg(spec, { idPrefix: 'main', size: 1024 }), [spec]);
  const textWidthCap = useMemo(
    () =>
      buildShape(spec.shape, spec.style.radius).textWidth *
      shapeScaleFactor(spec.style.shapeScale),
    [spec.shape, spec.style.radius, spec.style.shapeScale],
  );
  const strip = useMemo(
    () =>
      STRIP_SIZES.map((size) => ({
        size,
        html: renderSvg(spec, { size, idPrefix: `strip-${size}` }),
      })),
    [spec],
  );

  const hostRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; sx: number; sy: number; ox: number; oy: number } | null>(null);

  const startDrag = (e: React.PointerEvent<HTMLDivElement>, layer: TextLayer) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* 합성 이벤트 등 캡처가 불가능한 환경은 무시 */
    }
    drag.current = { id: layer.id, sx: e.clientX, sy: e.clientY, ox: layer.x, oy: layer.y };
    onSelectText(layer.id);
  };

  const moveDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const host = hostRef.current;
    if (!d || !host) return;
    const rect = host.getBoundingClientRect();
    const nextX = d.ox + ((e.clientX - d.sx) / rect.width) * 1024;
    const nextY = d.oy + ((e.clientY - d.sy) / rect.height) * 1024;
    onMoveText(d.id, Math.min(1024, Math.max(0, nextX)), Math.min(1024, Math.max(0, nextY)));
  };

  const endDrag = () => {
    drag.current = null;
  };

  return (
    <section className="stage">
      <div className="stage-bar">
        <span className="stage-title">미리보기</span>
        <Segmented
          value={bg}
          onChange={onBgChange}
          options={[
            { value: 'checker', label: '투명' },
            { value: 'light', label: '밝게' },
            { value: 'dark', label: '어둡게' },
          ]}
        />
      </div>

      <div className={`canvas-wrap bg-${bg}`}>
        <div className="canvas" ref={hostRef}>
          <div className="svg-host" dangerouslySetInnerHTML={{ __html: svg }} />

          {editing &&
            spec.texts
              .filter((t) => t.visible)
              .map((layer) => {
                const l = layoutText(layer, textWidthCap);
                const w = layer.pill && l.pill ? l.pill.w : Math.max(l.width, 40);
                const h = layer.pill && l.pill ? l.pill.h : Math.max(l.height, 40);
                const tx = layer.align === 'center' ? -50 : layer.align === 'right' ? -100 : 0;
                return (
                  <div
                    key={layer.id}
                    className={`text-overlay ${layer.id === selectedTextId ? 'sel' : ''}`}
                    style={{
                      left: `${(layer.x / 1024) * 100}%`,
                      top: `${(layer.y / 1024) * 100}%`,
                      width: `${(w / 1024) * 100}%`,
                      height: `${(h / 1024) * 100}%`,
                      transform: `translate(${tx}%, -50%) rotate(${layer.rotation}deg)`,
                    }}
                    onPointerDown={(e) => startDrag(e, layer)}
                    onPointerMove={moveDrag}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                    title="드래그해서 이동"
                  >
                    <span className="drag-dot" />
                  </div>
                );
              })}
        </div>
      </div>

      <div className="size-strip">
        {strip.map(({ size, html }) => (
          <div className="size-cell" key={size}>
            <div
              className="size-icon"
              style={{ width: size, height: size }}
              dangerouslySetInnerHTML={{ __html: html }}
            />
            <span>{size}</span>
          </div>
        ))}
      </div>

      <p className="stage-hint">
        {editing
          ? '점선 박스를 드래그하면 텍스트 위치가 바뀝니다.'
          : '텍스트 탭에서 텍스트를 추가하고 위치를 옮길 수 있습니다.'}
      </p>
    </section>
  );
}
