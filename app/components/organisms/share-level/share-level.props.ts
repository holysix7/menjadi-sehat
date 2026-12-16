import type { LevelImageInput } from "@/lib/share";

export interface ShareLevelProps extends Omit<LevelImageInput, "figure"> {
  getFigure: () => SVGSVGElement | null | undefined;
}
