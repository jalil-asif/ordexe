/**
 * Query keys shared by hooks in different files, kept here so those hook
 * files don't import each other.
 */
export const storefrontSectionsQueryKey = (storePublicId: string) =>
  ["storefront-sections", storePublicId] as const;
