"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * Input — átomo do design system (estilo shadcn).
 *
 * NÃO importa CSS específico de tela. Quem precisar de visual customizado
 * (ex.: tela de login, com altura maior e cor própria) passa o `className`
 * por prop — `cn()` faz merge corretamente sem `!important`.
 */
const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
    ({ className, type, ...props }, ref) => {
        return (
            <input
                type={type}
                ref={ref}
                className={cn(
                    "flex h-9 w-full rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-1 text-sm text-[hsl(var(--foreground))] shadow-sm transition-colors",
                    "placeholder:text-[hsl(var(--muted-foreground))]",
                    "file:border-0 file:bg-transparent file:text-sm file:font-medium",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-0",
                    "disabled:cursor-not-allowed disabled:opacity-50",
                    className
                )}
                {...props}
            />
        );
    }
);
Input.displayName = "Input";

export { Input };
