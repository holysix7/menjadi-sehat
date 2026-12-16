import { cn } from "@/lib/utils";
import type { LevelFigureProps } from "./level-figure.props";
import "./level-figure.css";

const SPARKLES = [
  { x: 20, y: 34 },
  { x: 101, y: 28 },
  { x: 14, y: 70 },
  { x: 107, y: 66 },
];

// Satu kerangka untuk semua level. Gerakannya diatur per level di level-figure.css:
// 1 peregangan, 2 jalan, 3 lari, 4 squat dengan barbel, 5 lompat bintang.
// Lengan dan betis ada di dalam lengan atas dan paha, jadi ikut berputar dari sendinya.
export const LevelFigure = ({ level, className }: LevelFigureProps) => (
  <svg viewBox="0 0 120 120" aria-hidden data-level={level} className={cn("level-figure", className)}>
    <ellipse className="lf-shadow" cx="60" cy="109" rx="20" ry="3" />
    {level === 3 && (
      <g className="lf-wind">
        <path d="M8 46h14M2 62h16M10 78h12" />
      </g>
    )}
    {level === 5 &&
      SPARKLES.map(({ x, y }) => (
        <path
          key={`${x}-${y}`}
          className="lf-sparkle"
          d={`M${x} ${y - 7}q1 6 7 7q-6 1 -7 7q-1 -6 -7 -7q6 -1 7 -7z`}
          style={{ transformOrigin: `${x}px ${y}px` }}
        />
      ))}
    <g className="lf-body">
      <g className="lf-thigh lf-far">
        <path d="M60 70v18" />
        <path className="lf-shin" d="M60 88v17" />
      </g>
      <g className="lf-thigh lf-near">
        <path d="M60 70v18" />
        <path className="lf-shin" d="M60 88v17" />
      </g>
      <g className="lf-upper">
        <g className="lf-arm lf-far">
          <path d="M60 44v15" />
          <path className="lf-forearm" d="M60 59v15" />
        </g>
        <path className="lf-torso" d="M60 44v26" />
        <circle className="lf-head" cx="60" cy="27" r="9" />
        <g className="lf-arm lf-near">
          <path d="M60 44v15" />
          <path className="lf-forearm" d="M60 59v15" />
        </g>
        {level === 4 && <path className="lf-barbell" d="M20 43h80M28 32v22M92 32v22M21 37v12M99 37v12" />}
      </g>
    </g>
  </svg>
);
