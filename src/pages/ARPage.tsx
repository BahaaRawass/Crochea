import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ModelViewer, { type ModelSize } from "../components/ar/ModelViewer";
import QrCode from "../components/ar/QrCode";
import { formatPrice, u } from "../components/home/layout";
import { box } from "../components/shop/place";
import { Stripes, Waves } from "../components/shop/ShopSections";
import { useArLauncher } from "../hooks/useArLauncher";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useShoppingBag } from "../hooks/useShoppingBag";
import { useProductDetails } from "../hooks/useProductDetails";
import { fetchFirstArProductId } from "../services/products";
import "./Home.css";
import "./Shop.css";
import "./ARPage.css";

/*
 * The "AR View" Figma frame (1728px wide). This page and the 3D viewer are a
 * separate download: the rest of the site never loads them.
 */
const CANVAS_HEIGHT = 2700;

const STEPS = [
  ["Tap “View in your room”", "Allow the camera when your phone asks."],
  ["Point at a table", "Move your phone slowly until a pink ring appears on it."],
  ["Tap to place it", "Tap again to move it, use Turn to rotate it."],
];

const TIPS = [
  ["Good light", "AR finds tables best in a bright room."],
  ["A clear, flat surface", "Tables, desks and floors work best."],
  ["Give it space", "Step back a little to see the whole bag."],
  ["Real size", "What you see is exactly how big it is."],
];

function readProductId(value: string | undefined) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** `/ar/:productID`, or the first product that has a 3D model for plain `/ar`. */
function useArProductId() {
  const { productID } = useParams();
  const fromUrl = readProductId(productID);
  const [fallback, setFallback] = useState<{ id: number | null; done: boolean }>({ id: null, done: false });

  useEffect(() => {
    if (productID !== undefined || fallback.done) return;
    let ignore = false;
    fetchFirstArProductId().then(({ data }) => {
      if (!ignore) setFallback({ id: data?.id ?? null, done: true });
    });
    return () => {
      ignore = true;
    };
  }, [productID, fallback.done]);

  if (productID !== undefined) return { id: fromUrl, waiting: false };
  return { id: fallback.id, waiting: !fallback.done };
}

export default function ARPage() {
  const { id, waiting } = useArProductId();
  const { Product, Loading, NotFound, Error } = useProductDetails(id);
  const [size, setSize] = useState<ModelSize | null>(null);
  const model = Product?.model_url
    ? { name: Product.name, modelUrl: Product.model_url, iosModelUrl: Product.model_ios_url }
    : null;
  const { overlay: overlayRef, ...ar } = useArLauncher(model);
  const bag = useShoppingBag();

  useDocumentTitle(Product ? `${Product.name} in your room` : "View in your room");

  const loading = waiting || Loading;
  const missing = !loading && !Error && (NotFound || (Product !== null && !Product.model_url));
  const pageUrl = typeof window === "undefined" ? "" : window.location.href.split("#")[0];
  const sizeStats: [string, number | undefined][] = [
    ["Width", size?.width],
    ["Height", size?.height],
    ["Depth", size?.depth],
  ];

  const arButtonLabel = ar.Method === "none" ? "📷 View in your room (on a phone)" : "📷 View in your room";

  return (
    <div className="shop ar-page" aria-busy={loading}>
      <div className="shop__canvas ar-page__canvas" style={{ height: u(CANVAS_HEIGHT) }}>
        <div className="ar-page__shapes" aria-hidden="true">
          <Stripes dx={0} top={1469} height={1203} />
          <div className="shop-band" style={box(-16, 61, 0, 1779, 1640)} />
          <Waves left={[-39, 1676]} right={[1259, 1676]} tone="pink" />
          <Waves left={[-60, 2644]} right={[1238, 2644]} tone="pink" />
        </div>

        <header className="ar-heading">
          <p className="ar-heading__kicker" style={box(0, 172, 0, 1728)}>
            See it in
          </p>
          <h1 className="ar-heading__title" style={box(0, 192, 0, 1728)}>
            Your Room
          </h1>
          <p className="ar-heading__subtitle" style={box(0, 402, 0, 1728)}>
            Spin the bag in 3D, then place it on your table at its real size.
          </p>
        </header>

        <nav className="ar-breadcrumb" style={box(222, 474)} aria-label="Breadcrumb">
          <Link to="/shop">Shop</Link>
          {Product?.category && (
            <>
              <span aria-hidden="true">›</span>
              <Link to={`/shop?category=${Product.category.id}`}>{Product.category.name}</Link>
            </>
          )}
          {Product && (
            <>
              <span aria-hidden="true">›</span>
              <Link to={`/product/${Product.id}`}>{Product.name}</Link>
            </>
          )}
          <span aria-hidden="true">›</span>
          <span aria-current="page">View in AR</span>
        </nav>

        {/* 3D viewer */}
        <div className="ar-card ar-card--viewer" style={{ ...box(222, 530, 0, 800, 760), borderRadius: u(40) }}>
          {model && Product ? (
            <ModelViewer
              src={model.modelUrl}
              iosSrc={model.iosModelUrl}
              poster={Product.images[0]}
              alt={`3D model of ${Product.name}`}
              onSize={setSize}
            />
          ) : (
            <div className="ar-viewer ar-viewer--empty">
              {loading && <span className="ar-viewer__shimmer" />}
              {missing && (
                <div className="ar-missing">
                  <h2>No 3D model yet</h2>
                  <p>This product can't be viewed in AR yet.</p>
                  <Link to={Product ? `/product/${Product.id}` : "/shop"}>{Product ? "Back to the product" : "Go to the shop"}</Link>
                </div>
              )}
              {Error && <p className="ar-viewer__error">{Error}</p>}
            </div>
          )}
        </div>

        {/* Product, real size and the AR buttons */}
        <div className="ar-side" style={box(1062, 530, 0, 444)}>
          <p className="ar-side__category">{Product?.category?.name ?? " "}</p>
          <h2 className="ar-side__name">{Product?.name ?? (loading ? "Loading…" : "")}</h2>
          <p className="ar-side__price">{Product ? formatPrice(Product.price) : " "}</p>

          <div className="ar-size">
            <p className="ar-size__label">Real size in your room</p>
            <dl className="ar-size__stats">
              {sizeStats.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value === undefined ? "–" : `${value} cm`}</dd>
                </div>
              ))}
            </dl>
            <p className="ar-size__note">The bag appears at its true size, handles included.</p>
          </div>

          <button type="button" className="ar-main-button" onClick={ar.start} disabled={!model || ar.Method === null || ar.Active}>
            {ar.Method === null && model ? "Checking your device…" : arButtonLabel}
          </button>
          {ar.Message && (
            <p className="ar-message" role="alert">
              {ar.Message}
            </p>
          )}
          {ar.Method === "webxr" && ar.sceneViewerHref && (
            <a className="ar-alt-link" href={ar.sceneViewerHref}>
              Not working? Open Google's AR app
            </a>
          )}

          <div className="ar-side__actions">
            <button
              type="button"
              className="ar-outline-button"
              disabled={!Product || Product.price === null}
              onClick={() => Product && void bag.addToCart(Product.id, 1, Product.name)}
            >
              {Product && bag.inCart(Product.id) ? "Add another to cart" : "Add to cart"}
            </button>
            <Link className="ar-outline-button" to={Product ? `/product/${Product.id}` : "/shop"}>
              Product details
            </Link>
          </div>

          <div className="ar-qr">
            <QrCode text={pageUrl} />
            <div>
              <p className="ar-qr__title">On a laptop?</p>
              <p className="ar-qr__text">Scan this code with your phone to see the bag in your room.</p>
            </div>
          </div>
        </div>

        {/* How it works */}
        <section className="ar-how" aria-labelledby="ar-how-title">
          <h2 id="ar-how-title" className="ar-how__title" style={box(0, 1322, 0, 1728)}>
            How it works
          </h2>
          <ol className="ar-steps">
            {STEPS.map(([title, text], index) => (
              <li key={title} className="ar-step" style={{ ...box(222 + index * 437, 1420, 0, 410, 190), borderRadius: u(30) }}>
                <span className="ar-step__number">{index + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <p className="ar-how__devices" style={box(0, 1630, 0, 1728)}>
            Works on Android phones with Chrome and iPhones with Safari.
          </p>
        </section>

        {/* Tips */}
        <section className="ar-tips" style={{ ...box(226, 1800, 0, 1276, 640), borderRadius: u(140) }} aria-labelledby="ar-tips-title">
          <h2 id="ar-tips-title" className="ar-tips__title" style={box(110, 80)}>
            Tips for a perfect view
          </h2>
          <ul className="ar-tips__list" style={box(110, 190)}>
            {TIPS.map(([title, text]) => (
              <li key={title}>
                <span>
                  <strong>{title}</strong> — {text}
                </span>
              </li>
            ))}
          </ul>
          <button type="button" className="ar-tips__button" style={box(110, 450)} onClick={ar.start} disabled={!model || ar.Method === null || ar.Active}>
            📷 View in your room
          </button>
          {Product?.images[0] && (
            <img className="ar-tips__art" style={{ ...box(760, 100, 3, 440, 440), borderRadius: u(60) }} src={Product.images[0]} alt="" />
          )}
        </section>
      </div>

      {/* Shown over the camera while AR runs in Chrome. */}
      <div ref={overlayRef} className={`ar-overlay${ar.Active ? " ar-overlay--on" : ""}`} aria-hidden={!ar.Active}>
        <p className="ar-overlay__hint" aria-live="polite">
          {ar.Hint}
        </p>
        <div className="ar-overlay__buttons">
          <button type="button" onClick={ar.rotate}>
            ↻ Turn
          </button>
          <button type="button" className="ar-overlay__close" onClick={ar.stop}>
            ✕ Close
          </button>
        </div>
      </div>
    </div>
  );
}
