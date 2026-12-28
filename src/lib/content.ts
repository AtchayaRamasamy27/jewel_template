// The only file that knows where content comes from.
// To move to a CMS later, change this file; the components stay the same.
import type { CSSProperties } from "react";
import siteJson from "../content/site.json";
import collectionsJson from "../content/collections.json";
import productsJson from "../content/products.json";

export interface Collection {
  id: string;
  label: string;
  cover: string;
  colors: { bg: string; glow: string; accent: string; ink: string };
}

export interface Product {
  id: string;
  name: string;
  collection: string;
  type: string;
  price: number | null;
  photo: string;
  description: string;
}

export const site = siteJson;
export const collections: Collection[] = collectionsJson;
export const products: Product[] = productsJson;

export const findCollection = (id?: string) => collections.find((c) => c.id === id);
export const defaultCollection = findCollection(site.defaultCollection) ?? collections[0];

/** CSS variables for a collection. Set on <html> they recolour the whole site. */
export const colorVars = ({ colors }: Collection) =>
  ({
    "--bg": colors.bg,
    "--glow": colors.glow,
    "--accent": colors.accent,
    "--ink": colors.ink,
  }) as CSSProperties;

const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
export const formatPrice = (price: number | null) =>
  price === null ? "Price on request" : rupees.format(price);

const WIDTHS = [480, 960, 1600]; // keep in sync with scripts/prepare-content.mjs
export const imageProps = (photo: string, sizes: string) => {
  const base = `/images/${photo.replace(/\.[^.]+$/, "")}`;
  return {
    src: `${base}-960.webp`,
    srcSet: WIDTHS.map((w) => `${base}-${w}.webp ${w}w`).join(", "),
    sizes,
  };
};

export const whatsappLink = (message: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
