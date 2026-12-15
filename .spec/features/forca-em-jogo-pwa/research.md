<!-- onp-spec:documentation-contract=v1 -->

# Pesquisa de produto: Força em Jogo (PWA)

> feature: forca-em-jogo-pwa
> status: revisado

[PRD](prd.md) · [ADR](adr.md) · [TDD](design.md) · [Spec](spec.md) · [Tarefas](tasks.md)

## Pergunta e hipótese

O projeto de conclusão de curso (PCC II — IESB, ciclo março–junho de 2027) busca **acompanhar e descrever a evolução** de 24 participantes adultos sem limite máximo de idade (inativos há ≥ 6 meses ou com histórico prévio de evasão) em um aplicativo web progressivo (PWA) desenhado a partir da **Teoria da Autodeterminação (TAD)** — sem ranking punitivo nem disputa de carga máxima — na **Academia Bluefit Ceilândia** (Contrapartida sem custo).

**Objetivo e metas do programa:** operacionalizar autonomia (PSE 1–10 + Desafio do Treinador), competência (Domínio Motor em 5 padrões + Selo Base Segura), pertencimento (metas cooperativas em trios de 3 integrantes — 6 a 9 sessões/semana por trio — + Carta de Recuperação mensal) e regulação identificada (Cartas Relâmpago nos descansos de 60–90s em rodízio de 4 estações) em um PWA leve conectado a Google Sheets, visando acompanhar permanência ≥ 75% (≥ 18/24 concluintes), frequência média ≥ 80% (alerta < 7 sessões/mês), Selo Base Segura ≥ 85% dos concluintes e meta mínima de +10% em Sentar e Levantar em 30s ao final de 12 semanas (sem grupo controle).

## Concorrentes e alternativas

| Produto / alternativa | Comportamento observado | Fonte primária | Data da consulta | Limitações |
|---|---|---|---|---|
| Ficha em papel + planilha manual pelo professor | Registro de séries/cargas em sala; sem cronômetro ativo com letramento, sem alerta automático de evasão, alto atrito para consolidar IPAQ/PACES/PAR-Q | Fluxo tradicional descrito no TCC IESB (`Modelo - Projeto Esportivo Social - IESB.md`) | 2026-12-03 | Não gera feedback imediato de domínio motor nem acompanha constância cooperativa em tempo real |
| Apps comerciais de treino (ex.: Hevy, Strong) | Foco em registro individual de cargas, recordes pessoais (1RM) e feeds sociais comparativos | Documentação pública de produto e literatura de TAD (Ryan & Deci, 2000) | 2026-12-03 | Incentivam comparação por carga máxima (motivação extrínseca/controlada), não possuem triagem PAR-Q/IPAQ/PACES integrada nem Carta de Recuperação ou painel docente de evasão |
| Stack SPA pesada + banco SQL gerenciado (ex.: React + Supabase) | Ecossistema rico, porém exige pipeline de build, dependências externas e manutenção técnica contínua pelo autor do TCC | Constituição técnica (`gemini-code-1796332160363.md`) | 2026-12-03 | Violaria a restrição explícita da constituição do projeto (sem React/Vue/Next/Docker/SQL externo) e elevaria a barreira de manutenção acadêmica |
| **Força em Jogo PWA (Vanilla ES Modules + Tailwind + Cloudflare Pages + Google Sheets/Apps Script)** | Zero dependências de build, funciona direto no navegador mobile/desktop, dados em Google Sheets auditáveis pelo professor e Modo Mock offline para banca | Constituição técnica (`gemini-code-1796332160363.md`) + TCC IESB | 2026-12-03 | Concorrência de gravação no Google Sheets exige `LockService.getScriptLock()` e fila otimista local para oscilações de Wi-Fi/4G |

## Evidências e dados

1. **Evasão inicial em academias brasileiras:**
   - **Sperandei, Vieira e Reis (2016):** estudo longitudinal (n = 5.240 matriculados) observou 63% de abandono antes do 3º mês e 96% ao final de 12 meses; risco maior em adultos jovens (≤ 25 anos) e iniciantes sem histórico prévio.
   - **Sperandei et al. (2019):** entre n = 5.242 desistentes, apenas 38% retornaram em 1 ano e a probabilidade caiu para ~16% após 1 mês de interrupção (embasa a **Carta de Recuperação** mensal).
   - **Oliveira et al. (2021):** análise biométrica de catracas em duas academias brasileiras (n = 3.802 alunos, 12 meses) registrou 54% e 47% de evasão nos primeiros 3 meses; frequência < 7 sessões/mês associou-se fortemente ao abandono (embasa a meta de **8–12 sessões/mês** e o **Alerta de Risco de Evasão** após 2 faltas seguidas).
2. **Base motivacional e eficácia da gamificação:**
   - **Deci & Ryan (2000); Ryan & Deci (2000); Teixeira et al. (2012):** revisão sistemática de 66 estudos em adultos confirmou que regulação identificada prediz adoção inicial e motivação intrínseca + competência sustentam aderência prolongada; recompensas puramente controladoras reduzem motivação intrínseca.
   - **Mazeas et al. (2022):** metanálise de 16 ECRs (n = 2.407) encontrou efeito positivo da gamificação sobre atividade física vs. controle inativo (g de Hedges = 0,58) e vs. intervenção equivalente sem jogo (g de Hedges = 0,23).
3. **Prescrição clínica e de força:** **ACSM (2009)**, **Fleck & Kraemer (2017)**, **WHO (2020)** e **Brasil (2021)** recomendam fortalecimento muscular ≥ 2 dias/semana e progressão gradual (Fase 1: 2–3×12–15, PSE 5–6; Fase 2: 3×8–12, PSE 7–8; Fase 3: autonomia supervisionada).
4. **Limitações reconhecidas:** a implantação de campo com os 24 participantes ocorrerá de **março a junho de 2027** (preparação em março/2027; 12 semanas práticas de abril a junho de 2027), sem grupo controle; portanto, a finalidade é **acompanhar e descrever a evolução** registrada pelo próprio relatório do app nas Semanas 1 e 12.

## Viabilidade matemática e estatística

- **Amostra do estudo:** `N = 24` participantes adultos sem limite máximo de idade (Turma 1: Seg/Qua/Sex 18h–18h50; Turma 2: Seg/Qua/Sex 19h–19h50; 4 equipes cooperativas em formato de trio de 3 integrantes por turma = 8 trios no total).
- **Meta de permanência (12 semanas):** `p = 18 / 24 = 75,0%`. Com `n = 24`, o intervalo de confiança de **Wilson (95%)** para `18/24` é **[55,1%; 88,0%]** — demonstrando que, com amostra pequena, os resultados descrevem a evolução do grupo acompanhado sem inferência causal.
- **Orçamento, contrapartida e custeio:**
  - Espaço físico (Academia Bluefit Ceilândia) e hospedagem digital (Cloudflare Pages + Google Sheets/Apps Script): **Contrapartida (sem custo)**.
  - Custeio direto do programa (16 semanas): **R$ 2.360,00**, provido integralmente por **recursos próprios do coordenador do projeto**, com gratuidade integral aos participantes (equivalente a R$ 98,33 por beneficiário).
  - Economia líquida estimada do app próprio vs. plataforma paga (~R$ 300/mês × 4 meses = R$ 1.200,00): R$ 1.200,00 em desembolso direto no ciclo, mantendo soberania total sobre dados LGPD.
- **Capacidade e concorrência (Google Apps Script):**
  - Turma simultânea máxima = `12 alunos + 1 coordenador + 2 Monitores Voluntários = 15 usuários`.
  - Com escrita média de 1 gravação por série/sessão (~1,2s de execução em Apps Script) e `LockService.getScriptLock()` com timeout de **15.000 ms**, o pico de rajada de 6–8 gravações simultâneas é serializado dentro de < 10s, enquanto a **UI otimista + fila em `localStorage`** mantém a latência percebida no celular do aluno em **< 50 ms**.

## Proposta e alternativas ao pedido

1. **Proposta adotada:** construir o PWA completo do PCC II em HTML5 + Tailwind CSS + Vanilla ES Modules (`js/`), com simulações educacionais de 24 participantes em 8 trios (aviso explícito na tela de login) e backend retrocompatível em `backend/Code.gs` conectado ao Google Sheets.
2. **Alternativa recusada (MVP reduzido):** omitir triagem clínica, contato de emergência, IPAQ/PACES ou relatório final enfraqueceria o acompanhamento do PCC II.
3. **Alinhamento LGPD & TAD:** colegas de trio veem apenas meta coletiva, constância e selos — nunca PAR-Q, contato de emergência, cargas absolutas, testes físicos ou alertas de evasão.

## Decisão e experimento

Decisões registradas com o autor do projeto:
1. Autenticação por **Código curto/PIN individual (+ QR Code via URL)** para alunos e **PIN administrativo** para coordenador/Monitores Voluntários, com acesso rápido para avaliação educacional (`Q-001`).
2. **Privacidade LGPD + TAD:** trio enxerga apenas constância coletiva e selos; dados clínicos, contato de emergência, cargas e alertas ficam privados (`Q-002`).
3. **Escopo completo do PCC II** entregue com Protocolo de Segurança (Item 7.3) e SAMU 192 (`Q-003`).
4. **Base simulada educacional com 24 participantes** em 2 turmas e 8 trios (`Q-004`).

**Validação técnica (agora):** provas automatizadas com `node --test` + smoke test HTTP servindo o PWA localmente. **Acompanhamento de campo (março–junho/2027):** comparação Semana 1 vs. Semana 12 registrada pelo módulo de Avaliação e Relatório do próprio app para acompanhar e descrever a evolução.
