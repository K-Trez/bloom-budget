import type { ReactNode } from 'react';
import { useEffect } from 'react';

/* ── icons ───────────────────────────────────────────────────────── */

const PATHS: Record<string, ReactNode> = {
  home: <path d="M3 10.4 12 3.5l9 6.9V20a1.5 1.5 0 0 1-1.5 1.5h-4v-6h-7v6h-4A1.5 1.5 0 0 1 3 20z" />,
  activity: (
    <>
      <rect x="3.5" y="4.5" width="17" height="16" rx="3" />
      <path d="M8 3v3M16 3v3M3.5 9.5h17M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17h.01M12 17h.01" />
    </>
  ),
  insights: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  wallet: (
    <>
      <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H18a2 2 0 0 1 2 2v1" />
      <rect x="3" y="7.5" width="18" height="13" rx="3" />
      <path d="M16.5 14h.01" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.58 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.64 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="M4.5 12.5 9.5 17.5 19.5 6.5" />,
  chevronL: <path d="M14.5 5.5 8 12l6.5 6.5" />,
  chevronR: <path d="M9.5 5.5 16 12l-6.5 6.5" />,
  chevronD: <path d="M5.5 9.5 12 16l6.5-6.5" />,
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  trash: <path d="M4.5 6.5h15M9.5 6.5V4.8A1.3 1.3 0 0 1 10.8 3.5h2.4a1.3 1.3 0 0 1 1.3 1.3v1.7M6.5 6.5l.9 12.4A2 2 0 0 0 9.4 21h5.2a2 2 0 0 0 2-1.9l.9-12.6M10 10.5v6M14 10.5v6" />,
  pencil: <path d="m4.5 19.5.6-4L16.8 3.8a1.7 1.7 0 0 1 2.4 0l1 1a1.7 1.7 0 0 1 0 2.4L8.5 18.9zM14.5 6l3.5 3.5" />,
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </>
  ),
  repeat: <path d="M4 9a7 7 0 0 1 12-3.5L18.5 8M20 15a7 7 0 0 1-12 3.5L5.5 16M18.5 4v4H14M5.5 20v-4H10" />,
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </>
  ),
  down: <path d="M12 4.5v14M6 12.5l6 6 6-6" />,
  up: <path d="M12 19.5v-14M6 11.5l6-6 6 6" />,
  swap: <path d="M7 4.5 3.5 8 7 11.5M3.5 8h13M17 19.5 20.5 16 17 12.5M20.5 16h-13" />,
  tag: (
    <>
      <path d="M3.5 11.2V5a1.5 1.5 0 0 1 1.5-1.5h6.2a2 2 0 0 1 1.4.6l7.4 7.4a2 2 0 0 1 0 2.8l-6.2 6.2a2 2 0 0 1-2.8 0L4.1 12.6a2 2 0 0 1-.6-1.4z" />
      <circle cx="8" cy="8" r="1.3" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.8h.01" />
    </>
  ),
  export: <path d="M12 15.5V4M7.5 8 12 3.5 16.5 8M4.5 14v4.5A2 2 0 0 0 6.5 20.5h11a2 2 0 0 0 2-2V14" />,
  shield: <path d="M12 3.2 5 5.8v5.4c0 4.3 2.9 7.7 7 9.6 4.1-1.9 7-5.3 7-9.6V5.8z" />,
  card: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="M3 10h18M7 14.5h3" />
    </>
  ),
  flag: <path d="M5.5 21V4M5.5 4.8h11.8l-2.2 4 2.2 4H5.5" />,
  spark: <path d="m12 3 2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z" />,
};

export function Icon({ name, size = 24 }: { name: string; size?: number }): ReactNode {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {PATHS[name] ?? PATHS.info}
    </svg>
  );
}

/* ── sheet ───────────────────────────────────────────────────────── */

export function Sheet({
  open,
  onClose,
  title,
  children,
  center = false,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  center?: boolean;
}): ReactNode {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className={center ? 'overlay center' : 'overlay'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sheet" role="dialog">
        {!center && <div className="grabber" />}
        {title && <div className="sheet-title">{title}</div>}
        {children}
      </div>
    </div>
  );
}

/* ── segmented ───────────────────────────────────────────────────── */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}): ReactNode {
  return (
    <div className="segmented">
      {options.map((o) => (
        <button key={o.value} className={o.value === value ? 'active' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ── switch ──────────────────────────────────────────────────────── */

export function Switch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }): ReactNode {
  return <button className={on ? 'switch on' : 'switch'} onClick={() => onChange(!on)} aria-pressed={on} />;
}

/* ── progress ────────────────────────────────────────────────────── */

export function Progress({ value, color = 'var(--tint)' }: { value: number; color?: string }): ReactNode {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div className="progress">
      <i style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

/* ── progress ring ───────────────────────────────────────────────── */

export function Ring({
  value,
  size = 72,
  stroke = 8,
  color = 'var(--tint)',
  track = 'var(--fill)',
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: ReactNode;
}): ReactNode {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  return (
    <div className="progress-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.32,0.72,0,1)' }}
        />
      </svg>
      <div className="center">{children}</div>
    </div>
  );
}

/* ── donut ───────────────────────────────────────────────────────── */

export function Donut({
  segments,
  size = 150,
  stroke = 22,
  children,
}: {
  segments: { value: number; color: string }[];
  size?: number;
  stroke?: number;
  children?: ReactNode;
}): ReactNode {
  const total = segments.reduce((a, s) => a + s.value, 0);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="donut" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--fill-2)" strokeWidth={stroke} />
        {total > 0 &&
          segments.map((s, i) => {
            const len = (s.value / total) * c;
            const el = (
              <circle
                key={i}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={stroke}
                strokeDasharray={`${Math.max(len - 2, 0)} ${c - Math.max(len - 2, 0)}`}
                strokeDashoffset={-offset}
                style={{ transition: 'stroke-dasharray 0.5s, stroke-dashoffset 0.5s' }}
              />
            );
            offset += len;
            return el;
          })}
      </svg>
      <div className="donut-center">{children}</div>
    </div>
  );
}

/* ── misc ────────────────────────────────────────────────────────── */

export function Empty({ emoji, title, sub }: { emoji: string; title: string; sub?: string }): ReactNode {
  return (
    <div className="empty">
      <div className="emoji">{emoji}</div>
      <div className="t">{title}</div>
      {sub && <div className="s">{sub}</div>}
    </div>
  );
}

// Soft tinted background from any color (hex or css var), using color-mix.
export function IconTile({ icon, color, size = 40 }: { icon: string; color: string; size?: number }): ReactNode {
  return (
    <span
      className="icon-tile"
      style={{
        background: `color-mix(in srgb, ${color} 16%, transparent)`,
        color,
        width: size,
        height: size,
        fontSize: size * 0.5,
      }}
    >
      {icon}
    </span>
  );
}

export function MonthNav({
  value,
  onChange,
  label,
  min,
  max,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  min?: string;
  max?: string;
}): ReactNode {
  return (
    <div className="month-nav">
      <button
        onClick={() => onChange(shift(value, -1))}
        disabled={!!min && shift(value, -1) < min}
        style={{ opacity: !!min && shift(value, -1) < min ? 0.3 : 1 }}
        aria-label="Previous month"
      >
        <Icon name="chevronL" />
      </button>
      <span className="label">{label}</span>
      <button
        onClick={() => onChange(shift(value, 1))}
        disabled={!!max && shift(value, 1) > max}
        style={{ opacity: !!max && shift(value, 1) > max ? 0.3 : 1 }}
        aria-label="Next month"
      >
        <Icon name="chevronR" />
      </button>
    </div>
  );
}

const shift = (key: string, delta: number): string => {
  const [y, m] = key.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`;
};
