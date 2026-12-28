"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
    "inline-flex items-center font-medium rounded-full ring-1 ring-inset transition-colors",
    {
        variants: {
            variant: {
                default:
                    "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] ring-[hsl(var(--border))]",
                primary:
                    "bg-[hsl(var(--primary))/12] text-[hsl(var(--primary))] ring-[hsl(var(--primary))/30]",
                secondary:
                    "bg-[hsl(var(--secondary))] text-[hsl(var(--secondary-foreground))] ring-[hsl(var(--border))]",
                success:
                    "bg-[hsl(var(--success))/14] text-[hsl(var(--success))] ring-[hsl(var(--success))/30]",
                warning:
                    "bg-[hsl(var(--warning))/14] text-[hsl(var(--warning))] ring-[hsl(var(--warning))/30]",
                danger:
                    "bg-[hsl(var(--destructive))/14] text-[hsl(var(--destructive))] ring-[hsl(var(--destructive))/30]",
                info:
                    "bg-[hsl(var(--info))/14] text-[hsl(var(--info))] ring-[hsl(var(--info))/30]",
            },
            size: {
                sm: "px-2 py-0.5 text-xs",
                md: "px-2.5 py-1 text-sm",
                lg: "px-3 py-1.5 text-base",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "md",
        },
    }
);

export interface BadgeProps
    extends React.HTMLAttributes<HTMLSpanElement>,
        VariantProps<typeof badgeVariants> {}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
    ({ className, variant, size, ...props }, ref) => (
        <span
            ref={ref}
            className={cn(badgeVariants({ variant, size }), className)}
            {...props}
        />
    )
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
