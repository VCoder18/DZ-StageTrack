interface ScoreRingProps {
  /** 0..100 correspondence score. */
  value: number;
  size?: number;
  className?: string;
}

/**
 * Score / Ring — 64 px ring, 6 px stroke, royal-9 arc over a slate-3 track.
 * The 100 % case draws the full circumference (no degenerate arc).
 */
export function ScoreRing({ value, size = 64, className }: ScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (clamped / 100) * circumference;
  // 3-digit labels need a smaller size to keep a clear margin inside the ring.
  const labelSize = clamped >= 100 ? 15 : 17;

  return (
    <div
      className={className}
      role="img"
      aria-label={`Score de correspondance : ${clamped}%`}
      style={{ width: size, height: size, position: "relative", flex: "none" }}
    >
      <svg
        aria-hidden="true"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        style={{ display: "block" }}
      >
        <circle cx={center} cy={center} r={radius} stroke="#F0F0F3" strokeWidth={stroke} />
        {clamped >= 100 ? (
          <circle cx={center} cy={center} r={radius} stroke="#2563EB" strokeWidth={stroke} />
        ) : clamped > 0 ? (
          <circle
            cx={center}
            cy={center}
            r={radius}
            stroke="#2563EB"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference - dash}`}
            transform={`rotate(-90 ${center} ${center})`}
          />
        ) : null}
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center font-semibold leading-none text-foreground"
        style={{ fontSize: labelSize }}
      >
        {clamped}%
      </span>
    </div>
  );
}
