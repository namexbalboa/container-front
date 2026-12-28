import { getSession } from "next-auth/react";

export interface AuditoriaEntry {
    idAuditoria: number;
    idUsuario: number | null;
    acao: string;
    recurso: string;
    recursoId: string | null;
    metodo: string | null;
    rota: string | null;
    statusCode: number | null;
    ip: string | null;
    userAgent: string | null;
    requestId: string | null;
    sucesso: boolean;
    mensagemErro: string | null;
    meta: any;
    criadoEm: string;
    usuario?: { idUsuario: number; nomeCompleto: string; email: string } | null;
}

export interface AuditoriaFilters {
    page?: number;
    limit?: number;
    idUsuario?: number;
    acao?: string;
    recurso?: string;
    recursoId?: string;
    requestId?: string;
    sucesso?: boolean | "";
    from?: string;
    to?: string;
    search?: string;
}

export interface AuditoriaListResponse {
    success: boolean;
    data: {
        items: AuditoriaEntry[];
        pagination: { page: number; limit: number; total: number; pages: number };
    };
}

function getApiBase() {
    return (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
}

async function authHeaders(): Promise<HeadersInit> {
    const session = (await getSession()) as any;
    const token = session?.accessToken || session?.token;
    return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function listarAuditoria(filters: AuditoriaFilters = {}): Promise<AuditoriaListResponse> {
    const qs = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined && v !== "" && v !== null) qs.append(k, String(v));
    });
    const headers = await authHeaders();
    const res = await fetch(`${getApiBase()}/api/auditoria?${qs.toString()}`, { headers });
    if (!res.ok) {
        throw new Error(`Falha ao listar auditoria (${res.status})`);
    }
    return res.json();
}

export async function obterAuditoria(id: number) {
    const headers = await authHeaders();
    const res = await fetch(`${getApiBase()}/api/auditoria/${id}`, { headers });
    if (!res.ok) throw new Error(`Falha ao buscar auditoria ${id}`);
    return res.json();
}
