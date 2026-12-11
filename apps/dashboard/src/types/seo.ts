/** Mirrors the store-seo module in ordexe-api. */
export interface StoreSeo {
  seoTitle: string | null;
  seoDescription: string | null;
  /** False: the store's pages tell search engines not to index them. */
  allowIndexing: boolean;
  /** Ownership meta tags (Google Search Console...), one per line, as the API wrote them. */
  customMeta: string | null;
  seoImage: string | null;
  favicon: string | null;
  /** The card made from the store's name: what links share until there is a seoImage. Not editable. */
  seoPlaceholder: string | null;
}

/** What a save sends: "" clears a text or an image. */
export interface UpdateStoreSeo {
  seoTitle?: string;
  seoDescription?: string;
  allowIndexing?: boolean;
  /** Pasted as the store has it; the API checks it and writes it back in one shape. */
  customMeta?: string;
  seoImage?: string;
  favicon?: string;
}
