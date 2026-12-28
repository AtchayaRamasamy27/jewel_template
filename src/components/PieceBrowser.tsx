import type { Product } from "../lib/content";
import { ProductCard } from "./ProductCard";

interface Props {
  pieces: Product[];
  type: string | null;
  onTypeChange: (type: string | null) => void;
}

/** Type filter and grid, shared by the collection pages and the "all pieces" page. */
export function PieceBrowser({ pieces, type, onTypeChange }: Props) {
  const types = [...new Set(pieces.map((p) => p.type))];
  const visible = type ? pieces.filter((p) => p.type === type) : pieces;
  return (
    <>
      {types.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          {[null, ...types].map((t) => (
            <button key={t ?? "all"} type="button" className="chip" aria-pressed={type === t} onClick={() => onTypeChange(t)}>
              {t ?? "All"}
            </button>
          ))}
        </div>
      )}
      <div className="piece-grid mt-8">
        {visible.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
      {!visible.length && <p className="text-muted">No pieces here yet.</p>}
    </>
  );
}
