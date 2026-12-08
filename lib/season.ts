/* Seasonal skin is a per-page opt-in: a Christmas page wraps its content in <div data-season="xmas"> and passes season="xmas" to
   seasonal components. Pages that pass nothing render the base skin. */
export type Season = "xmas";

/* Scrapbook cut-out path; the seasonal set when a season is given. Only for names that exist in /public/scrapbook/<season>/. */
export function art(name: string, season?: Season): string {
  return season ? `/scrapbook/${season}/${name}.png` : `/scrapbook/${name}.png`;
}
