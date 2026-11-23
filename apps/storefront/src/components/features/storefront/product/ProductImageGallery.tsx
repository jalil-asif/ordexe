"use client";

import { MediaImage } from "@ordexe/ui/components/media-image";

interface ProductImageGalleryProps {
  productName: string;
  images: string[];
  activeIndex: number;
  onSelect: (index: number) => void;
  brandColor: string;
}

export function ProductImageGallery({
  productName,
  images,
  activeIndex,
  onSelect,
  brandColor,
}: ProductImageGalleryProps) {
  const activeImageUrl = images[activeIndex] || null;

  return (
    <div className="space-y-4">
      <div className="aspect-square w-full rounded-2xl bg-subtle/40 border border-border flex items-center justify-center overflow-hidden relative shadow-2xs">
        {activeImageUrl ? (
          <MediaImage
            src={activeImageUrl}
            alt={productName}
            fill
            sizes="(max-width: 768px) 100vw, 448px"
            className="object-cover transition-transform duration-500 hover:scale-105"
            loading="eager"
            fetchPriority="high"
          />
        ) : (
          <span className="text-6xl">🛍️</span>
        )}
      </div>

      {/* Thumbnails */}
      <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
        {images.length ? (
          images.map((imgUrl, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onSelect(idx)}
                className="size-14 sm:size-16 rounded-xl border-2 overflow-hidden relative shrink-0 transition-all cursor-pointer bg-subtle/30"
                style={{
                  borderColor: isSelected ? brandColor : "transparent",
                  opacity: isSelected ? 1 : 0.6,
                }}
              >
                <MediaImage
                  src={imgUrl}
                  alt={`${productName} thumbnail ${idx + 1}`}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </button>
            );
          })
        ) : (
          <div
            className="size-14 sm:size-16 rounded-xl border-2 overflow-hidden relative shrink-0 flex items-center justify-center bg-subtle/30"
            style={{ borderColor: brandColor }}
          >
            <span className="text-2xl">🛍️</span>
          </div>
        )}
      </div>
    </div>
  );
}
