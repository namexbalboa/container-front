"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    title: React.ReactNode;
    description?: React.ReactNode;
    actions?: React.ReactNode;
    breadcrumbs?: React.ReactNode;
}

/**
 * Cabeçalho padrão de página (título + descrição + ações à direita).
 * Coloca uma divisória inferior pra separar do conteúdo.
 */
export function PageHeader({
    title,
    description,
    actions,
    breadcrumbs,
    className,
    ...props
}: PageHeaderProps) {
    return (
        <header
            className={cn(
                "flex flex-col gap-3 border-b border-[hsl(var(--border))] pb-5",
                className
            )}
            {...props}
        >
            {breadcrumbs && (
                <div className="text-sm text-[hsl(var(--muted-foreground))]">{breadcrumbs}</div>
            )}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold text-[hsl(var(--foreground))] sm:text-3xl">
                        {title}
                    </h1>
                    {description && (
                        <p className="text-sm text-[hsl(var(--muted-foreground))]">{description}</p>
                    )}
                </div>
                {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
            </div>
        </header>
    );
}
