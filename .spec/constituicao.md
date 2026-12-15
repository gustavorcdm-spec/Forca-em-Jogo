# Constituição — v1.2.0

<!--
  Constituição executável do projeto Força em Jogo (PWA).
  Integra os princípios técnicos de gemini-code-1796332160363.md e os
  princípios científicos/éticos (TAD, LGPD e segurança clínica) do TCC IESB.
-->

## P-001 [DEVE] Todo requisito tem prova executável

Nenhuma feature é declarada pronta sem o audit em modo CI sair limpo (exit 0).

- verificação(gate): intrínseca ao audit

## P-002 [DEVE] Stack leve obrigatória sem frameworks pesados

Front-end estritamente em HTML5 semântico, Tailwind CSS e JavaScript ES Modules puro (vanilla JS), sem React, Vue, Next.js ou frameworks pesados.

- verificação(proibido): `from\s+['"](react|vue|next)['"]` em `js/**/*.js`

## P-003 [DEVE] Toda escrita no Google Apps Script usa LockService.getScriptLock()

Operações concorrentes das turmas e do professor em `backend/Code.gs` devem adquirir `LockService.getScriptLock()` com timeout mínimo de 15s para evitar sobrescrita na planilha.

- verificação(obrigatório): `LockService\.getScriptLock\(` em `backend/Code.gs`

## P-004 [DEVE] Edições no backend localizam registros por chave única (id)

Toda atualização de prescrição, aluno, avaliação ou sessão no backend localiza registros por chave única (`id`), nunca por número fixo de linha.

- verificação(teste): @principle:P-004

## P-005 [DEVE] Sem ranking punitivo nem premiação por carga máxima absoluta (TAD)

Seguindo a Teoria da Autodeterminação, o jogo nunca premia nem ranqueia participantes por maior carga absoluta levantada; a visão coletiva valoriza constância cooperativa e domínio motor.

- verificação(teste): @principle:P-005

## P-006 [DEVE] Privacidade clínica e pedagógica (LGPD)

Respostas do PAR-Q, contato de emergência, anamnese, cargas absolutas, resultados de testes físicos e alertas de risco de evasão são estritamente privados entre o próprio aluno e o coordenador/Monitores Voluntários, jamais expostos aos colegas de equipe.

- verificação(teste): @principle:P-006

## P-007 [DEVE] Segurança clínica com bloqueio preventivo no PAR-Q

Qualquer resposta positiva no PAR-Q bloqueia a liberação de sessões de treino no aplicativo até que o profissional de Educação Física registre a liberação médica após avaliação.

- verificação(teste): @principle:P-007

## P-008 [DEVE] Padrão PWA mobile-first e acabamento comercial obrigatórios

O aplicativo deve incluir `manifest.json` com `display: standalone`, `sw.js`, `assets/favicon.svg`, meta tags Open Graph completas em `index.html`, configurações centralizadas em `js/config.js` e escapes seguros contra XSS na renderização.

- verificação(teste): @principle:P-008

## P-009 [DEVE] Direção visual editorial atlética sem gradientes roxo/azul neon genéricos

Proibido o uso de gradientes roxo/violeta/fúcsia genéricos ("cara de IA"); o app segue estética editorial atlética acolhedora com fundo claro aquecido e números tabulares.

- verificação(proibido): `(from-purple-|via-purple-|to-purple-|to-fuchsia-|from-violet-)` em `js/**/*.js`

## P-010 [DEVE] Dados sensíveis de saúde e PINs nunca expostos em console.log

Respostas de PAR-Q, anamnese, PINs ou senhas nunca são gravados em logs do console.

- verificação(proibido): `console\.log\(.*(parq|anamnese|pin|senha)` em `js/**/*.js`
