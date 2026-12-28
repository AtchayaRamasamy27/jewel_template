import { useEffect, useRef, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { cutoutImage, formatPrice, type Collection, type Product } from "../lib/content";

const MAX_PIECES = 8; // a longer walk gets tiring; the grid below has everything
const SCROLL_PER_PIECE = 0.9; // screens of scrolling from one jewel to the next

// Distances are in stage heights. Something at distance 1 is drawn at its real size, at 2 half as big.
const GAP = 1.8; // between two jewels
const START = -2.3; // where you stand while the title shows; the first jewel is at 1
const FAR = 6; // nothing is drawn beyond this
const FLOOR = 0.5;
const PILLAR = { width: 0.351, height: 1.56 };
const LAMP = { width: 0.2, height: 0.293 };

const clamp = (n: number, min = 0, max = 1) => Math.min(max, Math.max(min, n));
const ramp = (n: number, from: number, to: number) => clamp((n - from) / (to - from));
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

interface Sprite {
  kind: "pillar" | "lamp";
  z: number;
  side: -1 | 1;
}

/** A place you move through by scrolling, meeting the pieces one by one. */
export function CollectionWalk({ collection, pieces: all }: { collection: Collection; pieces: Product[] }) {
  const pieces = all.slice(0, MAX_PIECES);
  const count = pieces.length;
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const folder = `/scenes/${collection.walk}`;

  const props: Sprite[] = [];
  for (let i = -1; i <= count; i++)
    for (const side of [-1, 1] as const) {
      props.push({ kind: "pillar", z: 1 + (i + 0.5) * GAP, side });
      if (i >= 0 && i < count) props.push({ kind: "lamp", z: 1.12 + i * GAP, side });
    }

  useEffect(() => {
    const trackEl = track.current!;
    const stageEl = stage.current!;
    const all = <T extends HTMLElement>(name: string) => [...stageEl.querySelectorAll<T>(`[data-walk="${name}"]`)];
    const scenery = all("prop").map((el) => ({ el, kind: el.dataset.kind, z: Number(el.dataset.z), side: Number(el.dataset.side) }));
    const jewels = all("jewel");
    const captions = all("caption");
    const [title] = all("title");
    const [backdrop] = all("backdrop");
    const [progressBar] = all("progress");

    let frame = 0;
    let position = -1; // the drawn progress, which eases towards the scrolled one
    let arrival = performance.now();
    let look = 0;
    let lookTarget = 0;

    const scrolled = () => {
      const box = trackEl.getBoundingClientRect();
      return clamp(-box.top / (box.height - stageEl.offsetHeight)) * count;
    };

    /** Projects a sprite onto the screen, or hides it when it is behind you or lost in the dark. */
    const place = (el: HTMLElement, x: number, y: number, distance: number, height: number, opacity: number) => {
      // Hidden with opacity, not visibility, so the Tab key can still reach a jewel further along.
      if (distance < 0.18 || distance > FAR || opacity < 0.01) {
        el.style.opacity = "0";
        return;
      }
      const scale = 1 / distance;
      el.style.transform = `translate3d(${(x - look) * height * scale}px, ${y * height * scale}px, 0) scale(${scale})`;
      el.style.opacity = String(opacity);
      el.style.zIndex = String(Math.round(50 - distance * 8));
    };

    const draw = (now: number) => {
      const target = scrolled();
      if (position < 0) position = target;
      position += (target - position) * 0.14;
      if (Math.abs(target - position) < 0.0005) position = target;
      look += (lookTarget - look) * 0.08;
      if (Math.abs(lookTarget - look) < 0.0002) look = lookTarget;

      const width = stageEl.offsetWidth;
      const height = stageEl.offsetHeight;
      const aspect = width / height;
      const wide = width >= 900;

      // Stop to stop, slowing down at each jewel.
      const step = Math.min(Math.floor(position), count - 1);
      const stop = (n: number) => (n === 0 ? START : (n - 1) * GAP);
      const arriving = 1 - clamp((now - arrival) / 1600);
      const camera = stop(step) + (stop(step + 1) - stop(step)) * smooth(position - step) - 1.6 * arriving ** 3;

      const wall = Math.max(0.46, aspect * 0.47);
      for (const { el, kind, z, side } of scenery) {
        const distance = z - camera;
        const fog = ramp(distance, FAR, 2.6);
        if (kind === "pillar") {
          place(el, side * (wall + PILLAR.width / 2), FLOOR, distance, height, fog);
        } else {
          place(el, side * (wall - 0.1), FLOOR, distance, height, fog * ramp(distance, 0.2, 0.5));
          el.style.setProperty("--lit", String(ramp(distance, 4.7, 3))); // lamps catch as you come near
        }
      }

      const size = Math.min(0.66, aspect * 0.86);
      jewels.forEach((el, i) => {
        const distance = 1 + i * GAP - camera;
        const nearness = ramp(distance, 2.5, 1.6) * ramp(distance, 0.5, 0.82);
        const side = i % 2 ? 1 : -1;
        place(el, wide ? side * aspect * 0.15 : 0, wide ? -0.02 : -0.06, distance, height, nearness);
        const focus = 1 - clamp(Math.abs(distance - 1) / 0.42);
        el.classList.toggle("is-near", focus > 0.2);
        captions[i].style.opacity = String(smooth(focus));
      });
      stageEl.style.setProperty("--jewel", `${size * height}px`);

      title.style.opacity = String(1 - ramp(position, 0.12, 0.5));
      backdrop.style.transform = `scale(${1.04 + (position / count) * 0.5}) translate3d(${-look * 40}px, 0, 0)`;
      progressBar.style.transform = `scaleX(${position / count})`;

      const moving = position !== target || look !== lookTarget || arriving > 0;
      frame = moving ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      lookTarget = (e.clientX / window.innerWidth - 0.5) * 0.07;
      wake();
    };

    arrival = performance.now();
    wake();
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    stageEl.addEventListener("pointermove", onPointer);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      stageEl.removeEventListener("pointermove", onPointer);
    };
  }, [count]);

  /** Tabbing to a jewel walks you to it. */
  const walkTo = (index: number) => {
    const el = track.current!;
    const distance = el.offsetHeight - stage.current!.offsetHeight;
    window.scrollTo({ top: el.offsetTop + (distance * (index + 1)) / count, behavior: "smooth" });
  };

  const inHeights = (box: { width: number; height: number }): CSSProperties => ({
    width: `${box.width * 100}svh`,
    height: `${box.height * 100}svh`,
    left: `${-box.width * 50}svh`,
    bottom: 0,
  });

  return (
    <section ref={track} className="velvet walk" style={{ height: `${(count * SCROLL_PER_PIECE + 1) * 100}svh` }}>
      <div ref={stage} className="walk-stage">
        <img data-walk="backdrop" src={`${folder}/backdrop.webp`} alt="" className="walk-backdrop" fetchPriority="high" />
        <div className="walk-shade" />

        {props.map(({ kind, z, side }) => (
          <div key={`${kind}${z}${side}`} className="sprite" data-walk="prop" data-kind={kind} data-z={z} data-side={side} aria-hidden="true">
            {kind === "pillar" ? (
              <img src={`${folder}/pillar.webp`} alt="" className="walk-pillar" style={{ ...inHeights(PILLAR), transform: side > 0 ? "scaleX(-1)" : undefined }} />
            ) : (
              <div className="walk-lamp" style={inHeights(LAMP)}>
                <span className="absolute walk-pool" style={{ inset: "78% -120% -24%", opacity: "var(--lit)" }} />
                <img src={`${folder}/lamp.webp`} alt="" className="absolute h-full w-full" />
                <span className="absolute inset-0" style={{ opacity: "var(--lit)" }}>
                  <span className="absolute walk-glow" style={{ inset: "-95% -130% 10%" }} />
                  <img src={`${folder}/flame.webp`} alt="" className="absolute" style={{ height: "42%", left: "44%", bottom: "95%" }} />
                </span>
              </div>
            )}
          </div>
        ))}

        <h1 data-walk="title" className="walk-title title-large font-display text-accent">{collection.label}</h1>

        {pieces.map((p, i) => {
          const cutout = cutoutImage(p, "(min-width: 900px) 66vh, 86vw");
          return (
            <div key={p.id} className="contents">
              <Link
                to={`?piece=${p.id}`}
                preventScrollReset
                data-walk="jewel"
                className="sprite walk-jewel"
                aria-label={`${p.name}, ${formatPrice(p.price)}`}
                onFocus={(e) => e.target.matches(":focus-visible") && walkTo(i)}
              >
                <span style={{ width: "var(--jewel)", height: "var(--jewel)", left: "calc(var(--jewel) / -2)", top: "calc(var(--jewel) / -2)" }}>
                  <span className="absolute walk-halo" />
                  <img {...(cutout ?? { src: p.upload })} alt="" className={cutout ? "relative" : "uncut relative"} />
                </span>
              </Link>
              <div data-walk="caption" aria-hidden="true" className={`walk-caption ${i % 2 ? "on-left" : "on-right"}`} style={{ zIndex: 55 }}>
                <p className="font-display text-3xl lg:text-5xl">{p.name}</p>
                <p className="mt-1 text-xl text-accent lg:mt-3 lg:text-2xl">{formatPrice(p.price)}</p>
              </div>
            </div>
          );
        })}

        <a href="#pieces" className="button-quiet walk-skip" onClick={(e) => { e.preventDefault(); document.getElementById("pieces")?.scrollIntoView({ behavior: "smooth" }); }}>
          See all
        </a>
        <span data-walk="progress" className="walk-progress" aria-hidden="true" />
      </div>
    </section>
  );
}
