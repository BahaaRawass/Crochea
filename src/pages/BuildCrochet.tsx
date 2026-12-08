import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { box, px, text } from "../utils/figmaLayout";
import ElementDecorations from "../components/ElementDecorations";
import ShareDialog from "../components/share/ShareDialog";
import { useShoppingBag } from "../hooks/useShoppingBag";
import { uploadDesignImage } from "../services/library";
import "../styles/figma-page.css";
import "./BuildCrochet.css";

/*
 * Build Your Own Crochet — three steps, each on its own page:
 *   /build-crochet?step=1  Pick your piece
 *   /build-crochet?step=2  Make it yours (colour, size, yarn, elements)
 *   /build-crochet?step=3  Your crochet (summary + price)
 *
 * There is no Figma frame for this page, so it reuses the look of the
 * Studio page (same cards, colours, waves and stripes).
 * Positions are in "Figma pixels" on a 1728px-wide canvas (see figmaLayout.ts).
 *
 * The "customize" button on the Studio page opens this page and
 * sends the colour / size / yarn / elements chosen there, so they are
 * already filled in here.
 */

type Piece = {
  id: string;
  name: string;
  basePrice: number;
  image: string;
  /** True for photos that fill the white frame (instead of a cut-out). */
  fillsFrame?: boolean;
  /** Where the piece is in its photo, so elements land on it: [left, top, right, bottom]. */
  area: [number, number, number, number];
  /** How light the piece looks in its photo (0 = black, 1 = white). Used to recolour it. */
  lightness: number;
  /** False when the piece has many colours (like the doll), so it isn't recoloured. */
  recolor?: boolean;
};

const pieces: Piece[] = [
  { id: "bag", name: "Shoulder bag", basePrice: 25, image: "/images/customize/custom-red-bag.webp", area: [0.3, 0.57, 0.74, 0.88], lightness: 0.25 },
  { id: "cardigan", name: "Cardigan", basePrice: 40, image: "/images/wishlist/wish-jacket.webp", area: [0.3, 0.3, 0.7, 0.85], lightness: 0.85 },
  { id: "laptop", name: "Laptop bag", basePrice: 22, image: "/images/wishlist/wish-laptop-green.webp", fillsFrame: true, area: [0.25, 0.4, 0.75, 0.72], lightness: 0.45 },
  { id: "bouquet", name: "Flower bouquet", basePrice: 15, image: "/images/wishlist/wish-lily.webp", area: [0.38, 0.3, 0.62, 0.7], lightness: 0.75 },
  { id: "doll", name: "Crochet doll", basePrice: 30, image: "/images/about/about-doll.webp", area: [0.38, 0.55, 0.75, 0.85], lightness: 0.35, recolor: false },
];

// Same colours as the Studio page.
// lightness: how light each colour is (0 = black, 1 = white).
const colors = [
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

const steps = ["Pick your piece", "Make it yours", "Your crochet"];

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
// Left edge of each piece card in step 1.
const pieceLefts = [242, 498, 754, 1010, 1266];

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
const DRAFT_KEY = "crochea:build-draft";
type Draft = {
  pieceId: string;
  color: string;
  size: string;
  customSize: string;
  yarn: string;
  elements: string[];
  notes: string;
};

function readDraft(): Partial<Draft> {
  try {
    const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

/** Makes the picture of the design (loaded only when needed). */
async function capture(...args: Parameters<typeof import("../components/share/captureDesign").captureDesign>) {
  const { captureDesign } = await import("../components/share/captureDesign");
  return captureDesign(...args);
}

export default function BuildCrochet() {
  useDocumentTitle("Customize Your Crochet");
  const navigate = useNavigate();
  const location = useLocation();
  const fromCustomize = (location.state ?? {}) as CustomizeChoices;
  // Choices sent from the Studio page win; otherwise continue the saved design.
  const [draft] = useState(() => (location.state ? {} : readDraft()));
  const bag = useShoppingBag();

  // Which step is showing comes from the address (?step=2), so the
  // browser's Back button goes to the previous step.
  const [searchParams, setSearchParams] = useSearchParams();
  const step = Math.min(3, Math.max(1, Number(searchParams.get("step")) || 1));
  const goToStep = (next: number) => setSearchParams({ step: String(next) });

  // Start each step at the top of the page.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  const [pieceId, setPieceId] = useState(
    pieces.some((item) => item.id === draft.pieceId) ? (draft.pieceId as string) : pieces[0].id,
  );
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
      const saved: Draft = { pieceId, color, size, customSize, yarn, elements, notes };
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(saved));
    } catch {
      /* Storage can be disabled; the design still works on this page. */
    }
  }, [pieceId, color, size, customSize, yarn, elements, notes]);

  // Share to the Library: the picture is made first, then the pop-up opens with it.
  const [share, setShare] = useState<{ blob: Blob; url: string } | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [busy, setBusy] = useState<"" | "share" | "cart">("");
  const [problem, setProblem] = useState("");

  const piece = pieces.find((item) => item.id === pieceId) ?? pieces[0];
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
  const price = Math.round(
    piece.basePrice * sizeFactor + yarnExtra + elements.length * ELEMENT_PRICE,
  );
  // How the price is made, shown under the preview so nobody has to add it up.
  const sizeExtra = Math.round(piece.basePrice * sizeFactor) - piece.basePrice;
  const priceParts = [
    `${piece.name} ${piece.basePrice}$`,
    sizeExtra && `size ${sizeExtra > 0 ? "+" : "−"}${Math.abs(sizeExtra)}$`,
    yarnExtra && `${yarn} +${yarnExtra}$`,
    elements.length > 0 && `${elements.length} element${elements.length > 1 ? "s" : ""} +${elements.length * ELEMENT_PRICE}$`,
  ].filter(Boolean);

  // A bag with geese has its own photo (the one from the Studio page),
  // so the geese are not drawn on top of it.
  const hasGoosePhoto = piece.id === "bag" && elements.includes("Geese");
  const previewImage = hasGoosePhoto ? "/images/customize/custom-goose-bag.webp" : piece.image;
  const drawnElements = hasGoosePhoto
    ? elements.filter((name) => name !== "Geese")
    : elements;

  const toggleElement = (name: string) =>
    setElements((current) =>
      current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name],
    );

  const startOver = () => {
    setPieceId(pieces[0].id);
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
    image: previewImage,
    fillsFrame: Boolean(piece.fillsFrame),
    colorValue: chosenColor && piece.recolor !== false ? chosenColor.value : undefined,
    brightness: chosenColor
      ? piece.fillsFrame
        ? Math.max(1, Math.min(4, Math.max(0.3, chosenColor.lightness / piece.lightness)))
        : Math.min(4, Math.max(0.3, chosenColor.lightness / piece.lightness))
      : 1,
    elements: drawnElements,
    area: piece.area,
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
  const canvasHeight = [1160, 1400, 1300][step - 1];

  /*
   * Recolouring the photo, in two layers:
   *  1. the photo turns grey and is made lighter or darker to match the colour,
   *  2. a layer of the colour is painted on top with the "color" blend mode,
   *     which keeps the yarn's texture and shadows but changes its colour.
   * For cut-out photos the colour layer is masked to the piece's shape.
   */
  const recolor = Boolean(chosenColor) && piece.recolor !== false;
  let brightness = chosenColor
    ? Math.min(4, Math.max(0.3, chosenColor.lightness / piece.lightness))
    : 1;
  // Photos with a white background: never darken them, or the background goes grey.
  if (piece.fillsFrame) brightness = Math.max(1, brightness);

  /** The piece photo (recoloured) with the chosen elements drawn on top. */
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
        <img
          src={previewImage}
          alt={`${piece.name}${recolor ? ` in ${colorLabel}` : ""}`}
          style={recolor ? { filter: `grayscale(1) brightness(${brightness})` } : undefined}
        />
        {recolor && (
          <span
            className="build-photo__tint"
            style={{
              background: colorValue,
              // Cut-outs: paint the colour only where the piece is.
              ...(piece.fillsFrame
                ? {}
                : { maskImage: `url(${previewImage})`, WebkitMaskImage: `url(${previewImage})` }),
            }}
          />
        )}
      </div>
      <ElementDecorations elements={drawnElements} left={left} top={top} size={sizePx} area={piece.area} />
    </>
  );

  return (
    <div className="figma-page build">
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

        {/* Step indicator: 1 — 2 — 3 */}
        <ol className="build__steps" aria-label="Steps">
          {steps.map((name, index) => {
            const number = index + 1;
            return (
              <li key={name} style={box(454 + index * 280, 380, 260, 44)}>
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

        {/* Step 1 — Pick your piece ------------------------------------ */}
        {step === 1 && (
          <section aria-labelledby="step-piece">
            <div className="build__card build__card--pink" style={box(122, 460, 1487, 520)} />
            <div className="build__card-inner build__card-inner--white" style={box(163, 501, 1405, 438)} />

            <img style={box(225, 551, 26, 26)} src="/images/customize/sparkle-large.svg" alt="" />
            <img style={box(243.8, 545.6, 14.5, 14.5)} src="/images/customize/sparkle-small.svg" alt="" />
            <h2 id="step-piece" className="build__section-title build__pink-text" style={text(264.7, 535, 42)}>
              Pick your piece
            </h2>
            <p style={text(225, 591, 21.44)}>
              Start with the piece you dream of — we stitch it just for you.
            </p>

            {pieces.map((item, index) => {
              const selected = item.id === pieceId;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="build-piece"
                  style={box(pieceLefts[index], 644, 220, 260)}
                  aria-pressed={selected}
                  onClick={() => setPieceId(item.id)}
                >
                  <span className="build-piece__back" style={box(0, 0, 220, 260)} />
                  <span className="build-piece__frame" style={box(6, 6, 208, 190)} />
                  <img
                    className={item.fillsFrame ? "build-piece__photo--frame" : undefined}
                    style={item.fillsFrame ? box(6, 6, 208, 190) : box(30, 14, 160, 174)}
                    src={item.image}
                    alt=""
                  />
                  <span className="build-piece__name" style={{ ...box(0, 202, 220), fontSize: px(22) }}>
                    {item.name}
                  </span>
                  <span className="build-piece__price" style={{ ...box(0, 230, 220), fontSize: px(17) }}>
                    from {item.basePrice}$
                  </span>
                  {selected && (
                    <span className="build-piece__check" style={{ ...box(176, 14, 32, 32), fontSize: px(20) }}>
                      ✓
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              className="figma-pill"
              style={{ ...box(729, 1030, 270, 52), fontSize: px(22.4) }}
              onClick={() => goToStep(2)}
            >
              Next: Make it yours →
            </button>
          </section>
        )}

        {/* Step 2 — Make it yours (customization) ----------------------- */}
        {step === 2 && (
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

            <fieldset>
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
                  aria-pressed={color === option.name}
                  onClick={() => setColor(option.name)}
                />
              ))}
              {/* Colour wheel: opens the browser's colour picker, any colour */}
              <label
                className="build__wheel"
                style={box(246 + 5 * 39.5, 722, 31, 31)}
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
                <span className="build__custom-color" style={{ ...box(492, 727), fontSize: px(17) }}>
                  <span className="build__custom-dot" style={{ background: color }} />
                  {color}
                </span>
              )}
            </fieldset>

            <fieldset>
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

            <fieldset>
              <legend className="build__option-title" style={text(245, 833, 20)}>
                Type of yarn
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

            <fieldset>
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
            {preview(1028, 658, 320)}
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
              <span key={price} className="build__total-value">{price}$</span>
            </p>

            <button
              type="button"
              className="figma-pill build__outline-pink"
              style={{ ...box(874, 1110, 300, 52), fontSize: px(22.4) }}
              onClick={() => goToStep(1)}
            >
              ← Back
            </button>
            <button
              type="button"
              className="figma-pill"
              style={{ ...box(1202, 1110, 300, 52), fontSize: px(22.4) }}
              onClick={() => goToStep(3)}
            >
              Next: Your crochet →
            </button>
          </section>
        )}

        {/* Step 3 — Your crochet (summary) ------------------------------ */}
        {step === 3 && (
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
            {preview(600, 690, 190)}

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
              {price}$
            </p>
            <p className="build__price-note" style={text(873, 880, 17, 628)}>
              Handmade to order · final price confirmed by Crochea
            </p>
            <button
              type="button"
              className="figma-pill build__white-pill"
              style={{ ...box(939, 940, 240, 50), fontSize: px(22.4) }}
              onClick={addToCart}
              disabled={busy !== ""}
            >
              {busy === "cart" ? "Adding…" : "Add to cart"}
            </button>
            <button
              type="button"
              className="figma-pill build__outline-pill"
              style={{ ...box(1199, 940, 240, 50), fontSize: px(22.4) }}
              onClick={() => navigate("/ar", { state: { order } })}
            >
              See it in your space
            </button>

            <button
              type="button"
              className="figma-pill build__outline-pink"
              style={{ ...box(734, 1170, 260, 52), fontSize: px(22.4) }}
              onClick={() => goToStep(2)}
            >
              ← Back
            </button>
          </section>
        )}

        {share && (
          <ShareDialog
            open={shareOpen}
            onClose={() => setShareOpen(false)}
            previewUrl={share.url}
            makeImage={() => Promise.resolve(share.blob)}
            defaultTitle={`${colorLabel === "Original colour" ? "" : `${isCustomColor ? "Custom-colour" : colorLabel} `}${piece.name.toLowerCase()}`.replace(/^./, (letter) => letter.toUpperCase())}
            details={{
              kind: "custom",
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
