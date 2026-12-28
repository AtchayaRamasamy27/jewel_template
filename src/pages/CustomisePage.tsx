import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { coverImage, formatPrice, pieceImage, type Collection, type Product, type ShopData, type Site } from "../lib/content";
import { paletteFrom } from "../lib/palette";
import { discardDraft, hasDraft, updateShop, useShop } from "../lib/store";
import { useTheme } from "../lib/theme";
import { newId, readPhoto } from "../lib/upload";
import { NotFoundPage } from "./NotFoundPage";

type TextField = "name" | "tagline" | "whatsapp" | "phone" | "email" | "instagram" | "address" | "hours";
const SHOP_FIELDS: [TextField, string][] = [
  ["name", "Shop name"], ["tagline", "Headline"], ["whatsapp", "WhatsApp number, with country code"], ["phone", "Phone"],
  ["email", "Email"], ["instagram", "Instagram link"], ["address", "Address"], ["hours", "Opening hours"],
];

/** Edits a draft kept in this browser. "Download" gives a file that `npm run import` publishes. */
export function CustomisePage() {
  const shop = useShop();
  const { choose } = useTheme();
  const [problem, setProblem] = useState("");
  const [editing, setEditing] = useState<string | null>(null); // a product id, or "new"
  const { site, collections, products } = shop;

  useEffect(() => { document.title = `Customise | ${site.name}`; }, [site.name]);
  if (!site.showCustomise) return <NotFoundPage />;

  const save = (change: (data: ShopData) => ShopData) =>
    updateShop(change).then(
      () => setProblem(""),
      () => setProblem("This browser could not save the change. It will be lost when you reload, so download your shop now."),
    );
  const setSite = (patch: Partial<Site>) => save((d) => ({ ...d, site: { ...d.site, ...patch } }));
  const setCollection = (id: string, patch: Partial<Collection>) =>
    save((d) => ({ ...d, collections: d.collections.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));

  const withPhoto = async (file: File | undefined, use: (upload: string) => void) => {
    if (!file) return;
    try {
      use(await readPhoto(file));
    } catch {
      setProblem(`"${file.name}" could not be opened. Use a JPG, PNG or WebP photo.`);
    }
  };

  const recolour = (id: string, hex: string) => {
    choose(id);
    setCollection(id, paletteFrom(hex));
  };
  const recolourAll = (from: Collection) =>
    save((d) => ({ ...d, collections: d.collections.map((c) => ({ ...c, dark: from.dark, light: from.light })) }));

  const addCollection = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const label = String(data.get("label")).trim();
    withPhoto(data.get("cover") as File, (upload) => {
      const id = newId(label, collections.map((c) => c.id));
      save((d) => ({ ...d, collections: [...d.collections, { id, label, cover: "", upload, ...paletteFrom(String(data.get("colour"))) }] }));
      choose(id);
      form.reset();
    });
  };
  const removeCollection = (c: Collection) => {
    const count = products.filter((p) => p.collection === c.id).length;
    if (!confirm(`Delete ${c.label} and its ${count} pieces?`)) return;
    save((d) => ({ ...d, collections: d.collections.filter((x) => x.id !== c.id), products: d.products.filter((p) => p.collection !== c.id) }));
  };

  const saveProduct = (product: Product) => {
    save((d) => ({
      ...d,
      products: d.products.some((p) => p.id === product.id)
        ? d.products.map((p) => (p.id === product.id ? product : p))
        : [product, ...d.products],
    }));
    setEditing(null);
  };
  const removeProduct = (p: Product) => {
    if (confirm(`Delete ${p.name}?`)) save((d) => ({ ...d, products: d.products.filter((x) => x.id !== p.id) }));
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(shop)], { type: "application/json" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: "shop-content.json" });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="shell max-w-4xl pt-10">
      <h1 className="title font-display">Make it your shop</h1>
      <p className="mt-2 max-w-[60ch] text-muted">
        Changes show on the site straight away, but only in this browser. Download your shop to have it published.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className="button" onClick={download}>Download my shop</button>
        <Link to="/" className="button-quiet">See the site</Link>
        {hasDraft() && (
          <button type="button" className="button-quiet" onClick={() => confirm("Undo all your changes?") && discardDraft().catch(() => setProblem("The changes could not be undone. Try reloading."))}>
            Undo all changes
          </button>
        )}
      </div>
      {problem && <p role="alert" className="mt-4 border border-accent p-4">{problem}</p>}

      <Section title="Shop details">
        <div className="grid gap-4 sm:grid-cols-2">
          {SHOP_FIELDS.map(([key, label]) => (
            <Field key={key} label={label}>
              <input className="input" value={site[key]} onChange={(e) => setSite({ [key]: e.target.value })} />
            </Field>
          ))}
        </div>
      </Section>

      <Section title="Collections and colours">
        <p className="mb-4 text-muted">Pick one colour. The light and dark shades are made from it and kept easy to read.</p>
        <ul className="divide-y divide-line border-y border-line">
          {collections.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 py-4">
              <span className="velvet tray w-16"><img {...coverImage(c, "64px")} alt="" className="jewel" /></span>
              <input className="input min-w-32 flex-1" aria-label={`Name of ${c.label}`} value={c.label} onChange={(e) => setCollection(c.id, { label: e.target.value })} />
              <input type="color" className="swatch" aria-label={`Colour of ${c.label}`} value={c.dark.accent} onChange={(e) => recolour(c.id, e.target.value)} />
              <button type="button" className="text-link" onClick={() => recolourAll(c)}>Use everywhere</button>
              <label className="text-link cursor-pointer focus-within:underline">
                Change photo
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => withPhoto(e.target.files?.[0], (upload) => setCollection(c.id, { upload }))} />
              </label>
              {collections.length > 1 && <button type="button" className="text-link" onClick={() => removeCollection(c)}>Delete</button>}
            </li>
          ))}
        </ul>
        <form onSubmit={addCollection} className="mt-6 grid items-end gap-4 sm:grid-cols-[1fr_auto_1fr_auto]">
          <Field label="New collection"><input className="input" name="label" required placeholder="Platinum" /></Field>
          <Field label="Colour"><input type="color" name="colour" className="swatch" defaultValue="#3fa27a" /></Field>
          <Field label="Photo"><input type="file" name="cover" accept="image/*" required className="input" /></Field>
          <button className="button">Add collection</button>
        </form>
      </Section>

      <Section title="Pieces">
        {editing === "new" ? (
          <ProductForm onSave={saveProduct} onCancel={() => setEditing(null)} />
        ) : (
          <button type="button" className="button" onClick={() => setEditing("new")}>Add a piece</button>
        )}
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {products.map((p) => (
            <li key={p.id} className="py-3">
              {editing === p.id ? (
                <ProductForm product={p} onSave={saveProduct} onCancel={() => setEditing(null)} />
              ) : (
                <div className="flex items-center gap-4">
                  <span className="velvet tray w-16 shrink-0"><img {...pieceImage(p, "64px")} alt="" loading="lazy" className="jewel" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-lg">{p.name}</span>
                    <span className="block text-muted">{collections.find((c) => c.id === p.collection)?.label}, {formatPrice(p.price)}</span>
                  </span>
                  <button type="button" className="text-link" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p.id)}>Edit</button>
                  <button type="button" className="text-link" aria-label={`Delete ${p.name}`} onClick={() => removeProduct(p)}>Delete</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

function ProductForm({ product, onSave, onCancel }: { product?: Product; onSave: (p: Product) => void; onCancel: () => void }) {
  const { collections, products } = useShop();
  const [upload, setUpload] = useState(product?.upload);
  const [error, setError] = useState("");

  const pickPhoto = async (file?: File) => {
    if (!file) return;
    try {
      setUpload(await readPhoto(file));
      setError("");
    } catch {
      setError("That file could not be opened. Use a JPG, PNG or WebP photo.");
    }
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!product && !upload) return setError("Add a photo of the piece.");
    const data = new FormData(e.currentTarget);
    const text = (key: string) => String(data.get(key)).trim();
    const isNewPhoto = upload !== product?.upload;
    onSave({
      id: product?.id ?? newId(text("name"), products.map((p) => p.id)),
      name: text("name"),
      collection: text("collection"),
      type: text("type"),
      price: text("price") ? Number(text("price")) : null,
      description: text("description"),
      photo: product?.photo ?? "",
      upload,
      frame: isNewPhoto ? undefined : product?.frame,
    });
  };
  const preview = upload ? { src: upload } : product && pieceImage(product, "240px");

  return (
    <form onSubmit={submit} className="grid gap-6 border border-line p-5 sm:grid-cols-[14rem_1fr]">
      <div>
        <div className="velvet tray">{preview && <img {...preview} alt="" className="jewel" />}</div>
        <Field label="Photo, best on a dark background">
          <input type="file" accept="image/*" className="input" onChange={(e) => pickPhoto(e.target.files?.[0])} />
        </Field>
        {error && <p role="alert" className="mt-2 text-accent">{error}</p>}
      </div>
      <div className="grid content-start gap-4 sm:grid-cols-2">
        <Field label="Name"><input className="input" name="name" required defaultValue={product?.name} /></Field>
        <Field label="Price in rupees, empty for on request">
          <input className="input" name="price" type="number" min="0" step="1" defaultValue={product?.price ?? ""} />
        </Field>
        <Field label="Collection">
          <select className="input" name="collection" defaultValue={product?.collection}>
            {collections.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </Field>
        <Field label="Type">
          <input className="input" name="type" required list="piece-types" placeholder="Necklaces" defaultValue={product?.type} />
          <datalist id="piece-types">{[...new Set(products.map((p) => p.type))].map((t) => <option key={t} value={t} />)}</datalist>
        </Field>
        <div className="sm:col-span-2">
          <Field label="Description"><input className="input" name="description" defaultValue={product?.description} /></Field>
        </div>
        <div className="flex gap-3 sm:col-span-2">
          <button className="button">{product ? "Save changes" : "Add to shop"}</button>
          <button type="button" className="button-quiet" onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </form>
  );
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="mt-14">
    <h2 className="heading mb-5">{title}</h2>
    {children}
  </section>
);
const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block">
    <span className="mb-1 block text-muted">{label}</span>
    {children}
  </label>
);
