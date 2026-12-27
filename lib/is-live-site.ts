/**
 * True only on hyprnt.com. The catalogue, prices and orders are still sample data,
 * so none of them may show there. Remove this together with the samples.
 */
export const isLiveSite = process.env.VERCEL_ENV === "production";
