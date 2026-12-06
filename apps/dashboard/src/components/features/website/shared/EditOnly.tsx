"use client";

import type { PropsWithChildren } from "react";
import { useCanEditWebsite } from "../store-design-context";

/** What only someone who can change the website sees: the buttons that add, delete, reorder or reset. */
export function EditOnly({ children }: PropsWithChildren) {
  return useCanEditWebsite() ? <>{children}</> : null;
}
