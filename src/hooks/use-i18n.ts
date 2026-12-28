"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import i18n, {
    SUPPORTED_LOCALES,
    LOCALE_LABELS,
    LOCALE_FLAGS,
    STORAGE_KEY,
    isSupportedLocale,
    type SupportedLocale,
} from "@/i18n/config";

/**
 * Hook de i18n do app.
 *
 * Usa o singleton `i18next` diretamente (via `i18n.t(...)`) — NÃO o hook
 * `useTranslation` do `react-i18next`, que sofre de um bug de inicialização
 * no SSR do Next 14 App Router (context inicializa sem resources, retorna
 * sempre a chave literal). Acessando o singleton, pegamos o estado real.
 *
 * Reatividade: subscreve o evento `languageChanged` do i18next pra re-renderizar
 * os consumidores quando o idioma muda (sem depender do context do provider).
 */
export function useI18n() {
    const { data: session } = useSession();
    const accessToken = (session as any)?.accessToken as string | undefined;

    // Reage a mudanças de idioma via evento global do i18next.
    const [language, setLanguage] = useState<string>(() =>
        typeof i18n.language === "string" ? i18n.language : "pt-BR"
    );

    useEffect(() => {
        const onChange = (lng: string) => setLanguage(lng);
        i18n.on("languageChanged", onChange);
        // Caso o idioma mude entre render e mount (ex.: hydration)
        if (i18n.language && i18n.language !== language) {
            setLanguage(i18n.language);
        }
        return () => {
            i18n.off("languageChanged", onChange);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // t() chama o singleton — funciona tanto em SSR quanto client.
    const t = useCallback(
        (key: string, options?: Record<string, any>) => {
            void language; // força recompute quando idioma muda
            return i18n.t(key, options);
        },
        [language]
    );

    const currentLocale: SupportedLocale = isSupportedLocale(language)
        ? language
        : "pt-BR";

    const persistRemote = useCallback(
        async (locale: SupportedLocale) => {
            if (!accessToken) return;
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
            if (!apiUrl) return;
            try {
                await fetch(`${apiUrl}/api/usuarios/me/idioma`, {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${accessToken}`,
                    },
                    body: JSON.stringify({ idioma: locale }),
                });
            } catch {
                /* silent: local já foi atualizado, BD sincroniza no próximo login */
            }
        },
        [accessToken]
    );

    const changeLocale = useCallback(
        async (locale: SupportedLocale) => {
            if (!isSupportedLocale(locale)) return;
            await i18n.changeLanguage(locale);
            try {
                localStorage.setItem(STORAGE_KEY, locale);
            } catch {
                /* ignore */
            }
            void persistRemote(locale);
        },
        [persistRemote]
    );

    return {
        t,
        i18n,
        currentLocale,
        changeLocale,
        supportedLocales: SUPPORTED_LOCALES,
        labels: LOCALE_LABELS,
        flags: LOCALE_FLAGS,
    };
}
