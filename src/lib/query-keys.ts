/**
 * Query keys shared by hooks in different files, kept here so those hook
 * files don't import each other.
 */
export const storefrontSectionsQueryKey = (storeId: string) =>
  ["storefront-sections", storeId] as const;
