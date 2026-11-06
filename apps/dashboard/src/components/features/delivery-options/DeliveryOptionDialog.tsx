"use client";

import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@ordexe/ui/components/dialog";
import { Button } from "@ordexe/ui/components/button";
import { Input } from "@ordexe/ui/components/input";
import { Label } from "@ordexe/ui/components/label";
import { Textarea } from "@ordexe/ui/components/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@ordexe/ui/components/select";
import {
  useCreateDeliveryOption,
  useUpdateDeliveryOption,
} from "@/hooks/use-delivery-options";
import {
  DELIVERY_OPTION_TYPE,
  type DeliveryOption,
  type DeliveryOptionType,
} from "@ordexe/shared/types/storefront";

interface DeliveryOptionDialogProps {
  storePublicId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialData?: DeliveryOption;
}

interface FormValues {
  name: string;
  type: DeliveryOptionType;
  price: number;
  instructions: string;
}

export function DeliveryOptionDialog({
  storePublicId,
  open,
  onOpenChange,
  initialData,
}: DeliveryOptionDialogProps) {
  const isEditing = !!initialData;
  const { mutateAsync: createOption, isPending: isCreating } =
    useCreateDeliveryOption(storePublicId);
  const { mutateAsync: updateOption, isPending: isUpdating } =
    useUpdateDeliveryOption(storePublicId);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      name: "",
      type: DELIVERY_OPTION_TYPE.DELIVERY,
      price: 0,
      instructions: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (initialData) {
        reset({
          name: initialData.name,
          type: initialData.type,
          price: Number(initialData.price),
          instructions: initialData.instructions || "",
        });
      } else {
        reset({
          name: "",
          type: DELIVERY_OPTION_TYPE.DELIVERY,
          price: 0,
          instructions: "",
        });
      }
    }
  }, [open, initialData, reset]);

  const onSubmit = async (values: FormValues) => {
    try {
      if (isEditing) {
        await updateOption({
          deliveryOptionPublicId: initialData.publicId,
          payload: {
            ...values,
            instructions: values.instructions || undefined,
          },
        });
        toast.success("Delivery Option updated");
      } else {
        await createOption({
          ...values,
          instructions: values.instructions || undefined,
        });
        toast.success("Delivery Option created");
      }
      onOpenChange(false);
    } catch {
      toast.error(
        isEditing ? "Failed to update option" : "Failed to create option",
      );
    }
  };

  const isPending = isCreating || isUpdating;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-106.25">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Option" : "New Delivery Option"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">Display Name</Label>
            <Input
              id="name"
              placeholder="e.g., Inside Dhaka"
              {...register("name", { required: "Name is required" })}
            />
            {errors.name && (
              <p className="text-xs text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={DELIVERY_OPTION_TYPE.DELIVERY}>Delivery</SelectItem>
                      <SelectItem value={DELIVERY_OPTION_TYPE.PICKUP}>Pickup</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Price (Amount)</Label>
            <Input
              id="price"
              type="number"
              min="0"
              placeholder="e.g., 60"
              {...register("price", {
                required: "Price is required",
                valueAsNumber: true,
                min: { value: 0, message: "Price cannot be negative" },
              })}
            />
            {errors.price && (
              <p className="text-xs text-destructive">{errors.price.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="instructions">Instructions (Optional)</Label>
            <Textarea
              id="instructions"
              placeholder="e.g., Delivery within 2-3 business days"
              {...register("instructions")}
            />
          </div>

          <DialogFooter className="pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Save Option"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
