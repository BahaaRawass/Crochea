import type { Tables } from "./generic";
import type { ProductColor } from "./products";

type LibraryDesignsTable = Tables["LibraryDesigns"];

/** How a design was made: with the AI generator or by customizing a product. */
export type LibraryKind = "ai" | "custom";

export type LibraryDesign = Omit<LibraryDesignsTable["Row"], "kind" | "colors"> & {
  kind: LibraryKind;
  colors: ProductColor[];
};

/** What the AI and Customize pages send when someone creates or orders a design. */
export type NewLibraryDesign = {
  kind: LibraryKind;
  title: string;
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
  /** True once the person has paid for it. */
  ordered?: boolean;
  /** Shown as the creator; "Guest" until accounts are added. */
  creatorName?: string;
};
