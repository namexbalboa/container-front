"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { apiService } from "@/lib/api";

export interface SeguradoraTaxaEntry {
    idSeguradoraContainerTaxa: number;
    idSeguradora: number;
    idTipoContainer: number;
    taxaPercentual: number; // decimal (0.0015 = 0,15%)
    ativo: boolean;
    tipoContainer?: { idTipoContainer: number; tipoContainer: string; descricao?: string };
}

interface UseSeguradoraTaxasResult {
    taxas: SeguradoraTaxaEntry[];
    taxaPorTipoId: Map<number, number>;
    taxaPorTipoNome: Map<string, number>;
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    /**
     * Dado um array de tipos de container esperados (por nome),
     * retorna os que NÃO têm taxa ativa cadastrada.
     */
    tiposSemTaxa: (tiposEsperados: Array<string | undefined | null>) => string[];
}

/**
 * Carrega a matriz de taxas de uma seguradora (ativas) e expõe lookups úteis
 * pra preview de prêmio no wizard de averbação.
 *
 * Fonte: GET /api/seguradoras/:idSeguradora/taxas (criado na Fase 7).
 * O cálculo FINAL roda no back no momento de criar a averbação — este hook
 * é só pra UX de preview.
 */
export function useSeguradoraTaxas(idSeguradora: number | null | undefined): UseSeguradoraTaxasResult {
    const [taxas, setTaxas] = useState<SeguradoraTaxaEntry[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const cacheRef = useRef<Map<number, SeguradoraTaxaEntry[]>>(new Map());

    const load = useCallback(async () => {
        if (!idSeguradora) {
            setTaxas([]);
            return;
        }
        const cached = cacheRef.current.get(idSeguradora);
        if (cached) {
            setTaxas(cached);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const res = await apiService.getSeguradoraTaxas(idSeguradora);
            const data = (res as any)?.data || [];
            const ativas = data.filter((t: SeguradoraTaxaEntry) => t.ativo);
            cacheRef.current.set(idSeguradora, ativas);
            setTaxas(ativas);
        } catch (e: any) {
            setError(e?.message || "Erro ao carregar taxas");
            setTaxas([]);
        } finally {
            setLoading(false);
        }
    }, [idSeguradora]);

    useEffect(() => {
        void load();
    }, [load]);

    const refresh = useCallback(async () => {
        if (idSeguradora) cacheRef.current.delete(idSeguradora);
        await load();
    }, [idSeguradora, load]);

    const taxaPorTipoId = useMemo(() => {
        const m = new Map<number, number>();
        taxas.forEach((t) => m.set(t.idTipoContainer, Number(t.taxaPercentual)));
        return m;
    }, [taxas]);

    const taxaPorTipoNome = useMemo(() => {
        const m = new Map<string, number>();
        taxas.forEach((t) => {
            const nome = t.tipoContainer?.tipoContainer;
            if (nome) m.set(nome, Number(t.taxaPercentual));
        });
        return m;
    }, [taxas]);

    const tiposSemTaxa = useCallback(
        (tiposEsperados: Array<string | undefined | null>) => {
            const unicos = Array.from(
                new Set(tiposEsperados.filter((t): t is string => !!t))
            );
            return unicos.filter((nome) => !taxaPorTipoNome.has(nome));
        },
        [taxaPorTipoNome]
    );

    return { taxas, taxaPorTipoId, taxaPorTipoNome, loading, error, refresh, tiposSemTaxa };
}
