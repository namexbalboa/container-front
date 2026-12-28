import { renderHook, waitFor } from "@testing-library/react";
import { useSeguradoraTaxas } from "../use-seguradora-taxas";

jest.mock("@/lib/api", () => ({
    apiService: {
        getSeguradoraTaxas: jest.fn(),
    },
}));

const { apiService } = jest.requireMock("@/lib/api");

const taxas = [
    {
        idSeguradoraContainerTaxa: 1,
        idSeguradora: 10,
        idTipoContainer: 1,
        taxaPercentual: 0.0015,
        ativo: true,
        tipoContainer: { idTipoContainer: 1, tipoContainer: "BK20" },
    },
    {
        idSeguradoraContainerTaxa: 2,
        idSeguradora: 10,
        idTipoContainer: 2,
        taxaPercentual: 0.002,
        ativo: true,
        tipoContainer: { idTipoContainer: 2, tipoContainer: "BK40" },
    },
    {
        idSeguradoraContainerTaxa: 3,
        idSeguradora: 10,
        idTipoContainer: 3,
        taxaPercentual: 0.003,
        ativo: false, // inativa, deve ser filtrada
        tipoContainer: { idTipoContainer: 3, tipoContainer: "HH20" },
    },
];

describe("useSeguradoraTaxas", () => {
    beforeEach(() => {
        apiService.getSeguradoraTaxas.mockReset();
    });

    test("não busca quando idSeguradora é nulo", async () => {
        const { result } = renderHook(() => useSeguradoraTaxas(null));
        expect(apiService.getSeguradoraTaxas).not.toHaveBeenCalled();
        expect(result.current.taxas).toEqual([]);
    });

    test("busca e filtra apenas taxas ativas", async () => {
        apiService.getSeguradoraTaxas.mockResolvedValue({ data: taxas });
        const { result } = renderHook(() => useSeguradoraTaxas(10));

        await waitFor(() => expect(result.current.taxas.length).toBe(2));
        expect(result.current.taxaPorTipoNome.get("BK20")).toBeCloseTo(0.0015);
        expect(result.current.taxaPorTipoNome.get("BK40")).toBeCloseTo(0.002);
        expect(result.current.taxaPorTipoNome.has("HH20")).toBe(false);
        expect(result.current.taxaPorTipoId.get(1)).toBeCloseTo(0.0015);
    });

    test("tiposSemTaxa identifica tipos ausentes", async () => {
        apiService.getSeguradoraTaxas.mockResolvedValue({ data: taxas });
        const { result } = renderHook(() => useSeguradoraTaxas(10));

        await waitFor(() => expect(result.current.taxas.length).toBe(2));
        const faltantes = result.current.tiposSemTaxa(["BK20", "BK40", "HH20", "XYZ", null, undefined]);
        expect(faltantes.sort()).toEqual(["HH20", "XYZ"]);
    });

    test("expõe error quando a API falha", async () => {
        apiService.getSeguradoraTaxas.mockRejectedValue(new Error("boom"));
        const { result } = renderHook(() => useSeguradoraTaxas(10));
        await waitFor(() => expect(result.current.error).toBe("boom"));
        expect(result.current.taxas).toEqual([]);
    });
});
