<!-- onp-spec:documentation-contract=v1 -->

# PRD: Força em Jogo (PWA)

> feature: forca-em-jogo-pwa
> status: revisado

[ADR](adr.md) · [TDD](design.md) · [Spec](spec.md) · [Tarefas](tasks.md) · [Pesquisa](research.md)

## Pedido original do cliente

> Sou estudante de educação física e estou fazendo meu projeto final de curso, que será baseada em um jogo sério, quer funcionará através de um aplicativo. O contexto do projeto e todo o estudo está no docuemnto anexo do google docs.e no contexo emmd. esse código são só instruções iniciais, faça todo o trabalho com a skill para termos o melhor app possível.

## Problema, público e contexto

- **Origem e data:** Solicitação do autor do TCC (Gustavo Rocha Caldas, Bacharelado em Educação Física — Centro Universitário IESB, Brasília-DF), com base em `Modelo - Projeto Esportivo Social - IESB.md` e `gemini-code-1796332160363.md`, consolidada em **2026-12-03**.
- **Problema:** Altas taxas de evasão nos primeiros 90 dias de musculação no Brasil (47% a 63% até o 3º mês; frequência < 7 sessões/mês associada ao abandono), causadas por barreiras técnicas, desconforto inicial, falta de rotina e abordagens motivacionais controladoras.
- **Público-alvo:** 24 adultos sedentários (≥ 6 meses inativos) ou com histórico de evasão, de 18 a 40 anos, divididos em 2 turmas de 12 participantes (Turma A 14h–14h50; Turma B 15h–15h50, Seg/Qua/Sex) e 3 equipes cooperativas de 4 integrantes por turma, além do profissional coordenador e 2 estagiários.
- **Contexto de uso:** Sala de musculação e área funcional (com Wi-Fi oscilante, etiquetas QR Code nas estações, Painel Coletivo na parede e fallback para aluno sem celular) + uso doméstico pontual para a Carta de Recuperação (15 minutos).

## Resultados desejados e métricas

| Indicador (TCC Seção 10) | Linha de base (Literatura) | Meta do programa (12 semanas) | Fonte de medição no app |
|---|---|---|---|
| Taxa de retenção até a Semana 12 | 37%–53% retidos (47%–63% evasão no 3º mês) | **≥ 75%** (mínimo 18 de 24 concluintes) | Módulo de frequência e status docente |
| Frequência média semanal/mensal | Limiar crítico de risco: < 7 sessões/mês | **≥ 80%** das sessões previstas (2–3x/semana; 8–12/mês) | Check-in QR/manual + histórico por aluno |
| Domínio motor (Selo Base Segura) | Sem validação estruturada | **≥ 85%** dos concluintes com os 5 padrões validados | Mapa de Domínio Motor validado pelo professor |
| Letramento em saúde (Cartas Relâmpago) | Uso passivo de celular no intervalo | Crescimento na taxa de acerto entre Semana 1 e Semana 12 | Log de respostas das Cartas Relâmpago |
| Aptidão muscular, IPAQ e PACES | Inativo / insuficientemente ativo na Semana 1 | Aumento em Sentar/Levantar 30s, Flexão adaptada e Prancha; aumento no PACES e migração no IPAQ | Avaliações Semana 1 vs. Semana 12 e Relatório Individual |

## Requisitos e prioridades

| Requisito | Palavras do cliente / origem | Prioridade | Critérios na spec |
|---|---|---|---|
| Acesso seguro e rápido por perfil (Código+PIN / QR / Admin PIN) | "através de um aplicativo" + decisão confirmada Q-001 | Alta | `AC-001`, `AC-002` |
| Triagem clínica obrigatória (TCLE, Anamnese, PAR-Q com bloqueio e liberação médica) | TCC Seção 4 e 7.2: "critério obrigatório de segurança" | Crítica | `AC-003`, `AC-004` |
| Avaliações diagnóstica e final (IPAQ curto, PACES e bateria física Sem 1 e Sem 12) | TCC Seção 3.2, 7.2 e 10 | Alta | `AC-005`, `AC-006`, `AC-007` |
| Execução do treino com PSE 1–10, cronômetro 60–90s e Cartas Relâmpago | TCC Seção 7.1 e 7.2 | Crítica | `AC-008`, `AC-009`, `AC-010` |
| Domínio motor nos 5 padrões e conquista do Selo Base Segura | TCC Seção 7.1 ("Domínio Motor") | Alta | `AC-011` |
| Constância cooperativa de equipe (sem ranking punitivo/carga máxima) + Carta de Recuperação 1x/mês | TCC Seção 2, 7.1 e decisão Q-002 | Crítica | `AC-012`, `AC-013` |
| Progressão em 3 Fases (Cartas Desafio Técnico/Hábitos na Fase 2 e Desafio do Treinador na Fase 3) | TCC Seção 7.2 ("Fase 1, Fase 2, Fase 3") | Alta | `AC-014`, `AC-015` |
| Painel do Professor/Estagiários (Alertas de evasão, validação, registro sem celular, edição por ID) | TCC Seção 7.2, 8.1 e Constituição Seção 5 | Crítica | `AC-016`, `AC-017` |
| Relatório Individual de Evolução (Semana 12) imprimível | TCC Seção 7.2 ("relatório individual de evolução gerado pelo aplicativo") | Alta | `AC-018` |
| PWA mobile-first, UI otimista/fila offline e backend Apps Script com `LockService` | Constituição Seções 1 a 5 (`gemini-code-1796332160363.md`) | Crítica | `AC-019`, `AC-020` |

## Escopo e exclusões

- **Dentro do escopo (v1 completa):** PWA instalável em HTML5/Tailwind/Vanilla JS ES Modules; Modo Mock completo com 24 alunos em 2 turmas e 6 equipes; triagem (TCLE/Anamnese/PAR-Q); avaliações (IPAQ/PACES/Testes físicos); sessão de treino (check-in QR/manual, cargas, PSE, cronômetro 60–90s + Cartas Relâmpago); Domínio Motor; Carta de Recuperação mensal; Fases 1–3; Painel Docente; Relatório Individual Sem 12 imprimível; `backend/Code.gs` completo para Google Sheets + `DEPLOY.md`.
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
1. **Acesso (`Q-001`):** *"Código curto/PIN individual (e QR Code) para alunos + PIN administrativo para professor/estagiários, com seletor rápido no Modo Demo"*
2. **Privacidade LGPD/TAD (`Q-002`):** *"Equipe vê apenas meta coletiva, constância e selos conquistados; PAR-Q, anamnese, cargas, testes físicos e alertas ficam 100% privados (só aluno e professor)"*
3. **Escopo (`Q-003`):** *"App completo do TCC (Triagem PAR-Q/TCLE + IPAQ/PACES/Avaliação Física + Treino/PSE/Cronômetro/Cartas + Fases 1-3 + Painel do Professor + Relatório Final + backend/Code.gs)"*
4. **Modo Mock (`Q-004`):** *"Sim, incluir dados realistas das 2 turmas (24 alunos, 6 equipes, alertas de evasão, PAR-Q pendente e evolução Sem 1-12) no Modo Mock para demonstração imediata e testes"*
