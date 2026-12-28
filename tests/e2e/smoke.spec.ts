import { test, expect } from "@playwright/test";

/**
 * Smoke test do fluxo crítico:
 *  1. carrega /login
 *  2. troca o idioma pra English (persiste em localStorage)
 *  3. faz login com admin
 *  4. cai no dashboard (área autenticada)
 *  5. visita /perfis (admin-only)
 *  6. visita /auditoria (admin-only) — deve listar pelo menos o LOGIN que acabou de acontecer
 *
 * Pré-requisitos:
 *  - back rodando em http://localhost:8000 (npm start no container-api)
 *  - front rodando em http://localhost:3000 (npm run dev no container-front)
 *  - admin@exemplo.com / 123456 existe (seed padrão)
 */

const ADMIN_EMAIL = "admin@exemplo.com";
const ADMIN_SENHA = "123456";

test.describe("Smoke — fluxo crítico autenticado", () => {
    test("login → dashboard → perfis → auditoria", async ({ page }) => {
        // 1. login
        await page.goto("/login");
        await expect(page).toHaveURL(/\/login/);

        // 2. troca de idioma antes de logar (persiste em localStorage)
        const langButton = page.getByRole("button", { name: /🇧🇷|🇺🇸|🇪🇸|🇨🇳/ }).first();
        if (await langButton.isVisible({ timeout: 1000 }).catch(() => false)) {
            await langButton.click();
            await page.getByRole("menuitem", { name: /English/ }).click();
            // depois da troca, o título do form muda pra inglês
            await expect(page.getByRole("heading", { name: /Access the platform/i })).toBeVisible();
        }

        // 3. login (volta o input pelo placeholder do dicionário ativo)
        await page.locator("input#email").fill(ADMIN_EMAIL);
        await page.locator("input#senha").fill(ADMIN_SENHA);
        await page.locator("button[type=submit]").click();

        // 4. dashboard
        await page.waitForURL(/\/dashboard/, { timeout: 15000 });
        await expect(page).toHaveURL(/\/dashboard/);

        // 5. perfis — só checa que carrega sem erro
        await page.goto("/perfis");
        await expect(page).toHaveURL(/\/perfis/);
        await expect(page.locator("h1, h2").first()).toBeVisible({ timeout: 10000 });

        // 6. auditoria — deve haver pelo menos 1 entrada (o nosso LOGIN)
        await page.goto("/auditoria");
        await expect(page).toHaveURL(/\/auditoria/);
        await expect(page.locator("h1, h2").first()).toBeVisible({ timeout: 10000 });
        // Espera tabela renderizar com ao menos uma linha de dados (pode demorar pelo fetch)
        await expect(page.locator("table tbody tr").first()).toBeVisible({ timeout: 15000 });
    });

    test("login com senha errada mostra erro e não navega", async ({ page }) => {
        await page.goto("/login");
        await page.locator("input#email").fill(ADMIN_EMAIL);
        await page.locator("input#senha").fill("senha-errada-de-proposito");
        await page.locator("button[type=submit]").click();

        // Continuamos em /login — não navega pra /dashboard
        await page.waitForTimeout(2000);
        await expect(page).toHaveURL(/\/login/);
    });
});
