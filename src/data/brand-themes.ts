export interface BrandTheme {
  id: string;
  name: string;
  bg: string;
  text: string;
  border: string;
}

export const BRAND_THEMES: BrandTheme[] = [
  {
    id: "primary",
    name: "Ordexe Blue",
    bg: "bg-primary",
    text: "text-primary",
    border: "border-primary",
  },
  {
    id: "indigo",
    name: "Indigo Rich",
    bg: "bg-indigo-500",
    text: "text-indigo-500",
    border: "border-indigo-500",
  },
  {
    id: "teal",
    name: "Teal",
    bg: "bg-teal-500",
    text: "text-teal-500",
    border: "border-teal-500",
  },
  {
    id: "cyan",
    name: "Cyan Rich",
    bg: "bg-cyan-500",
    text: "text-cyan-500",
    border: "border-cyan-500",
  },
  {
    id: "destructive",
    name: "Crimson Bold",
    bg: "bg-destructive",
    text: "text-destructive",
    border: "border-destructive",
  },
  {
    id: "chart-5",
    name: "Slate Modern",
    bg: "bg-chart-5",
    text: "text-chart-5",
    border: "border-chart-5",
  },
];
