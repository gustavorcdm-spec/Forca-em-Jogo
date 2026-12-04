<!-- onp-spec:documentation-contract=v1 -->

# Pesquisa de produto: Força em Jogo (PWA)

> feature: forca-em-jogo-pwa
> status: revisado

[PRD](prd.md) · [ADR](adr.md) · [TDD](design.md) · [Spec](spec.md) · [Tarefas](tasks.md)

## Pergunta e hipótese

O projeto de conclusão de curso (IESB, 2026) investiga se um aplicativo web progressivo (PWA) desenhado a partir da **Teoria da Autodeterminação (TAD)** — sem ranking punitivo nem disputa de carga máxima — sustenta a aderência nos primeiros 90 dias de musculação para 24 adultos sedentários ou com histórico de evasão (18–40 anos).

**Hipótese falsificável:** operacionalizar autonomia (PSE 1–10 + Desafio do Treinador), competência (Domínio Motor em 5 padrões + Selo Base Segura), pertencimento (metas cooperativas de 2–3 treinos/semana + Carta de Recuperação mensal) e regulação identificada (Cartas Relâmpago nos descansos de 60–90s) em um PWA leve conectado a Google Sheets produzirá retenção ≥ 75% (≥ 18/24 concluintes) e frequência média ≥ 80% ao final de 12 semanas, superando a taxa histórica de evasão de 47%–63% nos primeiros 3 meses.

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
4. **Limitações reconhecidas:** a implantação de campo com os 24 participantes ocorrerá em 2026; portanto, os resultados reais de retenção e PACES são **inconclusivos antes da intervenção** e serão medidos pelo próprio relatório do app nas Semanas 1 e 12.

## Viabilidade matemática e estatística

- **Amostra do estudo:** `N = 24` participantes (2 turmas de 12; 3 equipes cooperativas de 4 por turma).
- **Meta de retenção (12 semanas):** `p = 18 / 24 = 75,0%`. Com `n = 24`, o intervalo de confiança de **Wilson (95%)** para `18/24` é **[55,1%; 88,0%]** — demonstrando que, com amostra pequena, o limite inferior ainda supera ou empata com o melhor cenário de retenção complementar (37%–53% retidos na literatura citada), e não deve ser interpretado como precisão pontual sem margem.
- **Orçamento e custo digital:**
  - Custo de implementação/hospedagem digital (Cloudflare Pages + Google Sheets/Apps Script): **R$ 0,00** (planos gratuitos).
  - Custo total do programa físico + apoio (16 semanas): **R$ 2.360,00** (RH R$ 400,00 + Materiais R$ 1.960,00), equivalente a **R$ 98,33 por beneficiário**.
  - Benefício líquido do app próprio vs. plataforma paga estimada (~R$ 300/mês × 4 meses = R$ 1.200,00): **economia líquida de R$ 1.200,00** em desembolso direto no ciclo, mantendo soberania total sobre dados LGPD.
- **Capacidade e concorrência (Google Apps Script):**
  - Turma simultânea máxima = `12 alunos + 1 professor + 2 estagiários = 15 usuários`.
  - Com escrita média de 1 gravação por série/sessão (~1,2s de execução em Apps Script) e `LockService.getScriptLock()` com timeout de **15.000 ms**, o pico de rajada de 6–8 gravações simultâneas é serializado dentro de < 10s, enquanto a **UI otimista + fila em `localStorage`** mantém a latência percebida no celular do aluno em **< 50 ms**.

## Proposta e alternativas ao pedido

1. **Proposta adotada:** construir o PWA completo do TCC em HTML5 + Tailwind CSS + Vanilla ES Modules (`js/`), com Modo Mock realista de 24 alunos (4 perfis de destaque na Turma A para demonstração imediata em banca) e backend completo em `backend/Code.gs` pronto para conectar em uma Planilha Google em minutos.
2. **Alternativa recusada (MVP reduzido):** omitir triagem clínica, IPAQ/PACES ou relatório final enfraqueceria a validação acadêmica do TCC (objetivos específicos 1 e 4).
3. **Alinhamento LGPD & TAD:** confirmado com o autor do projeto em 2026-12-03 que colegas de equipe veem apenas meta coletiva, constância e selos — nunca PAR-Q, cargas absolutas, testes físicos ou alertas de evasão.

## Decisão e experimento

Decisões registradas via pergunta nativa ao cliente em **2026-12-03**:
1. Autenticação por **Código curto/PIN individual (+ QR Code via URL)** para alunos e **PIN administrativo** para professor/estagiários, com seletor rápido no Modo Demo (`Q-001`).
2. **Privacidade LGPD + TAD:** equipe enxerga apenas constância coletiva e selos; dados clínicos, cargas e alertas ficam privados (`Q-002`).
3. **Escopo completo do TCC** entregue desde a v1 (`Q-003`).
4. **Modo Mock pré-populado com 24 alunos** em 2 turmas e 6 equipes (`Q-004`).

**Experimento de validação técnica (agora):** provas automatizadas com `node --test` + `onp-spec verify` + `onp-spec audit --ci` + smoke test HTTP servindo o PWA localmente. **Experimento de campo (TCC 2026):** comparação Semana 1 vs. Semana 12 registrada pelo módulo de Avaliação e Relatório do próprio app.
