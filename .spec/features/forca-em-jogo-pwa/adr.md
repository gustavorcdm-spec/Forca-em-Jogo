<!-- onp-spec:documentation-contract=v1 -->

# ADR: Força em Jogo (PWA)

> feature: forca-em-jogo-pwa
> status: revisado

[PRD](prd.md) · [TDD](design.md) · [Spec](spec.md) · [Tarefas](tasks.md) · [Pesquisa](research.md)

## Identificação e contexto

- **Decisão arquitetural:** Arquitetura do PWA *Força em Jogo* e camada de persistência em Google Sheets + Apps Script.
- **Responsáveis:** Autor do TCC (Gustavo Rocha Caldas) e equipe técnica da sessão (`antigravity`).
- **Data:** 2026-12-03 · **Domínios:** `triagem`, `avaliacao`, `treino`, `gamificacao`, `docente`, `sync`.
- **Requisitos atendidos:** todos os itens da Constituição (`gemini-code-1796332160363.md`) e do [PRD](prd.md) (`AC-001` a `AC-020`).

## Restrições e regras anteriores

- Constituição técnica do usuário (`gemini-code-1796332160363.md`) e Constituição executável (`.spec/constituicao.md`, `P-001` a `P-010`):
  - Stack obrigatória: HTML5 + Tailwind CSS + Vanilla JS ES Modules puro; proibido React/Vue/Next/Vite pesado/Docker/SQL externo.
  - Hospedagem estática em Cloudflare Pages; backend em `backend/Code.gs` via `doGet`/`doPost` com `LockService.getScriptLock()` (≥ 15s) e busca por `id`.
  - Nenhum contrato anterior existia neste repositório (primeira feature).

## Alternativas consideradas

1. **PWA Vanilla ES Modules + Tailwind CDN + `css/theme.css` + Google Apps Script (`text/plain` POST + JSON response) + Fila Offline em `localStorage` + Modo Mock:**
   - *Benefício:* zero etapa de build obrigatória, deploy instantâneo no Cloudflare Pages, custo zero, testável diretamente em `node --test`, evita preflight CORS no Apps Script usando `Content-Type: text/plain;charset=utf-8` com payload JSON, mantém UI imediata (< 50ms).
   - *Custo/limitação:* gerenciamento manual de roteamento/renderização em DOM (mitigado por módulos puros em `js/domain/` e views bem isoladas com `escapeHtml`).
   - *Reversibilidade:* alta — a camada `js/data/syncEngine.js` isola o protocolo de transporte, permitindo migrar para outra API REST no futuro sem reescrever regras nem views.
2. **Build step com bundler/Vite ou SPA React:**
   - *Rejeitada:* explicitamente proibida pela Constituição (`P-002`).
3. **Envio direto síncrono sem fila offline nem Modo Mock:**
   - *Rejeitada:* latência do Apps Script (1–3s) e Wi-Fi instável travariam o registro entre séries na sala de musculação e inviabilizariam demonstração offline na banca do TCC.

## Decisão e justificativa

Adotamos a **Alternativa 1**:
- **Domínio puro desacoplado (`js/domain/rules.js` e `js/domain/constants.js`):** concentra toda lógica científica (PAR-Q, IPAQ, PACES, zona de PSE, Domínio Motor, projeção cooperativa LGPD/TAD, Carta de Recuperação, Desafio do Treinador, detecção de risco de evasão e Relatório Sem 12) em funções puras sem dependência de DOM, viabilizando provas unitárias determinísticas no Node.js.
- **Sincronização otimista e idempotente (`js/data/syncEngine.js` + `backend/Code.gs`):** toda ação gera um `mutationId` único, atualiza o estado em memória + `localStorage` imediatamente e enfileira a mutação; no Apps Script, `LockService.getScriptLock().waitLock(15000)` protege a leitura/escrita, a aba `MutationsLog` evita duplicação em reenvios e `upsertRowById` garante integridade mesmo se linhas da planilha forem reordenadas.
- **Projeção estrita de privacidade (`projectTeamCooperativeView`):** filtra na origem de exibição os campos sensíveis de colegas de equipe (sem PAR-Q, sem cargas, sem testes, sem alertas e sem ordenação por peso levantado).

## Consequências e riscos

- **Ganhos:** aderência integral à constituição do projeto, transparência total para banca acadêmica via `MOCK_MODE: true` por padrão, implantação simples para turma real via `DEPLOY.md`.
- **Riscos e mitigação:**
  - *Tailwind CDN sem internet:* mitigado por cache do `sw.js` e classes utilitárias/variáveis próprias em `css/theme.css` garantindo legibilidade e layout mesmo offline.
  - *XSS via conteúdo dinâmico:* mitigado por função única `escapeHtml()` obrigatória em todos os templates de string das views (`P-008`).
  - Detalhes completos de schema e contratos estão no [TDD](design.md).

## Validade, revisão e substituição

Esta decisão deve ser revisada caso o projeto passe de 24 para centenas de alunos simultâneos (cenário em que limites de cota diária do Google Apps Script exigiriam migração da camada `syncEngine.js` para Cloudflare Workers + D1).

## Respostas e aprovação

Validado pelas 4 respostas explícitas do cliente em 2026-12-03 (`Q-001` a `Q-004`, registradas no [PRD](prd.md) e na [Spec](spec.md)), autorizando o modelo de PIN/QR, privacidade estrita por equipe, escopo integral do TCC e Modo Mock com 24 alunos.
