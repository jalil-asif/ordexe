"use client";

import { useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { RefreshCwIcon, SmartphoneIcon } from "lucide-react";
import { getStoreById } from "@/services/store.service";

interface WebsitePhonePreviewProps {
  storeId: string;
}

export function WebsitePhonePreview({ storeId }: WebsitePhonePreviewProps) {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const { data: store, isLoading } = useQuery({
    queryKey: ["store", storeId],
    queryFn: () => getStoreById(storeId),
    staleTime: 5 * 60 * 1000,
  });

  const isCheckoutTab = pathname?.includes("/checkout");
  const storeSlug = store?.slug;
  const previewPath = storeSlug
    ? isCheckoutTab
      ? `/${storeSlug}/checkout`
      : `/${storeSlug}`
    : "";

  const handleRefresh = () => {
    queryClient.invalidateQueries();
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.location.reload();
    }
    toast.success("Live mobile preview refreshed");
  };

  return (
    <div className="w-full flex flex-col space-y-2 select-none">
      {/* Top action row */}
      <div className="flex items-center justify-between text-xs sm:text-sm font-medium px-1">
        <span className="text-muted-foreground">
          Save changes to see updates.
        </span>
        <button
          type="button"
          onClick={handleRefresh}
          className="text-primary font-bold hover:underline flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <RefreshCwIcon className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Phone Mockup Frame */}
      <div className="w-full max-w-85 sm:max-w-90 mx-auto rounded-[40px] border-10 border-border bg-card shadow-lg overflow-hidden h-165 sm:h-170 flex flex-col relative transition-all duration-300">
        {/* Top Speaker / Notch */}
        <div className="h-5 bg-border w-32 mx-auto rounded-b-2xl absolute top-0 left-1/2 -translate-x-1/2 z-50 flex items-center justify-center pointer-events-none">
          <div className="h-1 w-10 rounded-full bg-muted-foreground/30" />
        </div>

        {/* Live Interactive Iframe Preview */}
        <div className="flex-1 w-full h-full overflow-hidden pt-5 bg-background">
          {isLoading ? (
            <div className="p-6 space-y-5 pt-10">
              <Skeleton className="h-14 w-full rounded-2xl" />
              <Skeleton className="h-32 w-full rounded-2xl" />
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Skeleton className="h-40 rounded-2xl" />
                <Skeleton className="h-40 rounded-2xl" />
              </div>
            </div>
          ) : previewPath ? (
            <iframe
              ref={iframeRef}
              src={previewPath}
              className="w-full h-full border-0 bg-transparent"
              title="Storefront Interactive Preview"
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-6 text-center text-muted-foreground text-sm space-y-3">
              <SmartphoneIcon className="h-10 w-10 opacity-30 mx-auto" />
              <p className="font-semibold">Unable to load preview</p>
              <p className="text-xs max-w-50 opacity-80">
                Ensure the store setup is complete with a valid store slug.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
