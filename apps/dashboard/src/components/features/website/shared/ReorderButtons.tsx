"use client";

import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import { Button } from "@ordexe/ui/components/button";
import { useCanEditWebsite } from "../store-design-context";

export const MOVE_DIRECTION = {
  UP: "UP",
  DOWN: "DOWN",
} as const;

export type MoveDirection = (typeof MOVE_DIRECTION)[keyof typeof MOVE_DIRECTION];

interface ReorderButtonsProps {
  canMoveUp: boolean;
  canMoveDown: boolean;
  disabled?: boolean;
  onMove: (direction: MoveDirection) => void;
}

export function ReorderButtons({
  canMoveUp,
  canMoveDown,
  disabled,
  onMove,
}: ReorderButtonsProps) {
  const canEdit = useCanEditWebsite();
  if (!canEdit) return null;

  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-7 cursor-pointer"
        disabled={!canMoveUp || disabled}
        onClick={() => onMove(MOVE_DIRECTION.UP)}
        title="Move up"
      >
        <ArrowUpIcon className="size-3.5 text-muted-foreground" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-7 cursor-pointer"
        disabled={!canMoveDown || disabled}
        onClick={() => onMove(MOVE_DIRECTION.DOWN)}
        title="Move down"
      >
        <ArrowDownIcon className="size-3.5 text-muted-foreground" />
      </Button>
    </div>
  );
}
