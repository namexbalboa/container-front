"use client";

import { Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    X,
    LayoutDashboard,
    FileCheck2,
    Truck,
    Container,
    Building2,
    Landmark,
    Users,
    ShieldCheck,
    ScrollText,
    ChevronsLeft,
    type LucideIcon,
} from "lucide-react";

type NavItem = {
    name: string;
    href: string;
    icon: LucideIcon;
};

type NavGroup = {
    label: string;
    items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
    {
        label: "Principal",
        items: [
            { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
            { name: "Averbações", href: "/averbacoes", icon: FileCheck2 },
            { name: "Viagens", href: "/viagens", icon: Truck },
            { name: "Containers", href: "/containers", icon: Container },
        ],
    },
    {
        label: "Cadastros",
        items: [
            { name: "Empresas", href: "/empresas", icon: Building2 },
            { name: "Seguradoras", href: "/seguradoras", icon: Landmark },
            { name: "Usuários", href: "/usuarios", icon: Users },
            { name: "Perfis", href: "/perfis", icon: ShieldCheck },
        ],
    },
    {
        label: "Sistema",
        items: [
            { name: "Auditoria", href: "/auditoria", icon: ScrollText },
        ],
    },
];

interface SidebarProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    collapsed: boolean;
    setCollapsed: (collapsed: boolean) => void;
}

function Brand({ collapsed }: { collapsed: boolean }) {
    return (
        <Link
            href="/dashboard"
            className={`flex h-14 shrink-0 items-center gap-2 border-b border-[hsl(var(--border))] px-3 ${
                collapsed ? "justify-center" : ""
            }`}
            aria-label="Ir para dashboard"
        >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[hsl(var(--primary))] text-sm font-bold text-[hsl(var(--primary-foreground))]">
                CI
            </span>
            {!collapsed && (
                <span className="truncate text-sm font-semibold text-[hsl(var(--foreground))]">
                    Cargo Insurance
                </span>
            )}
        </Link>
    );
}

function NavItem({
    item,
    isActive,
    collapsed,
    onNavigate,
}: {
    item: NavItem;
    isActive: boolean;
    collapsed: boolean;
    onNavigate?: () => void;
}) {
    const base =
        "group/item relative flex items-center rounded-md text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))]";
    const size = collapsed ? "h-9 w-9 justify-center" : "h-9 gap-3 px-3";
    const active =
        "bg-[hsl(var(--primary))/10] text-[hsl(var(--primary))] font-semibold";
    const inactive =
        "text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--accent-foreground))]";

    return (
        <Link
            href={item.href}
            onClick={onNavigate}
            className={`${base} ${size} ${isActive ? active : inactive}`}
            aria-current={isActive ? "page" : undefined}
            title={collapsed ? item.name : undefined}
        >
            <item.icon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden />
            {!collapsed && <span className="truncate">{item.name}</span>}
            {isActive && !collapsed && (
                <span
                    className="absolute right-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-l-full bg-[hsl(var(--primary))]"
                    aria-hidden
                />
            )}
        </Link>
    );
}

function NavGroupSection({
    group,
    pathname,
    collapsed,
    onNavigate,
}: {
    group: NavGroup;
    pathname: string | null;
    collapsed: boolean;
    onNavigate?: () => void;
}) {
    return (
        <div className="space-y-1">
            {!collapsed && (
                <p className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))/70]">
                    {group.label}
                </p>
            )}
            {collapsed && (
                <div className="mx-2 my-2 h-px bg-[hsl(var(--muted-foreground))]/20" aria-hidden />
            )}
            <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                    const isActive =
                        pathname === item.href ||
                        (pathname && pathname.startsWith(`${item.href}/`));
                    return (
                        <li key={item.href} className={collapsed ? "flex justify-center" : ""}>
                            <NavItem
                                item={item}
                                isActive={!!isActive}
                                collapsed={collapsed}
                                onNavigate={onNavigate}
                            />
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

function SidebarBody({
    collapsed,
    pathname,
    onNavigate,
}: {
    collapsed: boolean;
    pathname: string | null;
    onNavigate?: () => void;
}) {
    return (
        <>
            <Brand collapsed={collapsed} />
            <nav
                className={`flex flex-1 flex-col overflow-y-auto overflow-x-hidden py-2 ${
                    collapsed ? "px-1.5" : "px-2"
                }`}
            >
                <div className={collapsed ? "space-y-0" : "space-y-1"}>
                    {NAV_GROUPS.map((group) => (
                        <NavGroupSection
                            key={group.label}
                            group={group}
                            pathname={pathname}
                            collapsed={collapsed}
                            onNavigate={onNavigate}
                        />
                    ))}
                </div>
            </nav>
        </>
    );
}

export default function Sidebar({ open, setOpen, collapsed, setCollapsed }: SidebarProps) {
    const pathname = usePathname();

    return (
        <>
            {/* Mobile drawer */}
            <Transition.Root show={open} as={Fragment}>
                <Dialog as="div" className="relative z-50 lg:hidden" onClose={setOpen}>
                    <Transition.Child
                        as={Fragment}
                        enter="transition-opacity ease-linear duration-200"
                        enterFrom="opacity-0"
                        enterTo="opacity-100"
                        leave="transition-opacity ease-linear duration-200"
                        leaveFrom="opacity-100"
                        leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-gray-900/60" />
                    </Transition.Child>

                    <div className="fixed inset-0 flex">
                        <Transition.Child
                            as={Fragment}
                            enter="transition ease-out duration-200 transform"
                            enterFrom="-translate-x-full"
                            enterTo="translate-x-0"
                            leave="transition ease-in duration-150 transform"
                            leaveFrom="translate-x-0"
                            leaveTo="-translate-x-full"
                        >
                            <Dialog.Panel className="relative flex w-60 flex-col bg-[hsl(var(--card))]">
                                <button
                                    type="button"
                                    className="absolute -right-10 top-3 text-white"
                                    onClick={() => setOpen(false)}
                                    aria-label="Fechar menu"
                                >
                                    <X className="h-6 w-6" strokeWidth={2} />
                                </button>
                                <SidebarBody
                                    collapsed={false}
                                    pathname={pathname}
                                    onNavigate={() => setOpen(false)}
                                />
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </Dialog>
            </Transition.Root>

            {/* Desktop */}
            <aside
                className={`hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:flex-col border-r border-[hsl(var(--border))] bg-[hsl(var(--card))] transition-[width] duration-200 ease-out ${
                    collapsed ? "lg:w-14" : "lg:w-52"
                }`}
            >
                <SidebarBody collapsed={collapsed} pathname={pathname} />

                {/* Footer com botão de colapsar */}
                <div className="border-t border-[hsl(var(--border))] p-2">
                    <button
                        type="button"
                        onClick={() => setCollapsed(!collapsed)}
                        className={`flex h-9 w-full items-center rounded-md text-xs font-medium text-[hsl(var(--muted-foreground))] transition-colors hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--accent-foreground))] focus:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] ${
                            collapsed ? "justify-center" : "gap-3 px-3"
                        }`}
                        aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
                        title={collapsed ? "Expandir menu" : "Recolher menu"}
                    >
                        <ChevronsLeft
                            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                                collapsed ? "rotate-180" : ""
                            }`}
                            strokeWidth={2}
                            aria-hidden
                        />
                        {!collapsed && <span>Recolher</span>}
                    </button>
                </div>
            </aside>
        </>
    );
}
