"use client";

import React, { useState, useMemo } from "react";
import { Search, X } from "lucide-react";
import { IssueCategory } from "@/lib/constants/categories.constants";
import { CategoryCard } from "./category-card";

interface CategoryGridProps {
  categories: IssueCategory[];
  selectedCategory: string;
  onSelectCategory: (categoryId: string) => void;
}

export function CategoryGrid({
  categories,
  selectedCategory,
  onSelectCategory,
}: CategoryGridProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories;
    const query = searchQuery.toLowerCase().trim();
    return categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(query) ||
        cat.description.toLowerCase().includes(query)
    );
  }, [categories, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Search Input Box */}
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search categories"
          className="w-full h-11 pl-9 pr-9 text-base rounded-lg border border-border bg-card text-foreground placeholder:text-muted-foreground transition-colors focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary shadow-none"
          aria-label="Search issue categories"
        />
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none"
          aria-hidden="true"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Grid of Categories */}
      {filteredCategories.length > 0 ? (
        <div
          role="radiogroup"
          aria-label="Issue Categories"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4"
        >
          {filteredCategories.map((category) => (
            <CategoryCard
              key={category.id}
              category={category}
              isSelected={selectedCategory === category.id}
              onSelect={onSelectCategory}
            />
          ))}
        </div>
      ) : (
        <div className="p-8 text-center rounded-xl border border-dashed border-border bg-card space-y-2">
          <p className="text-sm font-semibold text-foreground">No matching categories found</p>
          <p className="text-xs text-muted-foreground">
            Try searching with a different term or select &quot;Other&quot; to report this issue.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="text-xs font-semibold text-primary hover:underline pt-1"
          >
            View all categories
          </button>
        </div>
      )}
    </div>
  );
}

export default CategoryGrid;
