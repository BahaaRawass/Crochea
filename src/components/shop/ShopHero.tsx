import { u } from "../home/layout";
import { box } from "./place";

const features = [
  { icon: "/images/shop/icon-tshirt.svg", iconAt: [1260.57, 475, 34.29, 34.29], label: "Premium Quality", textAt: [1242, 512.86, 72.14] },
  { icon: "/images/shop/icon-leaf.svg", iconAt: [1344.14, 475, 32.86, 26.43], label: "Sustainable\nFashion", textAt: [1321.29, 512.86, 79.29] },
  { icon: "/images/shop/icon-sketch.svg", iconAt: [1429.86, 475, 34.29, 34.29], label: "Limited Edition", textAt: [1407.71, 512.86, 79.29] },
];

const avatars = [
  { src: "/images/shop/avatar-1.webp", x: 253, width: 74 },
  { src: "/images/shop/avatar-2.webp", x: 302, width: 75 },
  { src: "/images/shop/avatar-3.webp", x: 349, width: 74 },
];

/** "Define your STYLE" hero of the Shop page ("All" view). */
export default function ShopHero() {
  return (
    <section className="shop-hero" aria-labelledby="shop-hero-title">
      <h1 id="shop-hero-title" className="shop-hero__heading">
        <span className="shop-hero__define" style={{ ...box(680, 175, 0, 368, 40), fontSize: u(50) }}>
          Define Your
        </span>
        <span className="shop-hero__style" style={{ ...box(415, 224, 0, 1137, 150), fontSize: u(165), lineHeight: u(170) }}>
          STYLE
        </span>
      </h1>

      <div className="shop-hero__panel" style={{ ...box(120, 425, 0, 1488, 694.24), borderRadius: u(140) }} />
      <p className="shop-hero__title" style={{ ...box(218, 458, 0, 544, 344), fontSize: u(80) }}>
        Where Comfort <br />
        Meets Confidence
      </p>
      <img className="shop-abs" style={box(587.187, 394.49, 0, 618, 728)} src="/images/shop/hero-blob-large.svg" alt="" />
      <img className="shop-abs" style={box(894.486, 889.506, 0, 298, 225)} src="/images/shop/hero-blob-small.svg" alt="" />
      <p className="shop-hero__subtitle" style={{ ...box(225, 813, 0, 388, 67), fontSize: u(25) }}>
        Elevate your everyday look with pieces that speaks you.
      </p>
      <h2 className="shop-hero__featured" style={{ ...box(1245, 630, 0, 265), fontSize: u(35) }}>
        Featured look
      </h2>

      <div className="shop-hero__loved" style={{ ...box(226, 922, 0, 395, 145), borderRadius: u(26) }} />
      {avatars.map((avatar) => (
        <img key={avatar.src} className="shop-abs" style={box(avatar.x, 957, 0, avatar.width, 73)} src={avatar.src} alt="" />
      ))}
      <p className="shop-hero__loved-text" style={{ ...box(437, 970, 0, 177, 50), fontSize: u(24) }}>
        Loved by 20K+ Trendstters
      </p>
      <img className="shop-abs" style={box(575.261, 1025.77, 0, 27, 25)} src="/images/shop/hero-heart.svg" alt="" />

      <ul className="shop-hero__features">
        {features.map((feature) => (
          <li key={feature.label}>
            <img
              className="shop-abs"
              style={box(feature.iconAt[0], feature.iconAt[1], 0, feature.iconAt[2], feature.iconAt[3])}
              src={feature.icon}
              alt=""
            />
            <span className="shop-hero__feature" style={{ ...box(feature.textAt[0], feature.textAt[1], 0, feature.textAt[2]), fontSize: u(14.2857) }}>
              {feature.label}
            </span>
          </li>
        ))}
      </ul>

      <img className="shop-abs" style={box(625.08, 289, 0, 489.67, 830.24)} src="/images/shop/hero-model.webp" alt="Model wearing a pink crochet beanie and granny-square cardigan" />
      <img className="shop-abs" style={box(623, 289, 0, 489.67, 305)} src="/images/shop/hero-model-top.webp" alt="" />
    </section>
  );
}

/** The arrow beside the featured card. */
export function FeaturedArrow() {
  return <img className="shop-abs z-10" style={box(1483, 842, 0, 48, 48)} src="/images/shop/icon-right-circle.svg" alt="" />;
}
