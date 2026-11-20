import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 select-none",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-white shadow hover:bg-primary-hover",
        secondary:
          "border-transparent bg-muted/20 text-text hover:bg-muted/30",
        destructive:
          "border-transparent bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20",
        outline:
          "border border-border/80 text-text bg-transparent",
        liquid:
          "border border-white/15 bg-white/[0.08] dark:bg-white/[0.04] backdrop-blur-md text-inherit shadow-sm",
        glow:
          "border border-primary-neon/40 bg-primary/10 text-primary-neon shadow-[0_0_12px_rgba(230,0,26,0.25)]",
        success:
          "border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        warning:
          "border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
