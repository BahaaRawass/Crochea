import { Send } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  const collections = [
    ["New Arrivals", "Wearable & Tops", "Home & Blanket Decor"],
    ["Accessories", "Plushies", "Hats"],
  ];

  const studioPhotos = [
    {
      src: "/images/studio-1.webp",
      alt: "Brown crochet tote with beaded handles",
    },
    { src: "/images/studio-2.webp", alt: "Cream ribbed crochet clutch" },
    { src: "/images/studio-3.webp", alt: "Two pastel crochet handbags" },
    {
      src: "/images/studio-4.webp",
      alt: "Blue and pink granny-square crochet sleeve",
    },
  ];

  const socials = ["Instagram", "TikTok", "WhatsApp"];
  const policies = ["Privacy Policy", "Terms of Craft", "Accessibility"];

  const links: Record<string, string> = {
    Instagram: "https://www.instagram.com/crocheaa_/",
    // TikTok: "https://www.tiktok.com/@crocheaa_",
    // WhatsApp: "https://wa.me/1234567890",
  };

  return (
    <footer className="crochea-footer">
      <div className="crochea-footer__inner">
        <div className="crochea-footer__columns">
          <div className="crochea-footer__intro">
            <Link to="/" aria-label="Crochea home">
              <img
                className="crochea-footer__logo"
                src="/images/logo-pink.svg"
                alt="Crochea"
              />
            </Link>
            <p className="crochea-footer__story">
              Handcrafted stitch by stitch, designed for warm, soulful living.
              We elevate traditional yarn techniques into modern heirloom
              wearables and home decor.
            </p>

            <form
              aria-labelledby="footer-newsletter"
              onSubmit={(event) => event.preventDefault()}
            >
              <div className="crochea-footer__heading-row">
                <h2 id="footer-newsletter">Join The Loop</h2>
                <p>Get 10% Off First Order</p>
              </div>
              <fieldset
                className="crochea-footer__signup"
                title="Crochea Newsletter"
              >
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  aria-label="Email address"
                  placeholder="Enter your email address.."
                />
                <button className="cursor-pointer" type="submit">
                  Subscribe <Send aria-hidden="true" />
                </button>
              </fieldset>
            </form>
          </div>

          <div className="crochea-footer__studio">
            <nav aria-labelledby="footer-collections">
              <h2 id="footer-collections">Shop Collection</h2>
              <div className="crochea-footer__collections">
                {collections.map((column) => (
                  <ul key={column[0]}>
                    {column.map((name) => (
                      <li key={name}>
                        <Link to="/shop">{name}</Link>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </nav>

            <div className="crochea-footer__heading-row crochea-footer__feed-title">
              <h2>Studio feed</h2>
              <span>@crochea studio</span>
            </div>
            <div className="crochea-footer__feed-row">
              <ul
                className="crochea-footer__photos"
                aria-label="Crochea studio photos"
              >
                {studioPhotos.map((photo, index) => (
                  <li key={photo.src}>
                    <a
                      href="https://www.instagram.com/crocheaa_/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        width="309"
                        height="213"
                        loading="lazy"
                      />
                      {index === 0 && (
                        <span
                          className="crochea-footer__photo-overlay"
                          aria-hidden="true"
                        >
                          <img src="/icons/instagram.svg" alt="" />
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
              <section className="crochea-footer__social">
                <h2>Social Channels</h2>
                <ul>
                  {socials.map((name, index) => (
                    <li key={index}>
                      <a
                        href={links[name] || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img
                          src={`/icons/${name.toLowerCase()}.svg`}
                          alt={name}
                        />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </div>

        <div className="crochea-footer__legal">
          <small>© 2026 CROCHEA Studio. All Rights Reserved.</small>
          <ul>
            {policies.map((name) => (
              <li>
                <span>{name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
