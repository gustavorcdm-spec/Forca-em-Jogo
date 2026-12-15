import { APP_CONFIG } from './config.js';
import { createSyncEngine } from './data/syncEngine.js';
import { readJson, removeStored, writeJson } from './data/storage.js';
import { LIGHTNING_CARDS, PARQ_QUESTIONS, PACES_ITEMS } from './domain/constants.js';
import { authenticateUser, currentYearMonth, validateTrainerChallengeDeck } from './domain/rules.js';
import { escapeHtml, formatSecondsClock, icon, parseUrlParams, showToast, triggerHaptic } from './ui/utils.js';
import { renderAuthView } from './ui/views/authView.js';
import { renderDashboardView } from './ui/views/dashboardView.js';
import { renderScreeningView } from './ui/views/screeningView.js';
import { renderWorkoutView, TIMER_RING_CIRCUMFERENCE } from './ui/views/workoutView.js';
import { renderTeacherView } from './ui/views/teacherView.js';
import { renderReportView } from './ui/views/reportView.js';

const syncEngine = createSyncEngine();
const urlParams = parseUrlParams(typeof window !== 'undefined' ? window.location.search : '');

const ui = {
  session: readJson(APP_CONFIG.STORAGE_KEYS.SESSION, null),
  route: 'dashboard',
  authTab: 'student',
  screeningSubTab: 'parq',
  ipaqMoment: 'ipaqInitial',
  pacesMoment: 'initial',
  teacherSubTab: 'alerts',
  turmaFilter: 'ALL',
  selectedStudentId: 'ALN-02',
  selectedPrescriptionId: 'PRESC-FASE-2',
  creatingNewStudent: false,
  showSafetyProtocol: false,
  showRecoveryModal: false,
  workoutDraft: {
    checkedIn: Boolean(urlParams.checkin),
    pse: 6,
    loads: {},
    completedExercises: {},
    challengeCards: [],
    trainerDeckIds: [],
    notes: '',
  },
  timer: {
    running: false,
    duration: APP_CONFIG.DEFAULT_REST_SECONDS,
    remaining: APP_CONFIG.DEFAULT_REST_SECONDS,
    intervalId: null,
  },
  cardIndex: 0,
  cardFeedback: null,
};

if (ui.session?.role === 'teacher') {
  ui.route = 'teacher';
} else if (ui.session?.role === 'student' && urlParams.checkin) {
  ui.route = 'workout';
}

function getActiveStudent(state) {
  if (!ui.session || ui.session.role !== 'student') return null;
  return state.students.find((s) => s.id === ui.session.studentId) || null;
}

function renderHeader(syncMeta, queueCount) {
  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine !== false;
  const statusBadge = ui.session
    ? `${syncMeta.status}${queueCount > 0 ? ` (${queueCount})` : ''}`
    : APP_CONFIG.MOCK_MODE
      ? 'Modo Demo · 24 alunos'
      : isOnline
        ? 'Online · Google Sheets'
        : 'Offline';

  return `
    <header class="sticky top-0 z-30 bg-[#4C1D95] text-white border-b-2 border-[#2E1065] no-print">
      <div class="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <div class="flex items-center gap-3 min-w-0">
          <img src="./assets/favicon.svg" alt="Força em Jogo" class="w-9 h-9 rounded-xl border border-[#FFD426] shrink-0" />
          <div class="min-w-0">
            <div class="font-display font-extrabold text-base text-white truncate">Força em Jogo</div>
            <div class="text-[11px] font-semibold text-[#FFD426] truncate">${escapeHtml(statusBadge)}</div>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          ${queueCount > 0 && !APP_CONFIG.MOCK_MODE ? `
            <button type="button" data-action="sync-now" class="btn-kinetic-yellow px-3 min-h-[38px] text-xs cursor-pointer">
              ${icon('refresh', 'w-3.5 h-3.5')}
              <span>Sync (${queueCount})</span>
            </button>
          ` : ''}
          ${ui.session ? `
            <button type="button" data-action="logout" class="btn-kinetic-white px-3 min-h-[38px] text-xs cursor-pointer">
              ${icon('logout', 'w-3.5 h-3.5')}
              <span>Sair</span>
            </button>
          ` : ''}
        </div>
      </div>
    </header>
  `;
}

function renderBottomNav() {
  if (!ui.session) return '';
  const items =
    ui.session.role === 'teacher'
      ? [
          { route: 'teacher', label: 'Painel', iconName: 'shield' },
          { route: 'report', label: 'Relatórios', iconName: 'chart' },
          { route: 'reset-demo', label: 'Reset Demo', iconName: 'refresh' },
        ]
      : [
          { route: 'dashboard', label: 'Início', iconName: 'home' },
          { route: 'workout', label: 'Treino', iconName: 'dumbbell' },
          { route: 'screening', label: 'Triagem', iconName: 'shield' },
          { route: 'report', label: 'Evolução', iconName: 'chart' },
        ];

  return `
    <nav aria-label="Navegação principal" class="fixed bottom-0 left-0 right-0 z-30 bottom-dock no-print">
      <div class="max-w-3xl mx-auto px-2 py-2 grid ${items.length === 3 ? 'grid-cols-3' : 'grid-cols-4'} gap-1.5">
        ${items.map((item) => {
          const active = ui.route === item.route;
          const action = item.route === 'reset-demo' ? 'reset-demo' : 'navigate';
          return `
            <button type="button" data-action="${action}" data-route="${item.route}"
              class="tactile-tile touch-target rounded-2xl flex flex-col items-center justify-center gap-0.5 py-1.5 text-[11px] font-extrabold cursor-pointer ${active ? 'bg-[#FFD426] text-[#2E1065] border-[#2E1065] shadow-[0_3px_0_#2E1065]' : 'bg-transparent border-transparent text-[#4C1D95] hover:bg-[#EDE9FE]'}">
              ${icon(item.iconName, 'w-4 h-4')}
              <span>${escapeHtml(item.label)}</span>
            </button>
          `;
        }).join('')}
      </div>
    </nav>
  `;
}

function renderFloatingTimerPill() {
  if (!ui.timer.running || ui.route === 'workout' || !ui.session || ui.session.role !== 'student') {
    return '';
  }
  return `
    <button id="floating-timer-pill" type="button" data-action="navigate" data-route="workout"
      class="btn-kinetic-yellow fixed right-4 z-30 rounded-full px-3.5 py-2 min-h-[40px] font-mono-num text-xs sm:text-sm cursor-pointer no-print" style="top: 4.5rem;">
      ${icon('clock', 'w-4 h-4')}
      <span id="floating-timer-text">Descanso ${formatSecondsClock(ui.timer.remaining)}</span>
    </button>
  `;
}

function updateTimerDom() {
  if (typeof document === 'undefined') return;
  const display = document.getElementById('timer-display');
  if (display) display.textContent = formatSecondsClock(ui.timer.remaining);

  const ring = document.getElementById('timer-ring-progress');
  if (ring) {
    const ratio = ui.timer.duration > 0 ? Math.max(0, Math.min(1, ui.timer.remaining / ui.timer.duration)) : 1;
    ring.setAttribute('stroke-dashoffset', (TIMER_RING_CIRCUMFERENCE * (1 - ratio)).toFixed(2));
  }

  const pillText = document.getElementById('floating-timer-text');
  if (pillText) pillText.textContent = `Descanso ${formatSecondsClock(ui.timer.remaining)}`;
}

function readPrescriptionForm(form, existing) {
  const fd = new FormData(form);
  const title = String(fd.get('title') || existing.title).trim();
  const exercises = existing.exercises.map((ex, idx) => {
    const isBiset = fd.get(`ex_${idx}_isBiset`) === 'on';
    return {
      ...ex,
      name: String(fd.get(`ex_${idx}_name`) || ex.name).trim(),
      pattern: String(fd.get(`ex_${idx}_pattern`) || ex.pattern),
      sets: Math.max(1, Number(fd.get(`ex_${idx}_sets`) || ex.sets || 3)),
      reps: String(fd.get(`ex_${idx}_reps`) || ex.reps).trim(),
      defaultLoad: Math.max(0, Number(fd.get(`ex_${idx}_defaultLoad`) ?? ex.defaultLoad ?? 0)),
      isBiset,
      partnerName: isBiset ? String(fd.get(`ex_${idx}_partnerName`) || ex.partnerName || '').trim() : '',
      partnerReps: isBiset ? String(fd.get(`ex_${idx}_partnerReps`) || ex.partnerReps || ex.reps).trim() : '',
      partnerLoad: isBiset ? Math.max(0, Number(fd.get(`ex_${idx}_partnerLoad`) ?? ex.partnerLoad ?? 0)) : 0,
    };
  });
  return { ...existing, title, exercises };
}

function renderFooter() {
  return `
    <footer class="bg-[#2E1065] text-white border-t-4 border-[#FFD426] no-print ${ui.session ? 'pb-28' : 'pb-8'} pt-7 px-4 mt-4">
      <div class="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1.5">
          <span class="inline-flex items-center gap-1.5 rounded-full bg-[#FFD426] text-[#2E1065] px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
            PCC II · IESB · Contrapartida (sem custo)
          </span>
          <p class="text-sm sm:text-base font-bold text-white leading-snug">
            Desenvolvido por <span class="text-[#FFD426] font-extrabold">${escapeHtml(APP_CONFIG.AUTHOR)}</span>
            <span class="block sm:inline text-xs font-medium text-[#DDD6FE] sm:ml-1.5">${escapeHtml(APP_CONFIG.INSTITUTION)}</span>
          </p>
          <p class="text-xs text-[#EDE9FE] font-medium">
            ${escapeHtml(APP_CONFIG.LOCATION_SHORT)} · Ciclo Março a Junho de 2027 · ${escapeHtml(APP_CONFIG.FOOTER_DISCLAIMER)}
          </p>
        </div>

        <div class="flex flex-col sm:items-end gap-1.5 text-xs shrink-0">
          <span class="font-mono-num font-bold text-[#FFD426]">© 2027 ${escapeHtml(APP_CONFIG.APP_NAME)}</span>
          <a href="${escapeHtml(APP_CONFIG.GITHUB_URL)}" target="_blank" rel="noopener noreferrer"
            class="inline-flex items-center gap-1.5 text-[#EDE9FE] hover:text-[#FFD426] font-bold underline decoration-[#FFD426]/60 underline-offset-4 transition">
            <span>Repositório GitHub</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </footer>
  `;
}

function render() {
  const root = document.getElementById('app');
  if (!root) return;

  const { state, queueCount, syncMeta } = syncEngine.getSnapshot();
  const student = getActiveStudent(state);

  if (ui.session?.role === 'student' && !student) {
    ui.session = null;
    removeStored(APP_CONFIG.STORAGE_KEYS.SESSION);
  }

  let bodyHtml = '';
  if (!ui.session) {
    bodyHtml = renderAuthView({
      urlParams,
      demoMode: true,
      authTab: ui.authTab,
    });
  } else if (ui.session.role === 'teacher') {
    bodyHtml =
      ui.route === 'report'
        ? renderReportView({ state, session: ui.session, selectedStudentId: ui.selectedStudentId })
        : renderTeacherView({
            state,
            teacherSubTab: ui.teacherSubTab,
            selectedStudentId: ui.selectedStudentId,
            selectedPrescriptionId: ui.selectedPrescriptionId,
            creatingNewStudent: ui.creatingNewStudent,
            turmaFilter: ui.turmaFilter,
            showSafetyProtocol: ui.showSafetyProtocol,
          });
  } else {
    if (ui.route === 'screening') {
      bodyHtml = renderScreeningView({
        student,
        activeSubTab: ui.screeningSubTab,
        ipaqMoment: ui.ipaqMoment,
        pacesMoment: ui.pacesMoment,
      });
    } else if (ui.route === 'workout') {
      bodyHtml = renderWorkoutView({
        state,
        student,
        workoutDraft: ui.workoutDraft,
        timerState: ui.timer,
        activeCard: LIGHTNING_CARDS[ui.cardIndex % LIGHTNING_CARDS.length],
        cardFeedback: ui.cardFeedback,
        urlParams,
      });
    } else if (ui.route === 'report') {
      bodyHtml = renderReportView({ state, session: ui.session, selectedStudentId: student.id });
    } else {
      bodyHtml = renderDashboardView({
        state,
        student,
        showRecoveryModal: ui.showRecoveryModal,
      });
    }
  }

  root.innerHTML = `
    ${renderHeader(syncMeta, queueCount)}
    <main class="flex-1">${bodyHtml}</main>
    ${renderFooter()}
    ${renderFloatingTimerPill()}
    ${renderBottomNav()}
  `;
}

function startRestTimer(seconds) {
  stopRestTimer(false);
  ui.timer.duration = seconds;
  ui.timer.remaining = seconds;
  ui.timer.running = true;
  ui.cardFeedback = null;
  ui.cardIndex = (ui.cardIndex + 1) % LIGHTNING_CARDS.length;

  ui.timer.intervalId = setInterval(() => {
    if (ui.timer.remaining <= 1) {
      stopRestTimer(false);
      triggerHaptic(30);
      showToast('Intervalo concluído! Hora da próxima série.', 'success');
      render();
      return;
    }
    ui.timer.remaining -= 1;
    updateTimerDom();
  }, 1000);
  render();
}

function stopRestTimer(shouldRender = true) {
  if (ui.timer.intervalId) {
    clearInterval(ui.timer.intervalId);
    ui.timer.intervalId = null;
  }
  ui.timer.running = false;
  if (shouldRender) render();
}

function loginWith(credentials) {
  const { state } = syncEngine.getSnapshot();
  const result = authenticateUser(state, credentials);
  if (!result.ok) {
    showToast(result.error, 'error');
    return;
  }
  triggerHaptic(14);
  ui.session = result.session;
  writeJson(APP_CONFIG.STORAGE_KEYS.SESSION, ui.session);
  ui.route = ui.session.role === 'teacher' ? 'teacher' : urlParams.checkin ? 'workout' : 'dashboard';
  showToast(`Bem-vindo(a), ${ui.session.name.split(' ')[0]}!`, 'success');
  render();
}

function attachListeners() {
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    triggerHaptic(10);

    if (action === 'switch-auth-tab') {
      ui.authTab = button.dataset.tab;
      render();
    } else if (action === 'demo-login') {
      if (button.dataset.role === 'teacher') {
        loginWith({ role: 'teacher', pin: APP_CONFIG.ADMIN_PIN });
      } else {
        loginWith({ role: 'student', code: button.dataset.code, pin: button.dataset.pin });
      }
    } else if (action === 'logout') {
      stopRestTimer(false);
      ui.session = null;
      removeStored(APP_CONFIG.STORAGE_KEYS.SESSION);
      ui.route = 'dashboard';
      render();
    } else if (action === 'navigate') {
      ui.route = button.dataset.route;
      render();
    } else if (action === 'sync-now') {
      const res = await syncEngine.flushQueue();
      showToast(res.remaining === 0 ? 'Sincronizado com o Google Sheets!' : 'Sem conexão no momento; fila preservada.', res.remaining === 0 ? 'success' : 'warning');
    } else if (action === 'reset-demo') {
      syncEngine.resetDemoData();
      showToast('Dados de demonstração restaurados (24 alunos).', 'info');
    } else if (action === 'switch-screening-tab') {
      ui.screeningSubTab = button.dataset.tab;
      render();
    } else if (action === 'switch-paces-moment') {
      ui.pacesMoment = button.dataset.moment;
      render();
    } else if (action === 'open-recovery-modal') {
      ui.showRecoveryModal = true;
      render();
    } else if (action === 'close-recovery-modal') {
      ui.showRecoveryModal = false;
      render();
    } else if (action === 'confirm-recovery-card') {
      const checks = document.querySelectorAll('.recovery-step-check:checked');
      if (checks.length < 4) {
        showToast('Marque os 4 passos da rotina de 15 minutos antes de concluir.', 'warning');
        return;
      }
      const { state } = syncEngine.getSnapshot();
      const student = getActiveStudent(state);
      try {
        await syncEngine.mutate('useRecoveryCard', {
          studentId: student.id,
          yearMonth: state.currentYearMonth || currentYearMonth(),
          week: student.currentWeek || state.currentWeek,
        });
        ui.showRecoveryModal = false;
        showToast('Carta de Recuperação registrada! Falta compensada.', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    } else if (action === 'toggle-checkin') {
      ui.workoutDraft.checkedIn = !ui.workoutDraft.checkedIn;
      render();
    } else if (action === 'start-rest-timer') {
      startRestTimer(Number(button.dataset.seconds) || 75);
    } else if (action === 'stop-rest-timer') {
      stopRestTimer(true);
    } else if (action === 'next-lightning-card') {
      ui.cardFeedback = null;
      ui.cardIndex = (ui.cardIndex + 1) % LIGHTNING_CARDS.length;
      render();
    } else if (action === 'answer-lightning') {
      const card = LIGHTNING_CARDS.find((c) => c.id === button.dataset.cardId);
      const { state } = syncEngine.getSnapshot();
      const student = getActiveStudent(state);
      if (!card || !student) return;
      const correct = card.answer === button.dataset.choice;
      ui.cardFeedback = { correct, choice: button.dataset.choice };
      await syncEngine.mutate('logLightningResponse', {
        studentId: student.id,
        cardId: card.id,
        correct,
        answeredAt: new Date().toISOString(),
      });
    } else if (action === 'adjust-load') {
      const exId = button.dataset.ex;
      const slot = button.dataset.slot || 'main';
      const delta = Number(button.dataset.delta);
      const loadKey = slot === 'partner' ? `${exId}__partner` : exId;
      const { state } = syncEngine.getSnapshot();
      const exDef = state.prescriptions.flatMap((p) => p.exercises).find((e) => e.id === exId);
      const fallback = slot === 'partner' ? (exDef?.partnerLoad ?? 0) : (exDef?.defaultLoad ?? 0);
      const current = ui.workoutDraft.loads[loadKey] ?? fallback;
      ui.workoutDraft.loads[loadKey] = Math.max(0, current + delta);
      render();
    } else if (action === 'toggle-ex-done') {
      const exId = button.dataset.ex;
      ui.workoutDraft.completedExercises[exId] = !ui.workoutDraft.completedExercises[exId];
      render();
    } else if (action === 'set-pse') {
      ui.workoutDraft.pse = Number(button.dataset.pse);
      render();
    } else if (action === 'toggle-challenge-card') {
      const id = button.dataset.card;
      const list = ui.workoutDraft.challengeCards;
      ui.workoutDraft.challengeCards = list.includes(id)
        ? list.filter((item) => item !== id)
        : [...list, id];
      render();
    } else if (action === 'toggle-trainer-card') {
      const id = button.dataset.card;
      const list = ui.workoutDraft.trainerDeckIds;
      ui.workoutDraft.trainerDeckIds = list.includes(id)
        ? list.filter((item) => item !== id)
        : [...list, id];
      render();
    } else if (action === 'submit-trainer-challenge') {
      const { state } = syncEngine.getSnapshot();
      const student = getActiveStudent(state);
      const validation = validateTrainerChallengeDeck(ui.workoutDraft.trainerDeckIds);
      if (!validation.valid) {
        showToast(`Complete o equilíbrio motor: ${validation.missing.join(', ')}`, 'warning');
        return;
      }
      await syncEngine.mutate('saveTrainerChallenge', {
        id: `DES-${student.teamId}`,
        teamId: student.teamId,
        submittedBy: student.id,
        cardIds: [...ui.workoutDraft.trainerDeckIds],
        approved: false,
        submittedAt: new Date().toISOString(),
      });
      showToast('Desafio do Treinador enviado para validação presencial!', 'success');
    } else if (action === 'save-workout-session') {
      const { state } = syncEngine.getSnapshot();
      const student = getActiveStudent(state);
      const activePhasePresc = state.prescriptions.find((p) => p.phaseId === `fase-${Math.min(3, Math.ceil((student.currentWeek || 1) / 4))}`) || state.prescriptions[0];
      const exercisesLog = (activePhasePresc?.exercises || []).map((ex) => ({
        id: ex.id,
        name: ex.name,
        load: ui.workoutDraft.loads[ex.id] ?? ex.defaultLoad ?? 0,
        ...(ex.isBiset ? {
          isBiset: true,
          partnerName: ex.partnerName,
          partnerLoad: ui.workoutDraft.loads[`${ex.id}__partner`] ?? ex.partnerLoad ?? 0,
        } : {}),
      }));
      await syncEngine.mutate('saveSession', {
        studentId: student.id,
        date: new Date().toISOString().slice(0, 10),
        week: student.currentWeek || state.currentWeek,
        pse: Number(ui.workoutDraft.pse || 6),
        checkinMethod: ui.workoutDraft.checkedIn ? 'qr' : 'app',
        challengeCards: [...ui.workoutDraft.challengeCards],
        notes: ui.workoutDraft.notes || 'Sessão concluída no app.',
        exercises: exercisesLog,
      });
      showToast('Sessão salva com sucesso e contabilizada para sua equipe!', 'success');
      ui.route = 'dashboard';
      render();
    } else if (action === 'switch-teacher-tab') {
      ui.teacherSubTab = button.dataset.tab;
      render();
    } else if (action === 'set-turma-filter') {
      ui.turmaFilter = button.dataset.turma;
      render();
    } else if (action === 'toggle-safety-protocol') {
      ui.showSafetyProtocol = !ui.showSafetyProtocol;
      render();
    } else if (action === 'select-prescription') {
      ui.selectedPrescriptionId = button.dataset.prescriptionId;
      render();
    } else if (action === 'add-prescription-exercise') {
      const form = document.getElementById('form-edit-prescription-full');
      const { state } = syncEngine.getSnapshot();
      const existing = state.prescriptions.find((p) => p.id === button.dataset.prescriptionId);
      if (!existing) return;
      const draft = form ? readPrescriptionForm(form, existing) : existing;
      const newEx = {
        id: `EX-${Date.now().toString().slice(-5)}`,
        name: 'Novo Exercício',
        pattern: 'agachar',
        sets: 3,
        reps: '10–12',
        defaultLoad: 10,
        isBiset: false,
        partnerName: '',
        partnerReps: '10–12',
        partnerLoad: 0,
      };
      await syncEngine.mutate('savePrescription', {
        ...draft,
        exercises: [...draft.exercises, newEx],
      });
      showToast('Estação adicionada! Edite os campos e salve.', 'info');
    } else if (action === 'remove-prescription-exercise') {
      const form = document.getElementById('form-edit-prescription-full');
      const { state } = syncEngine.getSnapshot();
      const existing = state.prescriptions.find((p) => p.id === button.dataset.prescriptionId);
      if (!existing) return;
      const draft = form ? readPrescriptionForm(form, existing) : existing;
      await syncEngine.mutate('savePrescription', {
        ...draft,
        exercises: draft.exercises.filter((e) => e.id !== button.dataset.exId),
      });
      showToast('Estação removida da prescrição.', 'info');
    } else if (action === 'new-student-profile') {
      ui.creatingNewStudent = !ui.creatingNewStudent;
      render();
    } else if (action === 'toggle-motor-pattern') {
      await syncEngine.mutate('validateMotorPattern', {
        studentId: button.dataset.studentId,
        patternId: button.dataset.patternId,
        validated: button.dataset.next === '1',
      });
      showToast('Domínio Motor atualizado!', 'success');
    } else if (action === 'approve-trainer-challenge') {
      const { state } = syncEngine.getSnapshot();
      const current = state.trainerChallenges.find((c) => c.id === button.dataset.challengeId);
      if (!current) return;
      await syncEngine.mutate('saveTrainerChallenge', {
        ...current,
        approved: true,
        approvedBy: ui.session.name,
        approvedAt: new Date().toISOString(),
      });
      showToast('Desafio do Treinador aprovado!', 'success');
    } else if (action === 'print-report') {
      if (typeof window !== 'undefined' && window.print) window.print();
    }
  });

  document.addEventListener('input', (event) => {
    if (event.target.id === 'workout-notes') {
      ui.workoutDraft.notes = event.target.value;
    } else if (event.target.dataset.action === 'set-load-input') {
      const exId = event.target.dataset.ex;
      const slot = event.target.dataset.slot || 'main';
      const loadKey = slot === 'partner' ? `${exId}__partner` : exId;
      const val = Math.max(0, Number(event.target.value || 0));
      ui.workoutDraft.loads[loadKey] = val;
    }
  });

  document.addEventListener('change', async (event) => {
    if (event.target.dataset.action === 'teacher-select-student' || event.target.dataset.action === 'report-select-student') {
      ui.selectedStudentId = event.target.value;
      render();
    } else if (event.target.dataset.action === 'change-ipaq-moment') {
      ui.ipaqMoment = event.target.value;
      render();
    } else if (event.target.dataset.action === 'toggle-ex-biset-field') {
      const form = document.getElementById('form-edit-prescription-full');
      const { state } = syncEngine.getSnapshot();
      const prescId = form?.dataset.prescriptionId;
      const existing = state.prescriptions.find((p) => p.id === prescId);
      if (form && existing) {
        const draft = readPrescriptionForm(form, existing);
        await syncEngine.mutate('savePrescription', draft);
      }
    } else if (event.target.type === 'radio' && event.target.closest('#form-screening-parq, #form-assessment-paces')) {
      triggerHaptic(8);
      const group = event.target.closest('div.grid, div.flex');
      if (group) {
        for (const label of group.querySelectorAll('label')) {
          const checked = label.querySelector('input')?.checked;
          if (event.target.closest('#form-assessment-paces')) {
            label.className = `tactile-tile touch-target w-full px-0 flex items-center justify-center rounded-xl text-xs font-mono-num font-extrabold cursor-pointer ${checked ? 'bg-[#FFD426] text-[#2E1065] border-[#2E1065] shadow-[0_3px_0_#2E1065]' : 'bg-white text-[#4C3F6B] border-[#DDD6FE]'}`;
          } else if (event.target.closest('#form-screening-parq')) {
            const val = label.querySelector('input')?.value;
            const activeClass = val === 'yes'
              ? 'bg-[#B91C1C] text-white border-[#2E1065] shadow-[0_3px_0_#2E1065]'
              : 'bg-[#4C1D95] text-white border-[#2E1065] shadow-[0_3px_0_#2E1065]';
            label.className = `tactile-tile touch-target inline-flex items-center justify-center gap-2 rounded-xl px-5 cursor-pointer text-sm font-extrabold ${checked ? activeClass : 'bg-white text-[#4C3F6B] border-[#DDD6FE]'}`;
          }
        }
      }
    }
  });

  document.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = event.target;
    const { state } = syncEngine.getSnapshot();

    if (form.id === 'form-auth-student') {
      const fd = new FormData(form);
      loginWith({ role: 'student', code: fd.get('code'), pin: fd.get('pin') });
    } else if (form.id === 'form-auth-teacher') {
      const fd = new FormData(form);
      loginWith({ role: 'teacher', pin: fd.get('pin') });
    } else if (form.id === 'form-screening-parq') {
      const student = getActiveStudent(state);
      const fd = new FormData(form);
      const parqAnswers = {};
      for (const q of PARQ_QUESTIONS) {
        parqAnswers[q.id] = fd.get(q.id) === 'yes';
      }
      const emergencyContactName = String(fd.get('emergencyContactName') || '').trim();
      const emergencyContactPhone = String(fd.get('emergencyContactPhone') || '').trim();
      await syncEngine.mutate('saveScreening', {
        studentId: student.id,
        emergencyContactName,
        emergencyContactPhone,
        screening: {
          tcleAccepted: fd.get('tcleAccepted') === 'on',
          tcleAcceptedAt: new Date().toISOString(),
          emergencyContact: {
            name: emergencyContactName,
            phone: emergencyContactPhone,
          },
          anamnese: {
            goal: fd.get('goal') || '',
            history: fd.get('history') || '',
            notes: fd.get('notes') || '',
          },
          parqAnswers,
        },
      });
      showToast('Triagem, contato de emergência e PAR-Q salvos!', 'success');
    } else if (form.id === 'form-assessment-ipaq') {
      const student = getActiveStudent(state);
      const fd = new FormData(form);
      await syncEngine.mutate('saveAssessment', {
        studentId: student.id,
        field: fd.get('moment'),
        value: {
          walkingDays: Number(fd.get('walkingDays') || 0),
          walkingMin: Number(fd.get('walkingMin') || 0),
          moderateDays: Number(fd.get('moderateDays') || 0),
          moderateMin: Number(fd.get('moderateMin') || 0),
          vigorousDays: Number(fd.get('vigorousDays') || 0),
          vigorousMin: Number(fd.get('vigorousMin') || 0),
        },
      });
      showToast('IPAQ calculado e salvo!', 'success');
    } else if (form.id === 'form-assessment-paces') {
      const student = getActiveStudent(state);
      const fd = new FormData(form);
      const value = {};
      for (const item of PACES_ITEMS) value[item.id] = Number(fd.get(item.id) || 4);
      await syncEngine.mutate('saveAssessment', {
        studentId: student.id,
        field: fd.get('moment'),
        value,
      });
      showToast('Escala PACES salva!', 'success');
    } else if (form.classList.contains('form-parq-clearance')) {
      const fd = new FormData(form);
      await syncEngine.mutate('approveMedicalClearance', {
        studentId: form.dataset.studentId,
        approved: true,
        by: ui.session.name,
        note: fd.get('note'),
      });
      showToast('Liberação médica registrada! Aluno liberado para treinar.', 'success');
    } else if (form.classList.contains('form-dropout-contact')) {
      const fd = new FormData(form);
      await syncEngine.mutate('logDropoutContact', {
        studentId: form.dataset.studentId,
        date: new Date().toISOString().slice(0, 10),
        by: ui.session.name,
        channel: 'Presencial/WhatsApp',
        note: fd.get('note'),
      });
      showToast('Contato preventivo registrado.', 'success');
    } else if (form.id === 'form-physical-evaluation') {
      const studentId = form.dataset.studentId;
      const fd = new FormData(form);
      await syncEngine.mutate('saveAssessment', {
        studentId,
        field: 'physicalInitial',
        value: {
          sitStand30s: Number(fd.get('init_sitStand30s') || 0),
          adaptedPushup: Number(fd.get('init_adaptedPushup') || 0),
          plankSeconds: Number(fd.get('init_plankSeconds') || 0),
        },
      });
      const finSit = fd.get('fin_sitStand30s');
      if (finSit !== '' && finSit !== null) {
        await syncEngine.mutate('saveAssessment', {
          studentId,
          field: 'physicalFinal',
          value: {
            sitStand30s: Number(finSit),
            adaptedPushup: Number(fd.get('fin_adaptedPushup') || 0),
            plankSeconds: Number(fd.get('fin_plankSeconds') || 0),
          },
        });
      }
      showToast('Avaliação física salva com sucesso!', 'success');
    } else if (form.id === 'form-manual-session') {
      const fd = new FormData(form);
      const targetStudent = state.students.find((s) => s.id === fd.get('studentId'));
      await syncEngine.mutate('saveSession', {
        studentId: fd.get('studentId'),
        date: new Date().toISOString().slice(0, 10),
        week: targetStudent?.currentWeek || state.currentWeek,
        pse: Number(fd.get('pse') || 6),
        checkinMethod: 'manual-docente',
        notes: fd.get('notes') || 'Registrado pelo professor em sala',
      });
      showToast('Sessão manual lançada para o aluno!', 'success');
    } else if (form.id === 'form-edit-prescription-full') {
      const prescId = form.dataset.prescriptionId;
      const existing = state.prescriptions.find((p) => p.id === prescId);
      if (!existing) return;
      const updated = readPrescriptionForm(form, existing);
      await syncEngine.mutate('savePrescription', updated);
      showToast(`Prescrição ${prescId} salva com Bi-sets atualizados!`, 'success');
    } else if (form.id === 'form-student-profile') {
      const studentId = form.dataset.studentId;
      const fd = new FormData(form);
      await syncEngine.mutate('saveStudentProfile', {
        id: studentId,
        code: String(fd.get('code') || studentId),
        name: String(fd.get('name') || '').trim(),
        age: Number(fd.get('age') || 30),
        turma: String(fd.get('turma') || '1'),
        teamId: String(fd.get('teamId') || 'EQ-A1'),
        pin: String(fd.get('pin') || '1025'),
        currentWeek: Number(fd.get('currentWeek') || 1),
        consecutiveAbsences: Number(fd.get('consecutiveAbsences') || 0),
        emergencyContactName: String(fd.get('emergencyContactName') || '').trim(),
        emergencyContactPhone: String(fd.get('emergencyContactPhone') || '').trim(),
      });
      ui.creatingNewStudent = false;
      ui.selectedStudentId = studentId;
      showToast(`Cadastro de ${studentId} salvo com sucesso!`, 'success');
    }
  });

  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
      syncEngine.flushQueue();
    });
  }
}

function registerServiceWorker() {
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && typeof window !== 'undefined') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => undefined);
    });
  }
}

if (typeof document !== 'undefined') {
  syncEngine.subscribe(() => render());
  attachListeners();
  registerServiceWorker();
  syncEngine.bootstrapFromServer();
}
