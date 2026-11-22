"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { TAG_TYPE, type TagType } from "@ordexe/shared/types/tag";
import { getTags } from "@/services/tag.service";
import { productsQueryKey } from "@/hooks/use-products";
import { customersKeys } from "@/hooks/use-customers";
import { useDebounce } from "@/hooks/use-debounce";

// Under the products' and customers' keys: tags come and go with them, so
// saving or deleting one reloads these lists too.
const tagsQueryKey = (storePublicId: string, type: TagType, search: string) =>
  type === TAG_TYPE.PRODUCT
    ? [...productsQueryKey(storePublicId), "tags", search]
    : [...customersKeys.all(storePublicId), "tags", search];

/**
 * The store's tags of `type` whose label has `search`, 10 at a time.
 * Give the list `onScroll`: it loads the next 10 near the end.
 */
export function useTags(storePublicId: string, type: TagType, search: string, enabled = true) {
  const debouncedSearch = useDebounce(search.trim(), 300);
  const { data, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } = useInfiniteQuery({
    queryKey: tagsQueryKey(storePublicId, type, debouncedSearch),
    queryFn: ({ pageParam }) =>
      getTags(storePublicId, { type, search: debouncedSearch, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.currentPage < meta.totalPages ? meta.currentPage + 1 : undefined,
    enabled: Boolean(storePublicId) && enabled,
  });

  const onScroll = (e: React.UIEvent<HTMLElement>) => {
    const list = e.currentTarget;
    const nearEnd = list.scrollHeight - list.scrollTop - list.clientHeight < 40;
    if (nearEnd && hasNextPage && !isFetchingNextPage) fetchNextPage();
  };

  return {
    tags: data?.pages.flatMap((page) => page.data) ?? [],
    isLoading: isLoading || isFetchingNextPage,
    onScroll,
  };
}
