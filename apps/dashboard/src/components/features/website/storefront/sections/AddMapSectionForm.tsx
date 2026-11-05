"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { useCreateStorefrontSection } from "@/hooks/use-website-design";
import { useDesignStorePublicId } from "../../store-design-context";
import { DesignCard } from "../../shared/DesignCard";
import { STOREFRONT_SECTION_TYPE } from "@ordexe/shared/types/storefront";

interface AddMapSectionFormProps {
  onClose: () => void;
}

export function AddMapSectionForm({ onClose }: AddMapSectionFormProps) {
  const storePublicId = useDesignStorePublicId();
  const [title, setTitle] = useState("Our Location");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("23.8103");
  const [longitude, setLongitude] = useState("90.4125");

  const createMutation = useCreateStorefrontSection(storePublicId, {
    onSuccess: () => {
      toast.success("Map section added to storefront");
      onClose();
    },
    onError: (err) => toast.error(err.message || "Failed to add map section"),
  });

  return (
    <DesignCard>
      <div className="flex items-center justify-between border-b border-border pb-2">
        <h3 className="font-medium text-sm text-foreground">Map Section</h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="map-title"
            className="text-xs font-semibold text-foreground"
          >
            Title
          </Label>
          <Input
            id="map-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Visit Our Showroom"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="map-address"
            className="text-xs font-semibold text-foreground"
          >
            Address Label
          </Label>
          <Input
            id="map-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="e.g. 123 Main Street, Dhaka, Bangladesh"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label
              htmlFor="map-lat"
              className="text-xs font-semibold text-foreground"
            >
              Latitude
            </Label>
            <Input
              id="map-lat"
              type="number"
              step="any"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="map-lng"
              className="text-xs font-semibold text-foreground"
            >
              Longitude
            </Label>
            <Input
              id="map-lng"
              type="number"
              step="any"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-end pt-2 border-t border-border">
          <Button
            type="button"
            onClick={() =>
              createMutation.mutate({
                type: STOREFRONT_SECTION_TYPE.MAP,
                title: title.trim() || "Our Location",
                config: {
                  address: address.trim() || undefined,
                  latitude: parseFloat(latitude) || 23.8103,
                  longitude: parseFloat(longitude) || 90.4125,
                  zoom: 15,
                },
              })
            }
            disabled={createMutation.isPending}
          >
            Add section
          </Button>
        </div>
      </div>
    </DesignCard>
  );
}
