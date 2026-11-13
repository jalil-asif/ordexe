/** One page of a list, as the API's nestjs-paginate sends it. */
export interface Paginated<T> {
  data: T[];
  meta: {
    itemsPerPage: number;
    totalItems: number;
    currentPage: number;
    /** 0 when there are no items. */
    totalPages: number;
    sortBy: [string, "ASC" | "DESC"][];
    search?: string;
    filter?: Record<string, string | string[]>;
  };
  links: {
    first?: string;
    previous?: string;
    current: string;
    next?: string;
    last?: string;
  };
}
