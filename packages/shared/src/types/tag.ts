export const TAG_TYPE = {
  PRODUCT: "product",
  CUSTOMER: "customer",
} as const;

export type TagType = (typeof TAG_TYPE)[keyof typeof TAG_TYPE];

/** The API's limits (ordexe-api tags/dto/tag.dto.ts). */
export const MAX_TAGS = 5;
export const MAX_TAG_LENGTH = 50;

/**
 * What makes two labels one tag, as the API's tagKey: a slug that keeps
 * letters of every language ("Summer Sale" is "summer-sale").
 */
export function tagKey(label: string): string {
  return label
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");
}

export interface Tag {
  id: number;
  publicId: string;
  storeId: number;
  type: TagType;
  /** tagKey(label): two labels with one key are the same tag. */
  key: string;
  label: string;
  createdAt: string;
}
