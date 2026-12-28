import { useEffect } from "react";
import { CollectionArch } from "../components/CollectionArch";
import { ProductCard } from "../components/ProductCard";
import { collections, products, site } from "../lib/content";

// The second piece of each collection, because the first is often its cover.
const featured = collections.flatMap((c) => products.filter((p) => p.collection === c.id).slice(1, 2));

export function HomePage() {
  useEffect(() => { document.title = `${site.name} | ${site.tagline}`; }, []);
  return (
    <div className="mx-auto max-w-6xl px-5">
      <section className="pb-20 pt-10 text-center md:pt-14">
        <h1 className="font-display text-4xl leading-tight sm:text-5xl md:text-6xl">{site.tagline}</h1>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-12 lg:grid-cols-4 lg:gap-x-6">
          {collections.map((c) => <CollectionArch key={c.id} collection={c} />)}
        </div>
      </section>
      <section>
        <h2 className="font-display text-3xl">In the window</h2>
        <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>
    </div>
  );
}
