import { getCachedPublicLandingData } from "@ordexe/shared/storefront-api/public";
import { orNotFound } from "@/lib/storefront-fetch";
import { SearchProducts } from "./SearchProducts";

interface SearchResultsProps {
  storeSlug: string;
  query: string;
}

/** The search page: its heading comes from the server, the products from the browser (see SearchProducts). */
export async function SearchResults({ storeSlug, query }: SearchResultsProps) {
  const search = query.trim();
  const { store } = await orNotFound(getCachedPublicLandingData(storeSlug));

  return (
    <main className="max-w-4xl mx-auto px-4 py-6 w-full flex-1 space-y-6 pb-28">
      <div className="border-b border-border pb-5">
        <h1 className="text-lg sm:text-xl font-bold text-foreground">
          {search ? <>Results for “{query}”</> : "Search"}
        </h1>
      </div>

      {search ? (
        <SearchProducts storeSlug={storeSlug} store={store} search={search} />
      ) : (
        <p className="text-sm text-muted-foreground">
          Use the search button at the top to find a product by name.
        </p>
      )}
    </main>
  );
}
