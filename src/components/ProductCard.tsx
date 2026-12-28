import { Link } from "react-router-dom";
import { colorVars, formatPrice, pieceImage, type Product } from "../lib/content";
import { useShop } from "../lib/store";
import { useTheme } from "../lib/theme";
import { Reveal } from "./Reveal";

/** Links to /collections/gold?piece=id, so every piece has a shareable URL. */
export function ProductCard({ product }: { product: Product }) {
  const { mode } = useTheme();
  const collection = useShop().collections.find((c) => c.id === product.collection);
  return (
    <Reveal>
      <Link
        to={`/collections/${product.collection}?piece=${product.id}`}
        preventScrollReset
        className="group block"
        style={collection && colorVars(collection, mode)}
      >
        <span className="velvet tray block">
          <img
            {...pieceImage(product, "(min-width: 1024px) 560px, 90vw")}
            alt={product.name}
            loading="lazy"
            className="jewel"
          />
        </span>
        <span className="mt-3 block font-display text-lg leading-tight text-ink sm:text-xl">{product.name}</span>
        <span className="block text-accent">{formatPrice(product.price)}</span>
      </Link>
    </Reveal>
  );
}
