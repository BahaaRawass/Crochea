export type CartProduct = {
  id: number;
  name: string;
  price: number;
  image: string;
  description?: string;
  summary?: string;
  color?: string;
};

export const products: CartProduct[] = [
  { id: 1, name: "Cozy Jacket", price: 40, image: "/images/wishlist/wish-jacket.webp" },
  { id: 2, name: "Laptop bag", price: 22, image: "/images/wishlist/wish-laptop-green.webp" },
  { id: 3, name: "Fairylight Lily", price: 15, image: "/images/wishlist/wish-lily.webp" },
  { id: 4, name: "Laptop bag", price: 22, image: "/images/wishlist/wish-laptop-red.webp" },
  {
    id: 5, name: "Burgundy Crochet Tote Bag", price: 22,
    image: "/images/cart/burgundy-tote.webp", color: "Burgundy/Pink",
    description: "A chunky-knit mini tote bag with an integrated top handle, a two-tone woven body, and a ...",
    summary: "Chunky-knit mini tote with a two-tone woven body and top handle.",
  },
  {
    id: 6, name: "Crochet Flower Bouquet", price: 25,
    image: "/images/cart/flower-bouquet.webp", color: "Burgundy/Pink",
    description: "A handcrafted crochet flower bouquet featuring large lilies, blooming roses, small buds, and delicate filler sprigs. The arrangement is wrapped ...",
    summary: "Handcrafted crochet flower bouquet with roses & lilies.",
  },
  {
    id: 7, name: "Burgundy Boot Cuffs", price: 15,
    image: "/images/cart/boot-cuffs.webp", color: "Burgundy",
    description: "A pair of handcrafted knit and crochet boot cuffs featuring a snug, ribbed ankle band that flares out into a delicate, lacy scalloped ruffle ...",
    summary: "Handcrafted crochet boot cuffs with ribbed ankle bands.",
  },
];
