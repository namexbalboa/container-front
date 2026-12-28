"use client";

import { Fragment } from "react";
import { Menu, Transition } from "@headlessui/react";
import { Bars3Icon, ArrowRightOnRectangleIcon } from "@heroicons/react/24/outline";
import { signOut, useSession } from "next-auth/react";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { useI18n } from "@/hooks/use-i18n";

interface NavbarProps {
    setSidebarOpen: (open: boolean) => void;
}

function initialsFromName(nome?: string | null): string {
    if (!nome) return "U";
    const parts = nome.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "U";
    if (parts.length === 1) return parts[0]!.charAt(0).toUpperCase();
    return (parts[0]!.charAt(0) + parts[parts.length - 1]!.charAt(0)).toUpperCase();
}

export default function Navbar({ setSidebarOpen }: NavbarProps) {
    const { t } = useI18n();
    const { data: session } = useSession();

    const nome = (session?.user as any)?.nome || session?.user?.name || "";
    const email = session?.user?.email || "";
    const perfil = (session?.user as any)?.perfilNome as string | undefined;
    const initials = initialsFromName(nome);

    return (
        <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-x-4 border-b border-[hsl(var(--border))] bg-[hsl(var(--background))] px-4 sm:px-6">
            {/* Toggle mobile (só em viewport < lg) */}
            <button
                type="button"
                className="-m-2.5 p-2.5 text-[hsl(var(--foreground))] transition-colors hover:text-[hsl(var(--primary))] lg:hidden"
                onClick={() => setSidebarOpen(true)}
                aria-label="Abrir menu"
            >
                <Bars3Icon className="h-6 w-6" aria-hidden="true" />
            </button>

            <div className="h-6 w-px bg-[hsl(var(--border))] lg:hidden" aria-hidden="true" />

            {/* Spacer — a esquerda fica vazia (sem busca) */}
            <div className="flex-1" />

            <div className="flex items-center gap-3">
                <LanguageSwitcher />

                <Menu as="div" className="relative">
                    <Menu.Button className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 text-sm transition-colors hover:bg-[hsl(var(--accent))] focus:outline-none focus:ring-2 focus:ring-[hsl(var(--ring))] focus:ring-offset-1">
                        <span
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[hsl(var(--primary))] text-xs font-semibold text-[hsl(var(--primary-foreground))]"
                            aria-hidden
                        >
                            {initials}
                        </span>
                        <span className="hidden max-w-[10rem] truncate text-[hsl(var(--foreground))] sm:inline">
                            {nome || email}
                        </span>
                    </Menu.Button>

                    <Transition
                        as={Fragment}
                        enter="transition ease-out duration-100"
                        enterFrom="transform opacity-0 scale-95"
                        enterTo="transform opacity-100 scale-100"
                        leave="transition ease-in duration-75"
                        leaveFrom="transform opacity-100 scale-100"
                        leaveTo="transform opacity-0 scale-95"
                    >
                        <Menu.Items className="absolute right-0 z-50 mt-2 w-56 origin-top-right rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-xl focus:outline-none">
                            {/* Cabeçalho do menu: nome + e-mail + perfil */}
                            <div className="border-b border-[hsl(var(--border))] px-4 py-3">
                                <p className="truncate text-sm font-medium text-[hsl(var(--foreground))]">
                                    {nome || "Usuário"}
                                </p>
                                {email && (
                                    <p className="truncate text-xs text-[hsl(var(--muted-foreground))]">
                                        {email}
                                    </p>
                                )}
                                {perfil && (
                                    <span className="mt-2 inline-flex items-center rounded-full bg-[hsl(var(--primary))/10] px-2 py-0.5 text-[10px] font-medium text-[hsl(var(--primary))]">
                                        {perfil}
                                    </span>
                                )}
                            </div>

                            <div className="py-1">
                                <Menu.Item>
                                    {({ active }) => (
                                        <button
                                            type="button"
                                            onClick={() => signOut({ callbackUrl: "/login" })}
                                            className={`flex w-full items-center gap-2 px-4 py-2 text-sm transition-colors ${
                                                active
                                                    ? "bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]"
                                                    : "text-[hsl(var(--foreground))]"
                                            }`}
                                        >
                                            <ArrowRightOnRectangleIcon className="h-4 w-4" />
                                            {t("auth.logout")}
                                        </button>
                                    )}
                                </Menu.Item>
                            </div>
                        </Menu.Items>
                    </Transition>
                </Menu>
            </div>
        </header>
    );
}
