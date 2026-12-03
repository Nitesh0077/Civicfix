"use client";

import React from "react";
import { Check } from "lucide-react";
import { IssueCategory } from "@/lib/constants/categories.constants";
import { cn } from "@/lib/utils";

interface CategoryCardProps {
  category: IssueCategory;
  isSelected: boolean;
  onSelect: (categoryId: string) => void;
}

export function CategoryCard({
  category,
  isSelected,
  onSelect,
}: CategoryCardProps) {
  const Icon = category.icon;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      onClick={() => onSelect(category.id)}
      className={cn(
        "relative w-full text-left rounded-xl p-4 sm:p-5 transition-colors duration-300 cursor-pointer group flex flex-col justify-between border bg-card shadow-none",
        "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary",
        isSelected
          ? "border-primary bg-primary/5 ring-1 ring-primary"
          : "border-border hover:border-foreground/30"
      )}
    >
      {/* Top Row: Icon Tile & Checkmark */}
      <div className="w-full flex items-center justify-between mb-3">
        <div
          className={cn(
            "w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border transition-colors",
            isSelected
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-muted text-foreground border-border group-hover:border-foreground/30"
          )}
          aria-hidden="true"
        >
          <Icon className="w-4 h-4 stroke-[2]" />
        </div>

        {/* Selected Checkmark Indicator */}
        <div
          className={cn(
            "w-5 h-5 rounded-full flex items-center justify-center transition-colors",
            isSelected
              ? "bg-primary text-primary-foreground"
              : "border border-border opacity-0 group-hover:opacity-40"
          )}
          aria-hidden="true"
        >
          <Check className="w-3 h-3 stroke-[2.5]" />
        </div>
      </div>

      {/* Category Name & Short Description */}
      <div className="space-y-1">
        <h3
          className={cn(
            "text-sm font-semibold tracking-tight transition-colors",
            isSelected ? "text-primary" : "text-foreground"
          )}
        >
          {category.name}
        </h3>
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
          {category.description}
        </p>
      </div>
    </button>
  );
}

export default CategoryCard;
