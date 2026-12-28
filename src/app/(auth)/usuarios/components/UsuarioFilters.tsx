"use client";

import { useMemo } from "react";
import { DataFilters, type FilterField } from "@/components/composed/DataFilters";
import type { UsuarioFilters as UsuarioFiltersType, StatusUsuario } from "@/types/usuario";
import type { Perfil } from "@/types/perfil";

interface UsuarioFiltersProps {
    filters: UsuarioFiltersType;
    perfis: Perfil[];
    onChange: (filters: Partial<UsuarioFiltersType>) => void;
    onReset: () => void;
}

const STATUS_OPTIONS: { label: string; value: StatusUsuario }[] = [
    { label: "Ativo", value: "ativo" },
    { label: "Inativo", value: "inativo" },
    { label: "Bloqueado", value: "bloqueado" },
];

export function UsuarioFilters({ filters, perfis, onChange, onReset }: UsuarioFiltersProps) {
    const fields: FilterField[] = useMemo(
        () => [
            { type: "search", name: "search", placeholder: "Nome, email ou CPF..." },
            {
                type: "select",
                name: "idPerfil",
                label: "Perfil",
                placeholder: "Todos os perfis",
                options: (perfis || []).map((p) => ({
                    value: p.idPerfil,
                    label: p.nomePerfil,
                })),
            },
            {
                type: "select",
                name: "status",
                label: "Status",
                placeholder: "Todos os status",
                options: STATUS_OPTIONS,
            },
        ],
        [perfis]
    );

    return (
        <DataFilters
            fields={fields}
            values={{
                search: filters.search,
                idPerfil: filters.idPerfil,
                status: filters.status,
            }}
            onChange={(v) => {
                const idPerfilRaw = v.idPerfil;
                const idPerfil = idPerfilRaw !== undefined && idPerfilRaw !== "" ? Number(idPerfilRaw) : undefined;
                const perfil =
                    idPerfil !== undefined ? perfis.find((p) => p.idPerfil === idPerfil)?.nomePerfil : undefined;
                onChange({
                    page: 1,
                    search: (v.search as string) ?? "",
                    status: (v.status as StatusUsuario) || undefined,
                    idPerfil,
                    perfil,
                });
            }}
            onReset={onReset}
        />
    );
}
