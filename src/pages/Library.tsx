import { Link, useSearchParams } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useLibrary } from "../hooks/useLibrary";
import { u } from "../components/home/layout";
import LibraryCard, { CARD_H, CARD_W, LibraryCardSkeleton } from "../components/library/LibraryCard";
import { box } from "../components/shop/place";
import { Stripes, Waves } from "../components/shop/ShopSections";
import { LIBRARY_PAGE_SIZE } from "../services/library";
import type { LibraryKind } from "../types/library";
import "./Home.css";
import "./Shop.css";
import "./Library.css";

/*
 * Laid out on the "Library" Figma frame (1728px wide). The frame shows two rows
 * of cards; every extra row pushes the rest of the page down by one row.
 */
const COLUMNS = 4;
const GRID_X = 222;
const GRID_Y = 574;
const COLUMN_STEP = CARD_W + 28;
const ROW_STEP = CARD_H + 40;
const DESIGN_ROWS = 2;
const TILT = [1.5, -1, 1, -1.5];
const CANVAS_HEIGHT = 2700;

const FILTERS: { kind: LibraryKind | null; label: string }[] = [
  { kind: null, label: "All designs" },
  { kind: "ai", label: "AI designs" },
  { kind: "custom", label: "Customized" },
];

function readKind(value: string | null): LibraryKind | null {
  return value === "ai" || value === "custom" ? value : null;
}

function slot(index: number) {
  const column = index % COLUMNS;
  const row = Math.floor(index / COLUMNS);
  return { x: GRID_X + column * COLUMN_STEP, y: GRID_Y + row * ROW_STEP, tilt: TILT[column] * (row % 2 ? -1 : 1) };
}

export default function Library() {
  useDocumentTitle("Library");
  const [searchParams] = useSearchParams();
  const kind = readKind(searchParams.get("type"));
  const { Designs, Total, Loading, LoadingMore, HasMore, Error, loadMore } = useLibrary(kind);

  const shown = Loading ? LIBRARY_PAGE_SIZE : Math.max(Designs.length, 1);
  const rows = Math.ceil(shown / COLUMNS);
  const extra = (rows - DESIGN_ROWS) * ROW_STEP; // how far everything under the grid moves
  const countText = Loading ? "Loading designs…" : `${Total} ${Total === 1 ? "design" : "designs"} · newest first`;

  return (
    <div className="shop library" aria-busy={Loading}>
      <div className="shop__canvas" style={{ height: u(CANVAS_HEIGHT + extra) }}>
        {/* Page shapes: pink band, wave, stripes. */}
        <div aria-hidden="true">
          <Stripes dx={0} top={1469 + extra} height={1203} />
          <div className="shop-band" style={box(-16, 61, 0, 1779, 1640 + extra)} />
          <Waves left={[-39, 1676 + extra]} right={[1259, 1676 + extra]} tone="pink" />
          <Waves left={[-60, 2644 + extra]} right={[1238, 2644 + extra]} tone="pink" />
        </div>

        <header className="library-heading">
          <p className="library-heading__kicker" style={box(0, 172, 0, 1728)}>
            Explore the
          </p>
          <h1 className="library-heading__title" style={box(0, 192, 0, 1728)}>
            Library
          </h1>
          <p className="library-heading__subtitle" style={box(0, 402, 0, 1728)}>
            Every piece our community dreamed up with AI or customized, all in one place.
          </p>
        </header>

        <nav className="library-filters" style={{ ...box(GRID_X, 474), gap: u(20) }} aria-label="Filter designs">
          {FILTERS.map((filter) => (
            <Link
              key={filter.label}
              to={filter.kind ? `/library?type=${filter.kind}` : "/library"}
              className={`library-pill${filter.kind === kind ? " library-pill--active" : ""}`}
              aria-current={filter.kind === kind ? "page" : undefined}
              preventScrollReset
            >
              {filter.label}
            </Link>
          ))}
        </nav>
        <p className="library-count" style={box(1506, 492)} aria-live="polite">
          {countText}
        </p>

        <section aria-label="Designs">
          {Loading
            ? Array.from({ length: LIBRARY_PAGE_SIZE }, (_, index) => <LibraryCardSkeleton key={index} {...slot(index)} />)
            : Designs.map((design, index) => <LibraryCard key={design.id} design={design} {...slot(index)} />)}

          {!Loading && !Error && Designs.length === 0 && (
            <div className="library-empty" style={{ ...box(GRID_X, GRID_Y, 0, 1284, CARD_H), borderRadius: u(30) }}>
              <h2>No designs here yet</h2>
              <p>Be the first: create one with AI or customize a product.</p>
              <Link to="/customize">Start designing</Link>
            </div>
          )}
        </section>

        {Error && (
          <p className="library-error" style={box(0, 1530 + extra, 0, 1728)} role="alert">
            {Error}
          </p>
        )}

        {HasMore && (
          <button
            type="button"
            className="library-more"
            style={{ ...box(721, 1594 + extra, 0, 286, 63), borderRadius: u(44.4) }}
            onClick={loadMore}
            disabled={LoadingMore}
          >
            {LoadingMore ? "Loading…" : "Load more designs"}
          </button>
        )}

        <section className="library-cta" style={{ ...box(226, 1800 + extra, 0, 1276, 640), borderRadius: u(140) }} aria-labelledby="library-cta-title">
          <h2 id="library-cta-title" className="library-cta__title" style={box(110, 70)}>
            Make your own
          </h2>
          <p className="library-cta__text" style={box(110, 180, 0, 560)}>
            Design a piece with our AI generator or build your own crochet, then press Share. It joins the Library with your name for everyone to see.
          </p>
          <ol className="library-steps" style={box(110, 300)}>
            <li>Create it with AI or build your own</li>
            <li>Log in and press ✦ Share</li>
            <li>Give it a title: it appears here</li>
          </ol>
          <div className="library-cta__buttons" style={box(110, 480)}>
            <Link to="/ai" className="library-button library-button--solid">
              ✦ Try the AI generator
            </Link>
            <Link to="/customize" className="library-button">
              Customize a product
            </Link>
          </div>
          <img className="library-cta__art" style={{ ...box(760, 100, 3, 440, 440), borderRadius: u(60) }} src="/images/library/red-goose-bag.webp" alt="" />
          <img className="library-cta__art library-cta__art--small" style={{ ...box(1040, 390, -6, 190, 190), borderRadius: u(36) }} src="/images/library/red-shoulder-bag.webp" alt="" />
        </section>
      </div>
    </div>
  );
}
