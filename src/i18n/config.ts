import ptBR from "./locales/pt-BR.json";
import en from "./locales/en.json";
import es from "./locales/es.json";
import zh from "./locales/zh.json";

export const SUPPORTED_LOCALES = ["pt-BR", "en", "es", "zh"] as const;
export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

export const LOCALE_LABELS: Record<SupportedLocale, string> = {
    "pt-BR": "Português (BR)",
    en: "English",
    es: "Español",
    zh: "中文",
};

export const LOCALE_FLAGS: Record<SupportedLocale, string> = {
    "pt-BR": "🇧🇷",
    en: "🇺🇸",
    es: "🇪🇸",
    zh: "🇨🇳",
};

export const STORAGE_KEY = "container-web:locale";

export const isSupportedLocale = (value: unknown): value is SupportedLocale =>
    typeof value === "string" && (SUPPORTED_LOCALES as readonly string[]).includes(value);

type Dict = Record<string, unknown>;

const RESOURCES: Record<SupportedLocale, Dict> = {
    "pt-BR": ptBR as Dict,
    en: en as Dict,
    es: es as Dict,
    zh: zh as Dict,
};

const detectInitialLocale = (): SupportedLocale => {
    if (typeof window === "undefined") return "pt-BR";
    try {
        const stored = window.localStorage?.getItem(STORAGE_KEY);
        if (stored && isSupportedLocale(stored)) return stored;
    } catch {
        /* ignore */
    }
    const nav = window.navigator?.language || "";
    if (nav.startsWith("pt")) return "pt-BR";
    if (nav.startsWith("en")) return "en";
    if (nav.startsWith("es")) return "es";
    if (nav.startsWith("zh")) return "zh";
    return "pt-BR";
};

// Pub/sub simples pra re-render dos consumidores quando o idioma muda.
type Listener = (lng: SupportedLocale) => void;
const listeners = new Set<Listener>();

let currentLang: SupportedLocale = detectInitialLocale();

const getByPath = (obj: Dict, path: string): string | undefined => {
    const parts = path.split(".");
    let cur: any = obj;
    for (const p of parts) {
        if (cur && typeof cur === "object" && p in cur) {
            cur = cur[p];
        } else {
            return undefined;
        }
    }
    return typeof cur === "string" ? cur : undefined;
};

const interpolate = (tmpl: string, vars?: Record<string, any>): string => {
    if (!vars) return tmpl;
    return tmpl.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) => {
        const v = vars[key];
        return v === undefined || v === null ? "" : String(v);
    });
};

/**
 * Store i18n custom.
 *
 * Substituímos o i18next por esta implementação mínima porque o i18next tinha
 * um bug intermitente em SSR do Next 14 App Router: os resources ficavam no
 * store mas o translator não resolvia as chaves (retornava key literal).
 * Aqui, `t()` navega o JSON direto por key path — 100% previsível em SSR e client.
 */
export const i18n = {
    get language(): SupportedLocale {
        return currentLang;
    },

    t(key: string, options?: Record<string, any>): string {
        const bundle = RESOURCES[currentLang] || RESOURCES["pt-BR"];
        const value = getByPath(bundle, key) ?? getByPath(RESOURCES["pt-BR"], key);
        if (value === undefined) return key;
        return interpolate(value, options);
    },

    changeLanguage(lng: SupportedLocale): Promise<void> {
        if (!isSupportedLocale(lng)) return Promise.resolve();
        currentLang = lng;
        listeners.forEach((cb) => cb(lng));
        return Promise.resolve();
    },

    on(event: "languageChanged", cb: Listener): void {
        if (event === "languageChanged") listeners.add(cb);
    },

    off(event: "languageChanged", cb: Listener): void {
        if (event === "languageChanged") listeners.delete(cb);
    },
};

export default i18n;
