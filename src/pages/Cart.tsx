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
import { products } from "../data/cartProducts";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useShoppingBag } from "../hooks/useShoppingBag";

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
      <img
        className="cart-payment__brands"
        src="/icons/cart-payment-brands.webp"
        alt="Mastercard, Visa and RuPay"
      />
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

export default function Cart() {
  useDocumentTitle("Cart");
  const { lines, wishlist, toggleCart, toggleWishlist, updateLine } =
    useShoppingBag();
  const [showDetails, setShowDetails] = useState(false);
  const orderButton = useRef<HTMLButtonElement>(null);
  const items = lines.flatMap((line) => {
    const product = products.find((item) => item.id === line.id);
    return product ? [{ ...line, product }] : [];
  });
  const subtotal = items.reduce(
    (sum, item) =>
      sum + (item.selected ? item.product.price * item.quantity : 0),
    0,
  );
  const checkout = showDetails && subtotal > 0;

  return (
    <section
      className={`cart-page${checkout ? " cart-page--checkout" : ""}`}
      aria-labelledby="cart-heading"
    >
      <h1 id="cart-heading">Your Cart</h1>
      <div className="cart-page__body">
        {items.length === 0 ? (
          <div className="cart-page__empty">
            <p>Your cart is empty.</p>
            <Link to="/shop">Continue shopping</Link>
          </div>
        ) : (
          <>
            <ul className="cart-list" aria-label="Cart items">
              {items.map(({ product, quantity, selected }) => {
                const { id, name, image, price, color } = product;
                const saved = wishlist.includes(id);
                return (
                  <li className="cart-line" key={id}>
                    <label className="cart-line__select">
                      <input
                        type="checkbox"
                        checked={selected}
                        aria-label={`Select ${name}`}
                        onChange={() => {
                          if (selected && subtotal === price * quantity)
                            setShowDetails(false);
                          updateLine(id, (line) => ({
                            ...line,
                            selected: !line.selected,
                          }));
                        }}
                      />
                      <Check aria-hidden="true" />
                    </label>
                    <img className="cart-line__photo" src={image} alt={name} />
                    <div className="cart-line__details">
                      <h2
                        className={
                          checkout || !product.description
                            ? undefined
                            : "sr-only"
                        }
                      >
                        {name}
                      </h2>
                      <p>{checkout ? product.summary : product.description}</p>
                      {color && (
                        <span className="cart-line__color">
                          <i
                            className={
                              color === "Burgundy"
                                ? "cart-line__swatch--solid"
                                : undefined
                            }
                          />
                          {color}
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
                            onClick={() =>
                              updateLine(id, (line) => ({
                                ...line,
                                quantity: Math.max(1, line.quantity - 1),
                              }))
                            }
                          >
                            <Minus />
                          </button>
                          <output aria-label={`Quantity of ${name}`}>
                            {quantity}
                          </output>
                          <button
                            type="button"
                            aria-label={`Increase ${name} quantity`}
                            onClick={() =>
                              updateLine(id, (line) => ({
                                ...line,
                                quantity: line.quantity + 1,
                              }))
                            }
                          >
                            <Plus />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`${saved ? "Remove" : "Save"} ${name} ${saved ? "from" : "to"} wishlist`}
                        aria-pressed={saved}
                        onClick={() => toggleWishlist(id)}
                      >
                        <Heart />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove ${name} from cart`}
                        onClick={() => {
                          if (selected && subtotal === price * quantity)
                            setShowDetails(false);
                          toggleCart(id);
                        }}
                      >
                        <Trash2 />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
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
          </>
        )}
      </div>
      <img className="cart-page__wave" src="/images/cart/wave.svg" alt="" />
    </section>
  );
}
