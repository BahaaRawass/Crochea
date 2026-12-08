import type { Tables } from "./generic";
import type { ProductColor } from "./products";

type LibraryDesignsTable = Tables["LibraryDesigns"];

/** How a design was made: with the AI generator or by customizing a product. */
export type LibraryKind = "ai" | "custom";

export type LibraryDesign = Omit<LibraryDesignsTable["Row"], "kind" | "colors"> & {
  kind: LibraryKind;
  colors: ProductColor[];
};

/** What the AI and Build Crochet pages send when someone shares a design. */
export type NewLibraryDesign = {
  kind: LibraryKind;
  title: string;
  /** A few words from the creator (optional). */
  description?: string;
  /** Picture of the design (the AI result or the customized preview). */
  image: string;
  /** AI designs: what the person asked for. */
  prompt?: string;
  /** Customized designs: the choices made. */
  colors?: ProductColor[];
  size?: string;
  yarn?: string;
  elements?: string;
  /** The shop product it was based on, if any. */
  productId?: number;
};
