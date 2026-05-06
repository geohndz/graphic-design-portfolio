type Props = {
  width: number;
  height: number;
  /** Distance between major (numbered) tick marks in mat px. */
  major?: number;
  /** Distance between minor tick marks in mat px. */
  minor?: number;
};

/**
 * Renders ruler tick marks along the top and left edges of the mat as a
 * single SVG that overlays the surface. Numbers appear at major intervals.
 */
export function RulerEdges({ width, height, major = 200, minor = 40 }: Props) {
  const halfW = width / 2;
  const halfH = height / 2;

  const horizontalTicks: { x: number; isMajor: boolean; label: number }[] = [];
  for (let x = -halfW; x <= halfW; x += minor) {
    const isMajor = Math.abs(x) % major === 0;
    horizontalTicks.push({ x, isMajor, label: x / major });
  }

  const verticalTicks: { y: number; isMajor: boolean; label: number }[] = [];
  for (let y = -halfH; y <= halfH; y += minor) {
    const isMajor = Math.abs(y) % major === 0;
    verticalTicks.push({ y, isMajor, label: y / major });
  }

  return (
    <svg
      className="absolute inset-0 pointer-events-none"
      width={width}
      height={height}
      viewBox={`${-halfW} ${-halfH} ${width} ${height}`}
      aria-hidden="true"
    >
      {/* top horizontal ruler band */}
      {horizontalTicks.map(({ x, isMajor, label }, i) => (
        <g key={`h-${i}`}>
          <line
            x1={x}
            x2={x}
            y1={-halfH}
            y2={-halfH + (isMajor ? 16 : 8)}
            stroke={
              isMajor ? "var(--color-mat-ruler-major)" : "var(--color-mat-ruler)"
            }
            strokeWidth={isMajor ? 1.25 : 0.75}
          />
          {isMajor && label !== 0 && (
            <text
              x={x + 4}
              y={-halfH + 28}
              fontSize={10}
              fontFamily="var(--font-mono)"
              fill="var(--color-mat-ruler-major)"
            >
              {label}
            </text>
          )}
        </g>
      ))}

      {/* left vertical ruler band */}
      {verticalTicks.map(({ y, isMajor, label }, i) => (
        <g key={`v-${i}`}>
          <line
            y1={y}
            y2={y}
            x1={-halfW}
            x2={-halfW + (isMajor ? 16 : 8)}
            stroke={
              isMajor ? "var(--color-mat-ruler-major)" : "var(--color-mat-ruler)"
            }
            strokeWidth={isMajor ? 1.25 : 0.75}
          />
          {isMajor && label !== 0 && (
            <text
              x={-halfW + 20}
              y={y + 4}
              fontSize={10}
              fontFamily="var(--font-mono)"
              fill="var(--color-mat-ruler-major)"
            >
              {label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
