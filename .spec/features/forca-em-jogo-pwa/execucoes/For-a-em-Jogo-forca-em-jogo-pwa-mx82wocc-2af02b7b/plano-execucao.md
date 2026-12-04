# Plano de execução: forca-em-jogo-pwa

Harness: **antigravity** · modo: **paralelo** · execução: For-a-em-Jogo-forca-em-jogo-pwa-mx82wocc-2af02b7b

Use o plano/tarefas, perguntas, agentes, timers e notificações NATIVOS disponíveis nesta sessão.
Confirme a seleção de tarefas e o custo quando ainda não autorizados. Modelos são resolvidos no catálogo atual do harness; nenhum nome é presumido.

| faixa | tarefa | modelo solicitado | esforço | arquivos |
|---|---|---|---|---|
| faixa-1 | T-001 — Shell PWA, identidade visual editorial e assets | padrão disponível do harness | medium | index.html, manifest.json, sw.js, css/theme.css, assets/favicon.svg, assets/icon-192.svg, assets/icon-512.svg, assets/og-cover.svg |
| faixa-2 | T-002 — Configuração central e catálogo científico do TCC | padrão disponível do harness | medium | js/config.js, js/domain/constants.js |
| faixa-3 | T-003 — Regras puras de domínio (triagem, avaliações, treino, gamificação, docente e relatório) | padrão disponível do harness | medium | js/domain/rules.js |
| faixa-4 | T-004 — Persistência local, base realista de 24 alunos e motor de sync otimista | padrão disponível do harness | medium | js/data/storage.js, js/data/mockData.js, js/data/syncEngine.js |
| faixa-5 | T-005 — Utilitários de interface, parse de QR Code e proteção XSS | padrão disponível do harness | medium | js/ui/utils.js |
| faixa-6 | T-006 — Telas de autenticação, painel do aluno e triagem/avaliações | padrão disponível do harness | medium | js/ui/views/authView.js, js/ui/views/dashboardView.js, js/ui/views/screeningView.js |
| faixa-7 | T-007 — Tela de sessão de treino, PSE, cronômetro 60–90s, Cartas Relâmpago e Desafio do Treinador | padrão disponível do harness | medium | js/ui/views/workoutView.js |
| faixa-8 | T-008 — Painel do Professor/Estagiários e Relatório Individual (Semana 12) | padrão disponível do harness | medium | js/ui/views/teacherView.js, js/ui/views/reportView.js |
| faixa-9 | T-009 — Orquestrador principal, navegação inferior fixa e registro de Service Worker | padrão disponível do harness | medium | js/app.js |
| faixa-10 | T-010 — Backend Google Apps Script (LockService + ID) e guia de deploy | padrão disponível do harness | medium | backend/Code.gs, DEPLOY.md |

## Execução

`node .spec/features/forca-em-jogo-pwa/execucoes/For-a-em-Jogo-forca-em-jogo-pwa-mx82wocc-2af02b7b/executar-tarefas.mjs`

Opções: --listar, --faixa <id>, --seq <T-xxx>, --gate. Retomadas preservam commits, alterações parciais e sessões registradas.
Cada faixa usa worktree e branch próprios; merge é serial e preserva conflitos para revisão. Tarefas só concluem com commit, árvore limpa e gate verificável.
Antes de implementar, revise o impacto em PRDs, ADRs e domínios anteriores. Conflitos pendentes bloqueiam a execução até resposta explícita do cliente.
A 5% ou menos restantes, o executor aguarda o reset e consulta a cota novamente. Sem telemetria inicial, exige uma ponte nativa antes de iniciar; após bloqueio, preserva a espera até leitura fresca. Nunca inventa um saldo.
Progresso sai como eventos no terminal/ledger para o harness nativo. Notificações dependem da preferência do usuário e da capacidade disponível.

## Encerramento

Rode `onp-spec verify forca-em-jogo-pwa` e `onp-spec audit --ci`.
Pergunte com a ferramenta nativa se o usuário quer limpar os worktrees usados. Liste com `onp-spec worktrees forca-em-jogo-pwa`; remova somente após resposta afirmativa, com `--limpar --confirmar`.
Worktrees sujos, ativos ou não integrados são preservados. Não apague branches automaticamente.
