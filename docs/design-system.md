# Design System — container-front

> Arquitetura pragmática (não ortodoxa) baseada em Atomic Design.
> Stack: **Tailwind** + **Radix UI** + **CVA** (estilo shadcn/ui).
> Vitrine viva: `/design-system` (admin-only).

## Camadas

| Camada | Pasta | O que mora aqui | Exemplos |
|---|---|---|---|
| **Átomos** (primitives) | `src/components/ui/` | Componentes neutros, sem domínio. Reutilizáveis em qualquer contexto. | `Button`, `Input`, `Card`, `Badge`, `Dialog`, `Select`, `Tabs`, `Skeleton`, `Loading` |
| **Moléculas** (composed) | `src/components/composed/` | Composições de átomos com responsabilidade clara, ainda sem domínio. | `PageHeader`, `EmptyState`, `FormField`, `DataTable`, `StatusBadge` |
| **Organismos / Features** | `src/components/<dominio>/` ou `src/components/shared/` | Componentes acoplados a features ou ao app inteiro. | `LanguageSwitcher`, `PerfilTable`, `AverbacaoWizard`, `Sidebar`, `Navbar` |
| **Templates / Páginas** | `src/app/(auth)/<rota>/` | Layouts e pages do Next App Router. | `dashboard/page.tsx`, `perfis/page.tsx` |

> **Por que pragmático**: a separação clássica de Atomic (atoms/molecules/organisms/templates/pages) costuma travar discussões sobre onde algo "deveria morar". Aqui adotamos 3 camadas + features-by-domain. Se um componente é genuinamente reutilizável, sobe pra `composed/` ou `ui/`. Se é específico, fica perto da feature.

## Tokens

Todos os tokens vivem em [src/app/globals.css](src/app/globals.css) como CSS variables HSL e estão expostos pelo Tailwind via `bg-[hsl(var(--primary))]`, `text-[hsl(var(--foreground))]`, etc.

Categorias:
- **Surface**: `--background`, `--foreground`, `--card`, `--popover`, `--box-bg`, `--box-hover`
- **Brand**: `--primary`, `--secondary`, `--accent`, `--header`
- **Semantic**: `--success`, `--warning`, `--info`, `--destructive`, `--muted`
- **Form**: `--border`, `--input`, `--ring`
- **Geometry**: `--radius` (0.75rem)

Suporte a tema claro/escuro nativo via `next-themes` (`.dark` no html).

## Convenções

1. **Estilização**: classnames com `cn()` de [src/lib/utils.ts](src/lib/utils.ts). Variantes via `class-variance-authority`.
2. **Tokens > cores hardcoded**: `bg-[hsl(var(--primary))]` em vez de `bg-purple-600`. Quebrar essa regra só com aprovação (precisa estar no token).
3. **Composição > props infinitas**: prefira slots/compound components (`<Card><CardHeader/><CardContent/></Card>`) a uma component com 30 props.
4. **`forwardRef`** sempre que o átomo recebe input/foco. Usar `Slot` do Radix pra `asChild` quando faz sentido (Button, Link).
5. **Acessibilidade**: usar primitivas Radix (`Dialog`, `Select`, `Tabs`) — elas já tratam ARIA/teclado. Botões ícone-only sempre com `<span className="sr-only">`.
6. **i18n**: nunca string fixa em PT-BR. Usar `useI18n().t("namespace.chave")`. Componentes do design system NÃO traduzem nada — o consumidor passa labels.

## Como adicionar um novo componente

### Átomo
1. Crie em `src/components/ui/<nome>.tsx`
2. Use `cva` se tiver variantes
3. `forwardRef` + `displayName`
4. Adicione exemplo em `/design-system`

### Molécula
1. Crie em `src/components/composed/<Nome>.tsx`
2. Composta apenas por átomos do `ui/`
3. Sem lógica de domínio (sem `useSession`, sem fetch)

### Organismo
1. Mora em `src/components/<dominio>/` (`seguradoras/`, `usuarios/`) ou `shared/` se for app-wide
2. Pode ter lógica/estado de domínio
3. **Não** importar diretamente de outras features

## Página vitrine

`/design-system` (admin-only) renderiza todos os átomos e moléculas com exemplos navegáveis. Use durante desenvolvimento pra validar visual e copy/pastear código.

## Débitos conhecidos

- `Badge` usa cores hardcoded em vez de tokens — refatorado em 2026-04 mas mantida API compatível
- `shared/` ainda mistura algumas moléculas (StepWizard, StatusBadge) com features (PDFViewerModal, NavigationEvents). Reorganização vem em fases futuras conforme as telas são tocadas
- Sem Storybook: optamos pela página `/design-system` interna por ser zero-config e usar a mesma stack do app
