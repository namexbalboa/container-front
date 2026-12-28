"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, X, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type FilterOption = { value: string | number; label: string };

export type FilterField =
    | {
          type: "search";
          name: string;
          placeholder?: string;
          debounceMs?: number;
      }
    | {
          type: "select";
          name: string;
          label: string;
          options: FilterOption[];
          placeholder?: string;
      }
    | {
          type: "dateRange";
          name: string; // prefixo: `${name}From`, `${name}To`
          label: string;
      }
    | {
          type: "numberRange";
          name: string; // prefixo: `${name}Min`, `${name}Max`
          label: string;
          placeholder?: { min?: string; max?: string };
          step?: number;
      }
    | {
          type: "multiSelect";
          name: string; // valor persistido como array (string[]) via JSON encode
          label: string;
          options: FilterOption[];
          placeholder?: string;
      };

export type FilterValues = Record<string, string | number | string[] | undefined>;

export interface DataFiltersProps {
    fields: FilterField[];
    values: FilterValues;
    onChange: (values: FilterValues) => void;
    onReset?: () => void;
    /**
     * Quantos campos mostrar inline antes de jogar o resto no popover "Mais filtros".
     * Default: 3 (search sempre conta como 1).
     */
    inlineLimit?: number;
    className?: string;
    resetLabel?: string;
    moreLabel?: string;
}

const isEmpty = (v: unknown) => v === undefined || v === null || v === "";

function useDebouncedValue<T>(value: T, delay: number): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const id = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(id);
    }, [value, delay]);
    return debounced;
}

function SearchField({
    field,
    value,
    onChange,
}: {
    field: Extract<FilterField, { type: "search" }>;
    value: string;
    onChange: (next: string) => void;
}) {
    const [local, setLocal] = useState(value);
    const debounced = useDebouncedValue(local, field.debounceMs ?? 300);
    const lastCommitted = useRef(value);

    // sync externo → local
    useEffect(() => {
        if (value !== lastCommitted.current) {
            setLocal(value);
            lastCommitted.current = value;
        }
    }, [value]);

    // debounced → externo
    useEffect(() => {
        if (debounced !== lastCommitted.current) {
            lastCommitted.current = debounced;
            onChange(debounced);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debounced]);

    return (
        <div className="relative min-w-[200px] flex-1">
            <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]"
                strokeWidth={2}
            />
            <Input
                type="search"
                value={local}
                onChange={(e) => setLocal(e.target.value)}
                placeholder={field.placeholder ?? "Buscar..."}
                className="h-9 pl-8"
                aria-label={field.placeholder ?? "Buscar"}
            />
        </div>
    );
}

// Setinha custom embutida via background — substitui a nativa, que tem
// posicionamento inconsistente entre browsers e contribui pro "texto cortado".
const SELECT_CHEVRON =
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20' stroke='%2364748b' stroke-width='1.5'><path stroke-linecap='round' stroke-linejoin='round' d='M6 8l4 4 4-4'/></svg>\")";

function SelectField({
    field,
    value,
    onChange,
}: {
    field: Extract<FilterField, { type: "select" }>;
    value: string;
    onChange: (next: string) => void;
}) {
    return (
        <select
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            aria-label={field.label}
            className="h-9 min-w-[150px] appearance-none rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] py-0 pl-3 pr-8 text-sm leading-none text-[hsl(var(--foreground))] shadow-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
            style={{
                backgroundImage: SELECT_CHEVRON,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right 0.5rem center",
                backgroundSize: "1rem 1rem",
            }}
        >
            <option value="">{field.placeholder ?? field.label}</option>
            {field.options.map((opt) => (
                <option key={String(opt.value)} value={String(opt.value)}>
                    {opt.label}
                </option>
            ))}
        </select>
    );
}

function NumberRangeField({
    field,
    min,
    max,
    onChange,
}: {
    field: Extract<FilterField, { type: "numberRange" }>;
    min: string;
    max: string;
    onChange: (min: string, max: string) => void;
}) {
    return (
        <div
            className="flex h-9 items-center overflow-hidden rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-sm shadow-sm focus-within:ring-2 focus-within:ring-[hsl(var(--ring))]"
            aria-label={field.label}
        >
            <input
                type="number"
                step={field.step ?? "any"}
                value={min}
                placeholder={field.placeholder?.min ?? "min"}
                onChange={(e) => onChange(e.target.value, max)}
                className="h-full w-24 border-0 bg-transparent px-2 text-sm leading-none text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] outline-none"
                aria-label={`${field.label} — mín`}
            />
            <span className="px-1 text-sm text-[hsl(var(--muted-foreground))]">—</span>
            <input
                type="number"
                step={field.step ?? "any"}
                value={max}
                placeholder={field.placeholder?.max ?? "máx"}
                onChange={(e) => onChange(min, e.target.value)}
                className="h-full w-24 border-0 bg-transparent px-2 text-sm leading-none text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] outline-none"
                aria-label={`${field.label} — máx`}
            />
        </div>
    );
}

function MultiSelectField({
    field,
    selected,
    onChange,
}: {
    field: Extract<FilterField, { type: "multiSelect" }>;
    selected: string[];
    onChange: (next: string[]) => void;
}) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        const onPointer = (e: PointerEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("pointerdown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onPointer);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const toggle = (value: string) => {
        const set = new Set(selected);
        if (set.has(value)) set.delete(value);
        else set.add(value);
        onChange([...set]);
    };

    const label =
        selected.length === 0
            ? field.placeholder ?? field.label
            : `${field.label} · ${selected.length}`;

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className="flex h-9 min-w-[150px] items-center justify-between gap-2 rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 text-sm leading-none text-[hsl(var(--foreground))] shadow-sm outline-none transition-colors hover:bg-[hsl(var(--accent))/30] focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]"
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <span className={selected.length === 0 ? "text-[hsl(var(--muted-foreground))]" : ""}>
                    {label}
                </span>
                <svg
                    width="16"
                    height="16"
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
                <div className="absolute left-0 top-full z-30 mt-1 max-h-72 w-60 overflow-y-auto rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-1 shadow-xl ring-1 ring-black/5">
                    <ul className="space-y-0.5">
                        {field.options.map((opt) => {
                            const v = String(opt.value);
                            const checked = selected.includes(v);
                            return (
                                <li key={v}>
                                    <label
                                        className={`flex cursor-pointer items-center gap-3 rounded-lg px-4 py-2.5 text-sm leading-none transition-colors ${
                                            checked
                                                ? "bg-[hsl(var(--primary))]/10 font-medium text-[hsl(var(--foreground))]"
                                                : "text-[hsl(var(--foreground))/85] hover:bg-[hsl(var(--primary))]/8 hover:text-[hsl(var(--foreground))]"
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggle(v)}
                                            className="h-4 w-4 rounded border-[hsl(var(--border))] accent-[hsl(var(--primary))]"
                                        />
                                        <span className="flex-1">{opt.label}</span>
                                    </label>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
}

function DateRangeField({
    field,
    from,
    to,
    onChange,
}: {
    field: Extract<FilterField, { type: "dateRange" }>;
    from: string;
    to: string;
    onChange: (from: string, to: string) => void;
}) {
    return (
        <div
            className="flex h-9 items-center overflow-hidden rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-sm shadow-sm focus-within:ring-2 focus-within:ring-[hsl(var(--ring))]"
            aria-label={field.label}
        >
            <input
                type="date"
                value={from}
                onChange={(e) => onChange(e.target.value, to)}
                className="h-full w-32 border-0 bg-transparent px-2 text-sm leading-none text-[hsl(var(--foreground))] outline-none"
                aria-label={`${field.label} — de`}
            />
            <span className="px-1 text-sm text-[hsl(var(--muted-foreground))]">—</span>
            <input
                type="date"
                value={to}
                onChange={(e) => onChange(from, e.target.value)}
                className="h-full w-32 border-0 bg-transparent px-2 text-sm leading-none text-[hsl(var(--foreground))] outline-none"
                aria-label={`${field.label} — até`}
            />
        </div>
    );
}

/**
 * Barra de filtros minimalista (linha única ~48px).
 *
 * - Campos inline até `inlineLimit` (default 3); restante num popover "Mais filtros".
 * - Search com debounce (300ms).
 * - Badge mostra quantos filtros estão ativos.
 * - Botão "Limpar" aparece apenas quando há filtros ativos.
 * - Tudo via tokens semânticos do design system — sem cor hardcoded.
 */
export function DataFilters({
    fields,
    values,
    onChange,
    onReset,
    inlineLimit = 3,
    className,
    resetLabel = "Limpar",
    moreLabel = "Mais",
}: DataFiltersProps) {
    const [overflowOpen, setOverflowOpen] = useState(false);
    const overflowRef = useRef<HTMLDivElement>(null);

    // Fecha popover ao clicar fora
    useEffect(() => {
        if (!overflowOpen) return;
        const onPointer = (e: PointerEvent) => {
            if (overflowRef.current && !overflowRef.current.contains(e.target as Node)) {
                setOverflowOpen(false);
            }
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOverflowOpen(false);
        };
        document.addEventListener("pointerdown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onPointer);
            document.removeEventListener("keydown", onKey);
        };
    }, [overflowOpen]);

    const activeCount = useMemo(() => {
        let n = 0;
        for (const f of fields) {
            if (f.type === "dateRange") {
                if (!isEmpty(values[`${f.name}From`]) || !isEmpty(values[`${f.name}To`])) n++;
            } else if (f.type === "numberRange") {
                if (!isEmpty(values[`${f.name}Min`]) || !isEmpty(values[`${f.name}Max`])) n++;
            } else if (f.type === "multiSelect") {
                const v = values[f.name];
                if (Array.isArray(v) && v.length > 0) n++;
            } else {
                if (!isEmpty(values[f.name])) n++;
            }
        }
        return n;
    }, [fields, values]);

    const setValue = (key: string, v: string | number | string[] | undefined) => {
        const next = { ...values };
        const empty = Array.isArray(v) ? v.length === 0 : isEmpty(v);
        if (empty) delete next[key];
        else next[key] = v;
        onChange(next);
    };

    const clearAll = () => {
        if (onReset) onReset();
        else onChange({});
    };

    const inlineFields = fields.slice(0, inlineLimit);
    const overflowFields = fields.slice(inlineLimit);

    const renderField = (field: FilterField, inline: boolean) => {
        if (field.type === "search") {
            return (
                <SearchField
                    key={field.name}
                    field={field}
                    value={String(values[field.name] ?? "")}
                    onChange={(v) => setValue(field.name, v)}
                />
            );
        }
        if (field.type === "select") {
            const control = (
                <SelectField
                    field={field}
                    value={String(values[field.name] ?? "")}
                    onChange={(v) => setValue(field.name, v)}
                />
            );
            return inline ? (
                <div key={field.name}>{control}</div>
            ) : (
                <div key={field.name} className="space-y-1">
                    <label className="text-xs font-medium text-[hsl(var(--muted-foreground))]">
                        {field.label}
                    </label>
                    {control}
                </div>
            );
        }
        if (field.type === "dateRange") {
            const fromKey = `${field.name}From`;
            const toKey = `${field.name}To`;
            const control = (
                <DateRangeField
                    field={field}
                    from={String(values[fromKey] ?? "")}
                    to={String(values[toKey] ?? "")}
                    onChange={(from, to) => {
                        const next = { ...values };
                        if (isEmpty(from)) delete next[fromKey];
                        else next[fromKey] = from;
                        if (isEmpty(to)) delete next[toKey];
                        else next[toKey] = to;
                        onChange(next);
                    }}
                />
            );
            return inline ? (
                <div key={field.name}>{control}</div>
            ) : (
                <div key={field.name} className="space-y-1">
                    <label className="text-xs font-medium text-[hsl(var(--muted-foreground))]">
                        {field.label}
                    </label>
                    {control}
                </div>
            );
        }
        if (field.type === "numberRange") {
            const minKey = `${field.name}Min`;
            const maxKey = `${field.name}Max`;
            const control = (
                <NumberRangeField
                    field={field}
                    min={String(values[minKey] ?? "")}
                    max={String(values[maxKey] ?? "")}
                    onChange={(minV, maxV) => {
                        const next = { ...values };
                        if (isEmpty(minV)) delete next[minKey];
                        else next[minKey] = minV;
                        if (isEmpty(maxV)) delete next[maxKey];
                        else next[maxKey] = maxV;
                        onChange(next);
                    }}
                />
            );
            return inline ? (
                <div key={field.name}>{control}</div>
            ) : (
                <div key={field.name} className="space-y-1">
                    <label className="text-xs font-medium text-[hsl(var(--muted-foreground))]">
                        {field.label}
                    </label>
                    {control}
                </div>
            );
        }
        // multiSelect
        const current = values[field.name];
        const selected = Array.isArray(current) ? current : [];
        const control = (
            <MultiSelectField
                field={field}
                selected={selected}
                onChange={(next) => setValue(field.name, next)}
            />
        );
        return inline ? (
            <div key={field.name}>{control}</div>
        ) : (
            <div key={field.name} className="space-y-1">
                <label className="text-xs font-medium text-[hsl(var(--muted-foreground))]">
                    {field.label}
                </label>
                {control}
            </div>
        );
    };

    return (
        <div
            className={cn(
                "flex flex-wrap items-center gap-2 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-2",
                className
            )}
            role="search"
        >
            {inlineFields.map((f) => renderField(f, true))}

            {overflowFields.length > 0 && (
                <div ref={overflowRef} className="relative">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setOverflowOpen((o) => !o)}
                        aria-expanded={overflowOpen}
                        aria-haspopup="dialog"
                        className="h-9 gap-2"
                    >
                        <SlidersHorizontal className="h-4 w-4" strokeWidth={2} />
                        {moreLabel}
                    </Button>
                    {overflowOpen && (
                        <div
                            role="dialog"
                            className="absolute right-0 top-full z-30 mt-1 w-80 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4 shadow-xl ring-1 ring-black/5"
                        >
                            <div className="grid gap-3">
                                {overflowFields.map((f) => renderField(f, false))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            <div className="ml-auto flex items-center gap-2">
                {activeCount > 0 && (
                    <>
                        <Badge variant="primary" size="sm">
                            {activeCount} {activeCount === 1 ? "filtro" : "filtros"}
                        </Badge>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={clearAll}
                            className="h-9 gap-1 text-[hsl(var(--muted-foreground))]"
                            aria-label={resetLabel}
                        >
                            <X className="h-4 w-4" strokeWidth={2} />
                            {resetLabel}
                        </Button>
                    </>
                )}
            </div>
        </div>
    );
}
