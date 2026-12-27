import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "neutral" | "accent" | "success" | "warning" | "danger";

const badgeVariants: Record<BadgeVariant, string> = {
  neutral: "bg-surface-muted text-graphite border-dust-grey",
  accent: "bg-accent-soft text-stormy-teal border-stormy-teal/30",
  success: "bg-stormy-teal/12 text-stormy-teal border-stormy-teal/30",
  warning: "bg-yale-blue/10 text-yale-blue border-yale-blue/25",
  danger: "bg-danger/10 text-danger border-danger/20",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-medium",
        badgeVariants[variant],
        className
      )}
      {...props}
    />
  );
}
