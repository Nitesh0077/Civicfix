import React from "react";
import {
  Construction,
  Trash2,
  Lightbulb,
  Droplets,
  Waves,
  AlertCircle,
} from "lucide-react";

interface CategoryIconProps {
  category?: string | null;
  className?: string;
}

export function CategoryIcon({ category, className }: CategoryIconProps) {
  const clean = (category || "").toLowerCase().replace(/[\s-]+/g, "_");

  if (clean.includes("road") || clean.includes("pothole")) {
    return <Construction className={className} />;
  }
  if (clean.includes("garbage") || clean.includes("waste") || clean.includes("sanitation")) {
    return <Trash2 className={className} />;
  }
  if (clean.includes("light") || clean.includes("electric")) {
    return <Lightbulb className={className} />;
  }
  if (clean.includes("water") || clean.includes("leak")) {
    return <Droplets className={className} />;
  }
  if (clean.includes("drain") || clean.includes("sew")) {
    return <Waves className={className} />;
  }

  return <AlertCircle className={className} />;
}
