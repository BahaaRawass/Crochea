import { Link, useNavigate } from "react-router-dom";
import type { FeaturedProduct, HomeCategoryTile } from "../../types/home";
import { HeartButton, PlusButton, SeeMoreLink } from "./HomeParts";
import {
  at,
  centredAt,
  centredOnPage,
  formatPrice,
  onPage,
  u,
} from "./layout";

const productLink = (id: number) => `/product/${id}`;

/* ---------------------------------------------------------------- Best Seller */

// Card centre (page coordinates) and tilt of each Best Seller slot.
const bestSellerSlots = [
  { x: 395.83, y: 1478.92, rotate: -3.76 },
  { x: 716.0, y: 1474.95, rotate: 2.03 },
  { x: 1027.64, y: 1468.37, rotate: -4.24 },
  { x: 1339.2, y: 1463.33, rotate: 2.03 },
];

export function BestSellers({ items }: { items: FeaturedProduct[] }) {
  return (
    <section aria-labelledby="home-best-seller-title">
      <div className="home-panel" style={{ ...onPage(181, 1108, 1367, 683), borderRadius: u(140) }} />
      <img
        className="home-abs"
        style={onPage(463, 1078, 834, 59.33)}
        src="/images/home/scallops-white.svg"
        alt=""
      />
      <h2 id="home-best-seller-title" className="home-title" style={onPage(631, 1154)}>
        Best Seller Items
      </h2>

      {items.slice(0, bestSellerSlots.length).map(({ position, product }, index) => {
        const slot = bestSellerSlots[index];
        return (
          <article
            key={position}
            className="home-best-card"
            style={centredOnPage(slot.x, slot.y, 282.894, 386.889, slot.rotate)}
          >
            <Link to={productLink(product.id)} className="home-best-card__link">
              <span className="home-best-card__photo" style={at(9.4, 8.89, 263.761, 302.711)}>
                <img src={product.images[0]} alt="" />
              </span>
              <span className="home-best-card__name" style={{ ...centredAt(143, 344, 260, 30), fontSize: u(18.45) }}>
                {product.name}
              </span>
              <span className="home-best-card__price" style={{ ...centredAt(141.5, 368, 120, 24), fontSize: u(15.534) }}>
                {formatPrice(product.price)}
              </span>
            </Link>
            <HeartButton productName={product.name} productId={product.id} size={25.283} style={centredAt(244.28, 35.88, 25.283, 25.283)} />
            <PlusButton
              label={`Add ${product.name} to cart`}
              productId={product.id}
              outer={[47.832, 48.516]}
              inner={[34.849, 35.533]}
              fontSize={30.097}
              style={centredAt(141.3, 307.84, 47.832, 48.516)}
            />
          </article>
        );
      })}

      <SeeMoreLink to="/shop" outlined style={onPage(738, 1702, 252, 48.427)} />
    </section>
  );
}

/* ------------------------------------------------------------------ New Items */

// Card centre, tilt, and the hand-placed name centre of each New Items slot.
const newItemSlots = [
  { x: 344.21, y: 2174.62, rotate: -2.2, nameX: 162.19, nameY: 321.76 },
  { x: 679.88, y: 2175.66, rotate: 1.89, nameX: 154.17, nameY: 321.11 },
  { x: 1015.55, y: 2175.66, rotate: -1.03, nameX: 156.56, nameY: 323.21 },
  { x: 1364.36, y: 2175.82, rotate: 4.68, nameX: 159.89, nameY: 320.12 },
];

export function NewItems({ items }: { items: FeaturedProduct[] }) {
  return (
    <section aria-labelledby="home-new-items-title">
      <img
        className="home-abs"
        style={onPage(-57.02, 1833.1, 1876.48, 644.313)}
        src="/images/home/wave-new-items.svg"
        alt=""
      />
      <h2 id="home-new-items-title" className="home-title" style={onPage(724, 1877)}>
        New Items
      </h2>

      {items.slice(0, newItemSlots.length).map(({ position, product }, index) => {
        const slot = newItemSlots[index];
        return (
          <article
            key={position}
            className="home-new-card"
            style={centredOnPage(slot.x, slot.y, 304.603, 353.238, slot.rotate)}
          >
            <Link to={productLink(product.id)} className="home-new-card__link">
              <img
                className="home-new-card__photo"
                style={at(7.68, 6.82, 289.245, 279.007)}
                src={product.images[0]}
                alt=""
              />
              <span
                className="home-new-card__name"
                style={{ ...centredAt(slot.nameX, slot.nameY, 280, 36, 0.21), fontSize: u(23.037) }}
              >
                {product.name}
              </span>
            </Link>
            <PlusButton
              label={`Add ${product.name} to cart`}
              productId={product.id}
              outer={[60.579, 60.579]}
              inner={[44.368, 44.368]}
              fontSize={37.581}
              style={centredAt(152.6, 281.44, 60.579, 60.579, -0.57)}
            />
            <HeartButton productName={product.name} productId={product.id} size={31.57} style={centredAt(265.48, 39.37, 31.57, 31.57, -0.67)} />
          </article>
        );
      })}

      <SeeMoreLink to="/shop" style={onPage(738.0, 2385, 251.593, 48.349)} />
    </section>
  );
}

/* ----------------------------------------------------------- Shop by Category */

// Card top-left of each tile, and where its title starts (titles are hand-placed).
const categorySlots = [
  { x: 226, y: 2632.09, titleX: 121.75, titleY: 314.5 },
  { x: 550.78, y: 2629.51, titleX: 81.47, titleY: 316.22 },
  { x: 873.85, y: 2629.51, titleX: 81.47, titleY: 315.36 },
  { x: 1196.07, y: 2629.51, titleX: 71.18, titleY: 317.08 },
];

const tileLink = (tile: HomeCategoryTile) =>
  tile.link ?? (tile.category_id ? `/shop?category=${tile.category_id}` : "/shop");

export function ShopByCategory({ tiles }: { tiles: HomeCategoryTile[] }) {
  const navigate = useNavigate();
  return (
    <section aria-labelledby="home-categories-title">
      <h2
        id="home-categories-title"
        className="home-title home-title--pink"
        style={onPage(626, 2494)}
      >
        Shop by Category
      </h2>

      {tiles.slice(0, categorySlots.length).map((tile, index) => {
        const slot = categorySlots[index];
        return (
          <article key={tile.id} className="home-category" style={onPage(slot.x, slot.y, 305.932, 365.935)}>
            <Link to={tileLink(tile)} className="home-category__link">
              <img
                className="home-category__photo"
                style={at(7.71, 6.85, 290.506, 280.223)}
                src={tile.image}
                alt=""
              />
              <span
                className="home-category__title"
                style={{ ...at(slot.titleX, slot.titleY, 240, 30.172), fontSize: u(25.137), transform: "rotate(0.21deg)" }}
              >
                {tile.title}
              </span>
            </Link>
            <PlusButton
              label={`Browse ${tile.title}`}
              onClick={() => navigate(tileLink(tile))}
              outer={[60.844, 60.844]}
              inner={[44.561, 44.561]}
              fontSize={37.745}
              style={centredAt(153.27, 282.67, 60.844, 60.844, -0.58)}
            />
            <HeartButton productName={tile.title} size={31.707} style={centredAt(266.64, 39.54, 31.707, 31.707, -0.67)} />
          </article>
        );
      })}
    </section>
  );
}

/* -------------------------------------------------------------- Bags Arrivals */

// Pink card, name pill and text offsets of each Bags Arrivals slot (page coordinates).
const bagSlots = [
  { cardX: 190.89, cardY: 3974.27, pillX: 210, pillY: 4467.02, nameX: 35.3, priceX: 95.09 },
  { cardX: 539.7, cardY: 3977.44, pillX: 555.53, pillY: 4465.02, nameX: 46.3, priceX: 92.09 },
  { cardX: 886.89, cardY: 3974, pillX: 912.44, pillY: 4465.02, nameX: 44.3, priceX: 92.09 },
  { cardX: 1240.89, cardY: 3974, pillX: 1264.71, pillY: 4465.02, nameX: 36.3, priceX: 92.09 },
];

export function BagsArrivals({ items }: { items: FeaturedProduct[] }) {
  const shown = items.slice(0, bagSlots.length);

  return (
    <section aria-labelledby="home-bags-title">
      <h2
        id="home-bags-title"
        className="home-title home-title--pink"
        style={onPage(658.89, 3841)}
      >
        Bags Arrivals
      </h2>

      {shown.map(({ position, product }, index) => {
        const slot = bagSlots[index];
        return (
          <article key={position} className="home-bag">
            <div className="home-bag__pill" style={onPage(slot.pillX, slot.pillY, 232.889, 75.891)} />
            <div className="home-bag__card" style={onPage(slot.cardX, slot.cardY, 270.083, 278.003)} />
            <Link to={productLink(product.id)} className="home-bag__link">
              <img
                className="home-abs"
                style={onPage(slot.cardX + 135.04 - 150, 3974, 300, 513)}
                src={product.images[0]}
                alt=""
              />
              <span
                className="home-bag__name"
                style={{ ...onPage(slot.pillX + slot.nameX, slot.pillY + 22.39), fontSize: u(26.081) }}
              >
                {product.name}
              </span>
              <span
                className="home-bag__price"
                style={{ ...onPage(slot.pillX + slot.priceX, slot.pillY + 50.19), fontSize: u(20.213) }}
              >
                {formatPrice(product.price)}
              </span>
            </Link>
            <PlusButton
              label={`Add ${product.name} to cart`}
              productId={product.id}
              outer={[61.972, 64.606]}
              inner={[45.388, 47.317]}
              fontSize={38.445}
              style={centredOnPage(slot.pillX + 112.3, slot.pillY - 5.62, 61.972, 64.606, 1.22)}
            />
          </article>
        );
      })}
    </section>
  );
}
