import { APP_CONFIG } from '../config.js';
import {
  canUseRecoveryCard,
  currentYearMonth,
  getTurmaSchedule,
  normalizeTurma,
  upsertById,
} from '../domain/rules.js';
import { createInitialMockState } from './mockData.js';
import { readJson, writeJson } from './storage.js';

function safeParseJson(raw, fallback) {
  if (raw === undefined || raw === null || raw === '') return fallback;
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function normalizeStudentRecord(student) {
  if (!student) return student;
  const ecName = String(
    student.emergencyContactName ?? student.screening?.emergencyContact?.name ?? ''
  ).trim();
  const ecPhone = String(
    student.emergencyContactPhone ?? student.screening?.emergencyContact?.phone ?? ''
  ).trim();
  return {
    ...student,
    turma: normalizeTurma(student.turma),
    emergencyContactName: ecName,
    emergencyContactPhone: ecPhone,
  };
}

function normalizeStateTeamsAndStudents(rawState) {
  const defaultTeams = createInitialMockState().teams;
  const existingTeams = Array.isArray(rawState?.teams) ? rawState.teams : [];
  const mergedTeamsMap = new Map();
  for (const t of defaultTeams) mergedTeamsMap.set(t.id, t);
  for (const t of existingTeams) {
    const turma = normalizeTurma(t.turma);
    mergedTeamsMap.set(t.id, {
      ...t,
      turma,
      schedule: getTurmaSchedule(turma),
    });
  }
  return {
    ...rawState,
    teams: [...mergedTeamsMap.values()],
    students: (rawState?.students || []).map(normalizeStudentRecord),
  };
}

export function createSyncEngine({ config = APP_CONFIG, storage = null, fetchFn = null } = {}) {
  const listeners = new Set();
  const httpFetch = fetchFn || (typeof globalThis !== 'undefined' && globalThis.fetch ? globalThis.fetch.bind(globalThis) : null);

  const storedState = readJson(config.STORAGE_KEYS.STATE, null, storage);
  let state = storedState ? normalizeStateTeamsAndStudents(storedState) : createInitialMockState();
  let queue = readJson(config.STORAGE_KEYS.QUEUE, [], storage) || [];
  const storedMeta = readJson(config.STORAGE_KEYS.META, null, storage);
  const expectedMode = config.MOCK_MODE ? 'mock' : 'live';
  let syncMeta =
    storedMeta && storedMeta.mode === expectedMode
      ? storedMeta
      : {
          mode: expectedMode,
          status: config.MOCK_MODE ? 'Modo Demo (24 alunos)' : 'Online · Google Sheets',
          lastSyncedAt: storedMeta?.lastSyncedAt || null,
          lastError: null,
        };

  function persistAll() {
    writeJson(config.STORAGE_KEYS.STATE, state, storage);
    writeJson(config.STORAGE_KEYS.QUEUE, queue, storage);
    writeJson(config.STORAGE_KEYS.META, syncMeta, storage);
  }

  function notify() {
    const snapshot = getSnapshot();
    for (const listener of listeners) listener(snapshot);
  }

  function getSnapshot() {
    return {
      state,
      queueCount: queue.length,
      queue: [...queue],
      syncMeta: { ...syncMeta },
    };
  }

  function subscribe(listener) {
    listeners.add(listener);
    listener(getSnapshot());
    return () => listeners.delete(listener);
  }

  function applyOptimisticMutation(action, payload) {
    switch (action) {
      case 'saveScreening': {
        const student = state.students.find((s) => s.id === payload.studentId);
        if (!student) throw new Error('Aluno não encontrado.');
        const nextEcName =
          payload.emergencyContactName !== undefined
            ? String(payload.emergencyContactName || '').trim()
            : payload.screening?.emergencyContact?.name !== undefined
              ? String(payload.screening.emergencyContact.name || '').trim()
              : (student.emergencyContactName || '');
        const nextEcPhone =
          payload.emergencyContactPhone !== undefined
            ? String(payload.emergencyContactPhone || '').trim()
            : payload.screening?.emergencyContact?.phone !== undefined
              ? String(payload.screening.emergencyContact.phone || '').trim()
              : (student.emergencyContactPhone || '');
        const updated = {
          ...student,
          emergencyContactName: nextEcName,
          emergencyContactPhone: nextEcPhone,
          screening: {
            ...student.screening,
            ...payload.screening,
            emergencyContact: {
              name: nextEcName,
              phone: nextEcPhone,
            },
          },
        };
        state = { ...state, students: upsertById(state.students, updated) };
        break;
      }
      case 'approveMedicalClearance': {
        const student = state.students.find((s) => s.id === payload.studentId);
        if (!student) throw new Error('Aluno não encontrado.');
        const updated = {
          ...student,
          screening: {
            ...student.screening,
            medicalClearance: {
              approved: Boolean(payload.approved),
              by: payload.by || 'Prof. Coordenador',
              date: payload.date || new Date().toISOString().slice(0, 10),
              note: payload.note || '',
            },
          },
        };
        state = { ...state, students: upsertById(state.students, updated) };
        break;
      }
      case 'saveAssessment': {
        const student = state.students.find((s) => s.id === payload.studentId);
        if (!student) throw new Error('Aluno não encontrado.');
        const updated = {
          ...student,
          assessments: {
            ...student.assessments,
            [payload.field]: payload.value,
          },
        };
        state = { ...state, students: upsertById(state.students, updated) };
        break;
      }
      case 'saveSession': {
        const sessionRecord = {
          id: payload.id || `SES-${payload.studentId}-${Date.now()}`,
          ...payload,
        };
        state = {
          ...state,
          sessions: upsertById(state.sessions, sessionRecord),
          students: state.students.map((s) =>
            s.id === payload.studentId ? { ...s, consecutiveAbsences: 0 } : s
          ),
        };
        break;
      }
      case 'logLightningResponse': {
        const entry = {
          id: payload.id || `LR-${payload.studentId}-${Date.now()}`,
          ...payload,
        };
        state = {
          ...state,
          lightningResponses: upsertById(state.lightningResponses, entry),
        };
        break;
      }
      case 'validateMotorPattern': {
        const student = state.students.find((s) => s.id === payload.studentId);
        if (!student) throw new Error('Aluno não encontrado.');
        const updated = {
          ...student,
          motorMastery: {
            ...student.motorMastery,
            [payload.patternId]: Boolean(payload.validated),
          },
        };
        state = { ...state, students: upsertById(state.students, updated) };
        break;
      }
      case 'useRecoveryCard': {
        const yearMonth = payload.yearMonth || state.currentYearMonth || currentYearMonth();
        const check = canUseRecoveryCard(state.recoveries, payload.studentId, yearMonth);
        if (!check.allowed) throw new Error(check.reason);
        const rec = {
          id: payload.id || `REC-${payload.studentId}-${yearMonth}`,
          studentId: payload.studentId,
          yearMonth,
          week: payload.week || state.currentWeek || 1,
          completedAt: payload.completedAt || new Date().toISOString(),
          durationMinutes: 15,
        };
        state = { ...state, recoveries: upsertById(state.recoveries, rec) };
        break;
      }
      case 'savePrescription': {
        state = {
          ...state,
          prescriptions: upsertById(state.prescriptions, payload),
        };
        break;
      }
      case 'saveStudentProfile': {
        const existing = state.students.find((s) => s.id === payload.id);
        const normalizedTurma = normalizeTurma(payload.turma ?? existing?.turma ?? '1');
        const nextEcName = String(
          payload.emergencyContactName ?? existing?.emergencyContactName ?? existing?.screening?.emergencyContact?.name ?? ''
        ).trim();
        const nextEcPhone = String(
          payload.emergencyContactPhone ?? existing?.emergencyContactPhone ?? existing?.screening?.emergencyContact?.phone ?? ''
        ).trim();
        const studentRecord = existing
          ? {
              ...existing,
              name: String(payload.name ?? existing.name).trim(),
              age: Number(payload.age ?? existing.age),
              turma: normalizedTurma,
              teamId: String(payload.teamId ?? existing.teamId),
              currentWeek: Number(payload.currentWeek ?? existing.currentWeek),
              consecutiveAbsences: Number(payload.consecutiveAbsences ?? existing.consecutiveAbsences),
              pin: String(payload.pin ?? existing.pin),
              emergencyContactName: nextEcName,
              emergencyContactPhone: nextEcPhone,
              screening: {
                ...existing.screening,
                emergencyContact: { name: nextEcName, phone: nextEcPhone },
              },
            }
          : {
              id: payload.id,
              code: payload.code || payload.id,
              pin: String(payload.pin || '1025'),
              name: String(payload.name || 'Novo Participante').trim(),
              age: Number(payload.age || 25),
              turma: normalizedTurma,
              teamId: String(payload.teamId || 'EQ-A1'),
              currentWeek: Number(payload.currentWeek || state.currentWeek || 1),
              consecutiveAbsences: Number(payload.consecutiveAbsences || 0),
              emergencyContactName: nextEcName,
              emergencyContactPhone: nextEcPhone,
              screening: {
                tcleAccepted: false,
                emergencyContact: { name: nextEcName, phone: nextEcPhone },
                anamnese: { goal: '', history: '', notes: '' },
                parqAnswers: {},
                medicalClearance: { approved: false, by: null, date: null, note: '' },
              },
              motorMastery: {
                agachar: false,
                dobradica_quadril: false,
                empurrar: false,
                puxar: false,
                core: false,
              },
              assessments: {
                ipaqInitial: null,
                ipaqFinal: null,
                pacesInitial: null,
                pacesFinal: null,
                physicalInitial: null,
                physicalFinal: null,
              },
            };
        state = {
          ...state,
          students: upsertById(state.students, studentRecord),
        };
        break;
      }
      case 'logDropoutContact': {
        const contact = {
          id: payload.id || `CNT-${Date.now()}`,
          ...payload,
        };
        state = {
          ...state,
          dropoutContacts: upsertById(state.dropoutContacts, contact),
        };
        break;
      }
      case 'saveTrainerChallenge': {
        const challenge = {
          id: payload.id || `DES-${payload.teamId}`,
          ...payload,
        };
        state = {
          ...state,
          trainerChallenges: upsertById(state.trainerChallenges, challenge),
        };
        break;
      }
      default:
        throw new Error(`Ação desconhecida: ${action}`);
    }
  }

  async function mutate(action, payload) {
    applyOptimisticMutation(action, payload);

    const mutation = {
      mutationId: `MUT-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      action,
      timestamp: new Date().toISOString(),
      payload,
    };

    if (!config.MOCK_MODE && config.APPS_SCRIPT_URL) {
      queue = [...queue, mutation];
      syncMeta = {
        ...syncMeta,
        mode: 'live',
        status: `Sincronizando (${queue.length} pendente${queue.length > 1 ? 's' : ''})...`,
      };
      persistAll();
      notify();
      await flushQueue();
    } else {
      syncMeta = {
        ...syncMeta,
        mode: 'mock',
        status: 'Modo Demo · Salvo localmente',
        lastSyncedAt: new Date().toISOString(),
      };
      persistAll();
      notify();
    }

    return mutation;
  }

  async function flushQueue() {
    if (config.MOCK_MODE || !config.APPS_SCRIPT_URL || !httpFetch || queue.length === 0) {
      return { flushed: 0, remaining: queue.length };
    }

    let flushed = 0;
    const remaining = [];

    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      try {
        const response = await httpFetch(config.APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(item),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const json = await response.json();
        if (!json || json.ok !== true) throw new Error(json?.error || 'Resposta inválida do servidor.');
        flushed += 1;
      } catch (error) {
        remaining.push(...queue.slice(i));
        syncMeta = {
          ...syncMeta,
          status: `Offline · ${remaining.length} pendente${remaining.length > 1 ? 's' : ''}`,
          lastError: error.message,
        };
        queue = remaining;
        persistAll();
        notify();
        return { flushed, remaining: queue.length, error: error.message };
      }
    }

    queue = [];
    syncMeta = {
      ...syncMeta,
      mode: 'live',
      status: 'Online · Google Sheets',
      lastSyncedAt: new Date().toISOString(),
      lastError: null,
    };
    persistAll();
    notify();
    return { flushed, remaining: 0 };
  }

  async function bootstrapFromServer() {
    if (config.MOCK_MODE || !config.APPS_SCRIPT_URL || !httpFetch) return false;
    try {
      const sep = config.APPS_SCRIPT_URL.includes('?') ? '&' : '?';
      const response = await httpFetch(`${config.APPS_SCRIPT_URL}${sep}action=bootstrap`);
      if (!response.ok) return false;
      const payload = await response.json();
      if (payload?.ok && payload?.data?.students?.length) {
        const d = payload.data;
        state = normalizeStateTeamsAndStudents({
          ...state,
          students: d.students,
          prescriptions: d.prescriptions?.length ? d.prescriptions : state.prescriptions,
          sessions: (d.sessions || []).map((s) => ({
            ...s,
            week: Number(s.week || 1),
            pse: Number(s.pse || 6),
            exercises: Array.isArray(s.exercises) ? s.exercises : safeParseJson(s.exercisesJson, []),
            challengeCards: Array.isArray(s.challengeCards) ? s.challengeCards : safeParseJson(s.challengeCardsJson, []),
          })),
          recoveries: (d.recoveries || []).map((r) => ({
            ...r,
            week: Number(r.week || 1),
            durationMinutes: Number(r.durationMinutes || 15),
          })),
          lightningResponses: (d.lightningResponses || []).map((r) => ({
            ...r,
            correct: r.correct === true || r.correct === 'TRUE' || r.correct === 'true',
          })),
          dropoutContacts: d.dropoutContacts || [],
          trainerChallenges: (d.trainerChallenges || []).map((c) => ({
            ...c,
            cardIds: Array.isArray(c.cardIds) ? c.cardIds : safeParseJson(c.cardIdsJson, []),
            approved: c.approved === true || c.approved === 'TRUE' || c.approved === 'true',
          })),
        });
        syncMeta = {
          ...syncMeta,
          mode: 'live',
          status: 'Online · Google Sheets',
          lastSyncedAt: new Date().toISOString(),
          lastError: null,
        };
        persistAll();
        notify();
        return true;
      }
    } catch {
      syncMeta = { ...syncMeta, status: queue.length ? `Offline · ${queue.length} pendentes` : 'Offline · Cache local' };
      notify();
    }
    return false;
  }

  function resetDemoData() {
    state = createInitialMockState();
    queue = [];
    syncMeta = {
      mode: config.MOCK_MODE ? 'mock' : 'live',
      status: 'Base Demo restaurada (24 alunos)',
      lastSyncedAt: new Date().toISOString(),
      lastError: null,
    };
    persistAll();
    notify();
  }

  return {
    getSnapshot,
    subscribe,
    mutate,
    flushQueue,
    bootstrapFromServer,
    resetDemoData,
  };
}
