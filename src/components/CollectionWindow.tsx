import { Link, useViewTransitionState } from "react-router-dom";
import { colorVars, coverImage, type Collection } from "../lib/content";
import { useTheme } from "../lib/theme";

export function CollectionWindow({ collection }: { collection: Collection }) {
  const { mode, preview } = useTheme();
  const to = `/collections/${collection.id}`;
  // The chosen jewel stays lit while the rest of the page goes dark. See index.css.
  const leaving = useViewTransitionState(to);
  return (
    <Link
      to={to}
      viewTransition
      className="group block text-center"
      style={colorVars(collection, mode)}
      onPointerEnter={(e) => e.pointerType === "mouse" && preview(collection.id)}
      onPointerLeave={() => preview(null)}
      onFocus={() => preview(collection.id)}
      onBlur={() => preview(null)}
    >
      <span className="velvet tray window block" style={{ viewTransitionName: leaving ? "chosen-jewel" : undefined }}>
        <img {...coverImage(collection, "(min-width: 1024px) 480px, 90vw")} alt="" className="jewel" />
      </span>
      <span className="mt-4 block font-display text-2xl text-accent">{collection.label}</span>
    </Link>
  );
}
