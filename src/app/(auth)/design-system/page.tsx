"use client";

import { useState } from "react";
import { Plus, Inbox, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { Loading } from "@/components/ui/loading";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { PageHeader } from "@/components/composed/PageHeader";
import { EmptyState } from "@/components/composed/EmptyState";
import { FormField } from "@/components/composed/FormField";
import { usePermissions } from "@/hooks/use-permissions";

const TOKENS = [
    { name: "background", desc: "Surface principal" },
    { name: "foreground", desc: "Texto sobre background" },
    { name: "card", desc: "Surface de cards" },
    { name: "primary", desc: "Cor de marca / CTA" },
    { name: "secondary", desc: "Apoio / fundo neutro" },
    { name: "muted", desc: "Áreas suaves" },
    { name: "accent", desc: "Destaque secundário" },
    { name: "success", desc: "Confirmações" },
    { name: "warning", desc: "Atenção" },
    { name: "info", desc: "Info" },
    { name: "destructive", desc: "Erro / risco" },
    { name: "border", desc: "Bordas e divisores" },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[hsl(var(--muted-foreground))]">
                {title}
            </h2>
            <Card className="p-6">
                <div className="space-y-4">{children}</div>
            </Card>
        </section>
    );
}

export default function DesignSystemPage() {
    const { isAdmin } = usePermissions();
    const [inputValue, setInputValue] = useState("");

    if (!isAdmin()) {
        return (
            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                <EmptyState
                    icon={<Inbox className="h-6 w-6" />}
                    title="Acesso restrito"
                    description="Apenas administradores podem visualizar o Design System."
                />
            </div>
        );
    }

    return (
        <div className="space-y-8 px-4 py-8 sm:px-6 lg:px-8">
            <PageHeader
                title="Design System"
                description="Vitrine viva dos átomos e moléculas do app. Use como referência ao construir novas telas."
                actions={
                    <Button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                        Topo
                    </Button>
                }
            />

            <Section title="Tokens semânticos">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {TOKENS.map((token) => (
                        <div key={token.name} className="space-y-2">
                            <div
                                className="h-12 rounded-md ring-1 ring-[hsl(var(--border))]"
                                style={{ backgroundColor: `hsl(var(--${token.name}))` }}
                            />
                            <div className="text-xs">
                                <div className="font-mono text-[hsl(var(--foreground))]">
                                    --{token.name}
                                </div>
                                <div className="text-[hsl(var(--muted-foreground))]">
                                    {token.desc}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </Section>

            <Section title="Botões — variantes">
                <div className="flex flex-wrap items-center gap-3">
                    <Button>Default</Button>
                    <Button variant="secondary">Secondary</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="link">Link</Button>
                    <Button variant="destructive">Destructive</Button>
                    <Button disabled>Disabled</Button>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Button size="sm">Small</Button>
                    <Button size="default">Default</Button>
                    <Button size="lg">Large</Button>
                    <Button size="icon" aria-label="Adicionar">
                        <Plus className="h-4 w-4" />
                    </Button>
                </div>
            </Section>

            <Section title="Badges">
                <div className="flex flex-wrap items-center gap-2">
                    <Badge>Default</Badge>
                    <Badge variant="primary">Primary</Badge>
                    <Badge variant="secondary">Secondary</Badge>
                    <Badge variant="success">Success</Badge>
                    <Badge variant="warning">Warning</Badge>
                    <Badge variant="info">Info</Badge>
                    <Badge variant="danger">Danger</Badge>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Badge size="sm" variant="success">sm</Badge>
                    <Badge size="md" variant="success">md</Badge>
                    <Badge size="lg" variant="success">lg</Badge>
                </div>
            </Section>

            <Section title="Inputs & FormField">
                <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label="Nome" htmlFor="ds-nome" required>
                        <Input
                            id="ds-nome"
                            placeholder="Digite seu nome"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                        />
                    </FormField>
                    <FormField
                        label="E-mail"
                        htmlFor="ds-email"
                        description="Usaremos para enviar notificações"
                    >
                        <Input id="ds-email" type="email" placeholder="email@exemplo.com" />
                    </FormField>
                    <FormField
                        label="Campo com erro"
                        htmlFor="ds-erro"
                        error="Este campo é obrigatório"
                    >
                        <Input id="ds-erro" aria-invalid />
                    </FormField>
                    <FormField label="Busca" htmlFor="ds-busca">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
                            <Input id="ds-busca" placeholder="Buscar..." className="pl-9" />
                        </div>
                    </FormField>
                </div>
            </Section>

            <Section title="Loading & Skeleton">
                <div className="flex items-center gap-6">
                    <Loading size="sm" />
                    <Loading size="md" />
                    <Loading size="lg" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/3" />
                </div>
            </Section>

            <Section title="EmptyState">
                <EmptyState
                    icon={<Inbox className="h-6 w-6" />}
                    title="Nada por aqui ainda"
                    description="Quando houver dados, eles aparecerão neste espaço."
                    action={<Button size="sm">Criar primeiro registro</Button>}
                />
            </Section>

            <Section title="LanguageSwitcher">
                <div className="flex items-center gap-4">
                    <LanguageSwitcher />
                    <Separator orientation="vertical" className="h-8" />
                    <LanguageSwitcher variant="full" />
                </div>
            </Section>

            <Section title="PageHeader (este componente)">
                <PageHeader
                    title="Exemplo de cabeçalho"
                    description="Subtítulo explicando a página."
                    actions={
                        <>
                            <Button variant="outline">Cancelar</Button>
                            <Button>Salvar</Button>
                        </>
                    }
                />
            </Section>
        </div>
    );
}
