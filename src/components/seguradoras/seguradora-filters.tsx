"use client";

import { useMemo } from "react";
import { DataFilters, type FilterField } from "@/components/composed/DataFilters";
import type { SeguradoraFilters as FiltersType } from "@/types/api";

interface SeguradoraFiltersProps {
    filters: FiltersType;
    onFiltersChange: (filters: FiltersType) => void;
    onClearFilters: () => void;
}

const UFS = [
    "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
    "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
    "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

export default function SeguradoraFilters({
    filters,
    onFiltersChange,
    onClearFilters,
}: SeguradoraFiltersProps) {
    const fields: FilterField[] = useMemo(
        () => [
            { type: "search", name: "search", placeholder: "Nome ou CNPJ..." },
            {
                type: "select",
                name: "status",
                label: "Status",
                placeholder: "Todos os status",
                options: [
                    { value: "ativa", label: "Ativa" },
                    { value: "inativa", label: "Inativa" },
                    { value: "suspensa", label: "Suspensa" },
                ],
            },
            {
                type: "select",
                name: "uf",
                label: "UF",
                placeholder: "Todas as UFs",
                options: UFS.map((uf) => ({ value: uf, label: uf })),
            },
            {
                type: "select",
                name: "temAverbacoes",
                label: "Averbações",
                placeholder: "Qualquer",
                options: [
                    { value: "true", label: "Com averbações" },
                    { value: "false", label: "Sem averbações" },
                ],
            },
            { type: "dateRange", name: "atualizacao", label: "Atualização" },
            {
                type: "numberRange",
                name: "valor",
                label: "Valor",
                placeholder: { min: "R$ mín", max: "R$ máx" },
            },
        ],
        []
    );

    return (
        <DataFilters
            fields={fields}
            values={{
                search: filters.nomeSeguradora || filters.cnpj,
                status: filters.status,
                uf: filters.uf,
                temAverbacoes:
                    filters.temAverbacoes === undefined ? undefined : String(filters.temAverbacoes),
                atualizacaoFrom: filters.dataInicioAtualizacao,
                atualizacaoTo: filters.dataFimAtualizacao,
                valorMin: filters.valorMinimo,
                valorMax: filters.valorMaximo,
            }}
            onChange={(v) => {
                const searchStr = (v.search as string) ?? "";
                const isCnpj = /^[\d.\-/]+$/.test(searchStr) && searchStr.replace(/\D/g, "").length >= 4;
                onFiltersChange({
                    ...filters,
                    nomeSeguradora: isCnpj ? "" : searchStr,
                    cnpj: isCnpj ? searchStr : "",
                    status: (v.status as any) || undefined,
                    uf: (v.uf as string) || "",
                    temAverbacoes:
                        v.temAverbacoes === undefined || v.temAverbacoes === ""
                            ? undefined
                            : v.temAverbacoes === "true",
                    dataInicioAtualizacao: (v.atualizacaoFrom as string) || "",
                    dataFimAtualizacao: (v.atualizacaoTo as string) || "",
                    valorMinimo:
                        v.valorMin !== undefined && v.valorMin !== "" ? Number(v.valorMin) : undefined,
                    valorMaximo:
                        v.valorMax !== undefined && v.valorMax !== "" ? Number(v.valorMax) : undefined,
                });
            }}
            onReset={onClearFilters}
        />
    );
}
