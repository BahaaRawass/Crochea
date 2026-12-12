import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { box, px, text } from "../utils/figmaLayout";
import "../styles/figma-page.css";
import "./Customize.css";

/*
 * Studio page — built from the "Studio" frame in the Crochea Figma file
 * ("Welcome to the Studio"). It shows the three tools side by side:
 *   1. Creative Design Studio
 *   2. Customization (colour, size, yarn, extra elements)
 *   3. See it in your space (AR)
 * Positions are Figma pixels (see src/utils/figmaLayout.ts).
 */

// The light-pink vertical stripes behind the bottom cards.
const stripeLefts = [0, 165, 330, 495, 660, 825, 990, 1155, 1320, 1485, 1650];

const colors = [
  { name: "Cream", value: "#f8f5f4" },
  { name: "Blush", value: "#e49b92" },
  { name: "Rose", value: "#c8706e" },
  { name: "Burgundy", value: "#6d2022" },
  { name: "Pink", value: "#ff8fa6" },
];
const sizes = ["small", "medium", "large"];
const yarns = ["cotton", "acrylic", "mixed yarn"];
// Left edge of the 1st, 2nd and 3rd option pill in a row.
const pillLefts = [246, 368, 490];

// /** "+ Add reference image" — opens the file picker and shows the chosen file name. */
// function ReferenceImage({
//   left,
//   top,
//   id,
// }: {
//   left: number;
//   top: number;
//   id: string;
// }) {
//   const [fileName, setFileName] = useState("");

//   return (
//     <label className="customize__reference" htmlFor={id} style={box(left, top, 340, 40)}>
//       <span className="figma-flow customize__reference-row" style={{ fontSize: px(18) }}>
//         <span className="customize__reference-plus" style={{ fontSize: px(31) }}>
//           +
//         </span>
//         <span>{fileName || " Add reference image"}</span>
//       </span>
//       <input
//         id={id}
//         className="customize__file"
//         type="file"
//         accept="image/*"
//         onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")}
//       />
//     </label>
//   );
// }

export default function Customize() {
  useDocumentTitle("Studio");
  const navigate = useNavigate();

  const [idea, setIdea] = useState("");
  // Nothing is chosen at first (like in the design); a click selects an option.
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [yarn, setYarn] = useState("");
  const [elements, setElements] = useState("");

  return (
    <div className="figma-page customize">
      <div className="figma-canvas customize__canvas">
        {/* Backgrounds */}
        <div className="customize__light" style={box(0, 61, 1728, 1070)} />
        {stripeLefts.map((left) => (
          <div key={left} className="customize__light" style={box(left, 1469, 98, 1203)} />
        ))}
        <div className="customize__pink" style={box(0, 1110, 1728, 732)} />
        <img className="figma-wave" style={box(-39, 1083, 2080)} src="/images/customize/wave-band.svg" alt="" />
        <img className="figma-wave" style={box(-60, 1818.72, 2080)} src="/images/customize/wave-band.svg" alt="" />
        <img className="figma-wave" style={box(-60, 2644, 2080)} src="/images/customize/wave-band.svg" alt="" />

        {/* Page title */}
        <h1 className="customize__heading">
          <span className="customize__do-your" style={box(0, 172, 1728)}>
            Welcome to the
          </span>
          <span className="customize__big-title" style={box(0, 192, 1728)}>
            Studio
          </span>
        </h1>

        {/* 1. Creative Design Studio ------------------------------------ */}
        <section aria-labelledby="ai-title">
          <div className="customize__card customize__card--pink" style={box(122, 391, 1487, 590)} />
          <div className="customize__card-inner customize__card-inner--white" style={box(163, 432, 1405, 508)} />

          <img style={box(225, 492.5, 26, 26)} src="/images/customize/sparkle-large.svg" alt="" />
          <img style={box(243.8, 487.1, 14.5, 14.5)} src="/images/customize/sparkle-small.svg" alt="" />
          <h2 id="ai-title" className="customize__section-title customize__pink-text" style={text(264.7, 476, 42)}>
            Creative Design Studio
          </h2>
          <p style={text(225, 530, 21.44, 519)}>Describe a crochet idea and see it take shape.</p>

          <label
            htmlFor="ai-idea"
            className="customize__label customize__pink-text"
            style={text(227.3, 612, 34.3)}
          >
            Your Ideas
          </label>
          <textarea
            id="ai-idea"
            className="customize__textarea"
            style={{ ...box(227, 661, 525, 160), fontSize: px(21.44) }}
            placeholder="A red crochet bag with little white geese…"
            maxLength={2048}
            value={idea}
            onChange={(event) => setIdea(event.target.value)}
          />
          {/* <ReferenceImage id="ai-reference" left={246} top={823} /> */}
          <button
            type="button"
            className="figma-pill"
            style={{ ...box(579, 829, 169, 38), fontSize: px(22.4) }}
            onClick={() => navigate("/creative-design", { state: { idea } })}
          >
            Open chat
          </button>

          <div className="customize__preview" style={box(874, 476, 628, 435)} />
          <img
            style={box(1039, 525, 317.48, 317.48)}
            src="/images/customize/custom-red-bag.webp"
            alt="Red crochet shoulder bag"
          />
        </section>

        {/* 2. Customization --------------------------------------------- */}
        <section aria-labelledby="custom-title">
          <div className="customize__card customize__card--white" style={box(122, 1173, 1486, 590)} />
          <div className="customize__card-inner customize__card-inner--light" style={box(163, 1212, 1405, 508)} />

          <img style={box(246.4, 1257, 31.45, 26.6)} src="/images/customize/icon-palette-white.svg" alt="" />
          <h2 id="custom-title" className="customize__section-title customize__white-text" style={text(288.4, 1245.5, 42)}>
            Customization
          </h2>
          <p style={text(244, 1294, 21.44)}>Make yours</p>

          <fieldset>
            <legend className="customize__option-title" style={text(246, 1333, 20)}>
              Color
            </legend>
            {colors.map((option, index) => (
              <button
                key={option.name}
                type="button"
                className="customize__swatch"
                style={{ ...box(246 + index * 39.5, 1362, 31, 31), background: option.value }}
                aria-label={option.name}
                aria-pressed={color === option.name}
                onClick={() => setColor(option.name)}
              />
            ))}
          </fieldset>

          <fieldset>
            <legend className="customize__option-title" style={text(245, 1403, 20)}>
              Size
            </legend>
            {sizes.map((option, index) => (
              <button
                key={option}
                type="button"
                className="customize__option"
                style={{ ...box(pillLefts[index], 1432, 110, 31), fontSize: px(18) }}
                aria-pressed={size === option}
                onClick={() => setSize(option)}
              >
                {option}
              </button>
            ))}
          </fieldset>

          <fieldset>
            <legend className="customize__option-title" style={text(245, 1473, 20)}>
              Type of yarn
            </legend>
            {yarns.map((option, index) => (
              <button
                key={option}
                type="button"
                className="customize__option"
                style={{ ...box(pillLefts[index], 1502, 110, 31), fontSize: px(18) }}
                aria-pressed={yarn === option}
                onClick={() => setYarn(option)}
              >
                {option}
              </button>
            ))}
          </fieldset>

          <label htmlFor="custom-elements" className="customize__option-title" style={text(245, 1550, 20)}>
            Add elements
          </label>
          <input
            id="custom-elements"
            className="customize__input"
            style={{ ...box(245, 1583, 503, 39), fontSize: px(18) }}
            placeholder="Write your elements ..."
            value={elements}
            onChange={(event) => setElements(event.target.value)}
          />
          {/* <ReferenceImage id="custom-reference" left={244} top={1620} /> */}
          <button
            type="button"
            className="figma-pill"
            style={{ ...box(579, 1628, 169, 38), fontSize: px(22.4) }}
            onClick={() =>
              navigate("/build-crochet", { state: { color, size, yarn, elements } })
            }
          >
            customize
          </button>

          <div className="customize__preview" style={box(874, 1250, 628, 435)} />
          <img
            style={box(1029, 1310, 316.89, 316.89)}
            src="/images/customize/custom-goose-bag.webp"
            alt="Red crochet shoulder bag with white geese"
          />
        </section>

        {/* 3. See it in your space (AR) ---------------------------------- */}
        <section aria-labelledby="ar-title">
          <div className="customize__card customize__card--white" style={box(122, 1943, 1486, 590)} />
          <div className="customize__card-inner customize__card-inner--light" style={box(163, 1984, 1405, 508)} />

          <img style={box(246.6, 2050.4, 40, 34.5)} src="/images/customize/icon-camera-white.svg" alt="" />
          <h2 id="ar-title" className="customize__section-title customize__white-text" style={text(304.8, 2044, 42)}>
            See it in your space
          </h2>
          <p style={text(244, 2111, 21.44)}>Use your camera to see the product in your spaces</p>

          <h3 className="customize__option-title" style={text(244, 2169, 20)}>
            Steps to see item
          </h3>
          <ol className="figma-flow customize__steps" style={{ ...box(247, 2200), fontSize: px(21.44) }}>
            <li style={{ width: px(584) }}>
              <b>1.</b> Open your camera after customization.
            </li>
            <li style={{ width: px(394) }}>
              <b>2.</b>Put the camera on your exact position of item.
            </li>
          </ol>

          <button
            type="button"
            className="figma-pill"
            style={{ ...box(244, 2357, 169, 38), fontSize: px(22.4) }}
            onClick={() => navigate("/ar")}
          >
            Try it in AR
          </button>

          <img
            className="customize__ar-photo"
            style={box(873, 2015, 628, 435)}
            src="/images/customize/custom-ar-room.webp"
            alt="Burgundy crochet tote with a goose, seen through the camera in a living room"
          />
        </section>
      </div>
    </div>
  );
}
