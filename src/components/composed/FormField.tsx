"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface FormFieldProps extends React.HTMLAttributes<HTMLDivElement> {
    label?: React.ReactNode;
    htmlFor?: string;
    description?: React.ReactNode;
    error?: React.ReactNode;
    required?: boolean;
    children: React.ReactNode;
}

/**
 * Wrapper de campo de formulário: label + input + descrição/erro.
 * O <input> (ou <select>, <textarea>) é o `children`.
 */
export function FormField({
    label,
    htmlFor,
    description,
    error,
    required,
    children,
    className,
    ...props
}: FormFieldProps) {
    return (
        <div className={cn("space-y-1.5", className)} {...props}>
            {label && (
                <label
                    htmlFor={htmlFor}
                    className="text-sm font-medium text-[hsl(var(--foreground))]"
                >
                    {label}
                    {required && (
                        <span className="ml-1 text-[hsl(var(--destructive))]" aria-hidden>
                            *
                        </span>
                    )}
                </label>
            )}
            {children}
            {error ? (
                <p className="text-xs text-[hsl(var(--destructive))]" role="alert">
                    {error}
                </p>
            ) : description ? (
                <p className="text-xs text-[hsl(var(--muted-foreground))]">{description}</p>
            ) : null}
        </div>
    );
}
