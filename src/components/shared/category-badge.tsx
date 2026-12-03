import React from "react";
import { cn } from "@/lib/utils";
import { getCategoryConfig } from "@/lib/constants/categories.constants";

export interface CategoryBadgeProps {
  category: string;
  className?: string;
  showIcon?: boolean;
}

export function CategoryBadge({
  category,
  className,
  showIcon = true,
}: CategoryBadgeProps) {
  const config = getCategoryConfig(category);
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border border-border bg-muted/50 text-foreground transition-colors select-none",
        className
      )}
    >
      {showIcon && <Icon className="w-3 h-3 text-muted-foreground shrink-0 stroke-[2]" />}
      <span>{config.label}</span>
    </span>
  );
}

export default CategoryBadge;
