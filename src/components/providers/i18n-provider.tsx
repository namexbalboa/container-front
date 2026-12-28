"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import i18n, { isSupportedLocale, STORAGE_KEY, type SupportedLocale } from "@/i18n/config";

/**
 * Provider que sincroniza o idioma do usuário (do BD, via sessão) com o i18n.
 *
 * O i18n em si é um singleton inicializado no import do módulo `@/i18n/config`
 * — consumers usam `useI18n()` pra ler `t()`, que acessa o singleton direto.
 * Não usamos o `I18nextProvider` do `react-i18next` porque o `useTranslation`
 * dele falha em SSR no App Router do Next 14 (context fora de sync com o
 * singleton). Ver `hooks/use-i18n.ts` pra detalhes.
 */
export function I18nProvider({ children }: { children: React.ReactNode }) {
    const { data: session } = useSession();
    const userIdioma = (session?.user as any)?.idioma as string | undefined;

    useEffect(() => {
        if (!userIdioma || !isSupportedLocale(userIdioma)) return;
        if (i18n.language !== userIdioma) {
            void i18n.changeLanguage(userIdioma);
            try {
                localStorage.setItem(STORAGE_KEY, userIdioma);
            } catch {
                /* localStorage indisponível, ok */
            }
        }
    }, [userIdioma]);

    return <>{children}</>;
}

export type { SupportedLocale };
