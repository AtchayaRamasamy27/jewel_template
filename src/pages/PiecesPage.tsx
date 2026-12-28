import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { PieceBrowser } from "../components/PieceBrowser";
import { useShop } from "../lib/store";

export function PiecesPage() {
  const { site, products } = useShop();
  const [params, setParams] = useSearchParams();
  useEffect(() => { document.title = `All pieces | ${site.name}`; }, [site.name]);
  return (
    <div className="shell pt-10">
      <h1 className="title mb-6 font-display">All pieces</h1>
      <PieceBrowser
        pieces={products}
        type={params.get("type")}
        onTypeChange={(type) => setParams(type ? { type } : {}, { replace: true, preventScrollReset: true })}
      />
    </div>
  );
}
