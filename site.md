# Site comercial Cargo Insurance — briefing v2

**Mudanças vs versão anterior:**
- Ângulo: dor (demurrage) > funcionalidades
- "Como fazemos" minimizado a 1 bloco curto
- Parceira AKAD em destaque ("produto com a AKAD" — nome de seguradora pesa)
- Form de captura de lead com endpoint público no nosso back

---

## 1. Posicionamento (1 frase)

> **Cargo Insurance protege o importador da conta que ninguém te avisa: a demurrage. Em parceria com a AKAD Seguros.**

---

## 2. Para quem (público-alvo)

| Persona | Dor real | O que ele teme | Como o site fala com ele |
|---|---|---|---|
| **Importador / trading** | Sobreestadia de R$ 2k–10k por container que ninguém avisou até a fatura chegar | Multa surpresa na próxima viagem | "Sua conta de demurrage termina aqui" |
| **Agente de carga / despachante** | Cliente pulando ele depois de uma sobreestadia que ele "deveria ter previsto" | Perder a conta | "Reduz atrito com seu cliente — uma reclamação a menos" |

Essas são as 2 personas centrais. Tudo no site (copy, mockup, depoimento) mira nessas duas — não em SaaS techie.

---

## 3. Tom de voz

- **Direto, com dado**: "uma viagem com 6 dias de demurrage em DC40 = R$ 4.500"
- **Sem buzzword**: zero "transformação digital", "ecossistema", "solução completa"
- **Linguagem do setor**: pode usar livre — demurrage, free time, gate-in, BL, CE-Mercante. Quem é do mercado entende e cria autoridade
- **AKAD Seguros** é a seguradora parceira — referenciar como tal em todo material institucional (também trocar no PDF da proposta numa etapa futura)

---

## 4. Mapa do site (enxuto — só 5 páginas)

```
/                       Home (concentra o pitch)
/demurrage              Página explicativa (vende sozinha pra quem não conhece)
/como-funciona          1 página curta — passo a passo
/sobre                  Cargo Insurance + parceria AKAD
/contato                Form de captura (rota pública já pronta)
```

Sem `/precos`, sem `/produtos`, sem `/blog` (deixa pra fase 2). **Menos páginas = mais conversão**.

---

## 5. Conteúdo por página

### 🏠 HOME

**Hero**
- **Headline:** *"A conta de demurrage do seu container termina aqui."*
- **Subheadline:** Cargo Insurance é um seguro que cobre a sobreestadia (demurrage) e os danos do container, em parceria com a **AKAD Seguros**. Para importadores e agentes de carga que cansaram de pagar surpresas.
- **CTA primário:** `Quero uma cotação`
- **CTA secundário:** `O que é demurrage?` (rola pro próximo bloco)
- **Visual:** foto/render de container num pátio com selo de "horas paradas: 168h" — material visual da DOR, não do produto

**Bloco "O problema"** (educa quem não conhece, valida quem conhece)
> No Brasil, **1 em cada 4 containers ultrapassa o free time** dos armadores. A conta cai semanas depois — e sem aviso.
>
> Um DC40 parado por 6 dias além do prazo já passa de **R$ 4.500 só de demurrage**. E ninguém te avisa antes do boleto.

3 ícones-pílula: `R$ 4.500` (custo médio) | `1 a cada 4` (containers excedem) | `+15 dias` (atraso médio até o aviso)

**Bloco "O que cobrimos"** (3 cards)
- 🛡 **Demurrage** — sobreestadia coberta até 30 dias após data prevista de devolução
- 📦 **Danos no container** — casco do container avariado é problema seu hoje, nosso amanhã
- 📞 **Apoio em sinistro** — quem te liga é gente que entende de comex, não atendente de call center

**Bloco "Em parceria com a AKAD Seguros"**
- Logo AKAD em destaque (pegar em https://akadseguros.com.br ou via Brandfetch)
- Texto curto: *"A apólice é emitida pela **AKAD Seguros**, seguradora digital regulada pela SUSEP. A Cargo Insurance opera a tecnologia, a venda e o atendimento."*
- Bullet points:
  - Apólice emitida por seguradora **regulada SUSEP**
  - 100+ anos de operação em seguros patrimoniais e transportes (AKAD veio do legado Argo)
  - Resposta em sinistro mensurada em horas, não dias

**Bloco "Como funciona"** (curtíssimo — 3 passos)
1. **Você manda seu CNPJ.** A gente já puxa razão social, endereço, dados cadastrais.
2. **A gente devolve uma proposta com taxa única em PDF.** Sem negociação de 5 dias.
3. **Aceitando, vira apólice.** Você cadastra os containers e cada averbação vira um prêmio calculado.

**Bloco "Quem somos"** (curto, social proof)
- "Atendemos importadores e agentes de carga que movimentam de 5 a 500 containers/mês."
- Logos de armadores que rastreamos (criava credibilidade, não tava vendendo a feature). Texto: *"Operamos com containers das principais armadoras: Maersk, MSC, CMA CGM, Hapag-Lloyd, ONE, Cosco, Evergreen, ZIM…"*

**CTA final**
- "**Quer ver quanto sua empresa pode economizar em demurrage?**"
- Form de captura inline (não modal). Campos:
  - Nome
  - Empresa (razão social)
  - CNPJ
  - E-mail corporativo
  - Telefone
  - Containers/mês (slider: <10 / 10–50 / 50–200 / 200+)
  - Mensagem (opcional)
  - **Honeypot invisível** (`<input name="website" type="text">` com `display:none`)
- Após envio: "Recebemos. Em até 1 dia útil você recebe uma proposta no e-mail."

---

### 📘 /demurrage (página explicativa — vende pra quem chegou via Google)

Headline: **"Demurrage: a conta que ninguém te explica antes do boleto chegar."**

Estrutura:
1. **O que é** (1 parágrafo objetivo)
2. **Quem cobra** (armador) e por que (regra contratual do BL)
3. **Free time** — quanto você tem por armador (tabela curta com Maersk, MSC, Hapag, etc.)
4. **Como calculam** — exemplo de fatura real ofuscada
5. **Como o seguro funciona** — uma frase, e CTA pra cotação

CTA no fim: `Quero cobertura de demurrage →`

---

### ⚙️ /como-funciona (1 página, curta)

Não vende a tecnologia — vende o **resultado**.

Estrutura:
- "Em 4 passos" com ícones (cadastro, proposta, apólice, averbação)
- Vídeo curto opcional (60s) — designer/agência produz
- CTA: `Ver minha cotação`

**Importante:** sem screenshot do dashboard interno, sem termo "tracking automático nos portais dos armadores" — isso é arquitetura interna, não vende.

---

### 👥 /sobre

- Cargo Insurance (1 parágrafo: empresa de tecnologia que opera o produto)
- AKAD Seguros (1 parágrafo: seguradora parceira, com link pro site oficial e logo)
- Compliance: SUSEP, LGPD (rodapé do site, não precisa página própria)
- Sem time/founders (a menos que haja figura conhecida do setor)

---

### 📨 /contato

Form direto + e-mail + telefone. **Mesmo form da home**. Endpoint pronto:

```
POST https://container-api-production.up.railway.app/api/leads/public
```

---

## 6. Form de captura — integração com nosso backend

✅ **Já implementado e em produção.** Endpoint público (sem auth), rate-limited, anti-bot:

```
POST /api/leads/public
Content-Type: application/json

{
  "nome": "João Silva",
  "razaoSocial": "IMPORTADORA SILVA LTDA",
  "cnpj": "11.444.777/0001-61",
  "email": "joao@silva-importadora.com.br",
  "telefone": "(11) 99988-7766",
  "contatoCargo": "Diretor de Operações",
  "quantidadeContainersMensal": 25,
  "modaisUtilizados": ["maritimo", "rodoviario"],
  "mensagem": "Quero cotação para apólice anual.",
  "website": ""    // honeypot — designer mantém oculto via CSS
}
```

**Resposta:**
- `201` — *"Recebemos sua mensagem. Em breve entraremos em contato."*
- `400` — campos obrigatórios (`razaoSocial`/`nome` + `email`)
- `429` — rate limit (8 envios / 15 min por IP)
- `202` — silenciosamente para honeypot acionado e CNPJ duplicado (não vaza informação)

**Lead que entra:**
- `origem = "site"` (separa dos cadastros manuais e dos vindos de proposta)
- `status = "novo"` (entra no pipeline CRM em [/leads](https://container-front-production.up.railway.app/leads))
- Equipe comercial vê na hora.

**Smoke test validado** ✓ — 4 cenários (lead válido, honeypot, sem email, duplicado).

---

## 7. Para o designer

**Entregáveis:**
1. Wireframe baixa fidelidade — 5 páginas (Home com hero+5 blocos é a única "longa")
2. Hero alternativos (3 propostas):
   - Conservador (foto de container + headline)
   - Visual (mock de fatura demurrage com R$ destacado em vermelho — "isso pode parar")
   - Dado (gráfico/número grande "R$ 4.500" como elemento)
3. Posição da logo AKAD: hero secundário e/ou faixa de "selos" (junto com SUSEP, LGPD)
4. Mobile-first

**Logos pra coletar:**
- AKAD Seguros → https://akadseguros.com.br ou https://brandfetch.com/akadseguros.com.br (SVG/PNG disponíveis)
- Armadores (Maersk, MSC, etc.) — a maioria libera uso editorial em "media kit" / press

---

## 7.1. Design system — paleta e bases (extraído da aplicação)

> O site precisa **conversar** com a plataforma logada — não pode ser um produto visualmente desconectado. Essa seção lista o que já existe em produção em `container-front` e que deve ser herdado/respeitado.

### Paleta — Light (default)

A aplicação usa CSS variables em formato HSL. Os HEX abaixo são equivalentes diretos.

| Token | HSL | HEX | Uso |
|---|---|---|---|
| `background` | `0 0% 98%` | **#FAFAFA** | fundo geral da página |
| `foreground` | `215 25% 16%` | **#1F2937** | texto principal |
| `card` | `0 0% 100%` | **#FFFFFF** | superfícies elevadas (cards, modais) |
| `card-foreground` | `215 25% 16%` | **#1F2937** | texto sobre card |
| `primary` | `259 94% 51%` | **#570DF8** | cor de marca — CTAs, links, badges info |
| `primary-foreground` | `0 0% 100%` | **#FFFFFF** | texto sobre primary |
| `secondary` | `220 13% 91%` | **#E5E7EB** | botões/badges neutros |
| `secondary-foreground` | `215 25% 16%` | **#1F2937** | texto sobre secondary |
| `muted` | `220 13% 95%` | **#EEEFF2** | linhas zebradas, hover suave |
| `muted-foreground` | `215 16% 47%` | **#6B7280** | texto secundário, descrição, hint |
| `accent` | `259 94% 96%` | **#F0EAFE** | hover de outline button, fundo de destaque suave |
| `accent-foreground` | `259 94% 30%` | **#4D17B8** | texto sobre accent |
| `destructive` | `0 84% 60%` | **#EF4444** | erro, destruir, alerta crítico |
| `destructive-foreground` | `0 0% 100%` | **#FFFFFF** | texto sobre destructive |
| `border` | `220 13% 87%` | **#D1D5DB** | bordas e divisores |
| `input` | `220 13% 87%` | **#D1D5DB** | borda de input |
| `ring` | `259 94% 51%` | **#570DF8** | focus ring |

### Paleta — Dark (existe na app, opcional no site)

| Token | HSL | HEX |
|---|---|---|
| `background` | `224 71% 4%` | **#030712** |
| `foreground` | `213 31% 91%` | **#E2E8F0** |
| `card` | `224 71% 6%` | **#080B16** |
| `primary` | `263 70% 50%` | **#5827D9** (mais sóbrio que o light) |
| `primary-foreground` | `213 31% 91%` | **#E2E8F0** |
| `border` / `input` | `215 28% 17%` | **#1E293B** |

### Cores semânticas

| Token | HSL | HEX | Onde usar |
|---|---|---|---|
| `success` | `142 76% 36%` | **#16A34A** | confirmação, status positivo |
| `warning` | `38 92% 50%` | **#F59E0B** | atenção, "cargas de risco", alerta âmbar |
| `info` | `199 89% 48%` | **#0EA5E9** | informação neutra |
| `destructive` | `0 84% 60%` | **#EF4444** | erro, custo (R$ da fatura de demurrage no hero) |

### Tipografia

- **Família única:** [Inter](https://fonts.google.com/specimen/Inter) (Google Fonts)
  - Fallback: `system-ui, -apple-system, sans-serif`
  - É a fonte da app — o site **deve** usar a mesma
- Pesos em uso: **400** (regular), **500** (medium), **600** (semibold), **700** (bold)
- Tamanhos típicos (escala Tailwind):

| Token | Tamanho | line-height | Uso |
|---|---|---|---|
| `text-xs` | 12px | 1rem | hint, label, badge, observações |
| `text-sm` | 14px | 1.25rem | corpo padrão de tabelas, formulários |
| `text-base` | 16px | 1.5rem | corpo de páginas |
| `text-lg` | 18px | 1.75rem | subtítulos de seção |
| `text-xl` | 20px | 1.75rem | títulos de cards |
| `text-2xl` | 24px | 2rem | h2 de seções |
| `text-3xl` | 30px | 2.25rem | hero de página interna |
| `text-4xl` / `5xl` | 36–48px | tight | hero da home |

### Geometria

| Token | Valor | Uso |
|---|---|---|
| `--radius` | `0.75rem` (12px) | borda padrão (cards, modais, popovers) |
| `rounded-md` | 10px | botões, inputs |
| `rounded-sm` | 8px | badges, chips pequenos |
| Espaçamento | escala Tailwind padrão (`p-4`, `gap-4`, `space-y-6`) | grids 4/6/8 |
| Container max | `1400px` (`2xl`) | largura máxima de páginas |

### Componentes (referência da app)

Todos seguem o padrão **shadcn-ui** com Radix por baixo. Para o site comercial não precisa instalar a stack inteira — basta replicar visualmente.

- **Button**
  - `default` (primary): fundo `#570DF8`, texto branco, hover com 90% de opacidade
  - `outline`: borda `#D1D5DB`, fundo branco, hover com fundo `#F0EAFE`
  - `secondary`: fundo `#E5E7EB`, texto escuro
  - `destructive`: fundo `#EF4444`
  - `ghost`: sem fundo, hover com fundo `#F0EAFE`
  - Tamanhos: `sm` (h-32 / px-12), `default` (h-36 / px-16), `lg` (h-40 / px-32)
- **Card** — superfície branca, borda `#D1D5DB`, `radius=12px`, `shadow-sm`. Sempre com padding interno mínimo de 16px.
- **Input** — h-36, padding horizontal 12px, borda `#D1D5DB`, focus ring 1px `#570DF8`
- **Badge** — radius pequeno, font-medium, variantes alinhadas às cores semânticas (success/warning/destructive/info/secondary)

### Iconografia

- Biblioteca: **lucide-react** (mesma da app)
- Estilo: outline, stroke 1.5–2px
- Tamanhos: 16px em texto (`h-4 w-4`), 20px em seções (`h-5 w-5`), 24px+ em hero
- **Não misturar com outras famílias** (Heroicons, Material). Lucide é consistência

### Estados visuais — convenção da plataforma

| Situação | Cor de borda/fundo |
|---|---|
| **Sucesso** (lead recebido, apólice aceita) | `#16A34A` |
| **Atenção** (carga de alto risco, prazo apertado) | `#F59E0B` (âmbar) |
| **Erro/custo** (sinistro, fatura demurrage) | `#EF4444` (vermelho) |
| **Em destaque/marca** (CTA, status atual de tracking) | `#570DF8` (roxo primário) |

### O que o site **deve manter** da app

1. **Cor primária roxa #570DF8** — marca registrada visual
2. **Inter** como tipografia
3. **Radius 12px** em superfícies (cards, modais)
4. **lucide-react** para ícones
5. **Hierarquia foreground / muted-foreground** para texto principal vs descritivo
6. Botão primário com hover sutil (90% opacity), nunca cor sólida diferente

### O que o site **pode flexibilizar** (vs app)

- Hero pode usar gradiente de roxo (`#570DF8 → #4D17B8`) — não tem na app, mas combina
- Imagens em alto contraste (foto real de pátio portuário) — a app é só dashboard
- Espaçamentos maiores (mais "ar") — site comercial pede generosidade que app produtivo não tem
- Iluminação azul da AKAD pode aparecer **só** na seção de parceria, sem virar paleta secundária

### Snippet pro designer começar

```css
/* Tailwind config equivalente — copia pro projeto do site */
:root {
    --background: #FAFAFA;
    --foreground: #1F2937;
    --card: #FFFFFF;
    --primary: #570DF8;
    --primary-foreground: #FFFFFF;
    --muted: #EEEFF2;
    --muted-foreground: #6B7280;
    --accent: #F0EAFE;
    --accent-foreground: #4D17B8;
    --border: #D1D5DB;
    --destructive: #EF4444;
    --success: #16A34A;
    --warning: #F59E0B;
    --info: #0EA5E9;
    --radius: 0.75rem;
}

body {
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    background: var(--background);
    color: var(--foreground);
}

.btn-primary {
    background: var(--primary);
    color: var(--primary-foreground);
    padding: 8px 16px;
    border-radius: 10px;
    font-weight: 500;
    transition: opacity 150ms;
}
.btn-primary:hover { opacity: 0.9; }
```

---

## 8. O que NÃO entra (foi removido vs versão 1)

- ❌ Página `/tracking` (era nosso diferencial técnico, mas não vende)
- ❌ Página `/precos` (taxa varia muito, gera atrito)
- ❌ Blog (fase 2)
- ❌ Listagem de armadores como "diferencial" — fica como prova social discreta no rodapé
- ❌ Linguagem SaaS ("plataforma completa", "solução")
- ❌ Comparativo "tradicional vs Cargo Insurance" (era polêmico — designer pode reincluir se quiser)

---

## 9. Próximos passos sugeridos

1. **Designer** monta wireframe de Home + /demurrage primeiro (2 páginas-âncora)
2. **Você** valida copy com a equipe se quiser ajustar tom
3. **Coleta de logo AKAD** (Brandfetch tem SVG)
4. **Front do site** quando tiver wireframe — o form aponta direto pra `/api/leads/public` do nosso backend
5. **Confirmação SUSEP** — que processo da AKAD usar no rodapé (advogado/AKAD informa)

---

## Fontes

- [Akad Seguros — site oficial](https://akadseguros.com.br/)
- [Akad Seguros — Brandfetch (logos SVG/PNG)](https://brandfetch.com/akadseguros.com.br)
- [Akad Seguros — guia completo Mutuus](https://www.mutuus.net/blog/akad-seguros/)
