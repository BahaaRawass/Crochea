import { useState } from "react";
import { Link, NavLink, useMatch, useNavigate } from "react-router-dom";
import { HeartIcon, LogOut, ShoppingCartIcon, UserRound } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

const navigation = [
  { to: "/", label: "Home" },
  { to: "/studio", label: "Studio" },
  { to: "/shop", label: "Shop" },
  { to: "/contact", label: "Contact Us" },
  { to: "/about", label: "About Us" },
];

export default function Header() {
  const { Session, SignOut } = useAuth();
  const navigate = useNavigate();
  const designing = useMatch("/creative design");
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    setLogoutError("");
    try {
      if (await SignOut()) {
        navigate("/login", { replace: true });
      } else {
        setLogoutError("Couldn't sign out. Please try again.");
      }
    } catch {
      setLogoutError("Couldn't sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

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
            <NavLink key={link.to} to={link.to} end={link.to === "/"}
              className={designing && link.to === "/studio" ? "font-bold" : undefined}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="crochea-header__actions">
          {Session ? (
            <button type="button" className="crochea-header__account" onClick={handleSignOut}
              disabled={signingOut} title="Sign out">
              <LogOut aria-hidden="true" />
              <span>{signingOut ? "Signing out…" : "Sign out"}</span>
            </button>
          ) : (
            <NavLink className="crochea-header__account" to="/login" title="Log in">
              <UserRound aria-hidden="true" />
              <span>Log in</span>
            </NavLink>
          )}
          <NavLink to="/wishlist" aria-label="Wishlist">
            <HeartIcon size={30} />
          </NavLink>
          <NavLink to="/cart" aria-label="Shopping cart">
            <ShoppingCartIcon size={30} />
          </NavLink>
        </div>
      </div>
      {Session && logoutError && <p className="crochea-header__auth-error" role="alert">{logoutError}</p>}
    </header>
  );
}
