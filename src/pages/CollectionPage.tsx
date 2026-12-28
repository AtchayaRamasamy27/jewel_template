import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { ProductCard } from "../components/ProductCard";
import { ProductDialog } from "../components/ProductDialog";
import { findCollection, imageProps, products, site } from "../lib/content";
import { NotFoundPage } from "./NotFoundPage";

export function CollectionPage() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const [type, setType] = useState<string | null>(null);
  const collection = findCollection(id);

  useEffect(() => {
    if (collection) document.title = `${collection.label} | ${site.name}`;
  }, [collection]);

  if (!collection) return <NotFoundPage />;

  const pieces = products.filter((p) => p.collection === collection.id);
  const types = [...new Set(pieces.map((p) => p.type))];
  const visible = type ? pieces.filter((p) => p.type === type) : pieces;
  const open = pieces.find((p) => p.id === params.get("piece"));

  return (
    <>
      <section className="collection-hero">
        <img {...imageProps(collection.cover, "100vw")} alt="" className="jewel" />
        <h1 className="font-display text-6xl text-accent sm:text-7xl md:text-8xl">{collection.label}</h1>
      </section>

      <div className="mx-auto max-w-6xl px-5">
        {types.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
            {[null, ...types].map((t) => (
              <button key={t ?? "all"} type="button" className="chip" aria-pressed={type === t} onClick={() => setType(t)}>
                {t ?? "All"}
              </button>
            ))}
          </div>
        )}
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-3 lg:gap-x-6">
          {visible.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </div>

      {open && (
        <ProductDialog key={open.id} product={open} onClose={() => setParams({}, { replace: true, preventScrollReset: true })} />
      )}
    </>
  );
}
