import { useLayoutEffect, useRef } from "react";
import { Link } from "react-router-dom";
import figures from "../content/figures.json";
import { formatPrice, type Collection, type Product } from "../lib/content";

const SCROLL_PER_STOP = 0.9; // screens of scrolling from one jewel to the next
const WIDTH = 1000; // figures.json measures in a picture of 1000 x 1500
const HEIGHT = 1500;

interface Jewel {
  piece: string;
  view: { x: number; y: number; size: number };
  /** Where the lit layer sits, in percent of the picture. */
  box: { left: number; top: number; width: number; height: number };
  /** The parts you can tap: x, y, width, height. */
  taps: number[][];
}
const FIGURES: Record<string, { jewels: Jewel[] } | undefined> = figures;

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
/** Which half of a wide screen a jewel takes. The caption gets the other half, away from the face. */
const sideOf = ({ view }: Jewel) => (view.x > 600 ? -1 : 1);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** The jewels of a figure that the shop still sells. */
export const wornPieces = (collection: Collection, pieces: Product[]) =>
  (FIGURES[collection.figure ?? ""]?.jewels ?? []).flatMap((jewel) => {
    const product = pieces.find((p) => p.id === jewel.piece);
    return product ? [{ ...jewel, product }] : [];
  });

interface Props {
  collection: Collection;
  worn: ReturnType<typeof wornPieces>;
  /** For people who asked for less motion: one still picture with every jewel lit. */
  still: boolean;
}

/** Someone wearing the collection. Scrolling moves in on each jewel, which lights up while the rest stays dark. */
export function CollectionFigure({ collection, worn, still }: Props) {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const folder = `/scenes/${collection.figure}`;
  const last = worn.length + 1; // stop 0 is the whole figure, then every jewel, then the whole figure again

  useLayoutEffect(() => {
    const trackEl = track.current!;
    const stageEl = stage.current!;
    const all = (name: string) => [...stageEl.querySelectorAll<HTMLElement>(`[data-figure="${name}"]`)];
    const [world] = all("world");
    const [title] = all("title");
    const [hint] = all("hint");
    const [progressBar] = all("progress");
    const jewels = all("jewel");
    const captions = all("caption");

    let frame = 0;
    let header = 0;
    let position = -1; // the drawn stop, which eases towards the scrolled one

    const scrolled = () => {
      if (still) return last;
      const box = trackEl.getBoundingClientRect();
      return clamp(-box.top / (box.height - stageEl.offsetHeight)) * last;
    };

    const draw = () => {
      const target = scrolled();
      if (position < 0) position = target;
      position += (target - position) * 0.14;
      if (Math.abs(target - position) < 0.0005) position = target;

      const width = stageEl.offsetWidth;
      const height = stageEl.offsetHeight;
      const wide = width >= 900 || (width >= 560 && width > height); // the same rule as in index.css
      const open = height - header; // what the header leaves free

      /** Which point of the picture is where on the screen, and how large. */
      const shot = (stop: number) => {
        if (stop === 0 || stop === last)
          return wide
            ? { x: 500, y: 740, scale: open / 1430, left: 0.5, top: (header + open / 2) / height }
            : { x: 500, y: 700, scale: Math.min(height / 1540, (width * 1.15) / WIDTH), left: 0.5, top: 0.47 };
        const { view } = worn[stop - 1];
        return wide
          ? { ...view, scale: Math.min(open * 0.95, width * 0.56) / view.size, left: 0.5 + sideOf(worn[stop - 1]) * 0.14, top: (header + open / 2) / height }
          : { ...view, scale: Math.min(height * 0.6, width * 0.98) / view.size, left: 0.5, top: 0.43 };
      };
      const step = Math.min(Math.floor(position), last - 1);
      const from = shot(step);
      const to = shot(step + 1);
      const t = smooth(position - step);
      const scale = from.scale * (to.scale / from.scale) ** t; // an even zoom
      const x = mix(from.left, to.left, t) * width - mix(from.x, to.x, t) * scale;
      const y = mix(from.top, to.top, t) * height - mix(from.y, to.y, t) * scale;
      world.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;

      const whole = Math.max(1 - clamp(position / 0.7), clamp((position - last + 0.7) / 0.7));
      jewels.forEach((el, i) => {
        const focus = smooth(1 - clamp(Math.abs(position - i - 1) / 0.75));
        const lit = Math.max(focus, smooth(whole));
        (el.firstElementChild as HTMLElement).style.opacity = String(lit);
        el.classList.toggle("is-lit", lit > 0.3);
        captions[i].style.opacity = String(smooth(1 - clamp(Math.abs(position - i - 1) / 0.42)));
      });
      title.style.opacity = String(still ? 1 : 1 - clamp(position / 0.45));
      hint.style.opacity = String(still ? 0 : clamp((position - last + 0.3) / 0.3));
      progressBar.style.transform = `scaleX(${position / last})`;

      frame = position === target ? 0 : requestAnimationFrame(draw);
    };
    // The stage starts behind the header, so the first screen shows all of it.
    const fit = () => {
      header = document.querySelector<HTMLElement>(".site-header")?.offsetHeight ?? 0;
      trackEl.style.marginTop = `-${header}px`;
      wake();
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    fit();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", wake);
      removeEventListener("resize", fit);
    };
    // `worn` is rebuilt on every render; its length is what the stops depend on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [last, still]);

  /** Tabbing to a dark jewel moves you to it. */
  const goTo = (stop: number) => {
    const el = track.current!;
    const distance = el.offsetHeight - stage.current!.offsetHeight;
    window.scrollTo({ top: el.offsetTop + (distance * stop) / last, behavior: "smooth" });
  };

  return (
    <section ref={track} className="velvet figure" style={{ height: `${(still ? 1 : last * SCROLL_PER_STOP + 1) * 100}svh` }}>
      <div ref={stage} className="figure-stage">
        <div data-figure="world" className="figure-world" style={{ width: WIDTH, height: HEIGHT }}>
          <img src={`${folder}/figure.webp`} alt="" className="figure-picture" fetchPriority="high" />
          {worn.map(({ piece, box, taps, product }, i) => (
            <Link
              key={piece}
              to={`?piece=${piece}`}
              preventScrollReset
              data-figure="jewel"
              className="figure-jewel"
              aria-label={`${product.name}, ${formatPrice(product.price)}`}
              style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%`, zIndex: worn.length - i }}
              onFocus={(e) => e.target.matches(":focus-visible:not(.is-lit)") && goTo(i + 1)}
            >
              <img src={`${folder}/${piece}.webp`} alt="" className="figure-picture" />
              {taps.map(([x, y, width, height]) => (
                <span key={`${x} ${y}`} style={{ left: x - box.left * 10, top: y - box.top * 15, width, height }} />
              ))}
            </Link>
          ))}
        </div>
        <div className="figure-shade" />

        <h1 data-figure="title" className="figure-title title-large font-display text-accent">{collection.label}</h1>
        {worn.map((jewel) => (
          <div key={jewel.piece} data-figure="caption" aria-hidden="true" className={`walk-caption ${sideOf(jewel) < 0 ? "on-right" : "on-left"}`}>
            <p className="font-display text-3xl lg:text-5xl">{jewel.product.name}</p>
            <p className="mt-1 text-xl text-accent lg:mt-3 lg:text-2xl">{formatPrice(jewel.product.price)}</p>
          </div>
        ))}
        <p data-figure="hint" className="figure-hint" aria-hidden="true">Choose a jewel</p>

        <a href="#pieces" className="button-quiet walk-skip" onClick={(e) => { e.preventDefault(); document.getElementById("pieces")?.scrollIntoView({ behavior: still ? "auto" : "smooth" }); }}>
          See all
        </a>
        <span data-figure="progress" className="walk-progress" aria-hidden="true" />
      </div>
    </section>
  );
}
