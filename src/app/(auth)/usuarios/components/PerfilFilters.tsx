"use client";

import { useMemo } from "react";
import { DataFilters, type FilterField } from "@/components/composed/DataFilters";
import type { PerfilFilters as PerfilFiltersType } from "@/types/perfil";

interface PerfilFiltersProps {
    filters: PerfilFiltersType;
    onChange: (filters: Partial<PerfilFiltersType>) => void;
    onReset: () => void;
}

export function PerfilFilters({ filters, onChange, onReset }: PerfilFiltersProps) {
    const fields: FilterField[] = useMemo(
        () => [
            { type: "search", name: "search", placeholder: "Nome ou descrição..." },
            {
                type: "select",
                name: "ativo",
                label: "Status",
                placeholder: "Todos os status",
                options: [
                    { value: "true", label: "Ativos" },
                    { value: "false", label: "Inativos" },
                ],
            },
            {
                type: "select",
                name: "nivelAcesso",
                label: "Nível de acesso",
                placeholder: "Todos",
                options: [1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) })),
            },
        ],
        []
    );

    return (
        <DataFilters
            fields={fields}
            values={{
                search: filters.search,
                ativo:
                    filters.ativo === undefined || filters.ativo === null
                        ? undefined
                        : String(filters.ativo),
                nivelAcesso: filters.nivelAcesso,
            }}
            onChange={(v) =>
                onChange({
                    page: 1,
                    search: (v.search as string) ?? "",
                    ativo: v.ativo === undefined || v.ativo === "" ? undefined : v.ativo === "true",
                    nivelAcesso:
                        v.nivelAcesso !== undefined && v.nivelAcesso !== "" ? Number(v.nivelAcesso) : undefined,
                })
            }
            onReset={onReset}
        />
    );
}
