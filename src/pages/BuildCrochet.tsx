import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useProductDetails } from "../hooks/useProductDetails";
import { usePhotoShape } from "../hooks/usePhotoShape";
import { yarnLook, yarnTextures } from "../components/yarnLooks";
import { box, px, text } from "../utils/figmaLayout";
import ElementDecorations from "../components/ElementDecorations";
import ShareDialog from "../components/share/ShareDialog";
import { useShoppingBag } from "../hooks/useShoppingBag";
import { uploadDesignImage } from "../services/library";
import "../styles/figma-page.css";
import "./BuildCrochet.css";

/*
 * Customize Your Crochet — /build-crochet/:productID
 *
 * Opened from the "Customize it" button on a Product Details page, with THAT
 * product (same photo, same design). Two steps, each on its own page:
 *   ?step=1  Make it yours (colour, size, yarn, elements)
 *   ?step=2  Your crochet (summary, price, Add to cart, Share to Library)
 *
 * There is no Figma frame for this page, so it reuses the look of the
 * Studio page (same cards, colours, waves and stripes).
 * Positions are in "Figma pixels" on a 1728px-wide canvas (see figmaLayout.ts).
 */

// The brand colours (same as the Studio page), shown after the product's own colours.
const brandColors = [
  { name: "Cream", value: "#f8f5f4", lightness: 0.96 },
  { name: "Blush", value: "#e49b92", lightness: 0.67 },
  { name: "Rose", value: "#c8706e", lightness: 0.51 },
  { name: "Burgundy", value: "#6d2022", lightness: 0.19 },
  { name: "Pink", value: "#ff8fa6", lightness: 0.66 },
];
const sizes = [
  { name: "small", factor: 0.8 },
  { name: "medium", factor: 1 },
  { name: "large", factor: 1.25 },
];
// Yarns and how much each adds to the price.
const yarns = [
  { name: "cotton", extra: 0 },
  { name: "acrylic", extra: 0 },
  { name: "milk cotton", extra: 2 },
  { name: "bamboo", extra: 3 },
  { name: "wool", extra: 4 },
  { name: "chenille", extra: 4 },
  { name: "merino", extra: 6 },
  { name: "mixed yarn", extra: 3 },
];
const elementOptions = ["Geese", "Bows", "Flowers", "Hearts", "Stars"];
const ELEMENT_PRICE = 2;

const steps = ["Make it yours", "Your crochet"];
const MAX_SWATCHES = 8;

/** How light a colour is (0 = black, 1 = white), from a code like "#ff8fa6". */
function lightnessOf(hex: string) {
  const value = parseInt(hex.slice(1), 16);
  const red = (value >> 16) & 255;
  const green = (value >> 8) & 255;
  const blue = value & 255;
  return (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
}

// Left edge of each option pill / element chip in a row.
const pillLefts = [246, 368, 490, 612];
const chipLefts = [246, 358, 470, 582, 694];

/** What the Studio page sends when you press "customize". */
type CustomizeChoices = {
  color?: string;
  size?: string;
  yarn?: string;
  elements?: string;
};

/*
 * The design in progress is kept for this browser tab, so it is still there
 * after logging in (Share / Add to cart need an account) or refreshing.
 */
const draftKey = (productId: number | null) => `crochea:build-draft:${productId ?? "none"}`;
type Draft = {
  color: string;
  size: string;
  customSize: string;
  yarn: string;
  elements: string[];
  notes: string;
};

function readDraft(productId: number | null): Partial<Draft> {
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey(productId)) ?? "null");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

function readProductId(value: string | undefined) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** Makes the picture of the design (loaded only when needed). */
async function capture(...args: Parameters<typeof import("../components/share/captureDesign").captureDesign>) {
  const { captureDesign } = await import("../components/share/captureDesign");
  return captureDesign(...args);
}

export default function BuildCrochet() {
  // The product comes from the address: /build-crochet/12
  const { productID } = useParams();
  const productId = readProductId(productID);
  const { Product, Loading } = useProductDetails(productId);
  useDocumentTitle(Product ? `Customize ${Product.name}` : "Customize Your Crochet");
  const navigate = useNavigate();
  const location = useLocation();
  const fromCustomize = (location.state ?? {}) as CustomizeChoices;
  // Choices sent from the Studio page win; otherwise continue the saved design.
  const [draft] = useState<Partial<Draft>>(() => (location.state ? {} : readDraft(productId)));
  const bag = useShoppingBag();

  // Which step is showing comes from the address (?step=2), so the
  // browser's Back button goes to the previous step.
  const [searchParams, setSearchParams] = useSearchParams();
  const step = Math.min(2, Math.max(1, Number(searchParams.get("step")) || 1));
  const goToStep = (next: number) => setSearchParams({ step: String(next) });

  // Start each step at the top of the page.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  // "" = keep the colour of the photo until a colour circle is clicked.
  const [color, setColor] = useState(fromCustomize.color ?? draft.color ?? "");
  const [size, setSize] = useState(fromCustomize.size || draft.size || "medium");
  // The size the customer types when they pick "custom" (e.g. "35 × 25 cm").
  const [customSize, setCustomSize] = useState(draft.customSize ?? "");
  const [yarn, setYarn] = useState(fromCustomize.yarn || draft.yarn || "cotton");
  const [elements, setElements] = useState<string[]>(
    Array.isArray(draft.elements) ? draft.elements.filter((name) => elementOptions.includes(name)) : [],
  );
  const [notes, setNotes] = useState(fromCustomize.elements ?? draft.notes ?? "");

  // Remember the design for this tab.
  useEffect(() => {
    try {
      const saved: Draft = { color, size, customSize, yarn, elements, notes };
      sessionStorage.setItem(draftKey(productId), JSON.stringify(saved));
    } catch {
      /* Storage can be disabled; the design still works on this page. */
    }
  }, [productId, color, size, customSize, yarn, elements, notes]);

  // Share to the Library: the picture is made first, then the pop-up opens with it.
  const [share, setShare] = useState<{ blob: Blob; url: string } | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [busy, setBusy] = useState<"" | "share" | "cart">("");
  const [problem, setProblem] = useState("");

  // The product being customized: its own photo, name and price.
  // Where the piece is in the photo and how light it is are read from the photo.
  const photo = Product?.images[0] ?? "";
  const shape = usePhotoShape(photo);
  const piece = {
    name: Product?.name ?? "",
    basePrice: Product?.price ?? null,
    image: photo,
    fillsFrame: !shape.cutout,
    area: shape.area,
    outline: shape.outline,
    lightness: shape.lightness,
  };

  // Colour circles: the product's own colours first, then the brand colours.
  const colors = [
    ...(Product?.colors ?? []).map((item) => ({ name: item.name, value: item.hex })),
    ...brandColors,
  ]
    .filter((item, index, all) => all.findIndex((other) => other.value.toLowerCase() === item.value.toLowerCase()) === index)
    .slice(0, MAX_SWATCHES)
    .map((item) => ({ ...item, lightness: lightnessOf(item.value) }));

  // The colour is either one of the circles (its name) or any colour picked
  // with the colour wheel (a code like "#3fa7d6").
  const isCustomColor = color.startsWith("#");
  const chosenColor = isCustomColor
    ? { name: color, value: color, lightness: lightnessOf(color) }
    : colors.find((item) => item.name === color);
  const colorValue = chosenColor?.value;
  const colorLabel = !color ? "Original colour" : isCustomColor ? `Custom colour ${color}` : color;
  // A typed size is priced like "medium" for now; Crochea confirms the final price.
  const sizeFactor = sizes.find((item) => item.name === size)?.factor ?? 1;
  const sizeLabel = size === "custom" ? customSize.trim() || "custom (not typed yet)" : size;
  const yarnExtra = yarns.find((item) => item.name === yarn)?.extra ?? 0;
  const basePrice = piece.basePrice ?? 0;
  // Products without a price ("Price on request") can be designed but not added to the cart.
  const price =
    piece.basePrice === null
      ? null
      : Math.round(basePrice * sizeFactor + yarnExtra + elements.length * ELEMENT_PRICE);
  // How the price is made, shown under the preview so nobody has to add it up.
  const sizeExtra = Math.round(basePrice * sizeFactor) - basePrice;
  const priceParts = piece.basePrice === null ? ["Price on request"] : [
    `${piece.name} ${basePrice}$`,
    sizeExtra && `size ${sizeExtra > 0 ? "+" : "−"}${Math.abs(sizeExtra)}$`,
    yarnExtra && `${yarn} +${yarnExtra}$`,
    elements.length > 0 && `${elements.length} element${elements.length > 1 ? "s" : ""} +${elements.length * ELEMENT_PRICE}$`,
  ].filter(Boolean);

  // The chosen yarn changes how the piece looks (shine, fuzz, texture…).
  const look = yarnLook(yarn);

  const toggleElement = (name: string) =>
    setElements((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name],
    );

  const startOver = () => {
    setColor("");
    setSize("medium");
    setCustomSize("");
    setYarn("cotton");
    setElements([]);
    setNotes("");
    goToStep(1);
  };

  const order = { piece: piece.name, color: colorLabel, size: sizeLabel, yarn, elements, notes, price };

  /** What is drawn in the preview, for the picture. */
  const designToCapture = {
    image: piece.image,
    fillsFrame: piece.fillsFrame,
    colorValue: chosenColor ? chosenColor.value : undefined,
    brightness: chosenColor
      ? piece.fillsFrame
        ? Math.max(1, Math.min(4, Math.max(0.3, chosenColor.lightness / piece.lightness)))
        : Math.min(4, Math.max(0.3, chosenColor.lightness / piece.lightness))
      : 1,
    elements,
    area: piece.area,
    outline: piece.outline,
    yarnMask: shape.yarnMask,
    yarn,
  };

  async function openShare() {
    if (!bag.requireLogin("Log in to share your design to the Library.")) return;
    setBusy("share");
    setProblem("");
    try {
      const blob = await capture(designToCapture);
      if (share) URL.revokeObjectURL(share.url);
      setShare({ blob, url: URL.createObjectURL(blob) });
      setShareOpen(true);
    } catch (error) {
      console.error("Error making the design picture:\n", error);
      setProblem("We couldn't prepare your design. Please try again.");
    } finally {
      setBusy("");
    }
  }

  async function addToCart() {
    if (price === null) return;
    if (!bag.requireLogin("Log in to add your crochet to the cart.")) return;
    setBusy("cart");
    setProblem("");
    // The cart shows the real design; if the picture fails, the piece's photo is used.
    let image = piece.image;
    try {
      const upload = await uploadDesignImage(await capture(designToCapture), "cart");
      if (upload.url) image = upload.url;
    } catch (error) {
      console.error("Error making the design picture:\n", error);
    }
    const added = await bag.addCustomToCart({
      piece: piece.name,
      color: colorLabel,
      size: sizeLabel,
      yarn,
      elements,
      notes,
      price,
      image,
    });
    setBusy("");
    if (added) navigate("/cart");
    else setProblem("We couldn't add it to your cart. Please try again.");
  }

  // Height of each step's canvas (the part above the footer), in Figma pixels.
  const canvasHeight = [1400, 1300][step - 1];

  /*
   * Recolouring the photo, in two layers:
   *  1. the photo turns grey and is made lighter or darker to match the colour,
   *  2. a layer of the colour is painted on top with the "color" blend mode,
   *     which keeps the yarn's texture and shadows but changes its colour.
   * For cut-out photos the colour layer is masked to the piece's shape.
   */
  const recolor = Boolean(chosenColor);
  let brightness = chosenColor
    ? Math.min(4, Math.max(0.3, chosenColor.lightness / piece.lightness))
    : 1;
  // Photos with a white background: never darken them, or the background goes grey.
  if (piece.fillsFrame) brightness = Math.max(1, brightness);

  /*
   * Only the YARN changes, not the whole photo: the yarn mask (read from the
   * photo, see usePhotoShape) is solid where the main yarn is, so a top worn by
   * a person changes colour while her skin, the background and details in
   * other colours (like cherries) keep their real colours.
   * Without a mask (photo not read yet) the whole piece is used, as before.
   */
  const yarnMask = shape.yarnMask
    ? {
        maskImage: `url(${shape.yarnMask})`,
        WebkitMaskImage: `url(${shape.yarnMask})`,
        // The mask is the same size as the photo, so it is fitted the same way.
        maskSize: piece.fillsFrame ? "cover" : "contain",
        WebkitMaskSize: piece.fillsFrame ? "cover" : "contain",
      }
    : piece.fillsFrame
      ? {}
      : { maskImage: `url(${piece.image})`, WebkitMaskImage: `url(${piece.image})` };
  const recolorFilter = [`grayscale(1) brightness(${brightness})`, look.filter].filter(Boolean).join(" ");

  /**
   * The product photo with the chosen colour, yarn and elements:
   *  - fuzz:     a blurred copy behind the piece (soft halo, like wool)
   *  - photo:    the real photo, with the yarn's filter
   *  - recolour: the same photo in grey, lighter or darker, only where the yarn is
   *  - tint:     the chosen colour, only where the yarn is
   *  - texture:  the yarn's surface (fine stitches, fluffy fibres, velvet)
   *  - sheen:    a band of light for shiny yarns (bamboo, acrylic…)
   *  - speckle:  flecks of other colours (mixed yarn)
   */
  const preview = (left: number, top: number, sizePx: number) => (
    <>
      <div
        className={`build-photo${piece.fillsFrame ? " build-photo--frame" : ""}`}
        style={
          piece.fillsFrame
            ? box(left - 40, top + 10, sizePx + 80, sizePx * 0.8)
            : box(left, top, sizePx, sizePx)
        }
      >
        {look.fuzz > 0 && !piece.fillsFrame && (
          <img
            className="build-photo__fuzz"
            src={piece.image}
            alt=""
            style={{
              filter: `${recolor ? recolorFilter : look.filter} blur(${2 + look.fuzz * 3}px)`,
              opacity: 0.35 + look.fuzz * 0.35,
            }}
          />
        )}
        <img
          src={piece.image}
          alt={`${piece.name}${recolor ? ` in ${colorLabel}` : ""}, ${yarn}`}
          style={look.filter ? { filter: look.filter } : undefined}
        />
        {recolor && (
          <>
            <img className="build-photo__recolor" src={piece.image} alt="" style={{ filter: recolorFilter, ...yarnMask }} />
            <span className="build-photo__layer build-photo__tint" style={{ background: colorValue, ...yarnMask }} />
          </>
        )}
        <span
          className="build-photo__layer build-photo__texture"
          style={{
            backgroundImage: yarnTextures[look.texture],
            opacity: look.texture === "fine" ? 0.18 : 0.3 + look.fuzz * 0.2,
            ...yarnMask,
          }}
        />
        {look.sheen > 0 && (
          <span className="build-photo__layer build-photo__sheen" style={{ opacity: look.sheen, ...yarnMask }} />
        )}
        {look.speckle && (
          <span
            className="build-photo__layer build-photo__speckle"
            style={{ backgroundImage: yarnTextures.speckle, ...yarnMask }}
          />
        )}
      </div>
      <ElementDecorations
        elements={elements}
        left={left}
        top={top}
        size={sizePx}
        area={piece.area}
        outline={piece.outline}
      />
    </>
  );

  // No product (opened without one, or it doesn't exist): point to the shop.
  if (!Product && !Loading) {
    return (
      <div className="figma-page build">
        <div className="figma-canvas build__canvas" style={{ height: px(1100) }}>
          <div className="build__light" style={box(0, 61, 1728, 1039)} />
          <h1 className="build__heading">
            <span className="build__kicker" style={box(0, 172, 1728)}>Customize Your Own</span>
            <span className="build__big-title" style={box(0, 192, 1728)}>Crochet</span>
          </h1>
          <div className="build__card build__card--pink" style={box(364, 460, 1000, 420)} />
          <div className="build__card-inner build__card-inner--white build__message" style={box(405, 501, 918, 338)}>
            <div className="figma-flow build__message-body">
              <h2 style={{ fontSize: px(40) }}>Pick a piece to customize</h2>
              <p style={{ fontSize: px(22) }}>
                {productId === null
                  ? "Open any product in the shop and press “Customize it” to make it yours."
                  : "We couldn't find this product. Have a look at the rest of the shop."}
              </p>
              <Link className="figma-pill" to="/shop" style={{ fontSize: px(22.4), padding: `${px(12)} ${px(40)}` }}>
                Go to the shop
              </Link>
            </div>
          </div>
          <img className="figma-wave" style={box(-60, 1079, 2080)} src="/images/customize/wave-band.svg" alt="" />
        </div>
      </div>
    );
  }

  return (
    <div className="figma-page build" aria-busy={Loading}>
      <div className="figma-canvas build__canvas" style={{ height: px(canvasHeight) }}>
        {/* Light-pink page background */}
        <div className="build__light" style={box(0, 61, 1728, canvasHeight - 61)} />

        {/* Page title */}
        <h1 className="build__heading">
          <span className="build__kicker" style={box(0, 172, 1728)}>
            Customize Your Own
          </span>
          <span className="build__big-title" style={box(0, 192, 1728)}>
            Crochet
          </span>
        </h1>

        {/* Which product is being customized, and the way back to it */}
        <p className="build__product-line" style={text(0, 126, 20, 1728)}>
          {Product ? (
            <>
              Customizing <b>{Product.name}</b> ·{" "}
              <Link to={`/product/${Product.id}`}>← Back to the product</Link>
            </>
          ) : (
            "Loading your piece…"
          )}
        </p>

        {/* Step indicator: 1 — 2 */}
        <ol className="build__steps" aria-label="Steps">
          {steps.map((name, index) => {
            const number = index + 1;
            return (
              <li key={name} style={box(594 + index * 280, 392, 260, 44)}>
                <button
                  type="button"
                  className="build__step"
                  style={{ fontSize: px(19) }}
                  aria-current={number === step ? "step" : undefined}
                  disabled={number > step}
                  onClick={() => goToStep(number)}
                >
                  <span className="build__step-number">{number}</span> {name}
                </button>
              </li>
            );
          })}
        </ol>

        {/* Step 1 — Make it yours (customization) ----------------------- */}
        {step === 1 && (
          <section aria-labelledby="step-style">
            <div className="build__pink" style={box(0, 470, 1728, 850)} />
            <img className="figma-wave" style={box(-39, 443, 2080)} src="/images/customize/wave-band.svg" alt="" />
            <img className="figma-wave" style={box(-60, 1296.7, 2080)} src="/images/customize/wave-band.svg" alt="" />

            <div className="build__card build__card--white" style={box(122, 533, 1486, 700)} />
            <div className="build__card-inner build__card-inner--light" style={box(163, 572, 1405, 620)} />

            <img style={box(246.4, 617, 31.45, 26.6)} src="/images/customize/icon-palette-white.svg" alt="" />
            <h2 id="step-style" className="build__section-title build__white-text" style={text(288.4, 605.5, 42)}>
              Make it yours
            </h2>
            <p style={text(244, 654, 21.44)}>Choose the colour, size, yarn and little details.</p>

            <fieldset disabled={!Product}>
              <legend className="build__option-title" style={text(246, 693, 20)}>
                Color
              </legend>
              {colors.map((option, index) => (
                <button
                  key={option.name}
                  type="button"
                  className="build__swatch"
                  style={{ ...box(246 + index * 39.5, 722, 31, 31), background: option.value }}
                  aria-label={option.name}
                  title={option.name}
                  aria-pressed={color === option.name}
                  onClick={() => setColor(option.name)}
                />
              ))}
              {/* Colour wheel: opens the browser's colour picker, any colour */}
              <label
                className="build__wheel"
                style={box(246 + colors.length * 39.5, 722, 31, 31)}
                data-active={isCustomColor}
                title="Pick any colour"
              >
                <span className="visually-hidden">Pick any colour</span>
                <input
                  type="color"
                  className="build__wheel-input"
                  value={isCustomColor ? color : "#ff8fa6"}
                  onChange={(event) => setColor(event.target.value)}
                />
              </label>
              {isCustomColor && (
                <span
                  className="build__custom-color"
                  style={{ ...box(246 + (colors.length + 1) * 39.5 + 6, 727), fontSize: px(17) }}
                >
                  <span className="build__custom-dot" style={{ background: color }} />
                  {color}
                </span>
              )}
            </fieldset>

            <fieldset disabled={!Product}>
              <legend className="build__option-title" style={text(245, 763, 20)}>
                Size
              </legend>
              {sizes.map((option, index) => (
                <button
                  key={option.name}
                  type="button"
                  className="build__option"
                  style={{ ...box(pillLefts[index], 792, 110, 31), fontSize: px(18) }}
                  aria-pressed={size === option.name}
                  onClick={() => setSize(option.name)}
                >
                  {option.name}
                </button>
              ))}
              {/* Or type any size: clicking or typing here selects "custom" */}
              <input
                className={`build__size-input${size === "custom" ? " build__size-input--active" : ""}`}
                style={{ ...box(612, 792, 190, 31), fontSize: px(17) }}
                aria-label="Type your own size"
                placeholder="Your size, e.g. 35×25 cm"
                value={customSize}
                onFocus={() => setSize("custom")}
                onChange={(event) => {
                  setSize("custom");
                  setCustomSize(event.target.value);
                }}
              />
            </fieldset>

            <fieldset disabled={!Product}>
              <legend className="build__option-title" style={text(245, 833, 20)}>
                Type of yarn{" "}
                <span className="build__hint build__yarn-look" aria-live="polite">— {look.description}</span>
              </legend>
              {yarns.map((option, index) => (
                <button
                  key={option.name}
                  type="button"
                  className="build__option"
                  title={option.extra ? `+${option.extra}$` : "included in the price"}
                  aria-label={`${option.name}, ${option.extra ? `+${option.extra}$` : "included"}`}
                  style={{ ...box(pillLefts[index % 4], 862 + Math.floor(index / 4) * 39, 110, 31), fontSize: px(18) }}
                  aria-pressed={yarn === option.name}
                  onClick={() => setYarn(option.name)}
                >
                  {option.name}
                </button>
              ))}
            </fieldset>

            <fieldset disabled={!Product}>
              <legend className="build__option-title" style={text(245, 950, 20)}>
                Add elements <span className="build__hint">(+{ELEMENT_PRICE}$ each)</span>
              </legend>
              {elementOptions.map((name, index) => (
                <button
                  key={name}
                  type="button"
                  className="build__option"
                  style={{ ...box(chipLefts[index], 983, 100, 31), fontSize: px(18) }}
                  aria-pressed={elements.includes(name)}
                  onClick={() => toggleElement(name)}
                >
                  {name}
                </button>
              ))}
            </fieldset>

            <label htmlFor="build-notes" className="visually-hidden">
              Notes for your piece
            </label>
            <input
              id="build-notes"
              className="build__input"
              style={{ ...box(245, 1030, 503, 39), fontSize: px(18) }}
              placeholder="Anything else? A name, initials, a special detail..."
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />

            {/* Live preview with the chosen elements */}
            <div className="build__preview" style={box(874, 628, 628, 455)} />
            {Product && preview(1028, 658, 320)}
            <p className="build__preview-caption" style={text(874, 1010, 22, 628)}>
              <span className="build__preview-dot" style={{ background: colorValue }} />
              {piece.name} · {isCustomColor ? "Custom colour" : colorLabel} · {sizeLabel} · {yarn}
            </p>
            <p className="build__price-parts" style={text(874, 1046, 17, 628)}>
              {priceParts.join("  ·  ")}
            </p>

            {/* Live price: changes as soon as an option is picked */}
            <p className="build__total" style={{ ...box(1312, 648, 170, 56), fontSize: px(26) }} aria-live="polite">
              <span className="build__total-label" style={{ fontSize: px(15) }}>Total</span>
              <span key={price ?? "none"} className="build__total-value">{price === null ? "—" : `${price}$`}</span>
            </p>

            <button
              type="button"
              className="figma-pill build__outline-pink"
              style={{ ...box(874, 1110, 300, 52), fontSize: px(22.4) }}
              onClick={() => navigate(Product ? `/product/${Product.id}` : "/shop")}
            >
              ← Back to the product
            </button>
            <button
              type="button"
              className="figma-pill"
              style={{ ...box(1202, 1110, 300, 52), fontSize: px(22.4) }}
              onClick={() => goToStep(2)}
              disabled={!Product}
            >
              Next: Your crochet →
            </button>
          </section>
        )}

        {/* Step 2 — Your crochet (summary) ------------------------------ */}
        {step === 2 && (
          <section aria-labelledby="step-summary">
            {[0, 165, 330, 495, 660, 825, 990, 1155, 1320, 1485, 1650].map((left) => (
              <div key={left} className="build__stripe" style={box(left, 470, 98, 760)} />
            ))}
            <img className="figma-wave" style={box(-39, 443, 2080)} src="/images/customize/wave-band.svg" alt="" />

            <div className="build__card build__card--white" style={box(122, 533, 1486, 590)} />
            <div className="build__card-inner build__card-inner--light" style={box(163, 574, 1405, 508)} />

            <img style={box(246, 646, 26, 26)} src="/images/customize/sparkle-large.svg" alt="" />
            <h2 id="step-summary" className="build__section-title build__white-text" style={text(288.4, 630, 42)}>
              Your crochet
            </h2>

            {/* Small preview of the piece */}
            {Product && preview(600, 690, 190)}

            <dl className="figma-flow build__summary" style={{ ...box(246, 700, 340), fontSize: px(21.44) }}>
              <div><dt>Piece</dt><dd>{piece.name}</dd></div>
              <div><dt>Color</dt><dd>{colorLabel}</dd></div>
              <div><dt>Size</dt><dd>{sizeLabel}</dd></div>
              <div><dt>Yarn</dt><dd>{yarn}</dd></div>
              <div><dt>Elements</dt><dd>{elements.length ? elements.join(", ") : "none"}</dd></div>
              <div><dt>Notes</dt><dd>{notes || "—"}</dd></div>
            </dl>

            <button
              type="button"
              className="build__small-button"
              style={{ ...box(246, 990, 153, 40), fontSize: px(16) }}
              onClick={startOver}
            >
              Start over
            </button>
            <button
              type="button"
              className="build__small-button build__share-button"
              style={{ ...box(415, 990, 230, 40), fontSize: px(16) }}
              onClick={openShare}
              disabled={busy !== ""}
            >
              {busy === "share" ? "Preparing…" : "✦ Share to Library"}
            </button>
            {problem && (
              <p className="build__problem" role="alert" style={text(246, 1040, 15, 560)}>
                {problem}
              </p>
            )}

            {/* Price panel */}
            <div className="build__preview" style={box(873, 605, 628, 435)} />
            <p className="build__price-label" style={text(873, 660, 28, 628)}>
              Estimated price
            </p>
            <p className="build__price" style={text(873, 700, 130, 628)} aria-live="polite">
              {price === null ? "—" : `${price}$`}
            </p>
            <p className="build__price-note" style={text(873, 880, 17, 628)}>
              Handmade to order · final price confirmed by Crochea
            </p>
            <button
              type="button"
              className="figma-pill build__white-pill"
              style={{ ...box(Product?.model_url ? 939 : 1067, 940, 240, 50), fontSize: px(22.4) }}
              onClick={addToCart}
              disabled={busy !== "" || price === null}
            >
              {busy === "cart" ? "Adding…" : "Add to cart"}
            </button>
            {Product?.model_url && (
              <button
                type="button"
                className="figma-pill build__outline-pill"
                style={{ ...box(1199, 940, 240, 50), fontSize: px(22.4) }}
                onClick={() => navigate(`/ar/${Product.id}`, { state: { order } })}
              >
                See it in your space
              </button>
            )}

            <button
              type="button"
              className="figma-pill build__outline-pink"
              style={{ ...box(734, 1170, 260, 52), fontSize: px(22.4) }}
              onClick={() => goToStep(1)}
            >
              ← Back
            </button>
          </section>
        )}

        {share && Product && (
          <ShareDialog
            open={shareOpen}
            onClose={() => setShareOpen(false)}
            previewUrl={share.url}
            makeImage={() => Promise.resolve(share.blob)}
            defaultTitle={`${colorLabel === "Original colour" ? "" : `${isCustomColor ? "Custom-colour" : colorLabel} `}${piece.name.toLowerCase()}`.replace(/^./, (letter) => letter.toUpperCase())}
            details={{
              kind: "custom",
              productId: Product.id,
              colors: chosenColor ? [{ name: isCustomColor ? "Custom colour" : chosenColor.name, hex: chosenColor.value }] : [],
              size: sizeLabel,
              yarn,
              elements: [...elements, notes].filter(Boolean).join(", "),
            }}
          />
        )}

        {/* Wave just above the footer */}
        <img
          className="figma-wave"
          style={box(-60, canvasHeight - 21, 2080)}
          src="/images/customize/wave-band.svg"
          alt=""
        />
      </div>
    </div>
  );
}
