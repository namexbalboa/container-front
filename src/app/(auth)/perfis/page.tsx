"use client";

import { useCallback, useEffect, useState } from "react";
import { PerfilFilters } from "../usuarios/components/PerfilFilters";
import { PerfilTable } from "../usuarios/components/PerfilTable";
import { PerfilForm } from "../usuarios/components/PerfilForm";
import EditarPermissoesDialog from "../usuarios/components/EditarPermissoesDialog";
import { useAlert } from "@/contexts/AlertContext";
import { usePermissions } from "@/hooks/use-permissions";
import {
    listarPerfis,
    excluirPerfil,
    atualizarPerfil,
} from "@/lib/perfis/api";
import type { Perfil, PerfilFilters as PerfilFiltersType } from "@/types/perfil";

type PaginationState = {
    page: number;
    pages: number;
    limit: number;
    total: number;
};

const DEFAULT_PAGINATION: PaginationState = {
    page: 1,
    pages: 1,
    limit: 10,
    total: 0,
};

const DEFAULT_FILTERS: PerfilFiltersType = {
    page: 1,
    limit: 10,
    search: "",
    ativo: undefined,
    nivelAcesso: undefined,
};

function normalizeItems<T>(payload: any): T[] {
    if (!payload) return [];
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload.items)) return payload.items;
    if (Array.isArray(payload.data)) return payload.data;
    return [];
}

function normalizePagination(
    payload: any,
    fallback: { page: number; limit: number },
    totalItems: number
): PaginationState {
    const raw = payload?.pagination ?? payload?.meta ?? {};
    const page = Number(raw.page ?? raw.currentPage ?? fallback.page) || fallback.page;
    const limit = Number(raw.limit ?? raw.perPage ?? fallback.limit) || fallback.limit;
    const total =
        Number(
            raw.total ?? raw.totalItems ?? raw.count ?? payload?.total ?? totalItems
        ) || totalItems;
    const pages =
        Number(raw.pages ?? raw.totalPages ?? (limit > 0 ? Math.ceil(total / limit) : 1)) || 1;
    return {
        page: page < 1 ? 1 : page,
        pages: pages < 1 ? 1 : pages,
        limit,
        total,
    };
}

export default function PerfisPage() {
    const { showAlert } = useAlert();
    const { isAdmin } = usePermissions();

    const [perfis, setPerfis] = useState<Perfil[]>([]);
    const [pagination, setPagination] = useState<PaginationState>(DEFAULT_PAGINATION);
    const [filters, setFilters] = useState<PerfilFiltersType>(DEFAULT_FILTERS);
    const [loading, setLoading] = useState<boolean>(true);
    const [formOpen, setFormOpen] = useState(false);
    const [perfilSelecionado, setPerfilSelecionado] = useState<Perfil | null>(null);
    const [permissoesOpen, setPermissoesOpen] = useState(false);
    const [perfilPermissoes, setPerfilPermissoes] = useState<Perfil | null>(null);

    const load = useCallback(async () => {
        try {
            setLoading(true);
            const response = await listarPerfis(filters);
            if (!response.success) {
                throw new Error(response.message || "Não foi possível carregar os perfis.");
            }
            const data = (response as any).data ?? response;
            const items = normalizeItems<Perfil>(data);
            const pag = normalizePagination(
                data,
                { page: filters.page ?? 1, limit: filters.limit ?? 10 },
                items.length
            );
            setPerfis(items);
            setPagination(pag);
        } catch (error: any) {
            showAlert(error?.message || "Erro ao carregar perfis.");
            setPerfis([]);
            setPagination(DEFAULT_PAGINATION);
        } finally {
            setLoading(false);
        }
    }, [filters, showAlert]);

    useEffect(() => {
        void load();
    }, [load]);

    const handleFiltersChange = (changes: Partial<PerfilFiltersType>) => {
        setFilters((prev) => ({
            ...prev,
            ...changes,
            page: changes.page ?? prev.page ?? 1,
            limit: changes.limit ?? prev.limit ?? 10,
        }));
    };

    const handleNew = () => {
        setPerfilSelecionado(null);
        setFormOpen(true);
    };

    const handleEdit = (perfil: Perfil) => {
        setPerfilSelecionado(perfil);
        setFormOpen(true);
    };

    const handleDelete = async (perfil: Perfil) => {
        try {
            const response = await excluirPerfil(perfil.idPerfil);
            if (!response.success) {
                throw new Error(response.message || "Não foi possível excluir o perfil.");
            }
            showAlert("Perfil excluído com sucesso!");
            await load();
        } catch (error: any) {
            showAlert(error?.message || "Erro ao excluir perfil.");
        }
    };

    const handleStatusChange = async (perfil: Perfil, ativo: boolean) => {
        try {
            const response = await atualizarPerfil(perfil.idPerfil, { ativo });
            if (!response.success) {
                throw new Error(response.message || "Não foi possível atualizar o status.");
            }
            showAlert(ativo ? "Perfil ativado!" : "Perfil desativado!");
            await load();
        } catch (error: any) {
            showAlert(error?.message || "Erro ao atualizar status.");
        }
    };

    const handleEditPermissoes = (perfil: Perfil) => {
        setPerfilPermissoes(perfil);
        setPermissoesOpen(true);
    };

    return (
        <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
            <div className="border-b border-gray-200 pb-5">
                <h1 className="text-3xl font-bold text-gray-900">Perfis & Permissões</h1>
                <p className="mt-2 text-sm text-gray-600">
                    Gerencie os perfis de acesso (RBAC) e quais permissões cada perfil possui.
                </p>
            </div>

            <div className="rounded-lg bg-white p-6 shadow-sm border border-gray-200">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                            Perfis cadastrados
                        </h2>
                        <p className="mt-1 text-sm text-gray-600">
                            {pagination.total} perfil(is) configurado(s)
                        </p>
                    </div>
                    {isAdmin() && (
                        <button
                            type="button"
                            onClick={handleNew}
                            className="inline-flex items-center justify-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Novo Perfil
                        </button>
                    )}
                </div>
            </div>

            <PerfilFilters
                filters={filters}
                onChange={handleFiltersChange}
                onReset={() => setFilters(DEFAULT_FILTERS)}
            />

            <PerfilTable
                perfis={perfis}
                pagination={pagination}
                loading={loading}
                onPageChange={(page) => handleFiltersChange({ page })}
                onEdit={isAdmin() ? handleEdit : undefined}
                onEditPermissoes={isAdmin() ? handleEditPermissoes : undefined}
                onDelete={isAdmin() ? handleDelete : undefined}
                onStatusChange={isAdmin() ? handleStatusChange : undefined}
            />

            <PerfilForm
                open={formOpen}
                onClose={() => setFormOpen(false)}
                onSuccess={() => void load()}
                perfil={perfilSelecionado}
            />

            {perfilPermissoes && (
                <EditarPermissoesDialog
                    perfilId={perfilPermissoes.idPerfil}
                    perfilNome={perfilPermissoes.nomePerfil}
                    isOpen={permissoesOpen}
                    onClose={() => {
                        setPermissoesOpen(false);
                        setPerfilPermissoes(null);
                    }}
                    onSuccess={() => void load()}
                />
            )}
        </div>
    );
}
