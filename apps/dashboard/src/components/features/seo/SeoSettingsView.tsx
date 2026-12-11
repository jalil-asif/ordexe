/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Controller, useForm, useWatch, type Control } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@ordexe/ui/components/button";
import { Card, CardContent } from "@ordexe/ui/components/card";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Skeleton } from "@ordexe/ui/components/skeleton";
import { Switch } from "@ordexe/ui/components/switch";
import { Textarea } from "@ordexe/ui/components/textarea";
import {
  homeDescription,
  homeTitle,
  SEO_DESCRIPTION_MAX,
  SEO_TITLE_MAX,
  SHARE_PLACEHOLDER,
} from "@ordexe/shared/lib/seo";
import { getStorefrontUrl } from "@ordexe/shared/lib/storefront-url";
import { ImageDropzone } from "@/components/common/ImageDropzone";
import { UpgradeBanner } from "@/components/features/billing/UpgradeBanner";
import { useFeatureEnabled } from "@/hooks/use-billing";
import { useStoreSeo, useUpdateStoreSeo } from "@/hooks/use-seo";
import { useStore } from "@/hooks/use-stores";
import { useAppearance } from "@/hooks/use-website-design";
import { toastMutationError } from "@/lib/mutation-errors";

interface SeoFormValues {
  seoTitle: string;
  seoDescription: string;
  allowIndexing: boolean;
  customMeta: string;
  seoImage: string;
  favicon: string;
}

export function SeoSettingsView({ storePublicId }: { storePublicId: string }) {
  const featureEnabled = useFeatureEnabled(storePublicId, "seo");

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20">
      <h2 className="text-2xl font-semibold tracking-tight">SEO</h2>
      {featureEnabled === undefined ? (
        <Skeleton className="h-64 w-full" />
      ) : featureEnabled ? (
        <SeoForm storePublicId={storePublicId} />
      ) : (
        <UpgradeBanner storePublicId={storePublicId} feature="seo" />
      )}
    </div>
  );
}

function SeoForm({ storePublicId }: { storePublicId: string }) {
  const { data: seo, isLoading, isError } = useStoreSeo(storePublicId);
  // Own sharing image: the plan's to give, like taking "Ordexe" off the titles.
  const ownImage = useFeatureEnabled(storePublicId, "seo-branding-removal");
  // Without that plan the image is only tried in the preview: never in the form, never saved.
  const [tryImage, setTryImage] = useState("");
  const save = useUpdateStoreSeo(storePublicId);
  const form = useForm<SeoFormValues>({
    defaultValues: {
      seoTitle: "",
      seoDescription: "",
      allowIndexing: true,
      customMeta: "",
      seoImage: "",
      favicon: "",
    },
  });
  const { control, register, setValue } = form;
  const [title, description, seoImage, favicon] = useWatch({
    control,
    name: ["seoTitle", "seoDescription", "seoImage", "favicon"],
  });

  useEffect(() => {
    if (!seo) return;
    form.reset({
      seoTitle: seo.seoTitle ?? "",
      seoDescription: seo.seoDescription ?? "",
      allowIndexing: seo.allowIndexing,
      customMeta: seo.customMeta ?? "",
      seoImage: seo.seoImage ?? "",
      favicon: seo.favicon ?? "",
    });
  }, [seo, form]);

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (isError) {
    return (
      <p className="text-sm text-muted-foreground">
        SEO settings could not be loaded. Please refresh the page.
      </p>
    );
  }

  const onImage = (name: "seoImage" | "favicon") => (url: string) =>
    setValue(name, url, { shouldDirty: true });
  const onTryImage = (url: string) => {
    URL.revokeObjectURL(tryImage);
    setTryImage(url);
  };

  return (
    <form
      onSubmit={form.handleSubmit((values) =>
        save.mutate(values, {
          onSuccess: () => toast.success("SEO settings saved"),
          // A refused tag is said under the field, not in a toast.
          onError: (error) =>
            error.fields?.customMeta
              ? form.setError("customMeta", { message: error.fields.customMeta })
              : toastMutationError(error),
        }),
      )}
      className="space-y-6"
    >
      <Card>
        <CardContent>
          <Controller
            control={control}
            name="allowIndexing"
            render={({ field }) => (
              <div className="flex items-center gap-4">
                <Switch
                  id="allow-indexing"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
                <Label htmlFor="allow-indexing" className="text-sm font-medium">
                  Allow store to appear in public directory and search results
                </Label>
              </div>
            )}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4">
          <h3 className="text-base font-semibold">Social sharing image and SEO</h3>
          {/* The preview needs less room than the fields, so it gets a fixed, narrower column. */}
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_23rem]">
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Image</Label>
                <p className="text-xs text-muted-foreground">
                  Shown when your link is shared. 1200 × 630 pixels works best.
                </p>
                {ownImage === false && (
                  <UpgradeBanner
                    storePublicId={storePublicId}
                    feature="seo-branding-removal"
                    message="Preview your own image."
                  />
                )}
                <ImageDropzone
                  storePublicId={storePublicId}
                  folder="seo-image"
                  label=""
                  caption={ownImage === false ? "Not saved" : "Sharing image"}
                  value={ownImage === false ? tryImage : seoImage}
                  onChange={ownImage === false ? onTryImage : onImage("seoImage")}
                  previewOnly={ownImage === false}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="seo-title" className="text-sm font-medium">
                  Home page title
                </Label>
                {/* The count sits inside the field, at its right end. */}
                <div className="relative">
                  <Input
                    id="seo-title"
                    maxLength={SEO_TITLE_MAX}
                    placeholder="Your store name"
                    className="pr-14"
                    {...register("seoTitle")}
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                    {title.length}/{SEO_TITLE_MAX}
                  </span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="seo-description" className="text-sm font-medium">
                  Meta description
                </Label>
                {/* The count sits in the field's bottom right corner; no resize handle to meet it there. */}
                <div className="relative">
                  <Textarea
                    id="seo-description"
                    maxLength={SEO_DESCRIPTION_MAX}
                    placeholder="Enter a description to get a better ranking on search engines like Google."
                    className="min-h-20 resize-none pb-7"
                    {...register("seoDescription")}
                  />
                  <span className="pointer-events-none absolute bottom-2.5 right-4 text-xs text-muted-foreground">
                    {description.length}/{SEO_DESCRIPTION_MAX}
                  </span>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Favicon</Label>
                <p className="text-xs text-muted-foreground">
                  Shown in your browser tab. PNG or ICO, 48 × 48 pixels works best.
                </p>
                <ImageDropzone
                  storePublicId={storePublicId}
                  folder="favicon"
                  label=""
                  caption="Favicon"
                  value={favicon}
                  onChange={onImage("favicon")}
                />
              </div>
            </div>
            <LinkPreview storePublicId={storePublicId} control={control} tryImage={tryImage} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-base font-semibold">Custom code</h3>
            <p className="text-sm text-muted-foreground">
              Paste the meta tag a service gives you to prove you own your store, like Google Search Console. Google
              can check your store address or your custom domain.
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="custom-meta" className="text-sm font-medium">
              Meta tags in head
            </Label>
            <Textarea
              id="custom-meta"
              rows={4}
              spellCheck={false}
              placeholder='<meta name="google-site-verification" content="..." />'
              className="min-h-24 font-mono text-xs"
              aria-invalid={Boolean(form.formState.errors.customMeta)}
              {...register("customMeta")}
            />
            <p className="text-xs text-muted-foreground">
              Accepted: site verification tags for Google, Bing, Yandex, Pinterest, Facebook, Naver and Baidu, and a
              keywords tag. Need another?{" "}
              <a href="mailto:support@ordexe.app" className="text-primary hover:underline">
                Email support
              </a>{" "}
              and we will check it.
            </p>
            {form.formState.errors.customMeta && (
              <p role="alert" className="text-sm text-destructive">
                {form.formState.errors.customMeta.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <Button type="submit" disabled={save.isPending || !form.formState.isDirty}>
        {save.isPending ? "Saving..." : "Save changes"}
      </Button>
    </form>
  );
}

/** A link to the store as it looks in a WhatsApp chat: image, title, description, address. */
function LinkPreview({
  storePublicId,
  control,
  tryImage,
}: {
  storePublicId: string;
  control: Control<SeoFormValues>;
  /** An image picked on a plan that cannot save it: shown here and nowhere else. */
  tryImage: string;
}) {
  const { store } = useStore(storePublicId);
  const { appearance } = useAppearance(storePublicId);
  const { data: seo } = useStoreSeo(storePublicId);
  const brandRemoved = useFeatureEnabled(storePublicId, "seo-branding-removal") === true;
  const [seoTitle, seoDescription, seoImage] = useWatch({
    control,
    name: ["seoTitle", "seoDescription", "seoImage"],
  });
  if (!store) return null;

  // What the storefront shares on every page: the uploaded image (a plan that
  // removes the SEO branding; the others only try one here), else the SEO
  // placeholder made from the store's name, else (a store without one) the
  // plain Ordexe image.
  const url = getStorefrontUrl(store);
  const image =
    (brandRemoved ? seoImage : tryImage) || seo?.seoPlaceholder || SHARE_PLACEHOLDER;
  const title = homeTitle(seoTitle, store.name, !brandRemoved);
  const text = homeDescription(seoDescription || appearance?.description, !brandRemoved);
  const host = new URL(url).host;

  return (
    <div className="space-y-3 lg:sticky lg:top-6 lg:self-start">
      <div>
        <p className="text-sm font-medium">Preview</p>
        <p className="text-xs text-muted-foreground">
          How your store link looks in a WhatsApp chat
        </p>
      </div>
      {/* WhatsApp's own colors: a chat, a sent message, the link card inside it. */}
      <div className="rounded-xl bg-[#ece5dd] p-4">
        <div className="rounded-lg bg-[#d9fdd3] p-1.5 shadow-sm">
          <div className="overflow-hidden rounded-md bg-[#cfeec8] text-[#111b21]">
            <img src={image} alt="" className="aspect-[1200/630] w-full object-cover" />
            <div className="space-y-0.5 px-3 py-2.5">
              <p className="truncate text-sm font-semibold leading-none mb-1">{title}</p>
              {text && <p className="line-clamp-2 text-xs text-[#54656f]">{text}</p>}
              <p className="truncate text-xs text-[#54656f]">{host}</p>
            </div>
          </div>
          <p className="break-all px-1.5 pb-1 pt-2 text-sm text-[#027eb5]">{url}</p>
        </div>
      </div>
      {/* The image has its banner; this one is for the brand in the title and the description. */}
      {!brandRemoved && (
        <UpgradeBanner
          storePublicId={storePublicId}
          feature="seo-branding-removal"
          message="Remove “Ordexe” branding."
        />
      )}
      <p className="text-xs text-muted-foreground">
        Chats show {host}.{" "}
        {!store.primaryDomain && (
          <>
            <Link
              href={`/admin/stores/${storePublicId}/settings/domain`}
              className="text-primary hover:underline"
            >
              Connect a domain
            </Link>{" "}
            to show your own.
          </>
        )}
      </p>
    </div>
  );
}
