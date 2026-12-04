import { Link, NavLink } from "react-router-dom";
import { HeartIcon, ShoppingCartIcon } from "lucide-react";

const navigation = [
  { to: "/", label: "Home" },
  { to: "/customize", label: "Customization" },
  { to: "/shop", label: "Shop" },
  { to: "/contact", label: "Contact Us" },
  { to: "/about", label: "About Us" },
];

export default function Header() {
  return (
    <header className="crochea-header">
      <div className="crochea-header__bar">
        <Link
          className="crochea-header__brand"
          to="/"
          aria-label="Crochea home"
        >
          <img
            src="/images/logo.svg"
            width="292"
            height="46"
            alt="Crochea logo"
          />
        </Link>

        <nav className="crochea-header__nav" aria-label="Main navigation">
          {navigation.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === "/"}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="crochea-header__actions">
          <NavLink to="/wishlist" aria-label="Wishlist">
            <HeartIcon size={30} />
          </NavLink>
          <NavLink to="/cart" aria-label="Shopping cart">
            <ShoppingCartIcon size={30} />
          </NavLink>
        </div>
      </div>
    </header>
  );
}
