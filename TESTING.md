# Testes — container-web

Guia de como rodar testes no projeto.

## Backend (`container-api`)

### Suítes ativas
| Suite | Onde | Status |
|---|---|---|
| `tests/unit/seeds/rbac.config.test.js` | RBAC matrix integrity (10 testes) | ✅ verde |
| `tests/unit/configs/logger.test.js` | Pino redaction (PII) | ✅ verde |
| `tests/unit/services/auditoria.service.test.js` | record + list + paginação | ✅ verde |
| `tests/unit/middlewares/auth-aliases.test.js` | alias map de permissões | ✅ verde |

```bash
cd container-api

# Rodar SOMENTE as suites novas (verdes garantidas)
npx jest tests/unit/seeds tests/unit/configs tests/unit/services/auditoria.service.test.js tests/unit/middlewares/auth-aliases.test.js

# Rodar tudo (inclui suites legadas que falham — ver débito abaixo)
npm test

# Coverage da suite atual
npm run test:coverage
```

### Suítes em quarentena
- **`tests/integration/`**: ignoradas via `testPathIgnorePatterns` no `package.json`. Esperam SQLite local (apagado na Fase 0) e o model `Corretor` (removido). Vão ser reescritas em fase futura, contra o Postgres em Docker.
- **Suítes legadas em `tests/unit/{controllers,services,repositories,middlewares}/`**: 60 testes falham (de 398). Causas: esperam estruturas Prisma antigas (`perfil.permissao` singular), nomes de permissão antigos (`USER_CREATE` em vez de `USUARIOS.CREATE`), o model `Corretor`, ou helpers que mockavam coisas que mudaram. **Não bloqueiam o build**. Migração incremental: cada vez que tocar um service/controller, atualize a suite junto.

## Frontend (`container-front`)

### Smoke E2E (Playwright)
| Spec | Cobre |
|---|---|
| `tests/e2e/smoke.spec.ts` | login (com troca de idioma antes), dashboard, /perfis, /auditoria, login com senha errada |

```bash
cd container-front

# Pré-requisitos: back e front devem estar rodando
# Terminal A: cd container-api && npm start         (http://localhost:8000)
# Terminal B: cd container-front && npm run dev     (http://localhost:3000)

# Instalar browsers (uma vez)
npx playwright install chromium

# Rodar smoke
npx playwright test tests/e2e/smoke.spec.ts --reporter=list

# UI mode (visual)
npx playwright test --ui

# Trace + screenshot só nos que falharem
npx playwright test
```

### Outros specs Playwright (legado)
- `tests/e2e/error-detection.spec.ts`, `tests/e2e/simple-error-test.spec.js` — antigos. Validar caso a caso antes de confiar.

### Jest (componentes)
- `src/__tests__/pages-smoke.test.tsx` — smoke render. Para rodar: `npm test`.

## Política

- Toda mudança no `rbac.config.js` precisa manter `tests/unit/seeds/rbac.config.test.js` verde.
- Toda mudança no `logger.js` precisa manter `tests/unit/configs/logger.test.js` verde — esses testes garantem que **não vaza PII no log**.
- Smoke do front roda contra o ambiente local (back + front rodando). Em CI futuro, subir docker-compose + back + front antes do `playwright test`.

## Roadmap de testes

1. **Curto prazo** (próxima vez que tocar): consertar `auth.middleware.test.js` e `logging.middleware.test.js` (mocks defasados).
2. **Médio**: reescrever `auditoria.service.js`, `usuarios.service.js`, `seguradoras.service.js` cada um em uma PR separada.
3. **Longo**: trazer `tests/integration/` de volta usando Postgres docker — possivelmente via `docker-compose.test.yml` separado.
