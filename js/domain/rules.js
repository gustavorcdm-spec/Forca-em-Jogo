import { APP_CONFIG } from '../config.js';
import {
  MOTOR_PATTERNS,
  PACES_ITEMS,
  PARQ_QUESTIONS,
  PHASES,
  TRAINER_EXERCISE_CARDS,
} from './constants.js';

/** Normalizes legacy turma values (A, B, TURMA_A, TURMA_B, 1, 2) to '1' or '2'. */
export function normalizeTurma(value) {
  const raw = String(value ?? '').trim().toUpperCase();
  if (raw === '2' || raw === 'B' || raw === 'TURMA_B' || raw === 'TURMA B' || raw === 'TURMA_2' || raw === 'TURMA 2') {
    return '2';
  }
  return '1';
}

/** Formats any turma code (including legacy A/B) for UI display as 'Turma 1' or 'Turma 2'. */
export function formatTurmaLabel(value) {
  const normalized = normalizeTurma(value);
  return APP_CONFIG.TURMAS?.[normalized]?.label || `Turma ${normalized}`;
}

/** Returns official schedule text for the normalized turma. */
export function getTurmaSchedule(value) {
  const normalized = normalizeTurma(value);
  return APP_CONFIG.TURMAS?.[normalized]?.schedule || (normalized === '2' ? 'Seg/Qua/Sex · 19h–19h50' : 'Seg/Qua/Sex · 18h–18h50');
}

/** Sanitizes a telephone string for safe tel: href links. */
export function formatTelHref(phone) {
  const digits = String(phone || '').replace(/[^\d+]/g, '');
  return digits ? `tel:${digits}` : '';
}

/** Authenticates a student by code + PIN or an instructor by administrative PIN. */
export function authenticateUser(state, { role, code = '', pin = '', adminPin = APP_CONFIG.ADMIN_PIN } = {}) {
  const cleanPin = String(pin || '').trim();
  if (role === 'teacher') {
    if (!cleanPin || cleanPin !== String(adminPin)) {
      return { ok: false, error: 'PIN administrativo inválido. Confira com o coordenador.' };
    }
    return {
      ok: true,
      session: {
        role: 'teacher',
        userId: 'PROF-01',
        name: 'Prof. Gustavo & Monitores Voluntários',
        loggedAt: new Date().toISOString(),
      },
    };
  }

  const cleanCode = String(code || '').trim().toUpperCase();
  const student = (state?.students || []).find(
    (item) => item.code.toUpperCase() === cleanCode || item.id.toUpperCase() === cleanCode
  );
  if (!student || String(student.pin) !== cleanPin) {
    return { ok: false, error: 'Código do aluno ou PIN incorretos.' };
  }
  return {
    ok: true,
    session: {
      role: 'student',
      userId: student.id,
      studentId: student.id,
      name: student.name,
      turma: normalizeTurma(student.turma),
      teamId: student.teamId,
      loggedAt: new Date().toISOString(),
    },
  };
}

/** Evaluates PAR-Q readiness answers and determines whether medical clearance is required. */
export function evaluateParq(answers = {}) {
  const positiveItems = PARQ_QUESTIONS.filter((q) => Boolean(answers[q.id])).map((q) => q.id);
  const completedCount = PARQ_QUESTIONS.filter((q) => answers[q.id] === true || answers[q.id] === false).length;
  const isComplete = completedCount === PARQ_QUESTIONS.length;
  return {
    isComplete,
    hasPositive: positiveItems.length > 0,
    positiveItems,
    requiresMedicalClearance: positiveItems.length > 0,
  };
}

/** Checks clinical clearance before allowing workout logging (P-007, AC-003, AC-004). */
export function canAccessWorkout(student) {
  if (!student) return { allowed: false, reason: 'Participante não encontrado.' };
  const screening = student.screening || {};
  if (!screening.tcleAccepted) {
    return {
      allowed: false,
      code: 'TCLE_PENDENTE',
      reason: 'Aceite o TCLE e conclua a triagem inicial antes de iniciar os treinos.',
    };
  }
  const parq = evaluateParq(screening.parqAnswers);
  if (!parq.isComplete) {
    return {
      allowed: false,
      code: 'PARQ_INCOMPLETO',
      reason: 'Responda todas as 7 perguntas do PAR-Q na aba Triagem.',
    };
  }
  if (parq.hasPositive && !screening.medicalClearance?.approved) {
    return {
      allowed: false,
      code: 'LIBERACAO_MEDICA_PENDENTE',
      reason: 'PAR-Q com resposta positiva: treino bloqueado até avaliação e liberação médica registrada pelo professor.',
    };
  }
  return { allowed: true, code: 'LIBERADO', reason: 'Apto para a sessão supervisionada.' };
}

/** Computes weekly MET-minutes and IPAQ short-form activity classification (AC-005). */
export function calculateIpaqScore(input = {}) {
  const walkDays = clampNum(input.walkingDays, 0, 7);
  const walkMin = clampNum(input.walkingMin, 0, 600);
  const modDays = clampNum(input.moderateDays, 0, 7);
  const modMin = clampNum(input.moderateMin, 0, 600);
  const vigDays = clampNum(input.vigorousDays, 0, 7);
  const vigMin = clampNum(input.vigorousMin, 0, 600);

  const walkingMet = 3.3 * walkDays * walkMin;
  const moderateMet = 4.0 * modDays * modMin;
  const vigorousMet = 8.0 * vigDays * vigMin;
  const totalMetMin = Math.round(walkingMet + moderateMet + vigorousMet);
  const totalDays = walkDays + modDays + vigDays;

  let classification = 'Insuficientemente Ativo';
  if ((vigDays >= 3 && totalMetMin >= 1500) || (totalDays >= 7 && totalMetMin >= 3000)) {
    classification = 'Fisicamente Ativo';
  } else if (
    (vigDays >= 3 && vigMin >= 20) ||
    (modDays + walkDays >= 5 && modDays * modMin + walkDays * walkMin >= 150) ||
    (totalDays >= 5 && totalMetMin >= 600)
  ) {
    classification = 'Minimamente Ativo';
  }

  return {
    walkingMet: Math.round(walkingMet),
    moderateMet: Math.round(moderateMet),
    vigorousMet: Math.round(vigorousMet),
    totalMetMin,
    classification,
  };
}

/** Computes PACES enjoyment score handling reverse-coded negative items (AC-006). */
export function calculatePacesScore(responses = {}) {
  let total = 0;
  let answered = 0;
  for (const item of PACES_ITEMS) {
    const raw = Number(responses[item.id]);
    if (!Number.isFinite(raw) || raw < 1 || raw > 7) continue;
    answered += 1;
    total += item.reverse ? 8 - raw : raw;
  }
  const mean = answered > 0 ? Number((total / answered).toFixed(2)) : 0;
  return {
    total,
    mean,
    answered,
    maxPossible: PACES_ITEMS.length * 7,
    isComplete: answered === PACES_ITEMS.length,
  };
}

/** Computes deltas and percentage gains between Semana 1 and Semana 12 physical tests (AC-007). */
export function calculatePhysicalEvolution(initial = {}, final = {}) {
  const metrics = [
    { key: 'sitStand30s', label: 'Sentar e Levantar (30s)', unit: 'reps' },
    { key: 'adaptedPushup', label: 'Flexão Adaptada', unit: 'reps' },
    { key: 'plankSeconds', label: 'Prancha Isométrica', unit: 's' },
  ];
  return metrics.map((metric) => {
    const start = toNullableNumber(initial?.[metric.key]);
    const end = toNullableNumber(final?.[metric.key]);
    const delta = start !== null && end !== null ? Number((end - start).toFixed(1)) : null;
    const pct = start !== null && end !== null && start > 0
      ? Number((((end - start) / start) * 100).toFixed(1))
      : null;
    return { ...metric, initial: start, final: end, delta, percentChange: pct };
  });
}

/** Returns the active phase configuration for a given program week (1..12) (AC-014). */
export function getPhaseForWeek(week = 1) {
  const clamped = clampNum(week, 1, APP_CONFIG.PROGRAM_WEEKS);
  return PHASES.find((phase) => clamped >= phase.weeks[0] && clamped <= phase.weeks[1]) || PHASES[0];
}

/** Evaluates reported PSE (1..10) against the current phase target zone (AC-008). */
export function evaluatePseZone(pse, phaseId = 'fase-1') {
  const value = Number(pse);
  if (!Number.isFinite(value) || value < 1 || value > 10) {
    return { status: 'invalido', label: 'Informe uma PSE entre 1 e 10', excessive: false };
  }
  const phase = PHASES.find((p) => p.id === phaseId) || PHASES[0];
  if (value >= APP_CONFIG.EXCESSIVE_PSE_THRESHOLD) {
    return {
      status: 'excessivo',
      label: `Esforço excessivo (PSE ${value}) — ajuste carga e acolha o aluno`,
      excessive: true,
      target: `${phase.pseMin}–${phase.pseMax}`,
    };
  }
  if (value < phase.pseMin) {
    return {
      status: 'abaixo',
      label: `Abaixo da zona alvo (${phase.pseMin}–${phase.pseMax}) — ótimo foco técnico inicial`,
      excessive: false,
      target: `${phase.pseMin}–${phase.pseMax}`,
    };
  }
  if (value > phase.pseMax) {
    return {
      status: 'acima',
      label: `Acima da zona alvo (${phase.pseMin}–${phase.pseMax}) — monitore fadiga`,
      excessive: false,
      target: `${phase.pseMin}–${phase.pseMax}`,
    };
  }
  return {
    status: 'na-zona',
    label: `Na zona prescrita (${phase.pseMin}–${phase.pseMax})`,
    excessive: false,
    target: `${phase.pseMin}–${phase.pseMax}`,
  };
}

/** Computes motor mastery progress and Selo Base Segura completion (AC-011). */
export function motorMasteryProgress(validations = {}) {
  const total = MOTOR_PATTERNS.length;
  const validatedIds = MOTOR_PATTERNS.filter((p) => Boolean(validations[p.id])).map((p) => p.id);
  return {
    validatedCount: validatedIds.length,
    total,
    validatedIds,
    hasSeloBaseSegura: validatedIds.length === total,
  };
}

/** Alias helper for checking Selo Base Segura status. */
export function hasBaseSeguraSeal(validations = {}) {
  return motorMasteryProgress(validations).hasSeloBaseSegura;
}

/**
 * Projects strictly cooperative, LGPD-safe team data (P-005, P-006, AC-012).
 * Never returns PAR-Q, anamnese, loads, physical tests, dropout alerts, or load-based rankings.
 */
export function projectTeamCooperativeView(state, teamId) {
  const team = (state?.teams || []).find((t) => t.id === teamId);
  if (!team) return null;

  const members = (state?.students || []).filter((s) => s.teamId === teamId);
  const memberIds = new Set(members.map((m) => m.id));
  const sessions = (state?.sessions || []).filter((s) => memberIds.has(s.studentId));
  const recoveries = (state?.recoveries || []).filter((r) => memberIds.has(r.studentId));

  const currentWeek = state?.currentWeek || 1;
  const weekSessions = sessions.filter((s) => Number(s.week) === Number(currentWeek)).length;
  const weekRecoveries = recoveries.filter((r) => Number(r.week) === Number(currentWeek)).length;
  const weeklyActions = weekSessions + weekRecoveries;
  const weeklyGoal = members.length * 2; // mínimo de 2 sessões/semana por integrante (6 no trio)
  const weeklyGoalMax = members.length * 3; // referência de 3 sessões/semana por integrante (9 no trio)

  const currentMonth = (state?.currentYearMonth || currentYearMonth());
  const monthlyActions =
    sessions.filter((s) => String(s.date || '').startsWith(currentMonth)).length +
    recoveries.filter((r) => r.yearMonth === currentMonth).length;
  const monthlyGoal = members.length * APP_CONFIG.MONTHLY_ATTENDANCE_TARGET;

  const baseSeguraCount = members.filter((m) => hasBaseSeguraSeal(m.motorMastery)).length;

  return {
    teamId: team.id,
    teamName: team.name,
    turma: normalizeTurma(team.turma),
    turmaLabel: formatTurmaLabel(team.turma),
    memberCount: members.length,
    weeklyActions,
    weeklyGoal,
    weeklyGoalMax,
    weeklyProgressPct: weeklyGoal > 0 ? Math.min(100, Math.round((weeklyActions / weeklyGoal) * 100)) : 0,
    monthlyActions,
    monthlyGoal,
    monthlyProgressPct: monthlyGoal > 0 ? Math.min(100, Math.round((monthlyActions / monthlyGoal) * 100)) : 0,
    baseSeguraCount,
    // Apenas nomes curtos e status cooperativo de selo (sem cargas, sem PAR-Q, sem contato de emergência, sem testes, sem ranking)
    members: members.map((m) => ({
      id: m.id,
      firstName: m.name.split(' ')[0],
      hasSeloBaseSegura: hasBaseSeguraSeal(m.motorMastery),
    })),
  };
}

/** Validates monthly limit (max 1) for the 15-min Home Recovery Card (AC-013). */
export function canUseRecoveryCard(recoveries = [], studentId, yearMonth = currentYearMonth()) {
  const usedInMonth = recoveries.some(
    (item) => item.studentId === studentId && item.yearMonth === yearMonth
  );
  if (usedInMonth) {
    return {
      allowed: false,
      reason: 'Você já utilizou sua Carta de Recuperação deste mês. Nova carta disponível no próximo mês.',
    };
  }
  return { allowed: true, reason: 'Carta de Recuperação disponível neste mês.' };
}

/** Validates balanced pattern coverage for Phase 3 Desafio do Treinador (AC-015). */
export function validateTrainerChallengeDeck(selectedCardIds = []) {
  const uniqueIds = [...new Set(selectedCardIds)];
  const cards = uniqueIds
    .map((id) => TRAINER_EXERCISE_CARDS.find((card) => card.id === id))
    .filter(Boolean);

  const coveredPatterns = new Set(cards.map((c) => c.pattern));
  const hasLower = coveredPatterns.has('agachar') || coveredPatterns.has('dobradica_quadril');
  const hasPush = coveredPatterns.has('empurrar');
  const hasPull = coveredPatterns.has('puxar');
  const hasCore = coveredPatterns.has('core');

  const missing = [];
  if (!hasLower) missing.push('Membros Inferiores (Agachar ou Dobradiça de Quadril)');
  if (!hasPush) missing.push('Empurrar');
  if (!hasPull) missing.push('Puxar');
  if (!hasCore) missing.push('Estabilizar o Core');

  return {
    valid: missing.length === 0 && cards.length >= 4,
    selectedCount: cards.length,
    coveredPatterns: [...coveredPatterns],
    missing,
  };
}

/** Detects dropout risk from >= 2 consecutive absences, monthly frequency < 7, or recurrent PSE >= 9 (AC-016). */
export function detectDropoutRisk(student, sessions = [], recoveries = [], yearMonth = null) {
  if (!student) return { atRisk: false, reasons: [], severity: 'baixa' };
  const reasons = [];
  const consecutiveAbsences = Number(student.consecutiveAbsences || 0);
  if (consecutiveAbsences >= APP_CONFIG.DROPOUT_CONSECUTIVE_ABSENCES) {
    reasons.push(`${consecutiveAbsences} faltas consecutivas`);
  }

  const studentSessions = sessions
    .filter((s) => s.studentId === student.id)
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  const recentHighPse = studentSessions
    .slice(0, 3)
    .filter((s) => Number(s.pse) >= APP_CONFIG.EXCESSIVE_PSE_THRESHOLD);

  if (recentHighPse.length >= 1) {
    reasons.push(`Esforço excessivo relatado (PSE ${recentHighPse[0].pse})`);
  }

  const targetMonth = yearMonth || (studentSessions[0]?.date ? String(studentSessions[0].date).slice(0, 7) : null);
  const access = canAccessWorkout(student);
  if (targetMonth && access.allowed && Number(student.currentWeek || 1) >= 4) {
    const monthSessions = studentSessions.filter((s) => String(s.date || '').startsWith(targetMonth)).length;
    const monthRecoveries = (recoveries || []).filter(
      (r) => r.studentId === student.id && r.yearMonth === targetMonth
    ).length;
    const monthTotal = monthSessions + monthRecoveries;
    if (monthTotal < APP_CONFIG.CRITICAL_ATTENDANCE_FLOOR) {
      reasons.push(`Frequência mensal abaixo do limiar (${monthTotal} < ${APP_CONFIG.CRITICAL_ATTENDANCE_FLOOR} sessões/mês)`);
    }
  }

  return {
    atRisk: reasons.length > 0,
    reasons,
    severity: consecutiveAbsences >= 2 ? 'alta' : reasons.length > 0 ? 'moderada' : 'baixa',
  };
}

/** Consolidates all Week 12 PCC II outcome metrics for a student's individual report (AC-018). */
export function buildIndividualEvolutionReport(state, studentId) {
  const student = (state?.students || []).find((s) => s.id === studentId);
  if (!student) return null;

  const sessions = (state?.sessions || []).filter((s) => s.studentId === studentId);
  const recoveries = (state?.recoveries || []).filter((r) => r.studentId === studentId);
  const lightningLogs = (state?.lightningResponses || []).filter((r) => r.studentId === studentId);

  const scheduledSessions = Number(state?.totalScheduledSessions || 36);
  const attendedCount = sessions.length + recoveries.length;
  const attendancePct = scheduledSessions > 0 ? Math.min(100, Math.round((attendedCount / scheduledSessions) * 100)) : 0;

  const lightningCorrect = lightningLogs.filter((l) => l.correct).length;
  const lightningPct = lightningLogs.length > 0 ? Math.round((lightningCorrect / lightningLogs.length) * 100) : 0;

  const ipaqInitial = student.assessments?.ipaqInitial
    ? calculateIpaqScore(student.assessments.ipaqInitial)
    : null;
  const ipaqFinal = student.assessments?.ipaqFinal
    ? calculateIpaqScore(student.assessments.ipaqFinal)
    : null;

  const pacesInitial = student.assessments?.pacesInitial
    ? calculatePacesScore(student.assessments.pacesInitial)
    : null;
  const pacesFinal = student.assessments?.pacesFinal
    ? calculatePacesScore(student.assessments.pacesFinal)
    : null;

  const physicalEvolution = calculatePhysicalEvolution(
    student.assessments?.physicalInitial,
    student.assessments?.physicalFinal
  );
  const sitStandMetric = physicalEvolution.find((m) => m.key === 'sitStand30s') || null;
  const sitStandTargetPct = APP_CONFIG.SIT_STAND_IMPROVEMENT_TARGET_PERCENT || 10;
  const meetsSitStandTarget =
    sitStandMetric?.percentChange !== null && sitStandMetric?.percentChange !== undefined
      ? sitStandMetric.percentChange >= sitStandTargetPct
      : null;

  const motor = motorMasteryProgress(student.motorMastery);
  const normalizedTurma = normalizeTurma(student.turma);

  return {
    studentId: student.id,
    studentCode: student.code,
    studentName: student.name,
    turma: normalizedTurma,
    turmaLabel: formatTurmaLabel(normalizedTurma),
    turmaSchedule: getTurmaSchedule(normalizedTurma),
    teamId: student.teamId,
    attendedCount,
    recoveryCount: recoveries.length,
    scheduledSessions,
    attendancePct,
    meetsWeeklyFloor: attendedCount >= 24, // média >= 2x/sem em 12 semanas
    motor,
    lightningTotal: lightningLogs.length,
    lightningCorrect,
    lightningPct,
    ipaqInitial,
    ipaqFinal,
    pacesInitial,
    pacesFinal,
    pacesDelta:
      pacesInitial && pacesFinal && pacesInitial.total > 0 && pacesFinal.total > 0
        ? pacesFinal.total - pacesInitial.total
        : null,
    physicalEvolution,
    sitStandTargetPct,
    meetsSitStandTarget,
  };
}

/** Updates an existing record by unique id or inserts it (P-004, AC-017). */
export function upsertById(collection = [], item) {
  if (!item || !item.id) throw new Error('Registro precisa de identificador único (id).');
  const index = collection.findIndex((entry) => entry.id === item.id);
  if (index === -1) return [...collection, { ...item }];
  return collection.map((entry, idx) => (idx === index ? { ...entry, ...item } : entry));
}

export function currentYearMonth(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

function clampNum(value, min, max) {
  const num = Number(value);
  if (!Number.isFinite(num)) return min;
  return Math.min(max, Math.max(min, num));
}

function toNullableNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}
