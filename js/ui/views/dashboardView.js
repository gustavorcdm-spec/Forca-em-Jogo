import { MOTOR_PATTERNS, RECOVERY_ROUTINE } from '../../domain/constants.js';
import {
  canAccessWorkout,
  canUseRecoveryCard,
  currentYearMonth,
  formatTurmaLabel,
  getPhaseForWeek,
  getTurmaSchedule,
  motorMasteryProgress,
  projectTeamCooperativeView,
} from '../../domain/rules.js';
import { escapeHtml, icon } from '../utils.js';

export function renderDashboardView({ state, student, showRecoveryModal = false }) {
  const phase = getPhaseForWeek(student.currentWeek || state.currentWeek || 1);
  const access = canAccessWorkout(student);
  const motor = motorMasteryProgress(student.motorMastery);
  const teamView = projectTeamCooperativeView(state, student.teamId);
  const yearMonth = state.currentYearMonth || currentYearMonth();
  const recoveryCheck = canUseRecoveryCard(state.recoveries, student.id, yearMonth);

  const studentSessions = state.sessions.filter((s) => s.studentId === student.id);
  const monthSessions = studentSessions.filter((s) => String(s.date || '').startsWith(yearMonth)).length;
  const studentRecoveries = state.recoveries.filter(
    (r) => r.studentId === student.id && r.yearMonth === yearMonth
  ).length;
  const totalMonthPresence = monthSessions + studentRecoveries;

  const lightning = state.lightningResponses.filter((r) => r.studentId === student.id);
  const lightningHits = lightning.filter((r) => r.correct).length;

  return `
    <section class="max-w-3xl mx-auto w-full px-4 py-5 pb-8 space-y-5 animate-enter">
      <!-- Hero Banner Roxo + Amarelo -->
      <div class="card-hero-purple p-5 sm:p-6">
        <div class="relative z-10">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span class="inline-flex items-center gap-1.5 rounded-full bg-[#FFD426] text-[#2E1065] px-3 py-1 text-xs font-extrabold uppercase tracking-wider border border-[#2E1065]">
                ${icon('flame', 'w-3.5 h-3.5')}
                <span>${escapeHtml(formatTurmaLabel(student.turma))} · Semana ${student.currentWeek || 1}/12</span>
              </span>
              <h2 class="text-2xl sm:text-3xl font-extrabold text-white mt-3">
                Olá, ${escapeHtml(student.name.split(' ')[0])}!
              </h2>
              <p class="text-sm text-[#EDE9FE] mt-1">
                ${escapeHtml(phase.name)} · <strong class="text-[#FFD426]">${escapeHtml(phase.prescription)}</strong> (PSE ${phase.pseMin}–${phase.pseMax})
              </p>
              <p class="text-xs text-[#DDD6FE] mt-0.5 font-medium">
                Academia Bluefit Ceilândia · ${escapeHtml(getTurmaSchedule(student.turma))}
              </p>
            </div>
            <div class="flex flex-col items-end gap-1.5">
              <span class="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold border-2 border-[#2E1065] ${motor.hasSeloBaseSegura ? 'bg-[#FFD426] text-[#2E1065]' : 'bg-white text-[#2E1065]'}">
                ${icon('award', 'w-4 h-4')}
                <span>${motor.hasSeloBaseSegura ? 'Selo Base Segura' : `Motor ${motor.validatedCount}/${motor.total}`}</span>
              </span>
              <span class="text-xs text-[#FFD426] font-mono-num font-bold">${totalMonthPresence}/8 treinos no mês</span>
            </div>
          </div>

          ${!access.allowed ? `
            <div class="mt-4 rounded-2xl border-2 border-[#2E1065] bg-[#FEE2E2] p-4 text-[#7F1D1D]">
              <div class="flex items-center gap-2 font-extrabold text-sm text-[#991B1B]">
                ${icon('lock', 'w-4 h-4')}
                <span>Bloqueio Preventivo de Segurança (PAR-Q)</span>
              </div>
              <p class="text-sm mt-1 font-medium">${escapeHtml(access.reason)}</p>
              <button type="button" data-action="navigate" data-route="screening"
                class="btn-kinetic-white mt-3 px-4 text-sm cursor-pointer">
                Abrir Triagem & Avaliações
              </button>
            </div>
          ` : `
            <div class="mt-5 flex flex-wrap gap-3">
              <button type="button" data-action="navigate" data-route="workout"
                class="btn-kinetic-yellow px-5 text-sm sm:text-base flex-1 sm:flex-none cursor-pointer">
                ${icon('dumbbell', 'w-5 h-5')}
                <span>Iniciar Sessão de Treino</span>
              </button>
              <button type="button" data-action="navigate" data-route="screening"
                class="btn-kinetic-white px-4 text-sm cursor-pointer">
                ${icon('shield', 'w-4 h-4')}
                <span>Avaliações (IPAQ / PACES)</span>
              </button>
            </div>
          `}
        </div>
      </div>

      <!-- Campanha Cooperativa da Equipe (TAD + LGPD estrita) -->
      ${teamView ? `
        <div class="card-athletic p-5">
          <div class="flex items-start justify-between gap-3">
            <div>
              <span class="inline-block rounded-lg bg-[#EDE9FE] text-[#4C1D95] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">1 · Pertencimento · Meta Cooperativa em Trio</span>
              <h3 class="text-xl font-extrabold text-[#1E1038] mt-1">Trio ${escapeHtml(teamView.teamName)}</h3>
              <p class="text-xs text-[#4C3F6B] mt-0.5">Meta semanal do trio: <strong>${teamView.weeklyGoal} a ${teamView.weeklyGoalMax} sessões/semana</strong> (${teamView.memberCount} integrantes × 2–3 sessões) · Meta individual: &gt; 7 sessões/mês. Sem ranking punitivo por carga.</p>
            </div>
            <div class="text-right font-mono-num bg-[#2E1065] text-[#FFD426] px-3 py-1.5 rounded-xl border border-[#2E1065]">
              <div class="text-xl font-extrabold leading-none">${teamView.monthlyProgressPct}%</div>
              <div class="text-[11px] text-[#EDE9FE] mt-0.5">${teamView.monthlyActions}/${teamView.monthlyGoal} mês</div>
            </div>
          </div>

          <div class="mt-4 w-full h-4 rounded-full bg-[#EDE9FE] border-2 border-[#2E1065] overflow-hidden p-0.5" aria-label="Progresso mensal da equipe">
            <div class="h-full bg-[#FFD426] rounded-full transition-all duration-300" style="width: ${teamView.monthlyProgressPct}%"></div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
            ${teamView.members.map((m) => `
              <div class="rounded-2xl border-2 px-3 py-2.5 ${m.hasSeloBaseSegura ? 'border-[#2E1065] bg-[#FEF9C3]' : 'border-[#DDD6FE] bg-[#F8F7FC]'}">
                <div class="text-sm font-extrabold text-[#1E1038] truncate">${escapeHtml(m.firstName)}</div>
                <div class="text-[11px] mt-0.5 font-bold flex items-center gap-1 ${m.hasSeloBaseSegura ? 'text-[#4C1D95]' : 'text-[#6B5E8A]'}">
                  ${m.hasSeloBaseSegura ? `${icon('award', 'w-3.5 h-3.5')}<span>Base Segura</span>` : '<span>Em jornada</span>'}
                </div>
              </div>
            `).join('')}
          </div>
          <p class="text-[11px] text-[#6B5E8A] mt-3 font-medium">
            Privacidade LGPD ativa: colegas visualizam apenas constância coletiva e selos conquistados. Cargas, PAR-Q e avaliações físicas são privados.
          </p>
        </div>
      ` : ''}

      <!-- Selo Base Segura (5 Padrões Motores) -->
      <div class="card-athletic p-5">
        <div class="flex items-start justify-between gap-3">
          <div>
            <span class="inline-block rounded-lg bg-[#FFD426] text-[#2E1065] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">2 · Competência · Domínio Motor</span>
            <h3 class="text-xl font-extrabold text-[#1E1038] mt-1">Passaporte Base Segura (5 Padrões)</h3>
            <p class="text-xs text-[#4C3F6B] mt-0.5">Carimbos validados presencialmente pelo coordenador ou Monitores Voluntários supervisionados.</p>
          </div>
          <span class="font-mono-num text-sm font-extrabold text-white bg-[#4C1D95] px-3 py-1.5 rounded-xl border-2 border-[#2E1065]">
            ${motor.validatedCount}/${motor.total}
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
          ${MOTOR_PATTERNS.map((pattern) => {
            const done = Boolean(student.motorMastery?.[pattern.id]);
            return `
              <div class="rounded-2xl border-2 p-3.5 transition ${done ? 'border-[#2E1065] bg-[#F5F3FF]' : 'border-[#DDD6FE] bg-white'}">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-sm font-extrabold text-[#1E1038]">${escapeHtml(pattern.name)}</span>
                  <span class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${done ? 'bg-[#FFD426] text-[#2E1065] border border-[#2E1065]' : 'bg-[#EDE9FE] text-[#6B5E8A]'}">
                    ${done ? `${icon('check', 'w-3 h-3')}<span>Validado</span>` : 'Em prática'}
                  </span>
                </div>
                <p class="text-xs text-[#4C3F6B] mt-1.5">${escapeHtml(pattern.cue)}</p>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Bento inferior: Carta de Recuperação (Amarelo Solar) + Cartas Relâmpago (Roxo) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="card-yellow-highlight p-5 flex flex-col justify-between">
          <div>
            <span class="inline-block rounded-lg bg-[#2E1065] text-[#FFD426] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">3 · Prevenção de Lapso</span>
            <h3 class="text-xl font-extrabold text-[#2E1065] mt-1.5">Carta de Recuperação</h3>
            <p class="text-xs font-medium text-[#4C1D95] mt-1">${escapeHtml(RECOVERY_ROUTINE.subtitle)}</p>
          </div>
          <div class="mt-4">
            ${recoveryCheck.allowed ? `
              <button type="button" data-action="open-recovery-modal" class="btn-kinetic-purple w-full px-4 text-sm cursor-pointer">
                ${icon('clock', 'w-4 h-4')}
                <span>Ativar Rotina (15 min)</span>
              </button>
            ` : `
              <div class="rounded-xl bg-white border-2 border-[#2E1065] px-3 py-2.5 text-xs font-extrabold text-[#2E1065]">
                ✓ Carta deste mês já utilizada. Nova carta no próximo mês.
              </div>
            `}
          </div>
        </div>

        <div class="card-athletic p-5 flex flex-col justify-between bg-white">
          <div>
            <span class="inline-block rounded-lg bg-[#EDE9FE] text-[#4C1D95] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">4 · Letramento em Saúde</span>
            <h3 class="text-xl font-extrabold text-[#1E1038] mt-1.5">Cartas Relâmpago</h3>
            <p class="text-xs text-[#4C3F6B] mt-1">Mito ou Verdade durante o descanso entre séries.</p>
          </div>
          <div class="mt-4 flex items-center justify-between rounded-2xl bg-[#4C1D95] text-white px-4 py-3 border-2 border-[#2E1065]">
            <div class="flex items-center gap-2">
              <span class="text-[#FFD426]">${icon('bolt', 'w-6 h-6')}</span>
              <span class="font-mono-num text-2xl font-extrabold">${lightningHits}/${lightning.length}</span>
            </div>
            <span class="text-xs font-bold text-[#EDE9FE]">acertos</span>
          </div>
        </div>
      </div>

      ${showRecoveryModal ? renderRecoveryModal() : ''}
    </section>
  `;
}

function renderRecoveryModal() {
  return `
    <div class="fixed inset-0 z-40 bg-[#2E1065]/75 flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-labelledby="recovery-title">
      <div class="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border-2 border-[#2E1065] p-5 sm:p-6 max-h-[90vh] overflow-y-auto animate-enter shadow-[0_8px_0_#FFD426]">
        <div class="flex items-start justify-between gap-3">
          <div>
            <span class="inline-block rounded-lg bg-[#FFD426] text-[#2E1065] px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider">1x por mês</span>
            <h3 id="recovery-title" class="text-xl font-extrabold text-[#1E1038] mt-1">${escapeHtml(RECOVERY_ROUTINE.title)}</h3>
          </div>
          <button type="button" data-action="close-recovery-modal" class="touch-target rounded-xl border-2 border-[#2E1065] px-3 text-[#2E1065] hover:bg-[#EDE9FE] font-extrabold cursor-pointer" aria-label="Fechar">✕</button>
        </div>

        <div class="space-y-2.5 mt-4">
          ${RECOVERY_ROUTINE.steps.map((step, index) => `
            <label class="tactile-tile flex items-start gap-3 rounded-2xl p-3.5 cursor-pointer bg-[#F8F7FC] hover:bg-[#EDE9FE]/50">
              <input type="checkbox" class="recovery-step-check mt-1 w-5 h-5 accent-[#4C1D95]" value="${escapeHtml(step.id)}" />
              <div class="text-sm">
                <div class="font-extrabold text-[#1E1038]">${index + 1}. ${escapeHtml(step.title)} <span class="font-mono-num text-xs text-[#4C1D95] bg-[#FFD426] px-1.5 py-0.5 rounded">${escapeHtml(step.duration)}</span></div>
                <div class="text-xs text-[#4C3F6B] mt-1">${escapeHtml(step.detail)}</div>
              </div>
            </label>
          `).join('')}
        </div>

        <div class="flex flex-col sm:flex-row gap-2.5 mt-5">
          <button type="button" data-action="confirm-recovery-card" class="btn-kinetic-yellow flex-1 px-4 text-sm cursor-pointer">
            ${icon('check', 'w-4 h-4')}
            <span>Concluir Rotina e Compensar Falta</span>
          </button>
          <button type="button" data-action="close-recovery-modal" class="btn-kinetic-white px-4 text-sm cursor-pointer">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  `;
}
