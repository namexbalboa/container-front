"use client";

import { useMemo } from "react";
import { DataFilters, type FilterField } from "@/components/composed/DataFilters";
import type { SearchFilters as SearchFiltersType, SearchResponse } from "@/types/api";

interface SearchFiltersProps {
    filtros: SearchFiltersType;
    filtrosDisponiveis?: SearchResponse["filtrosDisponiveis"];
    onChange: (filtros: SearchFiltersType) => void;
    onClear: () => void;
}

const STATUS_OPTIONS = [
    { value: "ativo", label: "Ativo" },
    { value: "inativo", label: "Inativo" },
    { value: "pendente", label: "Pendente" },
    { value: "aprovado", label: "Aprovado" },
    { value: "rejeitado", label: "Rejeitado" },
    { value: "cancelado", label: "Cancelado" },
    { value: "em_analise", label: "Em Análise" },
    { value: "suspenso", label: "Suspenso" },
];

const PRIORIDADE_OPTIONS = [
    { value: "baixa", label: "Baixa" },
    { value: "media", label: "Média" },
    { value: "alta", label: "Alta" },
    { value: "critica", label: "Crítica" },
];

export function SearchFilters({
    filtros,
    filtrosDisponiveis,
    onChange,
    onClear,
}: SearchFiltersProps) {
    const fields: FilterField[] = useMemo(() => {
        const f: FilterField[] = [
            {
                type: "multiSelect",
                name: "status",
                label: "Status",
                options: STATUS_OPTIONS,
            },
            {
                type: "multiSelect",
                name: "prioridade",
                label: "Prioridade",
                options: PRIORIDADE_OPTIONS,
            },
            { type: "dateRange", name: "data", label: "Período" },
        ];

        if (filtrosDisponiveis?.usuarios?.length) {
            f.push({
                type: "select",
                name: "usuario",
                label: "Usuário",
                placeholder: "Qualquer usuário",
                options: filtrosDisponiveis.usuarios.map((u) => ({ value: u.valor, label: u.label })),
            });
        }
        if (filtrosDisponiveis?.clientes?.length) {
            f.push({
                type: "select",
                name: "cliente",
                label: "Cliente",
                placeholder: "Qualquer cliente",
                options: filtrosDisponiveis.clientes.map((c) => ({ value: c.valor, label: c.label })),
            });
        }
        return f;
    }, [filtrosDisponiveis]);

    return (
        <DataFilters
            fields={fields}
            values={{
                status: filtros.status,
                prioridade: filtros.prioridade,
                dataFrom: filtros.dataInicio,
                dataTo: filtros.dataFim,
                usuario: filtros.usuario,
                cliente: filtros.cliente,
            }}
            onChange={(v) => {
                const status = Array.isArray(v.status) ? v.status : undefined;
                const prioridade = Array.isArray(v.prioridade) ? v.prioridade : undefined;
                onChange({
                    ...filtros,
                    status: status && status.length > 0 ? status : undefined,
                    prioridade: prioridade && prioridade.length > 0 ? prioridade : undefined,
                    dataInicio: (v.dataFrom as string) || undefined,
                    dataFim: (v.dataTo as string) || undefined,
                    usuario: v.usuario !== undefined && v.usuario !== "" ? Number(v.usuario) : undefined,
                    cliente: v.cliente !== undefined && v.cliente !== "" ? Number(v.cliente) : undefined,
                });
            }}
            onReset={onClear}
        />
    );
}
