import React from "react";
import { FolderX } from "lucide-react";
import { Button } from "../ui/button";

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({
  title = "No data found",
  description = "Get started by creating a new entry.",
  actionLabel,
  onAction,
  icon = <FolderX className="w-12 h-12 text-muted-foreground/60" aria-hidden="true" />,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 border border-border/80 rounded-2xl bg-card text-center">
      <div className="mb-4">{icon}</div>
      <h3 className="text-lg font-bold text-foreground mb-2">{title}</h3>
      <p className="text-muted-foreground text-sm mb-6 max-w-sm leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button type="button" onClick={onAction} variant="default">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
