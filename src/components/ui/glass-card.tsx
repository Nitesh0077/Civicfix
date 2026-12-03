import * as React from "react";
import { cn } from "@/lib/utils";

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  glow?: boolean;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, interactive, glow, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "glass-card rounded-2xl border border-border text-card-foreground transition-[transform,border-color,box-shadow] duration-300",
        interactive &&
          "cursor-pointer hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-hover focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);
GlassCard.displayName = "GlassCard";

export default GlassCard;
