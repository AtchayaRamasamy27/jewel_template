import { useEffect, useRef } from "react";
import { formatPrice, imageProps, site, whatsappLink, type Product } from "../lib/content";

/** Native <dialog>: focus trapping and Esc come from the browser. */
export function ProductDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const message = `Hello ${site.name}, I would like to know more about ${product.name}: ${window.location.href}`;

  return (
    <dialog
      ref={ref}
      className="piece-dialog"
      aria-labelledby="piece-name"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <div className="grid md:grid-cols-[1.2fr_1fr]">
        <div className="tray tray-large">
          <img {...imageProps(product.photo, "(min-width: 768px) 520px, 100vw")} alt={product.name} className="jewel" />
        </div>
        <div className="flex flex-col justify-center p-6 md:p-10">
          <h2 id="piece-name" className="font-display text-3xl md:text-4xl">{product.name}</h2>
          <p className="mt-2 text-muted">{product.description}</p>
          <p className="mt-4 text-2xl text-accent">{formatPrice(product.price)}</p>
          <a className="button mt-6" href={whatsappLink(message)} target="_blank" rel="noreferrer">Ask on WhatsApp</a>
        </div>
      </div>
      <button type="button" className="dialog-close" aria-label="Close" onClick={() => ref.current?.close()}>
        <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
          <path d="M5 5l14 14M19 5L5 19" />
        </svg>
      </button>
    </dialog>
  );
}
