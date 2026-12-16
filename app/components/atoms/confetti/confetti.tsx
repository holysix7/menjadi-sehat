import type { CSSProperties } from "react";
import "./confetti.css";

// Posisinya dihitung dari nomor urut, jadi tersebar tanpa angka acak.
const PIECES = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  style: {
    left: `${(i * 37) % 100}%`,
    animationDelay: `${(i * 173) % 700}ms`,
    "--fall-duration": `${1600 + ((i * 311) % 1000)}ms`,
    "--rest-top": `${(i * 61) % 95}%`,
  } as CSSProperties,
}));

// Hiasan saja.
export const Confetti = () => (
  <div aria-hidden className="confetti">
    {PIECES.map(({ id, style }) => (
      <span key={id} style={style} />
    ))}
  </div>
);
