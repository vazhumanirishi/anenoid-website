/** One generated page. */
export interface Built {
  path: string;
  title: string;
  description: string;
  html: string;
  /** false keeps it out of the sitemap and llms.txt (bag, checkout, 404). */
  index?: boolean;
  /** ISO date of the last real change. */
  lastmod?: string;
  /** Images for the image sitemap (site-relative). */
  images?: string[];
  /** The section of llms.txt it belongs to. */
  llm?: 'Product' | 'Discover' | 'Journal' | 'Support' | 'Company' | 'Policies';
  /** Plain text/markdown of the page for llms-full.txt. */
  markdown?: string;
}
