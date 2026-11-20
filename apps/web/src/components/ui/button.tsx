import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 select-none",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-white hover:bg-primary-hover shadow-sm active:scale-[0.98]",
        liquid:
          "relative overflow-hidden bg-white/[0.06] dark:bg-white/[0.03] backdrop-blur-xl border border-white/20 dark:border-white/10 text-inherit hover:border-primary/50 hover:bg-primary/10 hover:shadow-[0_0_20px_rgba(153,0,17,0.25)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300",
        outline:
          "border border-border/80 bg-transparent hover:bg-black/5 dark:hover:bg-white/5 text-inherit",
        ghost:
          "bg-transparent hover:bg-black/5 dark:hover:bg-white/5 text-inherit",
        destructive:
          "bg-red-600/10 border border-red-600/30 text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white transition-all",
        glow:
          "bg-primary text-white font-semibold rounded-full hover:bg-primary-neon shadow-[0_0_20px_rgba(153,0,17,0.4)] hover:shadow-[0_0_30px_rgba(230,0,26,0.6)] hover:scale-[1.02] active:scale-[0.98]",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-lg px-8 text-base",
        icon: "h-9 w-9 p-0",
        pill: "h-9 px-5 rounded-full text-xs font-semibold uppercase tracking-wider",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
