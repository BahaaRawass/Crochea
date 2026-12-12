import { Link } from "react-router-dom";
import type { Review } from "../../types/home";
import { Stars } from "./HomeParts";
import { at, centredAt, centredOnPage, onPage, u } from "./layout";

/* ------------------------------------------- Studio (AI, Customize, AR) */

type FeatureCard = {
  title: string;
  text: string;
  action: string;
  to: string;
  x: number;
  y: number;
  rotate: number;
  titleAt: [number, number, number];
  icon: { src: string; x: number; y: number; width: number; height: number }[];
  buttonAt: [number, number, number];
  textRotate: number;
};

// Text spelling follows the Figma design.
const featureCards: FeatureCard[] = [
  {
    title: "Creative Design Studio",
    text: "Describe a crochet idea and see it take shape.",
    action: "Start designing",
    to: "/creative design",
    x: 441.88,
    y: 3470.08,
    rotate: -3.24,
    titleAt: [62.94, 37.95, -0.43],
    textRotate: -0.43,
    icon: [
      { src: "/images/home/sparkle-large.svg", x: 46.27, y: 54.33, width: 16.246, height: 16.246 },
      { src: "/images/home/sparkle-small.svg", x: 54.37, y: 47.17, width: 9.026, height: 9.026 },
    ],
    buttonAt: [193.34, 141.41, -0.26],
  },
  {
    title: "Customization",
    text: "Choose your color ,size, type of yarn and details",
    action: "Customize now",
    to: "/build-crochet",
    x: 1268.7,
    y: 3412.87,
    rotate: -0.32,
    titleAt: [66.16, 34.75, 0],
    textRotate: 0,
    icon: [{ src: "/images/home/icon-palette.svg", x: 48.99, y: 47.21, width: 19.797, height: 19.858 }],
    buttonAt: [190.49, 141.2, 0],
  },
  {
    title: "See it in your space",
    text: "Use your camera to see the product in your spaces",
    action: "Try AR",
    to: "/ar",
    x: 1189.49,
    y: 3673.83,
    rotate: 2.69,
    titleAt: [71.0, 35.0, 0],
    textRotate: 0,
    icon: [{ src: "/images/home/icon-camera.svg", x: 50.98, y: 47.51, width: 19.856, height: 17.149 }],
    buttonAt: [190.16, 141.2, 0],
  },
];

export function StudioFeatures() {
  return (
    <section aria-labelledby="home-studio-title">
      <div className="home-panel" style={{ ...onPage(193, 3148, 1343, 671), borderRadius: u(126.358) }} />
      <img
        className="home-abs"
        style={onPage(240, 3148, 995, 670)}
        src="/images/home/custom-tote.webp"
        alt="Hands holding a burgundy crochet tote bag with a white goose"
      />
      <h2 id="home-studio-title" className="home-title" style={{ ...onPage(193, 3205.35, 1343), textAlign: "center" }}>
        <Link to="/studio" style={{ position: "static" }}>Our Studio</Link>
      </h2>
      <img
        className="home-abs"
        style={onPage(237, 3461, 906, 358)}
        src="/images/home/custom-tote-bottom.webp"
        alt=""
      />
      <img
        className="home-abs"
        style={onPage(726.41, 3322.68, 213.003, 155.239)}
        src="/images/home/custom-tote-goose.webp"
        alt=""
      />
      <img
        className="home-abs"
        style={onPage(447, 3116, 834, 59.33)}
        src="/images/home/scallops-pink.svg"
        alt=""
      />

      {featureCards.map((card) => (
        <article
          key={card.title}
          className="home-feature"
          style={centredOnPage(card.x, card.y, 390.33, 193.58, card.rotate)}
        >
          <div className="home-feature__inner" style={centredAt(195.17, 95.74, 342.728, 147.49)} />
          {card.icon.map((icon) => (
            <img
              key={icon.src}
              className="home-abs"
              style={centredAt(icon.x, icon.y, icon.width, icon.height)}
              src={icon.src}
              alt=""
            />
          ))}
          <h3
            className="home-feature__title"
            style={{
              ...at(card.titleAt[0], card.titleAt[1], 290.1),
              fontSize: u(21.661),
              transform: card.titleAt[2] ? `rotate(${card.titleAt[2]}deg)` : undefined,
            }}
          >
            {card.title}
          </h3>
          <p
            className="home-feature__text"
            style={{
              ...at(39, 68, 290.1, 41.993),
              fontSize: u(18.051),
              transform: card.textRotate ? `rotate(${card.textRotate}deg)` : undefined,
            }}
          >
            {card.text}
          </p>
          <Link
            to={card.to}
            className="home-feature__button"
            style={{
              ...centredAt(card.buttonAt[0], card.buttonAt[1], 174.324, 36.672, card.buttonAt[2]),
              fontSize: u(18.051),
            }}
          >
            {card.action}
          </Link>
        </article>
      ))}
    </section>
  );
}

/* --------------------------------------------------------------------- Reviews */

// Top-left corner of each review card.
const reviewSlots = [
  { x: 120.0, y: 4773.98 },
  { x: 623.37, y: 4771.5 },
  { x: 1126.74, y: 4771.5 },
];

export function Reviews({ reviews }: { reviews: Review[] }) {
  return (
    <section aria-labelledby="home-reviews-title">
      <img
        className="home-abs"
        style={onPage(-153.96, 4596.9, 2079.95, 47.5517)}
        src="/images/home/wave-reviews.svg"
        alt=""
      />
      <img
        className="home-abs"
        style={onPage(-169.0, 5028.2, 2079.95, 47.5517)}
        src="/images/home/wave-reviews.svg"
        alt=""
      />
      <div className="home-reviews__band" style={onPage(-45, 4617, 1789, 437)} />
      <h2 id="home-reviews-title" className="home-title" style={onPage(748, 4668)}>
        Reviews
      </h2>

      {reviews.slice(0, reviewSlots.length).map((review, index) => {
        const slot = reviewSlots[index];
        return (
          <figure key={review.id} className="home-review" style={onPage(slot.x, slot.y, 481.055, 181.015)}>
            <span className="home-review__circle" style={centredAt(70.1, 91.13, 85.548, 85.548)} />
            {review.avatar && (
              <img className="home-abs" style={at(0.1, -33.87, 140, 170)} src={review.avatar} alt="" />
            )}
            <figcaption className="home-review__name" style={{ ...at(138.86, 19.84), fontSize: u(24.797) }}>
              {review.reviewer_name}
            </figcaption>
            <Stars rating={review.rating} style={at(138.86, 60.75, 154.979, 29.756)} />
            <blockquote className="home-review__quote">
              <p style={{ ...at(138.86, 96.71), fontSize: u(22.327) }}>“{review.headline}”</p>
              {review.body && (
                <p style={{ ...at(138.86, 131.43), fontSize: u(22.327) }}>{review.body}</p>
              )}
            </blockquote>
          </figure>
        );
      })}
    </section>
  );
}

/* --------------------------------------------------- Stripes and wave edges */

const STRIPE_LEFTS = [-10, 155, 320, 485, 650, 815, 980, 1145, 1310, 1475, 1640];

export function StripedBackdrop() {
  return (
    <div aria-hidden="true">
      {STRIPE_LEFTS.map((left) => (
        <div key={left} className="home-stripe" style={onPage(left, 1005.36, 98, 2042.666)} />
      ))}
      <img
        className="home-abs"
        style={onPage(-33.0, 984.46, 2079.95, 47.5536)}
        src="/images/home/wave-stripes-top.svg"
        alt=""
      />
      <img
        className="home-abs"
        style={onPage(-105.06, 3031.1, 2079.95, 47.5517)}
        src="/images/home/wave-stripes-bottom.svg"
        alt=""
      />
    </div>
  );
}
