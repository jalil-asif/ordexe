"use client";

import { useState } from "react";
import {
  PlusIcon,
  LayersIcon,
  LinkIcon,
  FileTextIcon,
  ImageIcon,
  VideoIcon,
  TimerIcon,
  MapPinIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { StorefrontSectionType } from "@/types/storefront";
import {
  AddCategorySectionForm,
  AddLinkSectionForm,
  AddTextSectionForm,
  AddImageSectionForm,
  AddVideoSectionForm,
  AddCountdownSectionForm,
  AddMapSectionForm,
} from "./sections";

export function AddSectionControl() {
  const [activeForm, setActiveForm] = useState<StorefrontSectionType | null>(
    null
  );

  const handleClose = () => setActiveForm(null);

  if (activeForm === "PRODUCT_CATEGORY") {
    return <AddCategorySectionForm onClose={handleClose} />;
  }
  if (activeForm === "LINK") {
    return <AddLinkSectionForm onClose={handleClose} />;
  }
  if (activeForm === "TEXT") {
    return <AddTextSectionForm onClose={handleClose} />;
  }
  if (activeForm === "IMAGE") {
    return <AddImageSectionForm onClose={handleClose} />;
  }
  if (activeForm === "VIDEO") {
    return <AddVideoSectionForm onClose={handleClose} />;
  }
  if (activeForm === "COUNTDOWN") {
    return <AddCountdownSectionForm onClose={handleClose} />;
  }
  if (activeForm === "MAP") {
    return <AddMapSectionForm onClose={handleClose} />;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className="w-full border-dashed gap-1.5 cursor-pointer h-11"
        >
          <PlusIcon className="size-4" />
          <span>Add storefront section</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-72 p-1.5 shadow-lg">
        <DropdownMenuItem
          onClick={() => setActiveForm("PRODUCT_CATEGORY")}
          className="cursor-pointer gap-3 p-2.5 rounded-lg focus:bg-accent/80"
        >
          <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <LayersIcon className="size-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-xs text-foreground">
              Product Category
            </span>
            <span className="text-[11px] text-muted-foreground leading-tight">
              Showcase a grid or list of products from a category
            </span>
          </div>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-1" />

        <DropdownMenuItem
          onClick={() => setActiveForm("LINK")}
          className="cursor-pointer gap-3 p-2.5 rounded-lg focus:bg-accent/80"
        >
          <div className="size-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0">
            <LinkIcon className="size-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-xs text-foreground">
              Link Section
            </span>
            <span className="text-[11px] text-muted-foreground leading-tight">
              Add external links, buttons, or custom redirects
            </span>
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => setActiveForm("TEXT")}
          className="cursor-pointer gap-3 p-2.5 rounded-lg focus:bg-accent/80"
        >
          <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
            <FileTextIcon className="size-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-xs text-foreground">
              Text & Announcement
            </span>
            <span className="text-[11px] text-muted-foreground leading-tight">
              Add rich text, store policies, or announcements
            </span>
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => setActiveForm("IMAGE")}
          className="cursor-pointer gap-3 p-2.5 rounded-lg focus:bg-accent/80"
        >
          <div className="size-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
            <ImageIcon className="size-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-xs text-foreground">
              Image Banner
            </span>
            <span className="text-[11px] text-muted-foreground leading-tight">
              Display promotional banners or showcase imagery
            </span>
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => setActiveForm("VIDEO")}
          className="cursor-pointer gap-3 p-2.5 rounded-lg focus:bg-accent/80"
        >
          <div className="size-8 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center shrink-0">
            <VideoIcon className="size-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-xs text-foreground">
              Video Player
            </span>
            <span className="text-[11px] text-muted-foreground leading-tight">
              Embed YouTube, Vimeo, or product review videos
            </span>
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => setActiveForm("COUNTDOWN")}
          className="cursor-pointer gap-3 p-2.5 rounded-lg focus:bg-accent/80"
        >
          <div className="size-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
            <TimerIcon className="size-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-xs text-foreground">
              Countdown Timer
            </span>
            <span className="text-[11px] text-muted-foreground leading-tight">
              Create urgency with limited-time deal timers
            </span>
          </div>
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => setActiveForm("MAP")}
          className="cursor-pointer gap-3 p-2.5 rounded-lg focus:bg-accent/80"
        >
          <div className="size-8 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center shrink-0">
            <MapPinIcon className="size-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-xs text-foreground">
              Map & Location
            </span>
            <span className="text-[11px] text-muted-foreground leading-tight">
              Embed physical store location on interactive map
            </span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
