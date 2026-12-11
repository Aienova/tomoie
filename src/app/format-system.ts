/** Number/currency formatting shared by the simulators and the directory — always French
 * conventions for now (the site launches in France); swap the locale here when it goes European. */
const NUMBER_LOCALE = "fr-FR";

export function formatNumber(value: number, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat(NUMBER_LOCALE, { maximumFractionDigits }).format(value);
}

export function formatEuro(value: number): string {
  return new Intl.NumberFormat(NUMBER_LOCALE, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(
    Math.round(value / 10) * 10
  );
}

export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat(NUMBER_LOCALE, { day: "numeric", month: "long", year: "numeric" }).format(new Date(isoDate));
}

export function clamp(value: number, min = 0, max = 100): number {
  return Math.min(Math.max(value, min), max);
}
