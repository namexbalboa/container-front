# Setup Local — container-web

Guia passo a passo para subir **back + front + banco** rodando 100% local.

---

## 1. Pré-requisitos

- **Docker Desktop** (ou Docker Engine + docker compose)
- **Node.js 20.x** e **npm 9+**
- Portas livres na máquina: `3000` (front), `8000` (back), `5432` (postgres), `5050` (pgAdmin)

---

## 2. Estrutura criada

```
container-web/
├── docker-compose.yml         ← Postgres + pgAdmin (NOVO)
├── SETUP-LOCAL.md             ← este guia
├── container-api/
│   └── .env                   ← env de DEV (NOVO, gitignored)
└── container-front/
    └── .env                   ← env de DEV (NOVO, gitignored)
```

> ⚠️ Os `.env` ficam fora do git (`.env` e `.env.*` estão no `.gitignore`).
> Os arquivos `.env.production` originais **não foram tocados**.

---

## 3. Subir a stack local (banco + observabilidade)

Da raiz `container-web/`:

```bash
docker compose up -d
```

Sobe **tudo de uma vez**: Postgres, pgAdmin, Prometheus, Loki, Promtail, Grafana.

| Serviço     | Host                  | Credenciais                                         |
|-------------|-----------------------|-----------------------------------------------------|
| Postgres    | `localhost:5432`      | `postgres` / `postgres` / db `container_dev`        |
| pgAdmin     | http://localhost:5050 | `admin@local.dev` / `admin`                         |
| Prometheus  | http://localhost:9090 | —                                                   |
| Grafana     | http://localhost:3001 | `admin` / `admin` (login anônimo como Viewer)       |
| Loki        | http://localhost:3100 | — (acessado via Grafana)                            |
| Promtail    | (interno)             | — (coleta logs dos containers Docker)               |

- Prometheus já está scrapando `host.docker.internal:8000/metrics` (API).
- Grafana vem com **Prometheus + Loki** provisionados como datasources.

Se quiser subir **só o banco** (sem observabilidade):

```bash
docker compose up -d postgres pgadmin
```

Para parar:

```bash
docker compose down           # mantém dados
docker compose down -v        # zera volumes (apaga banco + histórico de métricas/logs)
```

---

## 4. Subir o backend (`container-api`)

```bash
cd container-api
npm install
npx prisma migrate deploy        # aplica baseline init no banco local
npx prisma generate
npm run seed                     # cria perfis, permissões, admin, tipos de container, portos
npm run dev                      # nodemon — http://localhost:8000
```

Endpoints úteis:

- API:           http://localhost:8000
- Swagger:       http://localhost:8000/api-docs
- OpenAPI JSON:  http://localhost:8000/openapi.json

**Login admin (criado pelo seed):**

- Email: `admin@exemplo.com`
- Senha: `123456`

> Se quiser inspecionar o banco em uma UI moderna: `npx prisma studio` (porta 5555).

---

## 5. Subir o frontend (`container-front`)

Em outro terminal:

```bash
cd container-front
npm install
npm run dev                      # Next.js — http://localhost:3000
```

Acesse http://localhost:3000 e faça login com as credenciais do admin acima.

---

## 6. Variáveis de ambiente

### Backend (`container-api/.env`)

| Variável                        | Para quê                                                       |
|---------------------------------|----------------------------------------------------------------|
| `DATABASE_URL` / `DIRECT_URL`   | Conexão Prisma (local, sem pooler — ambos iguais)              |
| `NODE_ENV`                      | `development`                                                  |
| `PORT`                          | `8000`                                                         |
| `JWT_SECRET`                    | Assinatura de access tokens                                    |
| `JWT_REFRESH_SECRET`            | Assinatura de refresh tokens (opcional, faz fallback)          |
| `SEND_GRID_API_KEY` *           | Chave do MailerSend (apesar do nome — é mailersend mesmo)      |
| `SEND_GRID_FROM_EMAIL/NAME`     | Remetente padrão dos e-mails                                   |
| `SEND_GRID_WELCOME_TEMPLATE_ID` | Template de boas-vindas                                        |
| `WEBHOOK_API_KEYS`              | Em dev, vazio → usa `dev-webhook-key-12345`                    |
| `WEBHOOK_ALLOWED_IPS`           | Em dev, vazio → sem restrição                                  |

\* Sim, a variável se chama `SEND_GRID_*` mas o serviço é MailerSend.

### Frontend (`container-front/.env`)

| Variável                     | Para quê                                          |
|------------------------------|---------------------------------------------------|
| `NEXTAUTH_URL`               | Base URL do front (`http://localhost:3000`)       |
| `NEXTAUTH_SECRET`            | Cifragem de sessão do NextAuth                    |
| `JWT_SECRET`                 | Mesmo do back — usado para validar tokens         |
| `NEXT_PUBLIC_API_URL`        | URL do back (`http://localhost:8000`)             |
| `NEXT_PUBLIC_API_BASE_PATH`  | Prefixo das rotas (`/api`)                        |

---

## 7. Observabilidade (exposta pela API)

A API expõe os endpoints consumidos pelo stack do Compose (seção 3):

- `GET /health` — liveness check
- `GET /health/ready` — readiness (checa banco)
- `GET /metrics` — formato Prometheus

O stack já está provisionado (datasources + scrape configs) e sobe junto do banco. Abra o Grafana em http://localhost:3001 e use os datasources **Prometheus** / **Loki** pra explorar métricas e logs estruturados do Pino.

## 8. Comandos do dia-a-dia

### Banco

```bash
# Subir / parar
docker compose up -d
docker compose down

# Resetar TUDO (apaga volume → zera banco)
docker compose down -v && docker compose up -d

# Conectar via psql
docker exec -it container_web_postgres psql -U postgres -d container_dev
```

### Backend

```bash
npm run dev                  # hot-reload
npm run prisma:studio        # UI para inspecionar dados
npm run prisma:migrate       # criar nova migration (modo dev)
npm run seed                 # rodar seeds modulares (perfis, permissões, admin, etc.)
npm test                     # jest
```

### Frontend

```bash
npm run dev
npm run build
npm test
npm run test:e2e             # Playwright
```

---

## 8. Trocar para o banco de produção (Supabase)

Quando precisar apontar a API para produção temporariamente, basta sobrescrever `DATABASE_URL` e `DIRECT_URL` no `.env` (ou usar `.env.production` rodando `NODE_ENV=production`). Lembrando que `dotenv` carrega só `.env` por padrão — para `.env.production`, use algo como `dotenv -e .env.production -- npm start` ou exporte manualmente.

---

## 9. Troubleshooting

| Sintoma                                                | Causa / Fix                                                                          |
|--------------------------------------------------------|--------------------------------------------------------------------------------------|
| `ECONNREFUSED 127.0.0.1:5432`                          | Container do Postgres não subiu — `docker compose ps` e `docker compose logs postgres` |
| `P1001: Can't reach database server`                   | Mesmo do anterior — confirme que a porta 5432 não está ocupada por outro Postgres    |
| Front loga, mas todas as chamadas dão 401              | `JWT_SECRET` do front ≠ do back — mantenha os dois iguais                            |
| `prisma migrate deploy` falha com `relation already…`  | Banco veio com sujeira — `docker compose down -v` e refaz                            |
| Porta 8000/3000 ocupada                                | Mate o processo (`netstat -ano \| findstr :8000`) ou troque `PORT` no `.env`         |
| Email não envia em dev                                 | Esperado se o domínio não estiver verificado no MailerSend — não bloqueia o app      |
| Página renderiza **sem CSS** (texto puro, links azuis sublinhados) | FOUC do dev mode (webpack perdeu chunks). **Hard refresh (Ctrl+Shift+R)**. Se persistir: `npm run dev:fresh` (limpa `.next` e sobe limpo). |
| `ENOENT ... app-build-manifest.json` em rotas com `(auth)` ou `(public)` | Bug do Turbopack no Next 14.2 com route groups no Windows. Use `npm run dev` (webpack, padrão) — `npm run dev:turbo` só fica como experimental. |
| `Cannot find module './vendor-chunks/*.js'`             | Cache do `.next` corrompido — `npm run dev:fresh` no `container-front`               |
| Cookie `next-auth` >4KB / `CHUNKING_SESSION_COOKIE`     | Sessão muito gorda. Já corrigido no projeto (compactamos permissões). Se aparecer de novo, faça logout+login pra renovar o token. |
