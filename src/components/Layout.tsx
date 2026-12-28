import { Link, NavLink, Outlet, ScrollRestoration } from "react-router-dom";
import { whatsappLink } from "../lib/content";
import { useShop } from "../lib/store";
import { ModeToggle } from "./ModeToggle";

export function Layout() {
  const { site, collections } = useShop();
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <div className="backdrop" aria-hidden="true" />

      <header className="site-header sticky top-0 z-20">
        <div className="shell flex flex-wrap items-center gap-x-4 py-2 sm:gap-x-8 sm:py-3">
          <Link to="/" viewTransition className="mr-auto py-1 font-display text-xl text-accent sm:text-2xl">{site.name}</Link>
          <nav aria-label="Collections" className="order-last -mx-2 flex w-[calc(100%+1rem)] justify-between overflow-x-auto sm:order-none sm:mx-0 sm:w-auto sm:gap-4">
            {collections.map((c) => (
              <NavLink key={c.id} to={`/collections/${c.id}`} viewTransition className="nav-link">{c.label}</NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            {site.showCustomise && (
              <Link to="/customise" className="customise-link">Customise</Link>
            )}
            <ModeToggle />
          </div>
        </div>
      </header>

      <main id="main">
        <Outlet />
      </main>
      <ScrollRestoration />

      <footer id="visit" className="mt-24 border-t border-line">
        <div className="shell grid gap-8 py-12 sm:grid-cols-3">
          <div>
            <p className="font-display text-2xl text-accent">{site.name}</p>
            <p className="mt-2 text-muted">{site.address}</p>
            <p className="text-muted">{site.hours}</p>
          </div>
          <ul className="space-y-1">
            <li><a className="text-link" href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a></li>
            <li><a className="text-link" href={`mailto:${site.email}`}>{site.email}</a></li>
          </ul>
          <ul className="space-y-1 sm:text-right">
            <li><a className="text-link" href={site.instagram} target="_blank" rel="noreferrer">Instagram</a></li>
            <li><a className="text-link" href={whatsappLink(site, `Hello ${site.name}`)} target="_blank" rel="noreferrer">WhatsApp</a></li>
          </ul>
        </div>
      </footer>
    </>
  );
}
