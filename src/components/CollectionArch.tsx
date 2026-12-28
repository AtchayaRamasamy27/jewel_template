import { Link } from "react-router-dom";
import { colorVars, imageProps, type Collection } from "../lib/content";
import { useColorPreview } from "../lib/theme";

export function CollectionArch({ collection }: { collection: Collection }) {
  const preview = useColorPreview();
  return (
    <Link
      to={`/collections/${collection.id}`}
      className="arch-link group block text-center"
      style={colorVars(collection)}
      onPointerEnter={(e) => e.pointerType === "mouse" && preview(collection.id)}
      onPointerLeave={() => preview(null)}
      onFocus={() => preview(collection.id)}
      onBlur={() => preview(null)}
    >
      <span className="arch block">
        <span className="arch-inner block">
          <img {...imageProps(collection.cover, "(min-width: 1024px) 270px, 45vw")} alt="" className="jewel" />
        </span>
      </span>
      <span className="mt-4 block font-display text-2xl text-accent">{collection.label}</span>
    </Link>
  );
}
