import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  Heart,
  Minus,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import QuantityInput from "../components/bag/QuantityInput";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { type CartLine, useShoppingBag } from "../hooks/useShoppingBag";

function CardDetails({
  subtotal,
  onClose,
}: {
  subtotal: number;
  onClose: () => void;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
  }, []);

  return (
    <section className="cart-payment" aria-labelledby="card-details-heading">
      <div className="cart-payment__heading">
        <h2 id="card-details-heading" tabIndex={-1} ref={title}>
          Card Details
        </h2>
        <button type="button" onClick={onClose} aria-label="Back to cart">
          <X />
        </button>
      </div>
      <p>Card type</p>
      <svg
        className="cart-payment__brands"
        viewBox="0 0 880 257"
        role="img"
        aria-label="Mastercard, Visa and RuPay"
      >
        <defs>
          {/* Tint the logos blush and cream while preserving the overlapping circles. */}
          <filter id="payment-pastels" colorInterpolationFilters="sRGB">
            <feColorMatrix values="
              0     0     0     0  1
             -0.10  0.37 -0.02  0  0.83
             -0.27  0.26  0     0  1
              0     0     0     1  0"
            />
          </filter>
        </defs>
        <image href="/icons/cart-payment-brands.webp" width="880" height="257" filter="url(#payment-pastels)" />
      </svg>
      <fieldset disabled aria-label="Card details preview">
        <label>
          Name on Card
          <input placeholder="Name" />
        </label>
        <label>
          Card Number
          <input placeholder="1111 2222 3333 4444" />
        </label>
        <div className="cart-payment__pair">
          <label>
            Expiration Date
            <input placeholder="mm/yy" />
          </label>
          <label>
            CVV
            <input placeholder="123" />
          </label>
        </div>
      </fieldset>
      <dl>
        <div>
          <dt>Subtotal</dt>
          <dd>${subtotal}</dd>
        </div>
        <div>
          <dt>Transportation</dt>
          <dd aria-label="Pending">—</dd>
        </div>
        <div>
          <dt>Total (Tax incl.)</dt>
          <dd aria-label="Pending">—</dd>
        </div>
      </dl>
      <button
        type="button"
        className="cart-payment__checkout"
        disabled
        aria-describedby="cart-payment-note"
      >
        <span>${subtotal}</span>
        <span>
          Checkout <ArrowRight aria-hidden="true" />
        </span>
      </button>
      <small id="cart-payment-note">
        Payment processing is unavailable in this preview.
      </small>
    </section>
  );
}

/** What one cart line shows, for a shop product or a custom piece. */
function describe(line: CartLine) {
  if (line.custom) {
    const { piece, color, size, yarn, elements, notes, price, image } = line.custom;
    const details = [color, size, yarn, elements.length ? elements.join(", ") : ""].filter(Boolean).join(" · ");
    return {
      name: `Custom ${piece.toLowerCase()}`,
      image,
      price,
      description: `Your own design: ${details}.${notes ? ` Notes: “${notes}”` : ""}`,
      summary: details,
      colors: [] as { name: string; hex: string }[],
      colorLabel: color,
    };
  }
  const product = line.product;
  const description = product?.description ?? "";
  const firstSentence = description.split(/(?<=\.)\s/)[0] ?? description;
  return {
    name: product?.name ?? "Product",
    image: product?.image ?? "",
    price: product?.price ?? 0,
    description,
    summary: firstSentence.length > 90 ? `${firstSentence.slice(0, 87)}…` : firstSentence,
    colors: product?.colors ?? [],
    colorLabel: product?.colors.map((colour) => colour.name).join("/") ?? "",
  };
}

export default function Cart() {
  useDocumentTitle("Cart");
  const bag = useShoppingBag();
  const { lines, ready, signedIn, updateLine, removeLine, toggleWishlist, inWishlist, clearCart } = bag;
  const [showDetails, setShowDetails] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const orderButton = useRef<HTMLButtonElement>(null);
  const items = lines.map((line) => ({ line, ...describe(line) }));
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + (item.line.selected ? item.price * item.line.quantity : 0),
    0,
  );
  const checkout = showDetails && subtotal > 0;

  return (
    <section
      className={`cart-page${checkout ? " cart-page--checkout" : ""}`}
      aria-labelledby="cart-heading"
    >
      <h1 id="cart-heading">Your Cart</h1>
      {ready && signedIn && itemCount > 0 && (
        <div className="cart-page__clear">
          {confirmClear ? (
            <>
              <span id="clear-question">
                {itemCount === 1 ? "Remove this item?" : `Remove all ${itemCount} items?`}
              </span>
              <button
                type="button"
                className="cart-page__clear-yes"
                aria-describedby="clear-question"
                onClick={() => {
                  setConfirmClear(false);
                  setShowDetails(false);
                  void clearCart();
                }}
              >
                Yes, clear it
              </button>
              <button type="button" autoFocus aria-describedby="clear-question" onClick={() => setConfirmClear(false)}>
                Keep my cart
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setConfirmClear(true)}>
              <Trash2 aria-hidden="true" /> Clear cart
            </button>
          )}
        </div>
      )}
      <div className="cart-page__body">
        {!ready ? (
          <div className="cart-page__empty" aria-busy="true">
            <p>Loading your cart…</p>
          </div>
        ) : !signedIn ? (
          <div className="cart-page__empty">
            <p>Log in to see your cart. It is saved to your account, so it follows you on every device.</p>
            <Link to="/login" state={{ from: "/cart" }}>
              Log in
            </Link>
          </div>
        ) : items.length === 0 ? (
          <div className="cart-page__empty">
            <p>Your cart is empty.</p>
            <Link to="/shop">Continue shopping</Link>
          </div>
        ) : (
          <>
            <ul className="cart-list" aria-label="Cart items">
              {items.map(({ line, name, image, price, description, summary, colors, colorLabel }) => {
                const { id, quantity, selected, productId } = line;
                const saved = productId !== null && inWishlist(productId);
                const leavesNothingSelected = selected && subtotal === price * quantity;
                return (
                  <li className="cart-line" key={id}>
                    <label className="cart-line__select">
                      <input
                        type="checkbox"
                        checked={selected}
                        aria-label={`Select ${name}`}
                        onChange={() => {
                          if (leavesNothingSelected) setShowDetails(false);
                          void updateLine(id, { selected: !selected });
                        }}
                      />
                      <Check aria-hidden="true" />
                    </label>
                    {productId !== null ? (
                      <Link to={`/product/${productId}`} className="cart-line__photo-link">
                        <img className="cart-line__photo" src={image} alt={name} />
                      </Link>
                    ) : (
                      <img className="cart-line__photo" src={image} alt={name} />
                    )}
                    <div className="cart-line__details">
                      <h2>{name}</h2>
                      <p>{checkout ? summary : description}</p>
                      {colorLabel && (
                        <span className="cart-line__color">
                          <i
                            style={
                              colors.length === 1
                                ? { background: colors[0].hex }
                                : colors.length > 1
                                  ? { background: `linear-gradient(to right, ${colors[0].hex} 50%, ${colors[1].hex} 50%)` }
                                  : undefined
                            }
                          />
                          {colorLabel}
                          <ChevronDown aria-hidden="true" />
                        </span>
                      )}
                      <strong>{price}$</strong>
                    </div>
                    <div className="cart-line__actions">
                      <div
                        className="cart-line__quantity"
                        role="group"
                        aria-label={`${name} quantity`}
                      >
                        <span>Quantity</span>
                        <div>
                          <button
                            type="button"
                            aria-label={`Decrease ${name} quantity`}
                            disabled={quantity <= 1}
                            onClick={() => void updateLine(id, { quantity: Math.max(1, quantity - 1) })}
                          >
                            <Minus />
                          </button>
                          <QuantityInput
                            name={name}
                            quantity={quantity}
                            max={99}
                            onCommit={(next) => void updateLine(id, { quantity: next })}
                          />
                          <button
                            type="button"
                            aria-label={`Increase ${name} quantity`}
                            disabled={quantity >= 99}
                            onClick={() => void updateLine(id, { quantity: Math.min(99, quantity + 1) })}
                          >
                            <Plus />
                          </button>
                        </div>
                      </div>
                      {productId !== null && (
                        <button
                          type="button"
                          aria-label={`${saved ? "Remove" : "Save"} ${name} ${saved ? "from" : "to"} wishlist`}
                          aria-pressed={saved}
                          onClick={() => void toggleWishlist(productId, name)}
                        >
                          <Heart />
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove ${name} from cart`}
                        onClick={() => {
                          if (leavesNothingSelected) setShowDetails(false);
                          void removeLine(id);
                        }}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="cart-page__side">
              {checkout ? (
                <CardDetails
                  subtotal={subtotal}
                  onClose={() => {
                    setShowDetails(false);
                    requestAnimationFrame(() => orderButton.current?.focus());
                  }}
                />
              ) : (
                <button
                  type="button"
                  className="cart-page__order"
                  ref={orderButton}
                  disabled={!subtotal}
                  onClick={() => setShowDetails(true)}
                >
                  Order Now
                </button>
              )}
            </div>
          </>
        )}
      </div>
      <img className="cart-page__wave" src="/images/cart/wave.svg" alt="" />
    </section>
  );
}
