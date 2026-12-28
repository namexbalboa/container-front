"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, Save } from "lucide-react";
import { PageHeader } from "@/components/composed/PageHeader";
import { EmptyState } from "@/components/composed/EmptyState";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { useAlert } from "@/contexts/AlertContext";
import { usePermissions } from "@/hooks/use-permissions";
import { apiService } from "@/lib/api";

type Tipo = {
    idTipoContainer: number;
    tipoContainer: string;
    descricao?: string | null;
};

type RowState = {
    idTipoContainer: number;
    tipoContainer: string;
    descricao?: string | null;
    taxaPercentual: number; // armazenamos em percentual (0,15 = 0,15%) para a UI; converto p/ decimal no submit
    ativo: boolean;
    existing: boolean;
};

const decimalToPercent = (d: number) => Number((d * 100).toFixed(6));
const percentToDecimal = (p: number) => Number(p) / 100;

export default function TaxasSeguradoraPage() {
    const params = useParams<{ id: string }>();
    const router = useRouter();
    const { showAlert } = useAlert();
    const { hasPermission, isAdmin } = usePermissions();

    const idSeguradora = Number(params?.id);
    const canEdit = isAdmin() || hasPermission("SEGURADORAS", "UPDATE");

    const [seguradoraNome, setSeguradoraNome] = useState<string>("");
    const [rows, setRows] = useState<RowState[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        if (!idSeguradora) return;
        setLoading(true);
        try {
            const [tiposRes, taxasRes, segRes] = await Promise.all([
                apiService.getContainerTipos({ page: 1, limit: 200 }),
                apiService.getSeguradoraTaxas(idSeguradora),
                apiService.getSeguradora(idSeguradora),
            ]);

            const tipos: Tipo[] = (tiposRes as any)?.data?.items || (tiposRes as any)?.data || [];
            const taxas: any[] = (taxasRes as any)?.data || [];
            const sNome = (segRes as any)?.data?.nomeSeguradora || (segRes as any)?.data?.razaoSocial || "";
            setSeguradoraNome(sNome);

            const taxaPorTipo = new Map<number, any>();
            taxas.forEach((t) => taxaPorTipo.set(t.idTipoContainer, t));

            const next: RowState[] = tipos.map((tipo) => {
                const existing = taxaPorTipo.get(tipo.idTipoContainer);
                return {
                    idTipoContainer: tipo.idTipoContainer,
                    tipoContainer: tipo.tipoContainer,
                    descricao: tipo.descricao,
                    taxaPercentual: existing ? decimalToPercent(Number(existing.taxaPercentual)) : 0,
                    ativo: existing ? existing.ativo : true,
                    existing: !!existing,
                };
            });
            setRows(next);
        } catch (e: any) {
            showAlert(e?.message || "Erro ao carregar dados");
        } finally {
            setLoading(false);
        }
    }, [idSeguradora, showAlert]);

    useEffect(() => {
        void load();
    }, [load]);

    const updateRow = (id: number, patch: Partial<RowState>) =>
        setRows((prev) => prev.map((r) => (r.idTipoContainer === id ? { ...r, ...patch } : r)));

    const handleSave = async () => {
        if (!canEdit) return;
        setSaving(true);
        try {
            const payload = rows
                .filter((r) => r.taxaPercentual > 0 || r.existing) // só envia o que tem taxa ou já existia
                .map((r) => ({
                    idTipoContainer: r.idTipoContainer,
                    taxaPercentual: percentToDecimal(r.taxaPercentual),
                    ativo: r.ativo,
                }));
            await apiService.upsertSeguradoraTaxas(idSeguradora, payload);
            showAlert("Taxas salvas com sucesso");
            await load();
        } catch (e: any) {
            showAlert(e?.message || "Erro ao salvar taxas");
        } finally {
            setSaving(false);
        }
    };

    if (!idSeguradora) {
        return <EmptyState title="Seguradora inválida" />;
    }

    return (
        <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
            <PageHeader
                title={`Taxas de seguro — ${seguradoraNome || `seguradora #${idSeguradora}`}`}
                description="Defina a taxa percentual aplicada por tipo de container. O cálculo da averbação usa esta matriz."
                breadcrumbs={
                    <button
                        type="button"
                        onClick={() => router.push(`/seguradoras/${idSeguradora}`)}
                        className="inline-flex items-center gap-1 text-[hsl(var(--primary))] hover:underline"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        Voltar para seguradora
                    </button>
                }
                actions={
                    canEdit && (
                        <Button onClick={handleSave} disabled={saving || loading}>
                            <Save className="mr-2 h-4 w-4" />
                            {saving ? "Salvando..." : "Salvar"}
                        </Button>
                    )
                }
            />

            <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-[hsl(var(--muted))] text-left text-xs uppercase tracking-wide text-[hsl(var(--muted-foreground))]">
                            <tr>
                                <th className="px-4 py-3">Tipo de container</th>
                                <th className="px-4 py-3">Descrição</th>
                                <th className="px-4 py-3 text-right">Taxa (%)</th>
                                <th className="px-4 py-3 text-center">Ativo</th>
                                <th className="px-4 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <tr key={i} className="border-t border-[hsl(var(--border))]">
                                        <td className="px-4 py-3" colSpan={5}>
                                            <Skeleton className="h-4 w-full" />
                                        </td>
                                    </tr>
                                ))
                            ) : rows.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-12">
                                        <EmptyState
                                            title="Sem tipos de container"
                                            description="Cadastre tipos de container antes de configurar taxas."
                                        />
                                    </td>
                                </tr>
                            ) : (
                                rows.map((r) => (
                                    <tr key={r.idTipoContainer} className="border-t border-[hsl(var(--border))]">
                                        <td className="px-4 py-3 font-mono font-medium">{r.tipoContainer}</td>
                                        <td className="px-4 py-3 text-[hsl(var(--muted-foreground))]">
                                            {r.descricao || "—"}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Input
                                                type="number"
                                                step="0.001"
                                                min="0"
                                                value={r.taxaPercentual}
                                                onChange={(e) =>
                                                    updateRow(r.idTipoContainer, {
                                                        taxaPercentual: Number(e.target.value),
                                                    })
                                                }
                                                disabled={!canEdit}
                                                className="ml-auto w-32 text-right"
                                                aria-label={`Taxa para ${r.tipoContainer}`}
                                            />
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <input
                                                type="checkbox"
                                                checked={r.ativo}
                                                onChange={(e) =>
                                                    updateRow(r.idTipoContainer, { ativo: e.target.checked })
                                                }
                                                disabled={!canEdit}
                                                aria-label={`Ativar ${r.tipoContainer}`}
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            {r.existing ? (
                                                <Badge variant="success" size="sm">
                                                    Cadastrada
                                                </Badge>
                                            ) : (
                                                <Badge variant="default" size="sm">
                                                    Nova
                                                </Badge>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            <p className="text-xs text-[hsl(var(--muted-foreground))]">
                Taxa em <strong>percentual</strong> (ex: <code>0,15</code> = 0,15% = aplica fator 0,0015 ao valor do container).
                A coluna &ldquo;Status&rdquo; é informativa: tipos com taxa zero não enviados continuam sem cadastro.
            </p>
        </div>
    );
}
