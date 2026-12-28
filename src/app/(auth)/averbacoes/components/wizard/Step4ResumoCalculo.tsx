"use client";

import { useEffect, useMemo } from "react";
import { Package, DollarSign, TrendingUp, FileText, Info, AlertTriangle } from "lucide-react";
import { ContainerTripSelection } from "../AverbacaoWizard";
import { formatCurrency } from "@/lib/format-utils";
import { useSeguradoraTaxas } from "@/hooks/use-seguradora-taxas";

interface Step4ResumoCalculoProps {
  data: {
    clienteId: number | null;
    seguradoraId: number | null;
    periodoInicio: string;
    periodoFim: string;
    numero?: string;
    observacoes?: string;
    selectedTrips: any[];
    containerTrips: ContainerTripSelection[];
  };
  onUpdate: (data: any) => void;
}

export function Step4ResumoCalculo({ data, onUpdate }: Step4ResumoCalculoProps) {
  const totalContainers = data.containerTrips.length;
  const { taxaPorTipoNome, loading, tiposSemTaxa } = useSeguradoraTaxas(data.seguradoraId);

  // Preview do prêmio por container (mesma fórmula do back: valor × taxa)
  const containersComPremio = useMemo(() => {
    return data.containerTrips.map((ct: any) => {
      const taxa = ct.tipoContainer ? taxaPorTipoNome.get(ct.tipoContainer) : undefined;
      const valorContainer = Number((ct as any).valorMercadoria ?? (ct as any).valorContainer ?? 0);
      const valorPremio = taxa && valorContainer ? valorContainer * taxa : 0;
      return { ...ct, valorContainer, valorPremio, taxa: taxa ?? 0 };
    });
  }, [data.containerTrips, taxaPorTipoNome]);

  const coberturaTotal = containersComPremio.reduce(
    (sum, ct) => sum + (Number(ct.valorContainer) || 0),
    0
  );
  const valorPremioTotal = containersComPremio.reduce(
    (sum, ct) => sum + (Number(ct.valorPremio) || 0),
    0
  );

  // Propaga totais pro wizard (pra o Step5 usar)
  useEffect(() => {
    const diff =
      coberturaTotal !== (data as any).valorMercadoriaTotal ||
      valorPremioTotal !== (data as any).valorPremioTotal ||
      containersComPremio.some((c, i) => c.valorPremio !== data.containerTrips[i]?.valorPremio);
    if (diff) {
      onUpdate({
        containerTrips: containersComPremio,
        valorMercadoriaTotal: coberturaTotal,
        valorPremioTotal,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coberturaTotal, valorPremioTotal]);

  const tiposFaltantes = tiposSemTaxa(data.containerTrips.map((ct) => ct.tipoContainer));

  // Agrupar por tipo (exibição)
  const containersPorTipo = containersComPremio.reduce((acc, ct) => {
    const tipo = ct.tipoContainer || "Não especificado";
    if (!acc[tipo]) acc[tipo] = { quantidade: 0, valorCobertura: 0, premioTotal: 0 };
    acc[tipo].quantidade += 1;
    acc[tipo].valorCobertura += Number(ct.valorContainer || 0);
    acc[tipo].premioTotal += Number(ct.valorPremio || 0);
    return acc;
  }, {} as Record<string, { quantidade: number; valorCobertura: number; premioTotal: number }>);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-zinc-900">Resumo do Cálculo</h3>
        <p className="text-sm text-zinc-600">
          Prêmio = Valor do container × Taxa cadastrada para a seguradora selecionada.
        </p>
      </div>

      {!data.seguradoraId && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <p className="text-sm text-amber-800">
              Selecione uma seguradora no Passo 1 para calcular os prêmios.
            </p>
          </div>
        </div>
      )}

      {data.seguradoraId && !loading && tiposFaltantes.length > 0 && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-amber-900 mb-1">
                Tipos sem taxa cadastrada
              </p>
              <p className="text-sm text-amber-800">
                A seguradora selecionada não tem taxa cadastrada para:{" "}
                <strong>{tiposFaltantes.join(", ")}</strong>. Esses containers ficarão com prêmio zero
                até você cadastrar em{" "}
                <a
                  href={`/seguradoras/${data.seguradoraId}/taxas`}
                  className="underline font-medium"
                  target="_blank"
                  rel="noreferrer"
                >
                  Seguradora → Taxas de seguro
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      )}

      {data.seguradoraId && !loading && valorPremioTotal > 0 && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600" />
            <p className="text-sm text-blue-800">
              Prévia calculada no front com as taxas da seguradora. O valor final é recalculado no
              backend ao criar a averbação.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-emerald-100 p-3">
              <Package className="h-6 w-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-600">Total de Containers</p>
              <p className="text-2xl font-bold text-zinc-900">{totalContainers}</p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-emerald-200 p-3">
              <DollarSign className="h-6 w-6 text-emerald-700" />
            </div>
            <div>
              <p className="text-sm font-medium text-emerald-700">Cobertura Total</p>
              <p className="text-2xl font-bold text-emerald-900">
                {formatCurrency(coberturaTotal)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-blue-200 bg-blue-50 p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-blue-200 p-3">
              <TrendingUp className="h-6 w-6 text-blue-700" />
            </div>
            <div>
              <p className="text-sm font-medium text-blue-700">Prêmio Total (prévia)</p>
              <p className="text-2xl font-bold text-blue-900">
                {formatCurrency(valorPremioTotal)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Detalhamento por tipo */}
      <div className="rounded-lg border border-zinc-200 bg-white">
        <div className="border-b border-zinc-200 px-6 py-4">
          <h4 className="text-base font-semibold text-zinc-900">Detalhamento por Tipo</h4>
        </div>
        <div className="p-6 space-y-3">
          {Object.entries(containersPorTipo).map(([tipo, dados]) => (
            <div
              key={tipo}
              className="flex items-center justify-between p-4 rounded-lg border border-zinc-200 bg-zinc-50"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-blue-100 p-2">
                  <Package className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium text-zinc-900">
                    {tipo}
                    {!taxaPorTipoNome.has(tipo) && data.seguradoraId && (
                      <span className="ml-2 inline-flex items-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                        sem taxa
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-zinc-600">
                    {dados.quantidade} container{dados.quantidade !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              <div className="text-right space-y-2">
                <div>
                  <p className="text-xs text-zinc-500">Cobertura</p>
                  <p className="font-semibold text-zinc-900">
                    {formatCurrency(dados.valorCobertura)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Prêmio</p>
                  <p className="font-semibold text-green-700">
                    {formatCurrency(dados.premioTotal)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabela de containers */}
      <div className="rounded-lg border border-zinc-200 bg-white">
        <div className="border-b border-zinc-200 px-6 py-4">
          <h4 className="text-base font-semibold text-zinc-900">Detalhamento por Container</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-zinc-200">
            <thead className="bg-zinc-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-600">Container</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-600">Tipo</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-600">Navio</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-600">Rota</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-600">Cobertura</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-600">Taxa</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-zinc-600">Prêmio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 bg-white">
              {containersComPremio.map((container) => (
                <tr key={container.idContainerTrip} className="hover:bg-zinc-50">
                  <td className="whitespace-nowrap px-4 py-3 text-sm font-medium text-zinc-900">
                    {container.numeroContainer}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-700">
                    <span className="inline-flex items-center rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                      {container.tipoContainer || "N/A"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-700">
                    {container.navio || "—"}
                    {container.viagem && (
                      <span className="ml-1 text-xs text-zinc-500">({container.viagem})</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-zinc-700">
                    {container.portoOrigem || "—"} → {container.portoDestino || "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-zinc-900">
                    {formatCurrency(container.valorContainer)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-xs text-zinc-600 font-mono">
                    {container.taxa ? `${(container.taxa * 100).toFixed(4)}%` : "—"}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-sm font-medium text-green-700">
                    {container.valorPremio ? formatCurrency(container.valorPremio) : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-zinc-50">
              <tr className="font-semibold">
                <td colSpan={4} className="px-4 py-3 text-sm text-zinc-900">Total</td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-emerald-700">
                  {formatCurrency(coberturaTotal)}
                </td>
                <td />
                <td className="whitespace-nowrap px-4 py-3 text-right text-sm text-blue-700">
                  {formatCurrency(valorPremioTotal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3">
        <div className="flex items-start gap-3">
          <FileText className="h-5 w-5 text-blue-700" />
          <div>
            <p className="font-semibold text-blue-900">Informações da Averbação</p>
            <div className="mt-2 space-y-1 text-sm text-blue-800">
              <p>
                <strong>Período:</strong>{" "}
                {new Date(data.periodoInicio).toLocaleDateString("pt-BR")} até{" "}
                {new Date(data.periodoFim).toLocaleDateString("pt-BR")}
              </p>
              {data.numero && <p><strong>Número:</strong> {data.numero}</p>}
              {data.observacoes && <p><strong>Observações:</strong> {data.observacoes}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
