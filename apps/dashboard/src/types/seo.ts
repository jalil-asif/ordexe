/** Mirrors the store-seo module in ordexe-api. */
export interface StoreSeo {
  seoTitle: string | null;
  seoDescription: string | null;
  /** False: the store's pages tell search engines not to index them. */
  allowIndexing: boolean;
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
  seoImage?: string;
  favicon?: string;
}
