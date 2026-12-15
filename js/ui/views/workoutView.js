import {
  HABIT_CARDS,
  TECHNICAL_CHALLENGE_CARDS,
  TRAINER_EXERCISE_CARDS,
} from '../../domain/constants.js';
import {
  canAccessWorkout,
  evaluatePseZone,
  getPhaseForWeek,
  validateTrainerChallengeDeck,
} from '../../domain/rules.js';
import { escapeHtml, formatSecondsClock, icon } from '../utils.js';

export const TIMER_RING_CIRCUMFERENCE = 201.06;

export function renderWorkoutView({
  state,
  student,
  workoutDraft,
  timerState,
  activeCard,
  cardFeedback,
  urlParams,
}) {
  const access = canAccessWorkout(student);
  const phase = getPhaseForWeek(student.currentWeek || state.currentWeek || 1);
  const prescription =
    state.prescriptions.find((p) => p.phaseId === phase.id) || state.prescriptions[0];

  if (!access.allowed) {
    return `
      <section class="max-w-3xl mx-auto w-full px-4 py-6 pb-8 animate-enter">
        <div class="card-athletic border-[#B91C1C] bg-[#FEE2E2] p-6">
          <div class="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#991B1B]">
            ${icon('lock', 'w-4 h-4')}
            <span>Bloqueio Clínico Preventivo</span>
          </div>
          <h2 class="text-2xl font-extrabold text-[#7F1D1D] mt-2">Sessão de treino não liberada</h2>
          <p class="text-sm text-[#7F1D1D] mt-2 font-medium">${escapeHtml(access.reason)}</p>
          <button type="button" data-action="navigate" data-route="screening"
            class="btn-kinetic-yellow mt-4 px-5 text-sm cursor-pointer">
            Ir para Triagem (TCLE / PAR-Q)
          </button>
        </div>
      </section>
    `;
  }

  const pse = Number(workoutDraft.pse || phase.pseMin);
  const pseEval = evaluatePseZone(pse, phase.id);
  const pseBadgeClass =
    pseEval.status === 'na-zona'
      ? 'bg-[#D1FAE5] text-[#047857] border-[#047857]'
      : pseEval.status === 'excessivo'
        ? 'bg-[#FEE2E2] text-[#991B1B] border-[#B91C1C]'
        : 'bg-[#FFD426] text-[#2E1065] border-[#2E1065]';

  const ratio = timerState.duration > 0 ? Math.max(0, Math.min(1, timerState.remaining / timerState.duration)) : 1;
  const dashOffset = (TIMER_RING_CIRCUMFERENCE * (1 - ratio)).toFixed(2);

  const selectedDeck = workoutDraft.trainerDeckIds || [];
  const deckValidation = validateTrainerChallengeDeck(selectedDeck);
  const existingChallenge = (state.trainerChallenges || []).find((c) => c.teamId === student.teamId);

  return `
    <section class="max-w-3xl mx-auto w-full px-4 py-5 pb-8 space-y-5 animate-enter">
      <!-- Cabeçalho da Sessão + Check-in tátil -->
      <div class="card-athletic p-4 sm:p-5 bg-white">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="min-w-0">
            <span class="inline-block rounded-lg bg-[#EDE9FE] text-[#4C1D95] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
              ${escapeHtml(phase.name)} · ${escapeHtml(phase.prescription)}
            </span>
            <h2 class="text-xl sm:text-2xl font-extrabold text-[#1E1038] mt-1.5">Sessão Supervisionada</h2>
            <p class="text-xs text-[#4C3F6B] mt-0.5 font-medium">
              ${urlParams?.estacao ? `Estação QR: <strong class="uppercase text-[#4C1D95]">${escapeHtml(urlParams.estacao)}</strong> · ` : ''}Rodízio em 4 estações (1 trio/estação) · Zona alvo PSE ${phase.pseMin}–${phase.pseMax}
            </p>
          </div>
          <button type="button" data-action="toggle-checkin"
            class="${workoutDraft.checkedIn ? 'btn-kinetic-emerald' : 'btn-kinetic-yellow'} w-full sm:w-auto px-4 text-xs sm:text-sm cursor-pointer shrink-0">
            ${icon(workoutDraft.checkedIn ? 'check' : 'qr', 'w-4 h-4')}
            <span>${workoutDraft.checkedIn ? 'Check-in Confirmado' : 'Confirmar Check-in'}</span>
          </button>
        </div>
      </div>

      <!-- Módulo Roxo Profundo: Cronômetro Circular + Deck de Cartas Relâmpago -->
      <div class="card-hero-purple p-4 sm:p-6">
        <div class="relative z-10 space-y-4">
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0 flex-1">
              <span class="inline-flex items-center gap-1.5 rounded-full bg-[#FFD426] text-[#2E1065] px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
                ${icon('bolt', 'w-3.5 h-3.5')}
                <span>Intervalo Ativo · Letramento</span>
              </span>
              <h3 class="text-lg sm:text-xl font-extrabold text-white mt-2">Descanso em Trio & Carta Relâmpago</h3>
              <p class="text-xs text-[#EDE9FE] mt-0.5">1 integrante do trio executa a série na estação enquanto os outros 2 cumprem 60–90s de intervalo ativo com Cartas Relâmpago.</p>
            </div>

            <!-- Anel circular SVG de contagem -->
            <div class="relative w-20 h-20 flex items-center justify-center shrink-0">
              <svg class="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                <circle cx="40" cy="40" r="32" stroke="rgba(255,255,255,0.2)" stroke-width="6" fill="none" />
                <circle id="timer-ring-progress" cx="40" cy="40" r="32" stroke="#FFD426" stroke-width="6" stroke-linecap="round" fill="none"
                  stroke-dasharray="${TIMER_RING_CIRCUMFERENCE}" stroke-dashoffset="${dashOffset}" />
              </svg>
              <span id="timer-display" class="absolute font-mono-num text-base sm:text-lg font-extrabold text-white">
                ${formatSecondsClock(timerState.remaining)}
              </span>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2">
            ${[60, 75, 90].map((sec) => `
              <button type="button" data-action="start-rest-timer" data-seconds="${sec}"
                class="${timerState.running && timerState.duration === sec ? 'btn-kinetic-yellow' : 'btn-kinetic-white'} w-full px-2 font-mono-num text-sm cursor-pointer">
                ${sec}s
              </button>
            `).join('')}
          </div>

          <div class="flex flex-wrap gap-2">
            ${timerState.running ? `
              <button type="button" data-action="stop-rest-timer"
                class="touch-target flex-1 rounded-xl border-2 border-[#2E1065] bg-[#FEE2E2] text-[#991B1B] px-4 text-sm font-extrabold cursor-pointer">
                Pausar Timer
              </button>
            ` : ''}
            <button type="button" data-action="next-lightning-card"
              class="btn-kinetic-white flex-1 px-4 text-xs sm:text-sm cursor-pointer">
              ${icon('refresh', 'w-4 h-4')}
              <span>Nova Carta Relâmpago</span>
            </button>
          </div>

          ${activeCard ? renderLightningCardBox(activeCard, cardFeedback) : ''}
        </div>
      </div>

      <!-- Estações de Exercício (Diagramação sem sobreposição no celular, com suporte completo a Bi-set) -->
      <div class="card-athletic p-4 sm:p-5 space-y-3.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-lg sm:text-xl font-extrabold text-[#1E1038]">${escapeHtml(prescription.title)}</h3>
          <span class="font-mono-num text-xs font-extrabold bg-[#EDE9FE] text-[#4C1D95] px-2.5 py-1 rounded-lg">4 estações em rodízio · ${prescription.exercises.length} itens</span>
        </div>

        <div class="space-y-3.5">
          ${prescription.exercises.map((ex, idx) => renderExerciseStationCard(ex, idx, workoutDraft)).join('')}
        </div>
      </div>

      <!-- Cartas Fase 2 -->
      ${phase.number >= 2 ? `
        <div class="card-athletic p-4 sm:p-5 space-y-3">
          <div>
            <span class="inline-block rounded-lg bg-[#FFD426] text-[#2E1065] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider border border-[#2E1065]">Desbloqueado na Fase ${phase.number}</span>
            <h3 class="text-lg sm:text-xl font-extrabold text-[#1E1038] mt-1">Cartas de Desafio Técnico & Hábitos</h3>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            ${[...TECHNICAL_CHALLENGE_CARDS, ...HABIT_CARDS].map((card) => {
              const checked = (workoutDraft.challengeCards || []).includes(card.id);
              return `
                <button type="button" data-action="toggle-challenge-card" data-card="${escapeHtml(card.id)}"
                  class="tactile-tile touch-target text-left rounded-2xl p-3.5 cursor-pointer ${checked ? 'tactile-tile-active bg-[#FFD426] text-[#2E1065]' : 'bg-[#F8F7FC] text-[#1E1038]'}">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-sm font-extrabold">${escapeHtml(card.title)}</span>
                    <span class="text-xs font-extrabold px-2 py-0.5 rounded-full shrink-0 ${checked ? 'bg-[#2E1065] text-[#FFD426]' : 'bg-[#EDE9FE] text-[#4C1D95]'}">${checked ? '✓ Cumprida' : 'Marcar'}</span>
                  </div>
                  <p class="text-xs mt-1.5 ${checked ? 'text-[#2E1065] font-medium' : 'text-[#4C3F6B]'}">${escapeHtml(card.description)}</p>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <!-- Fase 3: Desafio do Treinador -->
      ${phase.number === 3 ? `
        <div class="card-athletic p-4 sm:p-5 space-y-3">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span class="inline-block rounded-lg bg-[#4C1D95] text-[#FFD426] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">Fase 3 · Autonomia em Campo</span>
              <h3 class="text-lg sm:text-xl font-extrabold text-[#1E1038] mt-1">Desafio do Treinador</h3>
              <p class="text-xs text-[#4C3F6B] mt-0.5">Monte uma sessão equilibrada cobrindo Inferiores, Empurrar, Puxar e Core.</p>
            </div>
            ${existingChallenge ? `
              <span class="text-xs font-extrabold px-3 py-1 rounded-full border-2 border-[#2E1065] ${existingChallenge.approved ? 'bg-[#D1FAE5] text-[#047857]' : 'bg-[#FFD426] text-[#2E1065]'}">
                ${existingChallenge.approved ? '✓ Aprovado pelo Professor' : 'Aguardando validação'}
              </span>
            ` : ''}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            ${TRAINER_EXERCISE_CARDS.map((card) => {
              const selected = selectedDeck.includes(card.id);
              return `
                <button type="button" data-action="toggle-trainer-card" data-card="${escapeHtml(card.id)}"
                  class="tactile-tile touch-target text-left rounded-2xl px-3.5 py-2.5 text-sm cursor-pointer ${selected ? 'tactile-tile-active bg-[#4C1D95] text-white' : 'bg-[#F8F7FC] text-[#1E1038]'}">
                  <div class="font-extrabold">${escapeHtml(card.name)}</div>
                  <div class="text-[11px] uppercase tracking-wide font-bold ${selected ? 'text-[#FFD426]' : 'text-[#6B5E8A]'}">${escapeHtml(card.pattern)}</div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="rounded-2xl border-2 p-3 text-xs font-bold ${deckValidation.valid ? 'border-[#047857] bg-[#D1FAE5] text-[#065F46]' : 'border-[#DDD6FE] bg-[#F5F3FF] text-[#4C1D95]'}">
            ${deckValidation.valid
              ? `✓ Sessão equilibrada pronta (${deckValidation.selectedCount} cartas cobrindo todos os padrões).`
              : `Falta cobrir: ${escapeHtml(deckValidation.missing.join(', '))}.`}
          </div>

          <button type="button" data-action="submit-trainer-challenge" ${deckValidation.valid ? '' : 'disabled'}
            class="btn-kinetic-purple w-full px-4 text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed">
            Enviar Desafio do Treinador para Validação
          </button>
        </div>
      ` : ''}

      <!-- Seletor de PSE (1 a 10) tátil + Salvar Sessão -->
      <div class="card-athletic p-4 sm:p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-lg sm:text-xl font-extrabold text-[#1E1038]">Escala de Esforço (PSE 1–10)</h3>
            <p class="text-xs text-[#4C3F6B]">Toque no número que representa seu esforço nesta sessão.</p>
          </div>
          <span class="text-xs font-extrabold px-3 py-1 rounded-full border-2 ${pseBadgeClass}">
            ${escapeHtml(pseEval.label)}
          </span>
        </div>

        <div class="grid grid-cols-5 sm:grid-cols-10 gap-2">
          ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((val) => {
            const active = pse === val;
            const activeStyle = val >= 9
              ? 'bg-[#B91C1C] text-white border-[#2E1065] shadow-[0_3px_0_#2E1065]'
              : 'bg-[#FFD426] text-[#2E1065] border-[#2E1065] shadow-[0_3px_0_#2E1065]';
            return `
              <button type="button" data-action="set-pse" data-pse="${val}"
                class="tactile-tile touch-target w-full rounded-xl font-mono-num text-base font-extrabold cursor-pointer ${active ? activeStyle : 'bg-[#F8F7FC] text-[#1E1038] hover:bg-[#EDE9FE]'}">
                ${val}
              </button>
            `;
          }).join('')}
        </div>

        <div>
          <label for="workout-notes" class="block text-xs font-extrabold uppercase text-[#4C1D95] mb-1">Como você se sentiu hoje?</label>
          <input id="workout-notes" type="text" value="${escapeHtml(workoutDraft.notes || '')}"
            placeholder="Ex.: Boa técnica no agachamento, ritmo confortável."
            class="w-full touch-target rounded-xl border-2 border-[#2E1065] px-3 text-sm bg-white" />
        </div>

        <button type="button" data-action="save-workout-session" class="btn-kinetic-yellow w-full px-5 text-base cursor-pointer">
          ${icon('check', 'w-5 h-5')}
          <span>Concluir e Registrar Sessão</span>
        </button>
      </div>
    </section>
  `;
}

function renderLoadStepper({ exId, slot = 'main', loadValue, label }) {
  const safeVal = Number(loadValue || 0);
  return `
    <div class="flex items-center justify-between gap-2 rounded-xl border-2 border-[#2E1065] bg-white p-1">
      <button type="button" data-action="adjust-load" data-ex="${escapeHtml(exId)}" data-slot="${escapeHtml(slot)}" data-delta="-2"
        class="touch-target w-11 rounded-lg font-extrabold text-lg text-[#2E1065] hover:bg-[#EDE9FE] active:bg-[#FFD426] cursor-pointer shrink-0"
        aria-label="Diminuir carga de ${escapeHtml(label)}">−</button>
      <div class="flex items-center justify-center gap-1 min-w-0 flex-1">
        <input type="number" min="0" max="500" step="1"
          data-action="set-load-input" data-ex="${escapeHtml(exId)}" data-slot="${escapeHtml(slot)}"
          value="${safeVal}" aria-label="Carga em kg para ${escapeHtml(label)}"
          class="w-16 text-center font-mono-num text-sm font-extrabold text-[#1E1038] bg-[#F8F7FC] border border-[#DDD6FE] rounded-lg py-1.5" />
        <span class="text-xs font-extrabold text-[#4C3F6B]">kg</span>
      </div>
      <button type="button" data-action="adjust-load" data-ex="${escapeHtml(exId)}" data-slot="${escapeHtml(slot)}" data-delta="2"
        class="touch-target w-11 rounded-lg font-extrabold text-lg text-[#2E1065] hover:bg-[#EDE9FE] active:bg-[#FFD426] cursor-pointer shrink-0"
        aria-label="Aumentar carga de ${escapeHtml(label)}">+</button>
    </div>
  `;
}

function renderExerciseStationCard(ex, idx, workoutDraft) {
  const mainLoad = workoutDraft.loads?.[ex.id] ?? ex.defaultLoad ?? 0;
  const partnerLoad = workoutDraft.loads?.[`${ex.id}__partner`] ?? ex.partnerLoad ?? 0;
  const done = Boolean(workoutDraft.completedExercises?.[ex.id]);

  if (ex.isBiset) {
    return `
      <div class="biset-card p-3.5 sm:p-4 space-y-3 ${done ? 'bg-[#FEF9C3]/70' : 'bg-white'}">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-mono-num text-xs font-extrabold border-2 border-[#2E1065] ${done ? 'bg-[#FFD426] text-[#2E1065]' : 'bg-[#4C1D95] text-white'}">
              ${String(idx + 1).padStart(2, '0')}
            </span>
            <span class="inline-flex items-center gap-1 rounded-full bg-[#FFD426] text-[#2E1065] border border-[#2E1065] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
              ${icon('bolt', 'w-3 h-3')}
              <span>BI-SET · A + B sem pausa</span>
            </span>
          </div>
          <span class="font-mono-num text-xs font-extrabold text-[#4C1D95]">${ex.sets} séries combinadas</span>
        </div>

        <!-- Exercício A -->
        <div class="rounded-xl border-2 border-[#DDD6FE] bg-[#F8F7FC] p-3 space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <span class="text-[10px] font-extrabold uppercase tracking-wider text-[#4C1D95]">Exercício A</span>
              <div class="text-sm font-extrabold text-[#1E1038] leading-snug">${escapeHtml(ex.name)}</div>
            </div>
            <span class="font-mono-num text-xs font-extrabold text-[#2E1065] bg-white border border-[#DDD6FE] px-2 py-0.5 rounded-lg shrink-0">${escapeHtml(ex.reps)}</span>
          </div>
          ${renderLoadStepper({ exId: ex.id, slot: 'main', loadValue: mainLoad, label: ex.name })}
        </div>

        <div class="biset-connector" aria-hidden="true">
          <span class="relative z-10 px-2.5 py-0.5 rounded-full bg-[#4C1D95] text-[#FFD426] text-[10px] font-extrabold uppercase tracking-wider">
            + sem descanso → B
          </span>
        </div>

        <!-- Exercício B -->
        <div class="rounded-xl border-2 border-[#DDD6FE] bg-[#F8F7FC] p-3 space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <span class="text-[10px] font-extrabold uppercase tracking-wider text-[#4C1D95]">Exercício B</span>
              <div class="text-sm font-extrabold text-[#1E1038] leading-snug">${escapeHtml(ex.partnerName || 'Exercício conjugado')}</div>
            </div>
            <span class="font-mono-num text-xs font-extrabold text-[#2E1065] bg-white border border-[#DDD6FE] px-2 py-0.5 rounded-lg shrink-0">${escapeHtml(ex.partnerReps || ex.reps)}</span>
          </div>
          ${renderLoadStepper({ exId: ex.id, slot: 'partner', loadValue: partnerLoad, label: ex.partnerName || 'Bi-set B' })}
        </div>

        <button type="button" data-action="toggle-ex-done" data-ex="${escapeHtml(ex.id)}"
          class="${done ? 'btn-kinetic-emerald' : 'btn-kinetic-purple'} w-full px-4 text-xs sm:text-sm cursor-pointer">
          ${done ? `${icon('check', 'w-4 h-4')}<span>Bi-set Concluído</span>` : 'Marcar Bi-set como Concluído'}
        </button>
      </div>
    `;
  }

  return `
    <div class="rounded-2xl border-2 p-3.5 sm:p-4 space-y-3 transition ${done ? 'border-[#2E1065] bg-[#FEF9C3]/70' : 'border-[#DDD6FE] bg-[#F8F7FC]'}">
      <div class="flex items-start gap-3">
        <span class="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-mono-num text-xs font-extrabold border-2 border-[#2E1065] ${done ? 'bg-[#FFD426] text-[#2E1065]' : 'bg-[#4C1D95] text-white'}">
          ${String(idx + 1).padStart(2, '0')}
        </span>
        <div class="min-w-0 flex-1">
          <div class="text-sm font-extrabold text-[#1E1038] leading-snug">${escapeHtml(ex.name)}</div>
          <div class="text-xs text-[#4C3F6B] mt-0.5 font-mono-num font-bold">${ex.sets} séries × ${escapeHtml(ex.reps)}</div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5 items-stretch">
        ${renderLoadStepper({ exId: ex.id, slot: 'main', loadValue: mainLoad, label: ex.name })}
        <button type="button" data-action="toggle-ex-done" data-ex="${escapeHtml(ex.id)}"
          class="${done ? 'btn-kinetic-emerald' : 'btn-kinetic-white'} w-full sm:w-auto px-4 text-xs sm:text-sm cursor-pointer">
          ${done ? `${icon('check', 'w-4 h-4')}<span>Feito</span>` : 'Marcar Feito'}
        </button>
      </div>
    </div>
  `;
}

function renderLightningCardBox(card, cardFeedback) {
  return `
    <div class="lightning-deck p-4 mt-2">
      <div class="flex items-center justify-between gap-2">
        <span class="inline-flex items-center gap-1 rounded-lg bg-[#4C1D95] text-[#FFD426] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
          ${icon('bolt', 'w-3 h-3')}
          <span>Carta Relâmpago · ${escapeHtml(card.topic)}</span>
        </span>
        <span class="font-mono-num text-[11px] font-bold text-[#6B5E8A]">${escapeHtml(card.id)}</span>
      </div>
      <p class="text-sm sm:text-base font-extrabold text-[#1E1038] mt-2.5">“${escapeHtml(card.statement)}”</p>

      ${!cardFeedback ? `
        <div class="grid grid-cols-2 gap-2.5 mt-3.5">
          <button type="button" data-action="answer-lightning" data-card-id="${escapeHtml(card.id)}" data-choice="mito"
            class="btn-kinetic-white px-4 text-sm cursor-pointer">
            É Mito
          </button>
          <button type="button" data-action="answer-lightning" data-card-id="${escapeHtml(card.id)}" data-choice="verdade"
            class="btn-kinetic-yellow px-4 text-sm cursor-pointer">
            É Verdade
          </button>
        </div>
      ` : `
        <div class="mt-3 rounded-xl border-2 p-3 text-sm ${cardFeedback.correct ? 'border-[#047857] bg-[#D1FAE5] text-[#065F46]' : 'border-[#2E1065] bg-[#FEF9C3] text-[#2E1065]'}">
          <div class="font-extrabold flex items-center gap-1.5">
            ${icon(cardFeedback.correct ? 'check' : 'bolt', 'w-4 h-4')}
            <span>${cardFeedback.correct ? 'Resposta certa!' : 'Vale revisar:'}</span>
          </div>
          <p class="mt-1 text-xs sm:text-sm font-medium">${escapeHtml(card.explanation)}</p>
        </div>
      `}
    </div>
  `;
}
