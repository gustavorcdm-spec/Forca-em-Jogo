<!-- onp-spec:documentation-contract=v1 -->

# PRD: Força em Jogo (PWA)

> feature: forca-em-jogo-pwa
> status: revisado

[ADR](adr.md) · [TDD](design.md) · [Spec](spec.md) · [Tarefas](tasks.md) · [Pesquisa](research.md)

## Pedido original do cliente

> Sou estudante de educação física e estou fazendo meu projeto final de curso, que será baseada em um jogo sério, quer funcionará através de um aplicativo. O contexto do projeto e todo o estudo está no docuemnto anexo do google docs.e no contexo emmd. esse código são só instruções iniciais, faça todo o trabalho com a skill para termos o melhor app possível.

## Problema, público e contexto

- **Origem e data:** Solicitação do autor do PCC II (Gustavo Rocha Caldas, Bacharelado em Educação Física — Centro Universitário IESB, Brasília-DF), atualizada para o ciclo **março a junho de 2027** (preparação em março/2027; 12 semanas de intervenção prática de abril a junho de 2027).
- **Local e contrapartida:** **Academia Bluefit Ceilândia** (Setor N, Quadra NN 7, Conjunto A, nº 44, Ceilândia, Brasília – DF, CEP 72225-071), parceria via carta de intenção e Termo de Cooperação como **Contrapartida (sem custo)**, com custeio direto (R$ 2.360,00) provido por **recursos próprios do coordenador do projeto** e gratuidade integral aos participantes.
- **Problema:** Altas taxas de evasão nos primeiros 90 dias de musculação no Brasil (47% a 63% até o 3º mês; frequência < 7 sessões/mês associada ao abandono), relacionadas a barreiras técnicas, desconforto inicial, falta de rotina e abordagens motivacionais controladoras.
- **Público-alvo:** 24 participantes adultos **sem limite máximo de idade** (inatividade física há ≥ 6 meses ou histórico prévio de evasão, ausência de vínculo ativo com academias privadas e triagem clínica obrigatória: TCLE, ficha com contato de emergência, anamnese e PAR-Q com liberação médica quando indicada), divididos em 2 turmas de 12 participantes (**Turma 1:** Seg/Qua/Sex, 18h às 18h50; **Turma 2:** Seg/Qua/Sex, 19h às 19h50 — planejados para não conflitar com a jornada habitual de trabalho e estudo do público adulto) e **4 equipes cooperativas em formato de trio (3 integrantes por equipe)** por turma (8 trios no total), além do coordenador responsável e **2 Monitores Voluntários** (estudantes de Educação Física em atividade de extensão, sem remuneração, sob supervisão).
- **Contexto de uso:** Sala de musculação em rodízio de **4 estações/aparelhos** (um trio por estação: 1 integrante executa a série enquanto os outros 2 cumprem o intervalo ativo de 60–90s com Cartas Relâmpago), com Wi-Fi oscilante, etiquetas QR Code nas estações e fallback para aluno sem celular + uso doméstico pontual para a Carta de Recuperação (15 minutos). Finalidade metodológica: **acompanhar e descrever a evolução** (sem grupo controle).

## Resultados desejados e métricas

| Indicador (TCC Seção 10) | Linha de base (Literatura) | Meta do programa (12 semanas) | Fonte de medição no app |
|---|---|---|---|
| Taxa de retenção até a Semana 12 | 37%–53% retidos (47%–63% evasão no 3º mês) | **≥ 75%** (mínimo 18 de 24 concluintes) | Módulo de frequência e status docente |
| Frequência média semanal/mensal | Limiar crítico de risco: < 7 sessões/mês | **≥ 80%** das sessões previstas (2–3x/semana; 8–12/mês) | Check-in QR/manual + histórico por aluno |
| Domínio motor (Selo Base Segura) | Sem validação estruturada | **≥ 85%** dos concluintes com os 5 padrões validados | Mapa de Domínio Motor validado pelo professor |
| Letramento em saúde (Cartas Relâmpago) | Uso passivo de celular no intervalo | Crescimento na taxa de acerto entre Semana 1 e Semana 12 | Log de respostas das Cartas Relâmpago |
| Aptidão muscular, IPAQ e PACES | Inativo / insuficientemente ativo na Semana 1 | Meta mínima de **+10% no teste de sentar e levantar em 30s** entre Semana 1 e Semana 12, além de acompanhamento de flexão adaptada, prancha isométrica, cargas na zona de PSE, PACES e IPAQ | Avaliações Semana 1 vs. Semana 12 e Relatório Individual |

## Requisitos e prioridades

| Requisito | Palavras do cliente / origem | Prioridade | Critérios na spec |
|---|---|---|---|
| Acesso seguro e rápido por perfil (Código+PIN / QR / Admin PIN) | "através de um aplicativo" + decisão confirmada Q-001 | Alta | `AC-001`, `AC-002` |
| Triagem clínica obrigatória (TCLE, Contato de Emergência, Anamnese, PAR-Q com bloqueio e liberação médica) | PCC II Seções 4, 7.2 e 7.3: critério obrigatório de segurança | Crítica | `AC-003`, `AC-004` |
| Avaliações diagnóstica e final (IPAQ curto, PACES e bateria física Sem 1 e Sem 12) | TCC Seção 3.2, 7.2 e 10 | Alta | `AC-005`, `AC-006`, `AC-007` |
| Execução do treino com PSE 1–10, cronômetro 60–90s e Cartas Relâmpago | TCC Seção 7.1 e 7.2 | Crítica | `AC-008`, `AC-009`, `AC-010` |
| Domínio motor nos 5 padrões e conquista do Selo Base Segura | TCC Seção 7.1 ("Domínio Motor") | Alta | `AC-011` |
| Constância cooperativa de equipe (sem ranking punitivo/carga máxima) + Carta de Recuperação 1x/mês | TCC Seção 2, 7.1 e decisão Q-002 | Crítica | `AC-012`, `AC-013` |
| Progressão em 3 Fases (Cartas Desafio Técnico/Hábitos na Fase 2 e Desafio do Treinador na Fase 3) | TCC Seção 7.2 ("Fase 1, Fase 2, Fase 3") | Alta | `AC-014`, `AC-015` |
| Painel do Coordenador/Monitores Voluntários (Protocolo de Segurança/SAMU 192, Radar de Evasão, validação, registro sem celular, edição por ID) | PCC II Seção 7.2, 7.3, 8.1 e Constituição Seção 5 | Crítica | `AC-016`, `AC-017` |
| Relatório Individual de Evolução (Semana 12) imprimível | TCC Seção 7.2 ("relatório individual de evolução gerado pelo aplicativo") | Alta | `AC-018` |
| PWA mobile-first, UI otimista/fila offline e backend Apps Script com `LockService` | Constituição Seções 1 a 5 (`gemini-code-1796332160363.md`) | Crítica | `AC-019`, `AC-020` |

## Escopo e exclusões

- **Dentro do escopo (v1 completa):** PWA instalável em HTML5/Tailwind/Vanilla JS ES Modules; base simulada educacional com 24 participantes em 2 turmas e 8 equipes em trios (4 trios por turma); triagem (TCLE/Contato de Emergência/Anamnese/PAR-Q); avaliações (IPAQ/PACES/Testes físicos com meta +10% em Sentar e Levantar 30s); sessão de treino em rodízio de 4 estações (check-in QR/manual, cargas, PSE, cronômetro 60–90s + Cartas Relâmpago); Domínio Motor; Carta de Recuperação mensal; Fases 1–3; Painel Docente com Protocolo de Segurança (SAMU 192); Relatório Individual Sem 12 imprimível; `backend/Code.gs` completo para Google Sheets + `DEPLOY.md`.
- **Fora de escopo:** aplicativo nativo em Play Store/App Store, cobrança/pagamentos, chat em tempo real entre alunos, upload de vídeos pesados para servidor próprio, integração direta com catracas biométricas, e frameworks como React/Vue/Next.js.

## Regras de produto e domínios

- **Domínios envolvidos:** `triagem`, `avaliacao`, `treino`, `gamificacao`, `docente`, `sync`.
- **Invariantes inegociáveis:**
  1. Nenhuma pontuação ou ranking compara alunos por maior carga levantada (`P-005`).
  2. Dados clínicos (PAR-Q, anamnese), cargas absolutas, testes físicos e alertas de evasão nunca são visíveis para colegas de equipe (`P-006`).
  3. PAR-Q com qualquer resposta "Sim" impede registro de treino até liberação médica explícita registrada pelo professor (`P-007`).
  4. Toda escrita no Google Apps Script usa `LockService.getScriptLock()` (≥ 15s) e localização por `id` (`P-003`, `P-004`).

## Dependências, riscos e suposições

- **Dependências:** navegador moderno com suporte a ES Modules e `localStorage`; CDN do Tailwind CSS e Google Fonts com fallback de fontes/estilos locais; Google Sheets + Apps Script Web App e Cloudflare Pages quando publicado em produção.
- **Riscos:** oscilação de Wi-Fi na academia (mitigado por atualização otimista e fila offline em `localStorage`); concorrência simultânea de gravação (mitigada por `LockService` 15s e idempotência por `mutationId`); preenchimento incorreto de métricas na banca (mitigado por Modo Mock realista e validado por testes automatizados).
- **Suposições:** vinculadas à [Spec](spec.md) (`ASM-001` a `ASM-003`, todas confirmadas).

## Validação com o cliente

Todas as decisões abertas foram consultadas via ferramenta nativa `ask_question` em **2026-12-03** e confirmadas literalmente pelo autor:
1. **Acesso (`Q-001`):** *"Código curto/PIN individual (e QR Code) para alunos + PIN administrativo para coordenador/Monitores Voluntários, com acesso rápido para avaliação educacional"*
2. **Privacidade LGPD/TAD (`Q-002`):** *"Trio vê apenas meta coletiva (6–9 sessões/semana), constância e selos conquistados; PAR-Q, contato de emergência, anamnese, cargas, testes físicos e alertas ficam 100% privados (só aluno e equipe técnica)"*
3. **Escopo (`Q-003`):** *"App completo do PCC II (Triagem PAR-Q/TCLE/Emergência + IPAQ/PACES/Avaliação Física + Treino 4 estações/PSE/Cronômetro/Cartas + Fases 1-3 + Painel Docente com Protocolo de Segurança + Relatório Final + backend/Code.gs)"*
4. **Dados Simulados (`Q-004`):** *"Sim, incluir simulações educacionais das 2 turmas (24 participantes, 8 trios, radar de evasão, PAR-Q pendente e evolução Sem 1-12) para avaliação imediata e testes"*
