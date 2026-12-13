import { Link } from "react-router-dom";
import { onPage, u } from "./layout";

export default function HomeHero() {
  return (
    <section className="home-hero" aria-labelledby="home-hero-title">
      <div className="home-hero__panel" style={onPage(123, 288.18, 1485, 638.723)} />

      <img
        className="home-abs"
        style={onPage(954, 312, 390, 512)}
        src="/images/home/hero-arc-inner.svg"
        alt=""
      />
      <img
        className="home-abs"
        style={onPage(927.59, 357.49, 283.895, 503.436)}
        src="/images/home/hero-arc-middle.svg"
        alt=""
      />
      <img
        className="home-abs"
        style={onPage(859.16, 290.67, 355.629, 630.402)}
        src="/images/home/hero-arc-outer.svg"
        alt=""
      />
      <img
        className="home-abs home-hero__photo"
        style={onPage(946.08, 145.06, 575.77, 781.81)}
        src="/images/home/hero-hoodie.webp"
        alt="Smiling woman wearing a chunky cream crochet hoodie"
      />

      <h1 id="home-hero-title" className="home-hero__title">
        <span className="home-hero__line" style={onPage(224, 217, 635)}>
          Little Loops
        </span>
        <span
          className="home-hero__line home-hero__line--second"
          style={onPage(223.96, 333.32, 629.695)}
        >
          Big Feelings
        </span>
      </h1>
      <p className="home-hero__tagline" style={onPage(224, 677, 704)}>
        “MADE WITH LOVE, LOOP BY LOOP”
      </p>
      <Link
        to="/shop"
        className="home-hero__cta"
        style={{ ...onPage(223.96, 744.82, 163.76, 51.714), fontSize: u(19.7) }}
      >
        Shop Now
      </Link>
      <Link
        to="/library"
        className="home-hero__cta home-hero__cta--outline"
        style={{ ...onPage(405.72, 744.82, 205, 51.714), fontSize: u(19.7) }}
      >
        Explore Library
      </Link>
    </section>
  );
}
