<!-- onp-spec:documentation-contract=v1 -->

# Tasks: Força em Jogo (PWA)

> feature: forca-em-jogo-pwa

[PRD](prd.md) · [ADR](adr.md) · [TDD](design.md) · [Spec](spec.md) · [Pesquisa](research.md)

## T-001 — Shell PWA, identidade visual editorial e assets [concluida]

- Refs: US-004, US-010, AC-008, AC-019
- Arquivos: index.html, manifest.json, sw.js, css/theme.css, assets/favicon.svg, assets/icon-192.svg, assets/icon-512.svg, assets/og-cover.svg
- Notas: Configura PWA mobile-first, meta tags Open Graph, tema editorial atlético aquecido, números tabulares, barra fixa inferior com respiro (`pb-28`) e estilos de impressão para o relatório.

## T-002 — Configuração central e catálogo científico do TCC [concluida]

- Refs: US-002, US-003, US-004, US-005, US-006, US-007, AC-001, AC-003, AC-005, AC-006, AC-009, AC-011, AC-013, AC-014, AC-015
- Arquivos: js/config.js, js/domain/constants.js
- Notas: Centraliza parâmetros em `js/config.js` (`MOCK_MODE`, URL Apps Script, metas de frequência, limiares de risco) e constantes do programa (5 padrões motores, 3 fases, PAR-Q, IPAQ, PACES, 20 Cartas Relâmpago, Cartas Técnicas/Hábitos, rotina de recuperação 15min e baralho do Desafio do Treinador).

## T-003 — Regras puras de domínio (triagem, avaliações, treino, gamificação, docente e relatório) [concluida]

- Refs: US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-008, US-009, AC-001, AC-003, AC-004, AC-005, AC-006, AC-007, AC-008, AC-009, AC-010, AC-011, AC-012, AC-013, AC-014, AC-015, AC-016, AC-017, AC-018
- Arquivos: js/domain/rules.js
- Notas: Implementa lógica determinística e testável sem DOM, garantindo bloqueio clínico PAR-Q (`P-007`), projeção cooperativa sem ranking punitivo/vazamento LGPD (`P-005`, `P-006`) e busca/atualização por `id` (`P-004`).

## T-004 — Persistência local, base realista de 24 alunos e motor de sync otimista [concluida]

- Refs: US-001, US-008, US-010, AC-001, AC-017, AC-019
- Arquivos: js/data/storage.js, js/data/mockData.js, js/data/syncEngine.js
- Notas: Inclui 2 turmas de 12 participantes (8 equipes cooperativas em trios de 3 integrantes), personas simuladas educacionais (concluinte Sem 12, em andamento Fase 2, radar de evasão e PAR-Q positivo bloqueado), contato de emergência, retrocompatibilidade de turmas, fila offline em `localStorage` e envio `text/plain` para Apps Script.

## T-005 — Utilitários de interface, parse de QR Code e proteção XSS [concluida]

- Refs: US-001, US-004, US-010, AC-002, AC-008, AC-019
- Arquivos: js/ui/utils.js
- Notas: Fornece `escapeHtml`, `parseUrlParams` (`?aluno=`, `?checkin=`, `?estacao=`, `?turma=`), formatação de datas/números e feedbacks visuais acessíveis.

## T-006 — Telas de autenticação, painel do aluno e triagem/avaliações [concluida]

- Refs: US-001, US-002, US-003, US-005, US-006, AC-001, AC-002, AC-003, AC-005, AC-006, AC-011, AC-012, AC-013
- Arquivos: js/ui/views/authView.js, js/ui/views/dashboardView.js, js/ui/views/screeningView.js
- Notas: Aplica ergonomia da skill `designer` (alvos ≥ 44px, grupos progressivos, escolhas rápidas em pílulas para PACES/PAR-Q, zero exposição de dados clínicos ou cargas na campanha da equipe).

## T-007 — Tela de sessão de treino, PSE, cronômetro 60–90s, Cartas Relâmpago e Desafio do Treinador [concluida]

- Refs: US-004, US-007, AC-008, AC-009, AC-010, AC-014, AC-015
- Arquivos: js/ui/views/workoutView.js
- Notas: Suporta check-in rápido, steppers de carga/reps sem perda de foco, seletor PSE 1–10 com badge de zona, descanso ativo com Carta Relâmpago e construtor equilibrado da Fase 3.

## T-008 — Painel do Coordenador/Monitores Voluntários e Relatório Individual (Semana 12) [concluida]

- Refs: US-002, US-003, US-005, US-007, US-008, US-009, AC-004, AC-007, AC-011, AC-015, AC-016, AC-017, AC-018
- Arquivos: js/ui/views/teacherView.js, js/ui/views/reportView.js
- Notas: Painel docente com metas (75% permanência / mín. 18 concluintes, 80% frequência média / alerta < 7 sessões/mês, 85% Selo Base Segura, +10% Sentar/Levantar 30s), Protocolo de Segurança / SAMU 192, contato de emergência clicável, Radar de Evasão, liberação médica PAR-Q, validação dos 5 padrões, bateria física Sem 1/12, registro sem celular, edição por ID, links QR Code das 4 estações e relatório imprimível com linguagem cautelosa.

## T-009 — Orquestrador principal, navegação inferior fixa e registro de Service Worker [concluida]

- Refs: US-001, US-004, US-010, AC-001, AC-002, AC-009, AC-019
- Arquivos: js/app.js
- Notas: Conecta estado reativo do `syncEngine`, roteamento por perfil, barra inferior mobile-first, pílula flutuante do cronômetro ativo sem colisão e registro de `sw.js`.

## T-010 — Backend Google Apps Script (LockService + ID) e guia de deploy [concluida]

- Refs: US-008, US-010, AC-017, AC-020
- Arquivos: backend/Code.gs, DEPLOY.md
- Notas: Implementa `doGet`, `doPost` com `LockService.getScriptLock().waitLock(15000)` e `releaseLock()` em `finally`, idempotência via `MutationsLog`, `upsertRowById` e `setupForcaEmJogoSheets()`, além do guia passo a passo de publicação no Google Sheets + Cloudflare Pages.
