type Props = {
  width: number;
  height: number;
  label?: string;
};

/**
 * Gray rounded-square placeholder rendered as inline SVG. Used while real
 * transparent-PNG cutouts are being prepared. Aspect ratio comes from the
 * project's `cutoutSize`.
 */
export function PlaceholderCutout({ width, height, label }: Props) {
  const radius = Math.min(width, height) * 0.06;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="cutout-shadow block select-none"
      aria-label={label ?? "Project placeholder"}
      role="img"
    >
      <defs>
        <linearGradient id="placeholder-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e5e5e5" />
          <stop offset="100%" stopColor="#cfcfcf" />
        </linearGradient>
      </defs>
      <rect
        x={0}
        y={0}
        width={width}
        height={height}
        rx={radius}
        ry={radius}
        fill="url(#placeholder-fill)"
      />
    </svg>
  );
}
