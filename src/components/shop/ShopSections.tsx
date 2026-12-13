import type { ReactNode } from "react";
import type { ShopShowcaseItem } from "../../types/shop";
import { Link } from "react-router-dom";
import { u } from "../home/layout";
import ShopCard, { ShopCardSkeleton } from "./ShopCard";
import { box } from "./place";
import type { CardSlot } from "./types";
import { STRIPE_LEFTS, type CategoryView } from "./views";

/** Cards of one section: the n-th product fills the n-th slot of the design. */
export function CardRow({ slots, items, loading = false }: { slots: CardSlot[] | undefined; items: ShopShowcaseItem[]; loading?: boolean }) {
  if (!slots) return null;
  if (loading) {
    return (
      <>
        {slots.map((slot, index) => (
          <ShopCardSkeleton key={index} slot={slot} />
        ))}
      </>
    );
  }
  return (
    <>
      {items.map((item) => {
        const slot = slots[item.position - 1];
        return slot ? <ShopCard key={`${item.section}-${item.position}`} slot={slot} item={item} /> : null;
      })}
    </>
  );
}

export function Waves({ left, right, tone }: { left: [number, number]; right: [number, number]; tone: "pink" | "light" }) {
  return (
    <>
      <img className="shop-abs" style={box(left[0], left[1], 0, 1432.95, 47.55)} src={`/images/shop/wave-left-${tone}.svg`} alt="" />
      <img className="shop-abs" style={box(right[0], right[1], 0, 781.94, 46.55)} src={`/images/shop/wave-right-${tone}.svg`} alt="" />
    </>
  );
}

export function Stripes({ dx, top, height }: { dx: number; top: number; height: number }) {
  return (
    <>
      {STRIPE_LEFTS.map((left) => (
        <div key={left} className="shop-stripe" style={box(left + dx, top, 0, 98, height)} />
      ))}
    </>
  );
}

function ArrivalsPanel({ x, y, titleAt, children }: { x: number; y: number; titleAt: [number, number]; children: ReactNode }) {
  return (
    <section aria-labelledby="shop-arrivals-title">
      <div className="shop-panel" style={{ ...box(x, y, 0, 1276, 746), borderRadius: u(140) }} />
      <h2 id="shop-arrivals-title" className="shop-title" style={{ ...box(titleAt[0], titleAt[1]), fontSize: u(71) }}>
        New Arrivals
      </h2>
      {children}
      <Link to="/shop" className="shop-see-more" style={{ ...box(x + 538, y + 640, 0, 200, 43), borderRadius: u(36.87) }}>
        <span style={{ ...box(35.96, 10.58), fontSize: u(21.22) }}>See more</span>
        <img style={box(140.54, 3, 0, 36.37, 36.37)} src="/images/home/arrow-right.svg" alt="" />
      </Link>
    </section>
  );
}

/* ------------------------------------------------------------- "All" view */

/** `shift` is the room added under the grid by "Load more" (design pixels). */
export function AllBackground({ shift = 0 }: { shift?: number }) {
  return (
    <div aria-hidden="true">
      <div className="shop-band" style={box(-891.75, 1269, 0, 3542.5, 1143 + shift)} />
      <img className="shop-abs" style={box(-136, 1388, 0, 2340, 880)} src="/images/shop/backdrop.svg" alt="" />
      <Stripes dx={0} top={2123 + shift} height={1204} />
      <Waves left={[-35, 1245]} right={[1262.92, 1245.31]} tone="pink" />
    </div>
  );
}

export function AllArrivals({ slots, items, loading, shift = 0 }: { slots: CardSlot[]; items: ShopShowcaseItem[]; loading: boolean; shift?: number }) {
  return (
    <div className="shop-shifted" style={{ top: u(shift) }}>
      <ArrivalsPanel x={226} y={2458} titleAt={[651, 2480]}>
        <CardRow slots={slots} items={items} loading={loading} />
      </ArrivalsPanel>
      <div aria-hidden="true">
        <Waves left={[-57, 3302]} right={[1241, 3303]} tone="pink" />
      </div>
    </div>
  );
}

/** Extra products under the designed grid, and the button that adds more. */
export function MoreProducts({ items, slots, hasMore, top, onMore }: { items: ShopShowcaseItem[]; slots: CardSlot[]; hasMore: boolean; top: number; onMore: () => void }) {
  return (
    <>
      {items.map((item, index) => (
        <ShopCard key={item.product.id} slot={slots[index]} item={item} />
      ))}
      {hasMore && (
        <button type="button" className="shop-load-more" style={box(714, top, 0, 300, 64)} onClick={onMore}>
          Load more
        </button>
      )}
    </>
  );
}

/* --------------------------------------------------------- category views */

export function CategoryBackground({ view }: { view: CategoryView }) {
  const { backdrop, lightWaves, stripes, stripesTopWaves } = view;
  return (
    <div aria-hidden="true">
      <div className="shop-band" style={box(backdrop[0], backdrop[1], 0, backdrop[2], backdrop[3])} />
      <Waves left={lightWaves.left} right={lightWaves.right} tone="light" />
      <Stripes dx={stripes.dx} top={stripes.bottom - stripes.height} height={stripes.height} />
      <Waves left={stripesTopWaves.left} right={stripesTopWaves.right} tone="pink" />
    </div>
  );
}

export function SimilarItems({ slots, items, loading }: { slots: CardSlot[] | undefined; items: ShopShowcaseItem[]; loading: boolean }) {
  return (
    <section aria-labelledby="shop-similar-title">
      <h2 id="shop-similar-title" className="shop-title shop-title--pink" style={{ ...box(650, 1293), fontSize: u(71) }}>
        Similar Items
      </h2>
      <CardRow slots={slots} items={items} loading={loading} />
    </section>
  );
}

export function CategoryArrivals({ view, slots, items, loading }: { view: CategoryView; slots: CardSlot[]; items: ShopShowcaseItem[]; loading: boolean }) {
  return (
    <>
      <ArrivalsPanel x={view.panel[0]} y={view.panel[1]} titleAt={view.arrivalsTitle}>
        <CardRow slots={slots} items={items} loading={loading} />
      </ArrivalsPanel>
      <div aria-hidden="true">
        <Waves left={view.stripesBottomWaves.left} right={view.stripesBottomWaves.right} tone="pink" />
      </div>
    </>
  );
}
