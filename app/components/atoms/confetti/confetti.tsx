import "./confetti.css";

const PIECES = Array.from({ length: 28 }, (_, i) => i);

// Hiasan saja. Posisinya dihitung dari nomor urut, jadi tersebar tanpa angka acak.
export const Confetti = () => (
  <div aria-hidden className="confetti">
    {PIECES.map((i) => (
      <span key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * 70}ms` }} />
    ))}
  </div>
);
