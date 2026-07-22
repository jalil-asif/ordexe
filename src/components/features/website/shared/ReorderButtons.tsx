"use client";

import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export type MoveDirection = "UP" | "DOWN";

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
  return (
    <div className="flex items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-7 cursor-pointer"
        disabled={!canMoveUp || disabled}
        onClick={() => onMove("UP")}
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
        onClick={() => onMove("DOWN")}
        title="Move down"
      >
        <ArrowDownIcon className="size-3.5 text-muted-foreground" />
      </Button>
    </div>
  );
}
