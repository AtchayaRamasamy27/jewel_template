import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CollectionWindow } from "../components/CollectionWindow";
import { HomeHero } from "../components/HomeHero";
import { ProductCard } from "../components/ProductCard";
import { Reveal } from "../components/Reveal";
import { pieceImage, whatsappLink, type Product } from "../lib/content";
import { useShop } from "../lib/store";

export function HomePage() {
  const { site, collections, products } = useShop();
  useEffect(() => { document.title = `${site.name} | ${site.tagline}`; }, [site]);

  const byId = (id: string) => products.find((p) => p.id === id);
  // Featured pieces can be deleted, so fill any gap with others.
  const picked = site.featured.map(byId).filter((p): p is Product => !!p);
  const featured = [...picked, ...products.filter((p) => !picked.includes(p))].slice(0, 5);
  const spotlight = byId(site.spotlight.piece);
  const types = [...new Set(products.map((p) => p.type))];

  return (
    <>
      <HomeHero />

      {site.promises.length > 0 && (
        <ul className="shell promises">
          {site.promises.map((p) => <li key={p}>{p}</li>)}
        </ul>
      )}

      <section className="shell section">
        <h2 className="heading text-center">Step inside</h2>
        <div className="window-row mt-10">
          {collections.map((c) => <CollectionWindow key={c.id} collection={c} />)}
        </div>
      </section>

      <section className="shell section">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="heading">In the window</h2>
          <Link to="/pieces" viewTransition className="text-link">See all</Link>
        </div>
        <div className="window-grid mt-8">
          {featured.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {spotlight && (
        <section className="velvet spotlight">
          <img {...pieceImage(spotlight, "(min-width: 768px) 60vw, 100vw")} alt={spotlight.name} loading="lazy" className="jewel" />
          <div className="shell">
            <Reveal>
              <h2 className="title font-display">{site.spotlight.title}</h2>
              <p className="mt-3 max-w-[32ch] text-lg text-muted">{site.spotlight.text}</p>
              <Link to={`/collections/${spotlight.collection}`} viewTransition className="button mt-7">See the collection</Link>
            </Reveal>
          </div>
        </section>
      )}

      <section className="shell section">
        <h2 className="heading text-center">Shop by piece</h2>
        <div className="type-row mt-10">
          {types.map((type) => {
            const sample = products.find((p) => p.type === type && !featured.includes(p)) ?? products.find((p) => p.type === type)!;
            return (
              <Link key={type} to={`/pieces?type=${encodeURIComponent(type)}`} viewTransition className="group type-link">
                <span className="velvet tray type-photo block">
                  <img {...pieceImage(sample, "220px")} alt="" loading="lazy" className="jewel" />
                </span>
                <span className="mt-4 block font-display text-xl">{type}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="shell section text-center">
        <h2 className="title font-display">Come and try it on</h2>
        <p className="mt-3 text-lg text-muted">{site.address}. {site.hours}.</p>
        <a className="button mt-7" href={whatsappLink(site, `Hello ${site.name}, I would like to visit the shop.`)} target="_blank" rel="noreferrer">
          Book a visit on WhatsApp
        </a>
      </section>
    </>
  );
}
