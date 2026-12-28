import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { CollectionFigure, wornPieces } from "../components/CollectionFigure";
import { CollectionWalk } from "../components/CollectionWalk";
import { PieceBrowser } from "../components/PieceBrowser";
import { ProductDialog } from "../components/ProductDialog";
import { coverImage, piecesOf } from "../lib/content";
import { useShop } from "../lib/store";
import { NotFoundPage } from "./NotFoundPage";

/** Keyed by collection, so the type filter resets when you switch. */
export function CollectionPage() {
  const { id } = useParams();
  return <CollectionView key={id} id={id} />;
}

function CollectionView({ id }: { id?: string }) {
  const { site, collections, products } = useShop();
  const [params, setParams] = useSearchParams();
  // Someone who asked their device for less motion gets a still picture instead.
  const [calm] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [type, setType] = useState<string | null>(null);
  const collection = collections.find((c) => c.id === id);

  useEffect(() => {
    if (collection) document.title = `${collection.label} | ${site.name}`;
  }, [collection, site.name]);

  if (!collection) return <NotFoundPage />;

  const pieces = piecesOf(collection, products);
  const worn = wornPieces(collection, pieces);
  const open = pieces.find((p) => p.id === params.get("piece"));

  return (
    <>
      {worn.length > 0 ? (
        <CollectionFigure collection={collection} worn={worn} still={calm} />
      ) : collection.walk && !calm && pieces.length > 0 ? (
        <CollectionWalk collection={collection} pieces={pieces} />
      ) : (
      <section className="velvet collection-hero">
        <img {...coverImage(collection, "100vw")} alt="" className="jewel" />
        <h1 className="font-display title-large text-accent">{collection.label}</h1>
      </section>
      )}
      <div id="pieces" className="shell scroll-mt-28 pt-8">
        <PieceBrowser pieces={pieces} type={type} onTypeChange={setType} />
      </div>
      {open && (
        <ProductDialog key={open.id} product={open} onClose={() => setParams({}, { replace: true, preventScrollReset: true })} />
      )}
    </>
  );
}
