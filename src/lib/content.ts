// Content types and the small helpers that read them. Where content is stored: see store.ts.
import type { CSSProperties } from "react";

export type Mode = "dark" | "light";
export interface Palette { bg: string; glow: string; accent: string; ink: string }

export interface Collection {
  id: string;
  label: string;
  cover: string;
  /** Folder in /public/scenes holding the place you walk through. Without it, the page has a plain banner. */
  walk?: string;
  /** Someone wearing the pieces, from content/figures.json and /public/scenes. Used instead of `walk`. */
  figure?: string;
  /** Data URL of a cover uploaded on the Customise page, until it is imported into /photos. */
  upload?: string;
  dark: Palette;
  light: Palette;
}

export interface Product {
  id: string;
  name: string;
  collection: string;
  type: string;
  price: number | null;
  photo: string;
  upload?: string;
  frame?: { x: number; y: number; size: number };
  description: string;
}

export interface Site {
  name: string;
  tagline: string;
  defaultCollection: string;
  whatsapp: string;
  phone: string;
  email: string;
  instagram: string;
  address: string;
  hours: string;
  featured: string[];
  spotlight: { title: string; text: string; piece: string };
  promises: string[];
  showCustomise: boolean;
}

export interface ShopData { site: Site; collections: Collection[]; products: Product[] }

/**
 * CSS variables for a collection. Set on <html> they recolour the whole site.
 * The --v-* set is the dark "velvet" behind the jewels, which is the same in both modes.
 */
export const colorVars = (collection: Collection, mode: Mode) => {
  const page = collection[mode];
  const velvet = collection.dark;
  return {
    "--bg": page.bg,
    "--glow": page.glow,
    "--accent": page.accent,
    "--ink": page.ink,
    "--v-bg": velvet.bg,
    "--v-glow": velvet.glow,
    "--v-accent": velvet.accent,
    "--v-ink": velvet.ink,
  } as CSSProperties;
};

/** A collection's pieces. The one on the banner goes last, so it is not shown twice in a row. */
export const piecesOf = (collection: Collection, products: Product[]) => {
  const pieces = products.filter((p) => p.collection === collection.id);
  const onCover = (p: Product) => p.photo === collection.cover;
  return [...pieces.filter((p) => !onCover(p)), ...pieces.filter(onCover)];
};

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const formatPrice = (price: number | null) => (price === null ? "Price on request" : rupees.format(price));

const WIDTHS = [480, 960, 1600]; // keep in sync with scripts/prepare-content.mjs
const imageProps = (name: string, upload: string | undefined, sizes: string) =>
  upload
    ? { src: upload }
    : {
        src: `/images/${name}-960.webp`,
        srcSet: WIDTHS.map((w) => `/images/${name}-${w}.webp ${w}w`).join(", "),
        sizes,
      };
export const pieceImage = (p: Product, sizes: string) => imageProps(p.id, p.upload, sizes);
/** The piece with its background removed, or null when only an uploaded photo exists. */
export const cutoutImage = (p: Product, sizes: string) =>
  p.upload ? null : { src: `/images/cut-${p.id}-960.webp`, srcSet: `/images/cut-${p.id}-480.webp 480w, /images/cut-${p.id}-960.webp 960w`, sizes };
export const coverImage = (c: Collection, sizes: string) => imageProps(`cover-${c.id}`, c.upload, sizes);

export const whatsappLink = (site: Site, message: string) =>
  `https://wa.me/${site.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
