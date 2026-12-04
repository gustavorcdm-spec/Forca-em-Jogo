<!-- onp-spec:documentation-contract=v1 -->

# Spec: Força em Jogo (PWA)

> feature: forca-em-jogo-pwa
> status: auditada

[PRD](prd.md) · [ADR](adr.md) · [TDD](design.md) · [Tarefas](tasks.md) · [Pesquisa](research.md)

## Contexto

O aplicativo web progressivo (PWA) *Força em Jogo* operacionaliza em sala de musculação e em casa a intervenção de 12 semanas contra evasão e sedentarismo para 24 participantes (2 turmas de 12, 6 equipes de 4) e equipe docente, respeitando a Teoria da Autodeterminação, LGPD e persistência em tempo real via Google Sheets.

## Histórias

### US-001 — Acesso rápido por perfil e leitura de QR Code

Como participante ou profissional de Educação Física, quero entrar no aplicativo usando código/PIN (ou QR Code da estação) e alternar rapidamente no Modo Demonstração, para iniciar o treino ou a supervisão sem atrito.

#### AC-001 — Autenticação de aluno e professor por código e PIN

- **Dado** um estado com alunos cadastrados (código `ALN-01`..`ALN-24` e PIN individual) e um PIN administrativo configurado
- **Quando** o usuário informa credenciais válidas de aluno ou o PIN do professor/estagiário
- **Então** o sistema inicia a sessão com o perfil correspondente e exibe erro amigável caso o código ou PIN sejam inválidos

#### AC-002 — Reconhecimento de parâmetros de QR Code na URL

- **Dado** uma URL de acesso contendo parâmetros de QR Code como `?checkin=1&estacao=agachar` ou `?aluno=ALN-02`
- **Quando** o aplicativo processa os parâmetros iniciais
- **Então** ele pré-seleciona o aluno ou registra a intenção de check-in/estação na tela de acesso ou treino

### US-002 — Triagem obrigatória com bloqueio preventivo no PAR-Q

Como participante iniciante, quero assinar o TCLE e preencher anamnese e PAR-Q no aplicativo com segurança clínica garantida, para praticar musculação apenas quando estiver apto ou liberado por médico.

#### AC-003 — Bloqueio de treino quando PAR-Q possui resposta positiva

- **Dado** um participante que respondeu "Sim" a pelo menos uma das 7 perguntas do PAR-Q e ainda não possui liberação médica
- **Quando** o sistema avalia a aptidão para iniciar a sessão de treino
- **Então** a liberação do treino fica bloqueada e uma orientação clara solicita avaliação e liberação médica prévia

#### AC-004 — Desbloqueio mediante liberação médica registrada pelo professor

- **Dado** um participante bloqueado por resposta positiva no PAR-Q
- **Quando** o profissional de Educação Física registra a aprovação de liberação médica com observação
- **Então** o participante passa a ter acesso liberado aos treinos e mantém o registro auditável da liberação

### US-003 — Avaliações diagnóstica e final (IPAQ, PACES e bateria física)

Como participante e pesquisador do TCC, quero registrar IPAQ versão curta, escala PACES e testes físicos na Semana 1 e na Semana 12, para mensurar a evolução do nível de atividade física, prazer e aptidão muscular.

#### AC-005 — Cálculo automático do IPAQ versão curta

- **Dado** os dias e minutos informados para caminhada, atividade moderada e atividade vigorosa na semana
- **Quando** o questionário IPAQ é calculado
- **Então** o sistema calcula o gasto em MET-minutos/semana e classifica o participante entre `Insuficientemente Ativo`, `Minimamente Ativo` ou `Fisicamente Ativo`

#### AC-006 — Pontuação da escala PACES com itens reversos

- **Dado** respostas de 1 a 7 para os itens da escala PACES (incluindo itens de valência invertida)
- **Quando** o escore PACES é consolidado na Semana 1 ou Semana 12
- **Então** o sistema inverte corretamente os itens negativos e retorna o escore total, a média e a variação entre semanas

#### AC-007 — Registro e comparação da bateria física (Semana 1 vs. Semana 12)

- **Dado** os resultados iniciais e finais de Sentar e Levantar em 30s, Flexão adaptada e Prancha isométrica
- **Quando** o comparativo físico é gerado
- **Então** o sistema calcula os ganhos absolutos e percentuais de cada teste sem expor os dados a outros alunos

### US-004 — Sessão de treino, controle pela PSE e Intervalo Ativo com Cartas Relâmpago

Como aluno na sala de musculação, quero registrar check-in, séries, repetições, carga, PSE (1–10) e usar o cronômetro de descanso com Cartas Relâmpago educativas, para treinar com segurança e aprender sobre saúde entre as séries.

#### AC-008 — Registro da sessão de treino e avaliação da zona de PSE da fase

- **Dado** um aluno liberado na Fase 1 (zona alvo PSE 5–6) ou Fase 2 (zona alvo PSE 7–8)
- **Quando** ele registra os exercícios executados e seleciona sua PSE de 1 a 10
- **Então** a sessão é salva na hora (atualização otimista) e o sistema sinaliza se a PSE está na zona recomendada, abaixo ou em esforço excessivo (≥ 9)

#### AC-009 — Cronômetro de descanso de 60 a 90 segundos integrado a Cartas Relâmpago

- **Dado** que o aluno inicia o cronômetro de descanso (60s, 75s ou 90s) entre séries
- **Quando** uma Carta Relâmpago de Mito ou Verdade é exibida e respondida
- **Então** o app revela imediatamente a resposta correta com explicação científica (força, sono, hidratação, respiração ou dor tardia) e contabiliza o acerto no perfil do aluno

#### AC-010 — Check-in presencial na sessão (QR Code ou registro em sala)

- **Dado** uma sessão prevista para a turma do aluno
- **Quando** o aluno confirma presença via QR Code ou check-in no aplicativo
- **Então** a presença entra no histórico semanal/mensal de assiduidade e contribui para a meta cooperativa da equipe

### US-005 — Domínio Motor e conquista do Selo Base Segura

Como aluno e professor, quero acompanhar o progresso nos cinco padrões fundamentais de movimento, para conquistar o Selo Base Segura mediante validação técnica presencial.

#### AC-011 — Liberação automática do Selo Base Segura ao validar os 5 padrões

- **Dado** os cinco padrões motores fundamentais (Agachar, Dobradiça de Quadril, Empurrar, Puxar e Estabilizar o Core)
- **Quando** o professor valida presencialmente o quinto padrão do aluno
- **Então** o sistema concede o Selo Base Segura ao aluno e contabiliza o marco na campanha da equipe

### US-006 — Constância cooperativa, privacidade LGPD e Carta de Recuperação

Como integrante de uma equipe de quatro pessoas, quero acompanhar nossa constância coletiva e usar minha Carta de Recuperação mensal quando tiver um imprevisto, sem comparações por carga máxima ou exposição dos meus dados clínicos.

#### AC-012 — Visão cooperativa de equipe sem ranking punitivo nem vazamento LGPD

- **Dado** uma equipe de 4 alunos com registros individuais de PAR-Q, cargas absolutas, testes físicos e alertas de evasão
- **Quando** a visão cooperativa da equipe é gerada para um aluno
- **Então** são exibidos apenas constância semanal/mensal coletiva, progresso da meta cooperativa (8–12 sessões/mês) e quantidade de selos, sem qualquer dado clínico, carga individual, alerta ou ranking por peso

#### AC-013 — Carta de Recuperação limitada a uma utilização por mês

- **Dado** um participante com rotina guiada de 15 minutos de mobilidade e peso corporal disponível no mês corrente
- **Quando** ele conclui a rotina pela primeira vez no mês, e tenta usá-la novamente no mesmo mês
- **Então** o primeiro uso compensa uma falta na constância mensal e o segundo uso no mesmo mês é bloqueado com aviso claro até o mês seguinte

### US-007 — Progressão nas Fases 1 a 3 e Desafio do Treinador

Como aluno avançando pelas 12 semanas, quero desbloquear as Cartas de Desafio Técnico e Hábitos na Fase 2 e montar uma sessão equilibrada no Desafio do Treinador na Fase 3, para desenvolver autonomia técnica.

#### AC-014 — Regras das Fases 1, 2 e 3 aplicadas à prescrição e missões

- **Dado** a semana atual do participante (1–4, 5–8 ou 9–12)
- **Quando** o plano do aluno é carregado
- **Então** o sistema apresenta a prescrição correspondente (Fase 1 Base Segura, Fase 2 Progressão Ativa com Cartas Técnicas/Hábitos, Fase 3 Autonomia em Campo)

#### AC-015 — Validação de equilíbrio motor no Desafio do Treinador (Fase 3)

- **Dado** a seleção de cartas de exercícios montada por uma equipe na atividade Desafio do Treinador
- **Quando** o deck selecionado é validado antes do envio ao professor
- **Então** o sistema aprova apenas combinações que contemplem os padrões fundamentais equilibrados (membros inferiores, empurrar, puxar e core) e registra o envio para validação presencial

### US-008 — Painel do Professor para retenção e operação em sala

Como profissional de Educação Física coordenador ou estagiário, quero identificar riscos de evasão, registrar treinos para alunos sem celular e editar prescrições sem sobrescrever registros, para manter a turma segura e engajada.

#### AC-016 — Detecção automática de Alerta de Risco de Evasão

- **Dado** o histórico de faltas e relatos de PSE de um aluno
- **Quando** o aluno acumula 2 ou mais faltas consecutivas ou relata esforço excessivo recorrente (PSE ≥ 9)
- **Então** o painel do professor destaca o alerta de risco de evasão com motivo explícito e permite registrar contato preventivo de acolhimento

#### AC-017 — Registro presencial sem celular e edição de prescrição por ID

- **Dado** um aluno sem celular na sessão e uma lista de prescrições identificadas por `id`
- **Quando** o professor registra o treino manualmente pelo painel ou edita uma prescrição existente
- **Então** o treino é creditado ao aluno correto e a prescrição é atualizada buscando pelo seu `id` único mesmo se a ordem dos registros mudar

### US-009 — Relatório Individual de Evolução (Semana 12)

Como participante concluinte ou pesquisador do TCC, quero visualizar e imprimir o Relatório Individual de Evolução consolidando as 12 semanas, para documentar retenção, competência motora, aptidão física, IPAQ e PACES.

#### AC-018 — Geração do Relatório Individual de Evolução das 12 semanas

- **Dado** os registros de frequência, Domínio Motor, Cartas Relâmpago e avaliações Sem 1 e Sem 12 de um participante
- **Quando** o relatório individual é gerado
- **Então** o sistema exibe assiduidade total, status do Selo Base Segura, taxa de acerto nas Cartas Relâmpago, evolução dos 3 testes físicos, mudança no IPAQ e ganho na escala PACES prontos para impressão

### US-010 — Resiliência offline na sala e concorrência segura no Google Sheets

Como usuário em sala de musculação com Wi-Fi instável e gravações simultâneas da turma, quero que o app dê feedback imediato sem perder meus registros e que o Google Sheets nunca perca dados por concorrência.

#### AC-019 — Atualização otimista e fila de reenvio offline em localStorage

- **Dado** o aplicativo sem conectividade ou com falha de rede durante uma gravação
- **Quando** o aluno ou professor envia um registro
- **Então** a interface atualiza na hora de forma otimista, persiste a mutação na fila offline com `mutationId` único e limpa a fila somente após confirmação do servidor

#### AC-020 — Concorrência com LockService e integridade por ID no backend Code.gs

- **Dado** múltiplas requisições `doPost` concorrentes ou reenviadas com o mesmo `mutationId` para `backend/Code.gs`
- **Quando** o script processa as gravações na planilha
- **Então** ele adquire `LockService.getScriptLock()` (timeout ≥ 15s), ignora duplicatas já registradas em `MutationsLog`, atualiza registros localizando por `id` e libera o lock em bloco `finally`

## Fora de escopo

- Aplicativos nativos empacotados para Android/iOS (APK/IPA).
- Chat aberto ou rede social pública entre alunos.
- Cobrança financeira, gateways de pagamento ou integração com catracas biométricas.

## Suposições

| ID | Suposição | Status | Resolução |
|---|---|---|---|
| ASM-001 | As estações da academia parceira aceitam etiquetas QR com URLs do Cloudflare Pages contendo query strings (`?checkin=1&estacao=...`) | confirmada | Suportado nativamente por hospedagem estática no Cloudflare Pages e tratado por `parseUrlParams()` em `js/ui/utils.js`. |
| ASM-002 | Os dados de exemplo para demonstração na banca do TCC podem representar 24 alunos fictícios cobrindo as 2 turmas e 6 equipes do projeto | confirmada | Validada pelo cliente em `Q-004` via `ask_question` em 2026-12-03. |
| ASM-003 | O envio de requisições POST ao Google Apps Script utiliza `Content-Type: text/plain;charset=utf-8` com JSON no corpo para evitar preflight CORS | confirmada | Padrão consolidado no [ADR](adr.md) e implementado em `js/data/syncEngine.js` e `backend/Code.gs`. |

## Perguntas em aberto

| ID | Pergunta | Status | Resposta |
|---|---|---|---|
| Q-001 | Como prefere que funcione o acesso (login) dos alunos e do professor/estagiários no aplicativo? | respondida | Código curto/PIN individual (e QR Code) para alunos + PIN administrativo para professor/estagiários, com seletor rápido no Modo Demo (2026-12-03). |
| Q-002 | O que cada aluno pode ver sobre os colegas da sua equipe (LGPD + TAD)? | respondida | Equipe vê apenas meta coletiva, constância e selos conquistados; PAR-Q, anamnese, cargas, testes físicos e alertas ficam 100% privados (só aluno e professor) (2026-12-03). |
| Q-003 | Qual escopo você deseja construir nesta entrega completa? | respondida | App completo do TCC (Triagem PAR-Q/TCLE + IPAQ/PACES/Avaliação Física + Treino/PSE/Cronômetro/Cartas + Fases 1-3 + Painel do Professor + Relatório Final + backend/Code.gs) (2026-12-03). |
| Q-004 | Deseja que o Modo Mock local já venha pré-populado para demonstração na banca do TCC? | respondida | Sim, incluir dados realistas das 2 turmas (24 alunos, 6 equipes, alertas de evasão, PAR-Q pendente e evolução Sem 1-12) no Modo Mock para demonstração imediata e testes (2026-12-03). |
