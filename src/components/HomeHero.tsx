import { Link } from "react-router-dom";
import { coverImage } from "../lib/content";
import { useShop } from "../lib/store";
import { useTheme } from "../lib/theme";

/** Choosing a collection changes the photo here and the colours of the whole site. */
export function HomeHero() {
  const { site, collections } = useShop();
  const { chosen, choose } = useTheme();
  return (
    <section className="velvet home-hero">
      <img key={chosen.id} {...coverImage(chosen, "100vw")} alt="" className="jewel" fetchPriority="high" />
      <div className="shell home-hero-text">
        <h1 className="max-w-[11ch] font-display">{site.tagline}</h1>
        <Link to={`/collections/${chosen.id}`} viewTransition className="button mt-7">Explore {chosen.label}</Link>
        <div className="hero-tabs" role="group" aria-label="Choose a collection">
          {collections.map((c) => (
            <button key={c.id} type="button" className="hero-tab" aria-pressed={c.id === chosen.id} onClick={() => choose(c.id)}>
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
