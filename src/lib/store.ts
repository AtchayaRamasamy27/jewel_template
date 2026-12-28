// The shop's content: the published JSON files, or this browser's unpublished draft of them.
// Moving to a CMS or database later means replacing this file; the pages stay the same.
import { useSyncExternalStore } from "react";
import siteJson from "../content/site.json";
import collectionsJson from "../content/collections.json";
import productsJson from "../content/products.json";
import type { ShopData } from "./content";

const published: ShopData = { site: siteJson, collections: collectionsJson, products: productsJson };

let current = published;
const listeners = new Set<() => void>();
const show = (data: ShopData) => {
  current = data;
  listeners.forEach((l) => l());
};

export const useShop = () => useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => current);
export const hasDraft = () => current !== published;

// IndexedDB rather than localStorage, because uploaded photos soon pass localStorage's 5 MB.
const request = <T,>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    const open = indexedDB.open("jewel-shop", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("draft");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction("draft", mode);
      const result = run(tx.objectStore("draft"));
      tx.oncomplete = () => { open.result.close(); resolve(result.result); };
      tx.onabort = tx.onerror = () => { open.result.close(); reject(tx.error); };
    };
  });

/** Called once before the first render. Any failure simply shows the published shop. */
export async function loadDraft() {
  if (!published.site.showCustomise) return;
  try {
    const draft = await request<ShopData | undefined>("readonly", (s) => s.get("shop"));
    if (draft) current = draft;
  } catch {
    // Private browsing can block IndexedDB.
  }
}

/** Shows the change straight away. Rejects if the browser could not save it. */
export async function updateShop(change: (data: ShopData) => ShopData) {
  show(change(current));
  await request("readwrite", (s) => s.put(current, "shop"));
}

export async function discardDraft() {
  await request("readwrite", (s) => s.delete("shop"));
  show(published);
}
