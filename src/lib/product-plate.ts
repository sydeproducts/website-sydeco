/**
 * Canonical product plate resolver (DESIGN.md §Product brands & Neutral Logo Rule):
 * - MiniFW-AI editions use the exported MiniFW-AI mark.
 * - Products without a dedicated mark (useIconInsteadOfImage) use the Sydeco plate.
 * - All other products render their real mark from public/.
 */
export function productPlateAsset(
  slug: string,
  image: string,
  useIconInsteadOfImage?: boolean
): { src: string; alt: string; isSydeco: boolean } {
  if (slug.startsWith("mini-fw-ai")) {
    return { src: "/products/MiniFW-AI.png", alt: "MiniFW-AI", isSydeco: false };
  }
  if (useIconInsteadOfImage || !image) {
    return { src: "/logo-sydeco.png", alt: "Sydeco", isSydeco: true };
  }
  return { src: image, alt: "", isSydeco: false };
}
