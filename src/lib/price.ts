// Shared package-price logic, used by the tour cards, the tour page and the
// admin "Share / Post" tool so they always agree on what price is shown.

export type TourPrice = {
  /** Price the customer pays now (sale price when on sale). */
  current: number;
  /** Original price, only set when the tour is on sale. */
  original: number | null;
  onSale: boolean;
};

export function formatUsd(amount: number): string {
  const hasCents = Math.round(amount * 100) % 100 !== 0;
  return `$ ${amount.toLocaleString('en-US', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

/** Returns null when the price is hidden or not set ("Price on request"). */
export function resolveTourPrice(
  priceFrom: number | null | undefined,
  salePrice: number | null | undefined,
  showPrice: boolean
): TourPrice | null {
  const base = Number(priceFrom ?? 0);
  if (!showPrice || !(base > 0)) return null;
  const sale = salePrice == null ? null : Number(salePrice);
  if (sale != null && sale > 0 && sale < base) {
    return { current: sale, original: base, onSale: true };
  }
  return { current: base, original: null, onSale: false };
}
