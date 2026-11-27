/**
 * Product photos that have a background-free version for the deals rail (made by docs/scene/cutouts.py).
 * Keyed by the product's photo. A photo that is not listed still hangs, as a card clipped to a hanger.
 *   hanger = our hanger goes inside the garment   own = the photo already has its hanger
 *   loop   = shoes and bags hang from a cord
 */
export type Hang = "hanger" | "own" | "loop";
export type Cutout = { src: string; width: number; height: number; hang: Hang };

const cut = (name: string, width: number, height: number, hang: Hang): Cutout => ({ src: `/images/cutout/${name}.webp`, width, height, hang });

// in the order they should appear: clothes, shoes and bags take turns
export const CUTOUTS: Record<string, Cutout> = {
  "/images/stock/jersey-black-custom.jpg": cut("jersey-black-custom", 640, 616, "hanger"),
  "/images/stock/running-red.jpg": cut("running-red", 640, 410, "loop"),
  "/images/stock/hoodie-white.jpg": cut("hoodie-white", 484, 694, "hanger"),
  "/images/stock/backpack-navy.jpg": cut("backpack-navy", 454, 662, "loop"),
  "/images/stock/tee-white.jpg": cut("tee-white", 640, 787, "own"),
  "/images/stock/bball-shoes-red.jpg": cut("bball-shoes-red", 640, 390, "loop"),
  "/images/stock/hoodie-brown.jpg": cut("hoodie-brown", 528, 644, "hanger"),
  "/images/shop/shoe-bag.jpg": cut("shoe-bag", 300, 605, "loop"),
  "/images/stock/sneakers-white-orange.jpg": cut("sneakers-white-orange", 640, 441, "loop"),
  "/images/stock/duffel-green.jpg": cut("duffel-green", 640, 376, "loop"),
  "/images/stock/cap-white.jpg": cut("cap-white", 640, 465, "loop"),
};
