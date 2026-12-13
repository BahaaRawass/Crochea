import { Fragment } from "react";
import { Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { box, centredBox, px, text } from "../utils/figmaLayout";
import "../styles/figma-page.css";
import "./About.css";

/*
 * About Us page — built from the "About Us" frame in the Crochea Figma file.
 * Positions are Figma pixels (see src/utils/figmaLayout.ts).
 */

// The light-pink vertical stripes behind the "Our Story" card.
const stripeLefts = [1, 166, 331, 496, 661, 826, 991, 1156, 1321, 1486, 1651];

// The three tilted photos at the top: a grey card behind, the photo on top.
const heroPhotos = [
  {
    src: "/images/about/about-bag.webp",
    alt: "Granny-square crochet bag with daisies",
    card: { x: 1122.07, y: 363.71, w: 366.25, h: 354.91, rotate: 15.69 },
    photo: { left: 909.7, top: 153.73, w: 425.55, h: 417.03 },
  },
  {
    src: "/images/about/about-hat.webp",
    alt: "Woman wearing a colourful crochet bucket hat",
    card: { x: 1421.85, y: 376.77, w: 373.71, h: 361, rotate: 10.59 },
    photo: { left: 1216.16, top: 174.96, w: 411.74, h: 401.7 },
  },
  {
    src: "/images/about/about-sweater.webp",
    alt: "Blue crochet sweater with teddy bears, hearts and stars",
    card: { x: 772.85, y: 364.77, w: 373.71, h: 361, rotate: -13.75 },
    photo: { left: 559.59, top: 155.41, w: 426.05, h: 416.84 },
  },
];

export default function About() {
  useDocumentTitle("About Us");

  return (
    <div className="figma-page about">
      <div className="figma-canvas about__canvas">
        {/* Backgrounds */}
        <div className="about__hero-bg" style={box(0, 0, 1728, 660)} />
        {stripeLefts.map((left) => (
          <div key={left} className="about__stripe" style={box(left, 512, 98, 789)} />
        ))}
        <img className="figma-wave" style={box(-57, 1278, 2080)} src="/images/about/wave-band.svg" alt="" />
        <img className="figma-wave" style={box(-166, 629, 2080)} src="/images/about/wave-band.svg" alt="" />

        {/* Hero: title, slogan, button */}
        <h1 className="figma-title about__white" style={box(120, 187.08)}>
          About Us
        </h1>
        <p className="about__slogan" style={text(120, 309, 40, 363)}>
          Stitched with love, made to last.
        </p>
        <a
          className="figma-pill"
          href="#our-story"
          style={{ ...box(120, 437, 228, 59), fontSize: px(23.84) }}
        >
          Read Our Story
        </a>
        <Link
          className="figma-pill about__library-link"
          to="/library"
          style={{ ...box(120, 514, 228, 59), fontSize: px(23.84) }}
        >
          Explore Library
        </Link>

        {/* Hero: tilted photos (order matters: later ones sit on top) */}
        {heroPhotos.map(({ src, alt, card, photo }) => (
          <Fragment key={src}>
            <div
              className="about__photo-card"
              style={centredBox(card.x, card.y, card.w, card.h, card.rotate)}
            />
            <img
              className="about__photo"
              style={box(photo.left, photo.top, photo.w, photo.h)}
              src={src}
              alt={alt}
            />
          </Fragment>
        ))}

        {/* Our Story card */}
        <section aria-labelledby="our-story-title">
          <div id="our-story" className="about__story-card" style={box(226, 726, 1276, 505)} />
          <div
            className="about__doll-card"
            style={centredBox(429.4, 966.3, 293.74, 299.93, -3.36)}
          />
          <img
            style={box(286.83, 823.5, 286.59, 358.45)}
            src="/images/about/about-doll.webp"
            alt="Crochet doll in a flowered dress and headscarf"
          />
          <h2 id="our-story-title" className="figma-title about__white" style={box(602, 766)}>
            Our Story
          </h2>
          <p className="about__subtitle" style={text(603, 879, 40, 470)}>
            A little corner of
            <br />
            handmade happiness
          </p>
          <p className="about__white" style={text(603, 980, 25, 848)}>
            Crocheaa began with a simple love for yarn, color, and handmade
            things. What started as a few loops and creative ideas grew into a
            little world filled with playful textures, bright colors, and
            pieces made with heart.
          </p>
        </section>

        {/* Vision and Mission */}
        <section aria-labelledby="our-vision-title">
          <div className="about__value-card" style={box(121, 1388, 733, 505)} />
          <h2 id="our-vision-title" className="figma-title about__pink" style={box(315, 1484)}>
            Our Vision
          </h2>
          <p className="about__value-text" style={text(176, 1613, 25, 640)}>
            To become a unique crochet fashion brand that inspires creativity,
            celebrates individuality, and brings handmade fashion into everyday
            life through timeless and meaningful designs.
          </p>
        </section>

        <section aria-labelledby="our-mission-title">
          <div className="about__value-card" style={box(875, 1388, 733, 505)} />
          <h2 id="our-mission-title" className="figma-title about__pink" style={box(1041, 1484)}>
            Our Mission
          </h2>
          <p className="about__value-text" style={text(919, 1613, 25, 645)}>
            To create high-quality, sustainable, and handmade crochet pieces
            that combine comfort, style, and confidence, allowing everyone to
            express their personality through unique designs made with love,
            loop by loop.
          </p>
        </section>

        {/* Wave just above the footer */}
        <img className="figma-wave" style={box(-63, 1974, 2080)} src="/images/about/wave-band.svg" alt="" />
      </div>
    </div>
  );
}
