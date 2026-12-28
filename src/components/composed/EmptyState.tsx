"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
    icon?: React.ReactNode;
    title: React.ReactNode;
    description?: React.ReactNode;
    action?: React.ReactNode;
}

/**
 * Estado vazio padrão — usar em listas/tabelas sem resultado, telas em branco, etc.
 * Centralizado, com ícone opcional e CTA opcional.
 */
export function EmptyState({
    icon,
    title,
    description,
    action,
    className,
    ...props
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-[hsl(var(--border))] bg-[hsl(var(--card))] px-6 py-10 text-center",
                className
            )}
            {...props}
        >
            {icon && (
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))]">
                    {icon}
                </div>
            )}
            <div className="space-y-1">
                <h3 className="text-base font-semibold text-[hsl(var(--foreground))]">{title}</h3>
                {description && (
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">{description}</p>
                )}
            </div>
            {action && <div className="mt-2">{action}</div>}
        </div>
    );
}
