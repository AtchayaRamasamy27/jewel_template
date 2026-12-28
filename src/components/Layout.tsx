import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { collections, site, whatsappLink } from "../lib/content";

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Braces matter: newer browsers return a promise from scrollTo, which React would treat as a cleanup.
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <div className="backdrop" aria-hidden="true" />
      <ArchShape />

      <header className="site-header sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-8 px-5 py-3">
          <Link to="/" className="font-display text-xl text-accent sm:text-2xl">{site.name}</Link>
          <nav aria-label="Collections" className="-mx-2 flex w-full justify-between sm:w-auto sm:gap-4">
            {collections.map((c) => (
              <NavLink key={c.id} to={`/collections/${c.id}`} className="nav-link">{c.label}</NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main id="main" key={pathname} className="page-enter">
        <Outlet />
      </main>

      <footer id="visit" className="mt-24 border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-3">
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
            <li><a className="text-link" href={whatsappLink(`Hello ${site.name}`)} target="_blank" rel="noreferrer">WhatsApp</a></li>
          </ul>
        </div>
      </footer>
    </>
  );
}

/** Cusped palace arch, used as a clip-path by `.arch`. */
const ArchShape = () => (
  <svg width="0" height="0" className="absolute" aria-hidden="true">
    <clipPath id="arch" clipPathUnits="objectBoundingBox">
      <path d="M0 1V.32C0 .27 .03 .24 .07 .235C.07 .17 .13 .13 .2 .13C.22 .08 .3 .06 .36 .07C.4 .05 .47 .03 .5 0C.53 .03 .6 .05 .64 .07C.7 .06 .78 .08 .8 .13C.87 .13 .93 .17 .93 .235C.97 .24 1 .27 1 .32V1Z" />
    </clipPath>
  </svg>
);
