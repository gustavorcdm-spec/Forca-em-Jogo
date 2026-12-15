<!-- onp-spec:documentation-contract=v1 -->

# TDD: Força em Jogo (PWA)

> feature: forca-em-jogo-pwa
> status: revisado

[PRD](prd.md) · [ADR](adr.md) · [Spec](spec.md) · [Tarefas](tasks.md) · [Pesquisa](research.md)

## 1. Identificação e responsáveis

- **Autor / Dono do Produto:** Gustavo Rocha Caldas (Curso de Bacharelado em Educação Física — Centro Universitário IESB).
- **Responsável Técnico (Sessão):** Antigravity (Engenharia & Design).
- **Data:** 2026-12-03 · **Versão:** 1.0.0 · **Status:** Revisado.

## 2. Contexto e sistema atual

Projeto desenvolvido para o PCC II (Educação Física — IESB), com execução prevista de **março a junho de 2027** na **Academia Bluefit Ceilândia** (Setor N, Quadra NN 7, Conjunto A, nº 44, Ceilândia, Brasília – DF, CEP 72225-071) em **Contrapartida (sem custo)** e custeio direto (R$ 2.360,00) com recursos próprios do coordenador. Os artefatos técnicos obedecem à constituição executável em [constituicao.md](../../constituicao.md).

## 3. Problema e motivação

A evasão nos primeiros 90 dias de musculação atinge 47%–63% no Brasil, agravada por baixa competência motora inicial, desconforto sem controle de esforço e falta de pertencimento. O aplicativo traduz os quatro pilares práticos da Teoria da Autodeterminação descritos no [PRD](prd.md) para uma interface mobile-first utilizável em sala (Wi-Fi oscilante, 12 alunos simultâneos + equipe técnica), mantendo custo zero de operação digital.

## 4. Escopo e não objetivos

- **Entregas vinculadas:**
  - Shell PWA & Visual Editorial (`AC-008`, `AC-019`, `P-008`, `P-009`): `index.html`, `manifest.json`, `sw.js`, `css/theme.css`, `assets/*.svg`.
  - Autenticação & Deep-Link QR (`AC-001`, `AC-002`).
  - Triagem & Segurança Clínica (`AC-003`, `AC-004`, `P-007`).
  - Avaliações IPAQ, PACES e Bateria Física (`AC-005`, `AC-006`, `AC-007`).
  - Sessão de Treino, PSE, Cronômetro 60–90s e Cartas Relâmpago (`AC-008`, `AC-009`, `AC-010`).
  - Domínio Motor (Selo Base Segura), Constância Cooperativa e Carta de Recuperação (`AC-011`, `AC-012`, `AC-013`, `P-005`, `P-006`).
  - Progressão Fases 1–3 e Desafio do Treinador (`AC-014`, `AC-015`).
  - Painel Docente (Risco de Evasão, Registro Manual, Prescrição por ID) e Relatório Final Sem 12 (`AC-016`, `AC-017`, `AC-018`).
  - Sincronização Otimista/Offline + Backend Google Apps Script (`AC-019`, `AC-020`, `P-003`, `P-004`).
- **Não objetivos:** app nativo em loja, chat social livre, integração com catraca biométrica, ranking por carga máxima, uso de React/Vue/Next/Docker.

## 5. Solução e arquitetura

```text
+-------------------------------------------------------------------+
|                      PWA Front-end (Vanilla ES)                   |
|  index.html + css/theme.css + sw.js + manifest.json               |
|                                                                   |
|  js/app.js (Orquestrador, Roteamento de Abas, Timer Global)       |
|   ├── js/ui/views/* (auth, dashboard, screening, workout,         |
|   │                  teacher, report)                             |
|   ├── js/domain/ (constants.js, rules.js -> 100% puro/testável)   |
|   └── js/data/ (storage.js, mockData.js, syncEngine.js)           |
+-------------------------------+-----------------------------------+
                                | HTTPS (GET ?action=bootstrap / POST text/plain JSON)
                                v
+-------------------------------------------------------------------+
|              Google Apps Script (backend/Code.gs)                 |
|  LockService.getScriptLock().waitLock(15000) -> Idempotency Check |
|  -> upsertRowById(sheet, headers, record)                         |
|  Abas: Alunos | Triagens | Avaliacoes | Sessoes |                 |
|        DominioMotor | Recuperacoes | Prescricoes |                |
|        AlertasContato | DesafiosTreinador | MutationsLog          |
+-------------------------------------------------------------------+
```

- **Contratos principais de mutação (`syncEngine` -> `Code.gs`):**
  - Envelope: `{ mutationId: string, action: string, timestamp: string, payload: object }`.
  - Ações suportadas: `saveScreening`, `saveAssessment`, `saveSession`, `validateMotorPattern`, `useRecoveryCard`, `savePrescription`, `logDropoutContact`, `saveTrainerChallenge`, `approveMedicalClearance`, `savePhysicalEvaluation`.
  - Resposta padrão: `{ ok: boolean, mutationId: string, duplicate?: boolean, serverTime: string, error?: string }`.

## 6. Riscos e mitigação

| Risco | Evidência / hipótese | Probabilidade | Impacto | Mitigação | Responsável |
|---|---|---|---|---|---|
| Sobrescrita simultânea no Google Sheets | 12 alunos + professor gravando ao fim dos blocos | Alta | Alto | `LockService.getScriptLock()` (timeout 15s) + `upsertRowById` + `MutationsLog` idempotente | Gustavo / Backend |
| Queda de Wi-Fi/4G durante a série | Relato comum em salas de musculação internas | Média | Médio | UI otimista + fila persistida em `localStorage` + retry automático ao reconectar | Front-end (`syncEngine`) |
| Vazamento de dados sensíveis entre colegas | Colegas da equipe acessando mesmo painel | Média | Alto | Projeção restrita `projectTeamCooperativeView()` remove PAR-Q, cargas, testes e alertas | Domínio (`rules.js`) |
| CORS Preflight bloqueado no Apps Script | `application/json` dispara `OPTIONS` não suportado pelo GAS | Alta | Alto | Envio via `Content-Type: text/plain;charset=utf-8` com corpo JSON | `syncEngine.js` |
| Injeção XSS em anotações/nomes | Entrada livre em anamnese ou observações | Baixa | Alto | Escape obrigatório `escapeHtml()` em toda interpolação de UI | `js/ui/utils.js` |

## 7. Plano de implementação

Sequência estruturada em [Tarefas](tasks.md) (`T-001` a `T-010`):
1. Base PWA, assets SVG e tema editorial (`T-001`).
2. Configuração e domínio puro: constantes científicas (`T-002`), triagem/avaliações (`T-003`), gamificação/treino/docente/relatório (`T-004`).
3. Armazenamento local, 24 alunos realistas em `mockData.js` e `syncEngine.js` (`T-005`).
4. Utilitários de UI e views modulares (`T-006` a `T-009`), respeitando arquivos disjuntos sempre que possível para permitir revisão paralela.
5. Backend `backend/Code.gs`, guia `DEPLOY.md` e suíte completa de provas em `tests/forca-em-jogo.test.js` (`T-010`).

## 8. Segurança e privacidade

- **Autenticação:** aluno autentica por código (`ALN-01`..`ALN-24`) + PIN de 4 dígitos (ou link QR com confirmação de PIN); coordenador e Monitores Voluntários usam PIN administrativo configurável em `js/config.js`.
- **Plano de Segurança (Item 7.3) e LGPD (Saúde e Educação Física):**
  - PAR-Q, contato de emergência (`emergencyContactName`, `emergencyContactPhone` nas colunas finais da aba `Alunos`), anamnese clínica, TCLE, cargas absolutas, testes físicos e alertas de risco de evasão ficam acessíveis apenas ao próprio aluno autenticado e à equipe técnica (coordenador e Monitores Voluntários).
  - O Painel Docente inclui bloco dedicado de Protocolo de Segurança com conferência PAR-Q, orientação de aferição de PA, sinais de interrupção imediata, atalho `tel:192` (SAMU 192), contato de emergência clicável do aluno e supervisão técnica obrigatória.
  - A visão cooperativa do trio expõe exclusivamente constância coletiva (6–9 sessões/semana), meta mensal e selos conquistados.
- **Proteção de código e DOM:** zero segredos em `console.log` (`P-010`), escape HTML (`escapeHtml`), validação defensiva de entradas numéricas.

## 9. Estratégia de testes

- Framework nativo `node --test --test-reporter=tap` (`onpspec.config.json`).
- `tests/forca-em-jogo.test.js` cobre todos os critérios `AC-001` a `AC-020` com `@spec:AC-xxx` e os princípios testáveis `@principle:P-004`, `P-005`, `P-006`, `P-007` e `P-008`.
- **Teste de backend real em `node:vm`:** carrega `backend/Code.gs` em sandbox controlada com planilha mock em memória e `LockService` instrumentado, provando aquisição de lock ≥ 15.000 ms, liberação em `finally`, localização por `id` após reordenação de linhas e idempotência por `mutationId`.
- **Smoke test HTTP:** servidor estático temporário validando HTTP 200 dos arquivos PWA.

## 10. Operação e observabilidade

- Indicador persistente no cabeçalho do PWA mostrando estado da conexão (`Modo Demo`, `Online · Sincronizado`, `Offline · N pendentes`, `Sincronizando...`).
- Fila de mutações pendentes inspecionável no rodapé/menu com botão manual "Sincronizar agora" e registro de última sincronização sem vazar dados clínicos no console.

## 11. Reversão e recuperação

- **Front-end:** deploy estático no Cloudflare Pages permite rollback instantâneo para o commit anterior pelo painel do Pages.
- **Dados:** `localStorage` preserva fila local caso o endpoint falhe; no Google Sheets, a aba `MutationsLog` e o histórico por `id` evitam corrupção destrutiva, sendo possível restaurar versões nativas da planilha pelo histórico do Google Drive.

## 12. Métricas de sucesso

- **Produto (PCC II, janela de 12 semanas — abril a junho de 2027):** permanência ≥ 75% (≥ 18/24 concluintes), frequência média ≥ 80% (alerta < 7 sessões/mês ou 2 faltas consecutivas), Selo Base Segura ≥ 85% dos concluintes, meta mínima de +10% em Sentar e Levantar 30s, com finalidade de **acompanhar e descrever a evolução** (sem grupo controle) em testes físicos, cargas na zona de PSE, PACES, IPAQ e Cartas Relâmpago.
- **Engenharia (imediato):** 100% dos ACs e princípios verdes no `onp-spec verify` e `onp-spec audit --ci` com código de saída `0`.

## 13. Glossário e domínios

- **TAD:** Teoria da Autodeterminação (Autonomia, Competência, Pertencimento).
- **PSE:** Percepção Subjetiva de Esforço (escala 1–10).
- **PAR-Q:** Physical Activity Readiness Questionnaire (triagem clínica pré-participação).
- **IPAQ (curto):** Questionário Internacional de Atividade Física.
- **PACES:** Physical Activity Enjoyment Scale (escala de prazer na atividade física).
- **Selo Base Segura:** certificação conferida após validação docente dos 5 padrões motores fundamentais.
- **Domínios:** `triagem`, `avaliacao`, `treino`, `gamificacao`, `docente`, `sync`.

## 14. Alternativas e decisões

Resumo no [ADR](adr.md): adotou-se Vanilla ES Modules + Tailwind CDN + Google Sheets/Apps Script com fila otimista e Modo Mock, evitando frameworks pesados (`P-002`) e bloqueios de rede em sala.

## 15. Dependências e compatibilidade

- **Runtime local/testes:** Node.js ≥ 18 (`v26.14.0` confirmado no ambiente).
- **Navegadores alvo:** Chrome/Android, Safari/iOS e desktop modernos com suporte a ES Modules, Service Worker e `localStorage`.
- **Degradação graciosa:** caso `ServiceWorker` ou CDN do Tailwind estejam indisponíveis, o `css/theme.css` garante legibilidade básica e o `syncEngine` opera em `MOCK_MODE` ou fila local.

## 16. Performance e capacidade

- **Carga prevista:** 2 turmas separadas (Turma 1: 18h–18h50; Turma 2: 19h–19h50) de 12 alunos em 4 trios + coordenador e 2 Monitores Voluntários (máximo 15 usuários simultâneos).
- **Orçamento:**
  - Feedback na interface após ação do aluno: **< 50 ms** (atualização otimista síncrona antes da rede).
  - Contenção máxima de escrita no `LockService`: **15.000 ms** de espera para serializar até 12 gravações concorrentes (~1,2s cada).
  - Peso inicial de scripts próprios: **< 150 KB** sem bundle externo.

## 17. Migração e implantação

Não há migração de dados legados (aplicativo novo). A implantação em produção segue o passo a passo de `DEPLOY.md`: criar planilha Google, colar `backend/Code.gs`, executar `setupForcaEmJogoSheets()`, publicar Web App, configurar `APPS_SCRIPT_URL` e `MOCK_MODE: false` em `js/config.js`, e conectar o repositório no Cloudflare Pages.

## 18. Perguntas e suposições

Todas as 4 decisões de produto (`Q-001` a `Q-004`) e 3 suposições (`ASM-001` a `ASM-003`) foram validadas com o cliente em 2026-12-03 e encontram-se registradas em [Spec](spec.md) e [PRD](prd.md).

## 19. Marcos e acompanhamento

1. **M1 — Governança e Constituição:** concluído com revisão semântica e plano nativo.
2. **M2 — Domínio e Testes:** regras científicas e testes passando em `node --test`.
3. **M3 — PWA e Backend:** todas as telas editoriais, Modo Mock 24 alunos e `Code.gs` integrados.
4. **M4 — Gate Final:** `verify` + `audit --ci` exit 0 + smoke HTTP.

## 20. Revisão e rastreabilidade

- **Fluxo:** [PRD](prd.md) → [ADR](adr.md) → [TDD](design.md) → [Spec](spec.md) → [Tarefas](tasks.md) → `tests/forca-em-jogo.test.js` → `onp-spec verify` → `onp-spec audit --ci`.
- **Revisor:** Antigravity + validação das decisões pelo autor do TCC em 2026-12-03.
