import { useQuery } from "@tanstack/react-query";
import { searchLocations } from "@/services/location.service";

export function useLocationSearch(query: string) {
  return useQuery({
    queryKey: ["locations", "search", query],
    queryFn: () => searchLocations(query),
    enabled: query.length >= 2,
    staleTime: 5 * 60 * 1000, // Cache results for 5 minutes
  });
}
