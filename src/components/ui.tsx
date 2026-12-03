import { useEffect, useState, type ReactNode } from 'react';

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      {children}
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  suffix = '',
  digits = 0,
  defaultValue,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  suffix?: string;
  digits?: number;
  /** 더블클릭했을 때 되돌아갈 값 */
  defaultValue?: number;
}) {
  const reset = () => {
    if (defaultValue !== undefined) onChange(defaultValue);
  };

  return (
    <div className="ctl">
      <div className="ctl-head">
        <span>{label}</span>
        <span className="val">
          {value.toFixed(digits)}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onDoubleClick={reset}
        title={defaultValue !== undefined ? '더블클릭하면 기본값으로 초기화' : undefined}
      />
    </div>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (v: T) => void;
}) {
  return (
    <div className="segmented" role="group">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={o.value === value ? 'on' : ''}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="switch">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="track">
        <span className="knob" />
      </span>
      <span className="switch-label">{label}</span>
    </label>
  );
}

const HEX_RE = /^#([0-9a-f]{6})$/i;

export function ColorField({
  label,
  value,
  onChange,
  allowNone,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  allowNone?: boolean;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  return (
    <div className="color-field">
      <span className="field-label">{label}</span>
      <div className="color-row">
        <label className="swatch" style={{ background: value }}>
          <input
            type="color"
            value={HEX_RE.test(value) ? value : '#ffffff'}
            onChange={(e) => onChange(e.target.value)}
            aria-label={label}
          />
        </label>
        <input
          className="hex"
          value={draft}
          spellCheck={false}
          onChange={(e) => {
            const v = e.target.value;
            setDraft(v);
            if (HEX_RE.test(v)) onChange(v);
          }}
          onBlur={() => setDraft(value)}
        />
        {allowNone && (
          <button type="button" className="mini" onClick={() => onChange('#FFFFFF')}>
            자동
          </button>
        )}
      </div>
    </div>
  );
}

export function NumberField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  return (
    <label className="num-field">
      <span>{label}</span>
      <input
        type="number"
        value={Math.round(value)}
        min={min}
        max={max}
        onChange={(e) => onChange(clamp(Number(e.target.value)))}
      />
    </label>
  );
}
