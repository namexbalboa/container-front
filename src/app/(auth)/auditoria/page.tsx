"use client";

import { useCallback, useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/composed/PageHeader";
import { EmptyState } from "@/components/composed/EmptyState";
import { DataFilters, type FilterField } from "@/components/composed/DataFilters";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { usePermissions } from "@/hooks/use-permissions";
import {
    listarAuditoria,
    obterAuditoria,
    type AuditoriaEntry,
    type AuditoriaFilters,
} from "@/lib/auditoria/api";

const DEFAULT_FILTERS: AuditoriaFilters = {
    page: 1,
    limit: 20,
    acao: "",
    recurso: "",
    sucesso: "",
    search: "",
};

function statusVariant(code: number | null) {
    if (code === null) return "default";
    if (code >= 500) return "danger";
    if (code >= 400) return "warning";
    if (code >= 200 && code < 300) return "success";
    return "info";
}

function formatDate(iso: string) {
    try {
        const d = new Date(iso);
        return d.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "medium" });
    } catch {
        return iso;
    }
}

export default function AuditoriaPage() {
    const { hasPermission, isAdmin } = usePermissions();
    const canRead = isAdmin() || hasPermission("SISTEMA", "AUDIT_READ");

    const [items, setItems] = useState<AuditoriaEntry[]>([]);
    const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, pages: 1 });
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState<AuditoriaFilters>(DEFAULT_FILTERS);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [detail, setDetail] = useState<AuditoriaEntry | null>(null);

    const load = useCallback(async () => {
        if (!canRead) return;
        setLoading(true);
        setErrorMsg(null);
        try {
            const res = await listarAuditoria(filters);
            setItems(res.data.items);
            setPagination(res.data.pagination);
        } catch (e: any) {
            setErrorMsg(e?.message || "Erro ao carregar auditoria");
            setItems([]);
        } finally {
            setLoading(false);
        }
    }, [canRead, filters]);

    useEffect(() => {
        void load();
    }, [load]);

    const openDetail = async (id: number) => {
        try {
            const res = await obterAuditoria(id);
            setDetail(res.data);
        } catch (e: any) {
            setErrorMsg(e?.message || "Erro ao carregar detalhes");
        }
    };

    if (!canRead) {
        return (
            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                <EmptyState
                    title="Acesso restrito"
                    description="Você precisa da permissão SISTEMA.AUDIT_READ para visualizar a auditoria."
                />
            </div>
        );
    }

    const filterFields: FilterField[] = [
        { type: "search", name: "search", placeholder: "Rota, recurso, erro..." },
        {
            type: "select",
            name: "acao",
            label: "Ação",
            placeholder: "Ação",
            options: [
                { value: "LOGIN", label: "Login" },
                { value: "LOGOUT", label: "Logout" },
                { value: "CREATE", label: "Criar" },
                { value: "UPDATE", label: "Atualizar" },
                { value: "DELETE", label: "Excluir" },
                { value: "APPROVE", label: "Aprovar" },
            ],
        },
        {
            type: "select",
            name: "recurso",
            label: "Recurso",
            placeholder: "Recurso",
            options: [
                { value: "auth", label: "Auth" },
                { value: "usuarios", label: "Usuários" },
                { value: "clientes", label: "Clientes" },
                { value: "seguradoras", label: "Seguradoras" },
                { value: "averbacoes", label: "Averbações" },
                { value: "perfis", label: "Perfis" },
            ],
        },
        { type: "dateRange", name: "data", label: "Período" },
    ];

    return (
        <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
            <PageHeader
                title="Auditoria"
                description="Histórico de ações dos usuários no sistema."
            />

            <DataFilters
                fields={filterFields}
                values={{
                    search: filters.search,
                    acao: filters.acao,
                    recurso: filters.recurso,
                    dataFrom: filters.from,
                    dataTo: filters.to,
                }}
                onChange={(v) =>
                    setFilters((prev) => ({
                        ...prev,
                        page: 1,
                        search: (v.search as string) ?? "",
                        acao: (v.acao as string) ?? "",
                        recurso: (v.recurso as string) ?? "",
                        from: (v.dataFrom as string) ?? undefined,
                        to: (v.dataTo as string) ?? undefined,
                    }))
                }
                onReset={() => setFilters(DEFAULT_FILTERS)}
            />

            {errorMsg && (
                <Card className="border-[hsl(var(--destructive))/30] bg-[hsl(var(--destructive))/5] p-4 text-sm text-[hsl(var(--destructive))]">
                    {errorMsg}
                </Card>
            )}

            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-[hsl(var(--muted))] text-left text-xs uppercase tracking-wide text-[hsl(var(--muted-foreground))]">
                            <tr>
                                <th className="px-4 py-3">Quando</th>
                                <th className="px-4 py-3">Usuário</th>
                                <th className="px-4 py-3">Ação</th>
                                <th className="px-4 py-3">Recurso</th>
                                <th className="px-4 py-3">Rota</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">IP</th>
                                <th className="px-4 py-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i} className="border-t border-[hsl(var(--border))]">
                                        <td className="px-4 py-3" colSpan={8}>
                                            <Skeleton className="h-4 w-full" />
                                        </td>
                                    </tr>
                                ))
                            ) : items.length === 0 ? (
                                <tr>
                                    <td className="px-4 py-12" colSpan={8}>
                                        <EmptyState
                                            title="Nenhum registro"
                                            description="Tente ajustar os filtros ou aguarde novas ações."
                                        />
                                    </td>
                                </tr>
                            ) : (
                                items.map((it) => (
                                    <tr
                                        key={it.idAuditoria}
                                        className="border-t border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))/50]"
                                    >
                                        <td className="px-4 py-3 font-mono text-xs text-[hsl(var(--muted-foreground))]">
                                            {formatDate(it.criadoEm)}
                                        </td>
                                        <td className="px-4 py-3">
                                            {it.usuario ? (
                                                <div>
                                                    <div className="font-medium">{it.usuario.nomeCompleto}</div>
                                                    <div className="text-xs text-[hsl(var(--muted-foreground))]">
                                                        {it.usuario.email}
                                                    </div>
                                                </div>
                                            ) : (
                                                <span className="text-[hsl(var(--muted-foreground))]">—</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 font-mono text-xs">{it.acao}</td>
                                        <td className="px-4 py-3 font-mono text-xs">{it.recurso}</td>
                                        <td className="px-4 py-3 font-mono text-xs text-[hsl(var(--muted-foreground))]">
                                            <span className="mr-1">{it.metodo}</span>
                                            {it.rota}
                                        </td>
                                        <td className="px-4 py-3">
                                            {it.statusCode !== null && (
                                                <Badge variant={statusVariant(it.statusCode) as any} size="sm">
                                                    {it.statusCode}
                                                </Badge>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 font-mono text-xs text-[hsl(var(--muted-foreground))]">
                                            {it.ip || "—"}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Button size="sm" variant="ghost" onClick={() => openDetail(it.idAuditoria)}>
                                                Ver
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Paginação */}
                <div className="flex items-center justify-between border-t border-[hsl(var(--border))] px-4 py-3 text-sm">
                    <span className="text-[hsl(var(--muted-foreground))]">
                        {pagination.total} registro(s) — página {pagination.page} de {pagination.pages}
                    </span>
                    <div className="flex items-center gap-2">
                        <Button
                            size="icon"
                            variant="outline"
                            disabled={pagination.page <= 1}
                            onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) - 1 }))}
                            aria-label="Anterior"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button
                            size="icon"
                            variant="outline"
                            disabled={pagination.page >= pagination.pages}
                            onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}
                            aria-label="Próxima"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </Card>

            {/* Drawer de detalhes */}
            {detail && (
                <div
                    className="fixed inset-0 z-40 flex justify-end bg-black/40"
                    onClick={() => setDetail(null)}
                >
                    <div
                        className="h-full w-full max-w-xl overflow-y-auto bg-[hsl(var(--background))] p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-4 flex items-start justify-between">
                            <div>
                                <h3 className="text-lg font-semibold">Detalhes #{detail.idAuditoria}</h3>
                                <p className="text-xs text-[hsl(var(--muted-foreground))]">
                                    {formatDate(detail.criadoEm)}
                                </p>
                            </div>
                            <Button size="icon" variant="ghost" onClick={() => setDetail(null)} aria-label="Fechar">
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                        <dl className="space-y-3 text-sm">
                            {[
                                ["Usuário", detail.usuario ? `${detail.usuario.nomeCompleto} (${detail.usuario.email})` : "—"],
                                ["Ação", detail.acao],
                                ["Recurso", detail.recurso],
                                ["ID do recurso", detail.recursoId || "—"],
                                ["Método", detail.metodo],
                                ["Rota", detail.rota],
                                ["Status", String(detail.statusCode ?? "—")],
                                ["Sucesso", detail.sucesso ? "sim" : "não"],
                                ["IP", detail.ip || "—"],
                                ["User-Agent", detail.userAgent || "—"],
                                ["Request ID", detail.requestId || "—"],
                                ["Erro", detail.mensagemErro || "—"],
                            ].map(([k, v]) => (
                                <div key={String(k)} className="grid grid-cols-3 gap-3">
                                    <dt className="text-[hsl(var(--muted-foreground))]">{k}</dt>
                                    <dd className="col-span-2 break-words font-mono text-xs">{v as React.ReactNode}</dd>
                                </div>
                            ))}
                            {detail.meta && (
                                <div className="pt-2">
                                    <dt className="mb-1 text-[hsl(var(--muted-foreground))]">Meta</dt>
                                    <pre className="overflow-auto rounded bg-[hsl(var(--muted))] p-3 text-xs">
                                        {JSON.stringify(detail.meta, null, 2)}
                                    </pre>
                                </div>
                            )}
                        </dl>
                    </div>
                </div>
            )}
        </div>
    );
}
