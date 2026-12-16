import { Link } from "react-router";
import { LevelFigure } from "@/components/atoms";
import { cn } from "@/lib/utils";
import type { LevelBadgeProps } from "./level-badge.props";

export const LevelBadge = ({ level }: LevelBadgeProps) => (
  <Link to="/riwayat" className={cn("flex items-center gap-2 rounded-2xl py-1.5 pr-4 pl-2", level.soft, level.text)}>
    <LevelFigure level={level.number} className="size-11" />
    <span className="leading-tight">
      <span className="block text-xs font-semibold">Level {level.number}</span>
      <span className="block font-extrabold">{level.name}</span>
    </span>
  </Link>
);
