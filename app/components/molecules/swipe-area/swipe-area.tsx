import { type PointerEvent, useRef } from "react";
import type { SwipeAreaProps } from "./swipe-area.props";

const MIN_DISTANCE = 60;

// touch-pan-y: geseran ke atas dan bawah tetap dipakai browser untuk menggulir halaman,
// dan saat itu terjadi browser mengirim pointercancel.
export const SwipeArea = ({ onPrevious, onNext, children }: SwipeAreaProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);

  const distanceOf = (e: PointerEvent) => (startX.current === null ? 0 : e.clientX - startX.current);
  const actionFor = (distance: number) => (distance > 0 ? onPrevious : onNext);

  const moveFrom = (from: string, opacity = 1) => {
    if (!ref.current) return;
    ref.current.style.transform = "";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ref.current.animate([{ transform: from, opacity }, { transform: "none" }], { duration: 200, easing: "ease-out" });
  };

  const handleMove = (e: PointerEvent) => {
    if (startX.current === null || !ref.current) return;
    const distance = distanceOf(e);
    // Terasa berat kalau di arah itu sudah tidak ada apa-apa lagi.
    ref.current.style.transform = `translateX(${actionFor(distance) ? distance : distance / 5}px)`;
  };

  const handleEnd = (e: PointerEvent) => {
    if (startX.current === null) return;
    const distance = distanceOf(e);
    const action = e.type === "pointerup" && Math.abs(distance) >= MIN_DISTANCE ? actionFor(distance) : null;
    startX.current = null;
    if (action) {
      action();
      // Isi yang baru masuk dari sisi yang berlawanan dengan arah jari.
      moveFrom(`translateX(${distance > 0 ? "-40%" : "40%"})`, 0);
    } else if (distance !== 0) {
      moveFrom(ref.current?.style.transform || "none");
    }
  };

  return (
    <div
      ref={ref}
      className="touch-pan-y touch-pinch-zoom"
      onPointerDown={(e) => {
        // Mouse memakai tombol panah; kalau ikut digeser, link di dalamnya malah terseret.
        if (e.isPrimary && e.pointerType !== "mouse") startX.current = e.clientX;
      }}
      onPointerMove={handleMove}
      onPointerUp={handleEnd}
      onPointerCancel={handleEnd}
    >
      {children}
    </div>
  );
};
