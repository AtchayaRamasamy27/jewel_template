import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { pieceImage, type Product } from "../lib/content";

const STEP = 12; // percent moved per arrow key press
const clamp = (n: number) => Math.min(100, Math.max(0, n));
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP],
};

/** A light follows the pointer across the jewel. Press to zoom, then move or drag to look around. */
export function JewelViewer({ product }: { product: Product }) {
  const ref = useRef<HTMLButtonElement>(null);
  const spot = useRef({ x: 50, y: 40 });
  const [zoomed, setZoomed] = useState(false);

  // Written straight to CSS variables, so moving the light never re-renders React.
  const moveTo = (x: number, y: number) => {
    spot.current = { x: clamp(x), y: clamp(y) };
    ref.current?.style.setProperty("--x", `${spot.current.x}%`);
    ref.current?.style.setProperty("--y", `${spot.current.y}%`);
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    moveTo(((e.clientX - box.left) / box.width) * 100, ((e.clientY - box.top) / box.height) * 100);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    const step = ARROWS[e.key];
    if (!step) return;
    e.preventDefault();
    moveTo(spot.current.x + step[0], spot.current.y + step[1]);
  };

  return (
    <button
      ref={ref}
      type="button"
      className="velvet tray viewer"
      aria-label={`Zoom in on ${product.name}`}
      aria-pressed={zoomed}
      onClick={() => setZoomed(!zoomed)}
      onPointerDown={onPointerMove}
      onPointerMove={onPointerMove}
      onKeyDown={onKeyDown}
    >
      <img
        {...pieceImage(product, zoomed ? "1600px" : "(min-width: 768px) 520px, 100vw")}
        alt={product.name}
        className="jewel"
        draggable={false}
      />
      <span className="lamp" aria-hidden="true" />
      <svg className="zoom-hint" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d={zoomed ? "M15.5 15.5 21 21M7.5 10.5h6" : "M15.5 15.5 21 21M7.5 10.5h6M10.5 7.5v6"} />
      </svg>
    </button>
  );
}
