"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { useI18n } from "@/hooks/use-i18n";
import { FLAG_BY_LOCALE } from "./FlagIcons";
import type { SupportedLocale } from "@/i18n/config";

type Variant = "compact" | "full";

interface Props {
    variant?: Variant;
    className?: string;
}

export function LanguageSwitcher({ variant = "compact", className = "" }: Props) {
    const { currentLocale, changeLocale, supportedLocales, labels } = useI18n();
    const [open, setOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        if (!open) return;
        const onPointerDown = (e: PointerEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const onSelect = async (locale: SupportedLocale) => {
        setOpen(false);
        await changeLocale(locale);
    };

    if (!mounted) {
        return (
            <div className={`inline-flex items-center text-sm text-[hsl(var(--muted-foreground))] ${className}`} aria-hidden>
                🌐
            </div>
        );
    }

    const CurrentFlag = FLAG_BY_LOCALE[currentLocale];

    return (
        <div ref={wrapperRef} className={`relative inline-block text-left ${className}`}>
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2.5 text-sm font-medium text-[hsl(var(--foreground))] shadow-sm transition-colors hover:bg-[hsl(var(--accent))/40] focus:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label={`Idioma atual: ${labels[currentLocale]}`}
            >
                {CurrentFlag ? <CurrentFlag size={20} /> : <span aria-hidden>🌐</span>}
                {variant === "full" && <span className="leading-none">{labels[currentLocale]}</span>}
                <svg
                    width="14"
                    height="14"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="text-[hsl(var(--muted-foreground))]"
                    aria-hidden
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 8l4 4 4-4" />
                </svg>
            </button>

            {open && (
                <div
                    className="absolute right-0 z-30 mt-1 w-56 origin-top-right overflow-hidden rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-1 shadow-xl ring-1 ring-black/5 focus:outline-none"
                    role="menu"
                >
                    <ul className="space-y-0.5">
                        {supportedLocales.map((locale) => {
                            const Flag = FLAG_BY_LOCALE[locale];
                            const isCurrent = locale === currentLocale;
                            return (
                                <li key={locale}>
                                    <button
                                        type="button"
                                        onClick={() => onSelect(locale)}
                                        role="menuitem"
                                        className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm leading-none transition-colors focus:outline-none focus-visible:bg-[hsl(var(--primary))]/10 ${
                                            isCurrent
                                                ? "bg-[hsl(var(--primary))]/10 font-semibold text-[hsl(var(--foreground))]"
                                                : "text-[hsl(var(--foreground))/85] hover:bg-[hsl(var(--primary))]/8 hover:text-[hsl(var(--foreground))]"
                                        }`}
                                    >
                                        {Flag ? <Flag size={20} /> : <span aria-hidden>🌐</span>}
                                        <span className="flex-1 text-left">{labels[locale]}</span>
                                        {isCurrent && (
                                            <Check
                                                className="h-4 w-4 text-[hsl(var(--primary))]"
                                                strokeWidth={2.5}
                                                aria-hidden
                                            />
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
}
