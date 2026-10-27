import { api } from "@ordexe/shared/lib/https";

export interface LocationResult {
  city: string;
  country: string;
  countryCode: string;
  timezone: string;
  currency: string;
  currencySymbol: string;
  phonePrefix: string;
  province: string;
  label: string; // "Dhaka, Bangladesh"
}

export const searchLocations = (query: string) => {
  return api.get<LocationResult[]>(`/locations/search`, { params: { q: query } });
};
