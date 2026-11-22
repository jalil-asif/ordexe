import type { Tag, TagType } from "@ordexe/shared/types/tag";
import type { Paginated } from "@ordexe/shared/types/pagination";
import { api } from "@ordexe/shared/lib/https";

/** A page of the store's tags of `type` by label; `search` is part of a label. */
export const getTags = (
  storePublicId: string,
  query: { type: TagType; search?: string; page: number }
) => {
  const params = new URLSearchParams({ type: query.type, page: String(query.page) });
  if (query.search) params.set("search", query.search);
  return api.get<Paginated<Tag>>(`/stores/${storePublicId}/tags?${params.toString()}`);
};
