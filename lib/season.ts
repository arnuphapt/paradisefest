/* Seasonal theme switch. Set to null to restore the regular scrapbook look (no xmas CSS, no decor, original art). */
export const SEASON: "xmas" | null = "xmas";

/* Scrapbook cut-out path; swaps to the seasonal set when a season is on. Only for names that exist in /public/scrapbook/<season>/. */
export function art(name: string): string {
  return SEASON ? `/scrapbook/${SEASON}/${name}.png` : `/scrapbook/${name}.png`;
}
