// Decorative contour art + trail route. All SVG, no images.

const RINGS = [24, 50, 80, 114, 152, 196, 244];

/** Concentric tilted ellipses. Place inside a `relative overflow-hidden` box. */
export function Topo({ cx = 270, cy = 110, rot = -20, viewBox = "0 0 400 170", opacity = 0.3 }: {
  cx?: number; cy?: number; rot?: number; viewBox?: string; opacity?: number;
}) {
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 h-full w-full">
      <g fill="none" stroke="#3FE08A" strokeOpacity={opacity} strokeWidth="1.2">
        {RINGS.slice(0, 6).map((r) => (
          <ellipse key={r} cx={cx} cy={cy} rx={r} ry={r * 0.6} transform={`rotate(${rot} ${cx} ${cy})`} />
        ))}
      </g>
    </svg>
  );
}

type RouteProps = {
  route: string; // SVG path "d" in a 400x320 box
  start: [number, number];
  end: [number, number];
  topo?: { cx: number; cy: number; rot: number };
  dashed?: boolean;
  viewBox?: string;
};

/** Contour rings + the trail line with start (hollow) and end (filled) dots. Absolutely positioned. */
export function RouteArt({ route, start, end, topo = { cx: 250, cy: 120, rot: -25 }, dashed = false, viewBox = "0 0 400 320" }: RouteProps) {
  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden="true" className="absolute inset-0 h-full w-full">
      <g fill="none" stroke="#3FE08A" strokeOpacity=".28" strokeWidth="1.2">
        {RINGS.map((r) => (
          <ellipse key={r} cx={topo.cx} cy={topo.cy} rx={r} ry={r * 0.63} transform={`rotate(${topo.rot} ${topo.cx} ${topo.cy})`} />
        ))}
      </g>
      <path
        d={route}
        fill="none"
        stroke="#3FE08A"
        strokeWidth={dashed ? 3 : 3.5}
        strokeLinecap="round"
        strokeDasharray={dashed ? "2 8" : undefined}
      />
      <circle cx={start[0]} cy={start[1]} r="7" fill="#0B100D" stroke="#3FE08A" strokeWidth="3" />
      <circle cx={end[0]} cy={end[1]} r="8" fill="#3FE08A" />
    </svg>
  );
}

/** Framed map card used on the trail detail page. */
export function TrailMap(props: RouteProps & { className?: string }) {
  const { className = "", ...art } = props;
  return (
    <div className={`relative min-h-80 overflow-hidden rounded-[20px] border border-tb-border bg-tb-surface ${className}`}>
      <RouteArt {...art} />
      <div className="absolute bottom-4 left-5 flex gap-2 text-xs">
        <span className="rounded-full border border-tb-strong bg-tb-bg px-2.5 py-1 text-tb-textsoft">Trailhead</span>
        <span className="rounded-full border border-tb-strong bg-tb-bg px-2.5 py-1 text-tb-green">Overlook</span>
      </div>
    </div>
  );
}
