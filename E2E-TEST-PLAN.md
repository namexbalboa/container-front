# Plano de Teste E2E — container-web

Roteiro de validação **manual via front**, após reset do banco e seed demo.
Use este documento como checklist: clique em tudo que está descrito, confira o resultado esperado, marque ✅/❌.

---

## 0. Pré-requisitos

### Infra rodando
- [ ] Postgres (Docker) — `docker compose up -d` na raiz
- [ ] API — `cd container-api && npm start` → http://localhost:8000
- [ ] Front — `cd container-front && npm run dev` → http://localhost:3000
- [ ] (Opcional) Observabilidade — `docker compose -f docker-compose.observability.yml up -d` → Grafana http://localhost:3001

### Banco no estado limpo
```bash
cd container-api
npm run db:reset     # drop + migrations + seed completo
```

Após o reset, o banco deve ter:

| Entidade | Quantidade | Detalhes |
|---|---|---|
| Perfis RBAC | 6 | ADMIN, OPERADOR, ANALISTA, CLIENTE_IMPORTADORA, CLIENTE_AGENTE_CARGA, SEGURADORA |
| Permissões | 69 | 18 módulos × ações (ver `docs/rbac-matrix.md`) |
| Usuários | 6 | 1 admin + 5 demo (ver tabela abaixo) |
| Tipos de container | 18 | BK20, BK40, HH20, HH40, PW20, PW40, SW20, SW40, …   |
| Portos | ~20 | Brasil + internacionais |
| Seguradoras | 1 | Cargo Seguros Brasil S.A. |
| Clientes | 2 | ACME Importadora, LogGlobal Agenciamento |
| Filiais | 2 | 1 por cliente |
| Apólices | 2 | APL-2026-0001 (ACME), APL-2026-0002 (LogGlobal) |
| Taxas seguradora×tipo | 8 | BK20=0,15% · BK40=0,18% · HH20=0,12% · HH40=0,15% · PW20=0,13% · PW40=0,16% · SW20=0,11% · SW40=0,14% |
| Container Trips | 3 | ACME — China→Santos — BK20/BK40/HH40 |

### Credenciais demo
Senha única: **`123456`** (deve ser trocada após primeiro login em produção real).

| Perfil | Email |
|---|---|
| ADMIN | `admin@exemplo.com` |
| OPERADOR | `operador@exemplo.com` |
| ANALISTA | `analista@exemplo.com` |
| CLIENTE_IMPORTADORA | `cliente-importadora@exemplo.com` |
| CLIENTE_AGENTE_CARGA | `cliente-agente@exemplo.com` |
| SEGURADORA | `seguradora@exemplo.com` |

---

## Cenário 1 — Login e i18n

### 1.1 Tela de login
- [ ] Abrir http://localhost:3000/login → tela com título "Acessar a plataforma" e campos E-mail/Senha
- [ ] Canto superior direito do form: **seletor de idioma** (🇧🇷 Português (BR) selecionado)

### 1.2 Troca de idioma antes de logar
- [ ] Clicar no seletor → trocar pra **English**
- [ ] Título muda pra "Access the platform", placeholders ficam "Email" e "Password", botão "Sign in"
- [ ] Trocar pra **Español** → "Acceder a la plataforma" / "Iniciar sesión"
- [ ] Trocar pra **中文** → "进入平台" / "登录"
- [ ] Voltar pra Português

### 1.3 Login inválido
- [ ] Usar `admin@exemplo.com` / **senha errada** → form continua na tela, alerta de erro
- [ ] URL continua em `/login`

### 1.4 Login válido
- [ ] `admin@exemplo.com` / `123456` → redireciona para `/dashboard`
- [ ] Menu lateral aparece, topo tem **seletor de idioma** e **nome do usuário**

### 1.5 Persistência do idioma
- [ ] Com admin logado, trocar idioma pra **English** pelo seletor do header
- [ ] Logout
- [ ] Login novamente (`admin@exemplo.com`)
- [ ] Interface continua em **English** (persistência via BD) ✅
- [ ] Voltar pra Português antes de prosseguir

---

## Cenário 2 — Gestão de perfis (RBAC)

Pré: logado como `admin@exemplo.com`.

### 2.1 Tela de perfis
- [ ] Abrir http://localhost:3000/perfis
- [ ] Lista mostra os 6 perfis seedados
- [ ] Cada linha tem botão de editar + botão de gerenciar permissões

### 2.2 Gerenciar permissões
- [ ] Clicar em "Permissões" do perfil **OPERADOR**
- [ ] Modal mostra as 29 permissões do operador (marcadas)
- [ ] Fechar sem salvar

### 2.3 Bloqueio por perfil
- [ ] Logout
- [ ] Login como `operador@exemplo.com`
- [ ] Tentar acessar `/perfis` → botão "Novo perfil" **não aparece** (operador não tem PERFIS.CREATE)
- [ ] Tentar acessar `/usuarios` → deve ser bloqueado (operador não tem USUARIOS.READ) — esperamos mensagem de erro ou tela vazia

---

## Cenário 3 — Auditoria

Pré: voltar pra `admin@exemplo.com`.

### 3.1 Tela /auditoria
- [ ] Abrir http://localhost:3000/auditoria
- [ ] Tabela mostra eventos recentes (logins que acabaram de acontecer, etc)
- [ ] Colunas: quando, usuário, ação, recurso, rota, status, IP

### 3.2 Filtros
- [ ] Digitar `login` no campo **Ação** → filtrar só logins
- [ ] Campo **De / Até**: range de datas funciona

### 3.3 Detalhes
- [ ] Clicar em "Ver" de uma entrada → drawer lateral abre
- [ ] Mostra: request ID, IP, user-agent, status code, método, rota, mensagem de erro (se houver)

### 3.4 Login inválido deixa rastro
- [ ] Logout
- [ ] Tentar login com senha errada 1 vez
- [ ] Login como admin
- [ ] `/auditoria` → primeira entrada é `USER_LOGIN` com status `401` e `sucesso=false` ✅

---

## Cenário 4 — Cadastro e edição de taxas da seguradora

Pré: admin logado.

### 4.1 Ir pra seguradora
- [ ] http://localhost:3000/seguradoras → lista com "Cargo Seguros Brasil S.A."
- [ ] Clicar no nome → detalhe
- [ ] Cabeçalho tem botão **"Taxas de seguro"**

### 4.2 Matriz de taxas
- [ ] Clicar em "Taxas de seguro" → abre `/seguradoras/1/taxas`
- [ ] Matriz mostra **18 linhas** (todos os tipos de container)
- [ ] **8 linhas** estão com badge verde "Cadastrada" e taxa ≠ 0:
  - BK20 = 0,15% · BK40 = 0,18% · HH20 = 0,12% · HH40 = 0,15% · PW20 = 0,13% · PW40 = 0,16% · SW20 = 0,11% · SW40 = 0,14%
- [ ] **10 linhas** (DC20, DC40, RF20, RF40, OT20, OT40, FR20, FR40, DD40, VT20, VT40, IN20, IN40) ficam com badge cinza "Nova" e taxa 0

### 4.3 Editar e salvar
- [ ] Alterar **BK20** pra `0,20`
- [ ] Preencher **DC40** com `0,17`
- [ ] Clicar em "Salvar"
- [ ] Alert de sucesso
- [ ] Recarregar a página → valores persistidos ✅

### 4.4 Reverter
- [ ] Voltar BK20 pra `0,15` e DC40 pra `0` (não marcado ativo)
- [ ] Salvar

---

## Cenário 5 — Fluxo completo de averbação (wizard)

**Zona protegida** — este é o fluxo principal do negócio. Execute com atenção.

Pré: admin ou operador logado.

### 5.1 Abrir o wizard
- [ ] http://localhost:3000/averbacoes → lista vazia (banco zerado)
- [ ] Clicar em "Nova averbação" → wizard abre no **Passo 1**

### 5.2 Passo 1 — Informações gerais
- [ ] Selecionar **Cliente**: ACME Importadora
- [ ] Selecionar **Seguradora**: Cargo Seguros Brasil
- [ ] Período início: hoje - 30 dias · Período fim: hoje
- [ ] Observações: "Teste E2E #1"
- [ ] Avançar

### 5.3 Passo 2 — Viagens
- [ ] Lista de `ContainerTrip` disponíveis pro período (3 viagens seedadas: CE-2026-DEMO-1/2/3)
- [ ] Selecionar as **3 viagens**
- [ ] Avançar

### 5.4 Passo 3 — Containers
- [ ] Lista **3 containers** (CARG2025001-1 BK20, CARG2025002-1 BK40, CARG2025003-1 HH40)
- [ ] **Nenhum** tem badge "sem taxa" (todos os tipos têm taxa cadastrada) ✅
- [ ] Coluna de prêmio **já mostra valor** (preview Fase 8):
  - BK20 × R$ 100.000 × 0,15% = R$ 150,00
  - BK40 × R$ 180.000 × 0,18% = R$ 324,00
  - HH40 × R$ 250.000 × 0,15% = R$ 375,00
- [ ] Selecionar todos → avançar

### 5.5 Passo 4 — Resumo e cálculo
- [ ] Banner azul: "Prévia calculada no front com as taxas da seguradora…"
- [ ] **Nenhum banner amarelo** de "tipos sem taxa"
- [ ] Cards no topo:
  - Total de Containers: **3**
  - Cobertura Total: **R$ 530.000,00**
  - Prêmio Total (prévia): **R$ 849,00** (= 150 + 324 + 375)
- [ ] Detalhamento por tipo: BK20, BK40, HH40 com quantidades e valores
- [ ] Tabela de containers: coluna **Taxa** mostrando o % e coluna **Prêmio** com os valores acima
- [ ] Avançar

### 5.6 Passo 5 — Emissão
- [ ] Checkbox pra compartilhar via email / whatsapp com contatos pré-preenchidos
- [ ] Clicar em "Gerar PDF de pré-visualização" → PDF abre numa nova aba
- [ ] PDF mostra: Cabeçalho com SEGURADORA (não tem mais CORRETOR), tabela de embarques com valores de seguro certos, totalizadores batem com o Passo 4
- [ ] Clicar em **"Criar averbação"**
- [ ] Redireciona pra `/averbacoes/:id` com os dados persistidos
- [ ] Valores no back devem bater com o preview do front (diferença máxima de 1 centavo por arredondamento — aceitável)

### 5.7 Verificar no BD
```sql
docker exec container_web_postgres psql -U postgres -d container_dev \
  -c "SELECT id_averbacao, numero_averbacao, importancia_segurada, taxa, premio FROM averbacoes;"
```
- [ ] 1 linha, `importancia_segurada = 530000`, `premio ≈ 849`

### 5.8 Auditoria da criação
- [ ] `/auditoria` → entrada `AVERBACAO_CREATE` com status 200, usuário admin, request-id
- [ ] Clicar em "Ver" → meta mostra o payload da criação

---

## Cenário 6 — Cenário negativo: tipo sem taxa

Pré: admin logado.

### 6.1 Remover temporariamente a taxa de BK20
- [ ] `/seguradoras/1/taxas`
- [ ] Desmarcar o checkbox "Ativo" de **BK20**
- [ ] Salvar

### 6.2 Tentar criar averbação
- [ ] `/averbacoes/nova` → mesma ACME + Cargo Seguros
- [ ] Passo 3: container CARG2025001-1 agora mostra badge **"sem taxa"** (amarelo)
- [ ] Passo 4: banner amarelo "Tipos sem taxa cadastrada: BK20" com link pra matriz
- [ ] Cobertura total = R$ 530.000 · Prêmio = **R$ 699,00** (só BK40 + HH40, BK20 zerado)
- [ ] Tentar "Criar averbação"
- [ ] Back retorna erro 400 com mensagem: **"A seguradora não possui taxa cadastrada para os tipos: BK20. Cadastre em /seguradoras/1/taxas antes de averbar."**

### 6.3 Reativar taxa
- [ ] Voltar em `/seguradoras/1/taxas` → reativar BK20
- [ ] Salvar

---

## Cenário 7 — Design System (vitrine)

Pré: admin.

- [ ] http://localhost:3000/design-system
- [ ] Vê tokens de cor (primary, success, warning, danger, muted, etc)
- [ ] Vê botões em todas variantes (default, secondary, outline, ghost, link, destructive, disabled)
- [ ] Badges em todas variantes (default, primary, secondary, success, warning, info, danger)
- [ ] `FormField` com rótulo, descrição, erro, estado obrigatório
- [ ] `EmptyState` renderiza o CTA
- [ ] `LanguageSwitcher` compact e full

### 7.1 Bloqueio pra não-admin
- [ ] Logout, login como operador
- [ ] Tentar `/design-system` → "Acesso restrito"

---

## Cenário 8 — Observabilidade (opcional)

Pré: stack rodando (`docker compose -f docker-compose.observability.yml up -d`).

- [ ] http://localhost:9090 — Prometheus → target `container-api` como **UP**
- [ ] Query `http_requests_total` → vê métricas das rotas
- [ ] http://localhost:3001 — Grafana (admin/admin) → data sources Prometheus + Loki provisionados
- [ ] Em qualquer explore, usar Loki com filtro `{service="container-api"}` — vê logs estruturados do Pino

---

## Limpeza entre execuções

Pra rodar o roteiro todo de novo do zero:

```bash
cd container-api
npm run db:reset
```

Isso dropa tudo, reaplica migrations e re-semeia (inclusive os container-trips demo).

---

## Checklist final

- [ ] Todos os cenários executados sem erros inesperados
- [ ] Valores de prêmio no front batem com os do back após criação
- [ ] Auditoria registra CREATE/UPDATE/LOGIN com requestId único por request
- [ ] i18n persiste no BD após logout/login
- [ ] Zona protegida (averbação) não apresentou regressão vs comportamento antes da Fase 7

**Se qualquer cenário falhar, anote o request-id da entrada de auditoria relacionada — ele casa com o `requestId` no log do Pino no terminal.**
