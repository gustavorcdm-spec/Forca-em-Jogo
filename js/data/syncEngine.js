import { APP_CONFIG } from '../config.js';
import {
  canUseRecoveryCard,
  currentYearMonth,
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

export function createSyncEngine({ config = APP_CONFIG, storage = null, fetchFn = null } = {}) {
  const listeners = new Set();
  const httpFetch = fetchFn || (typeof globalThis !== 'undefined' && globalThis.fetch ? globalThis.fetch.bind(globalThis) : null);

  let state = readJson(config.STORAGE_KEYS.STATE, null, storage) || createInitialMockState();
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
        const updated = {
          ...student,
          screening: {
            ...student.screening,
            ...payload.screening,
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
        const studentRecord = existing
          ? {
              ...existing,
              name: String(payload.name ?? existing.name).trim(),
              age: Number(payload.age ?? existing.age),
              turma: String(payload.turma ?? existing.turma),
              teamId: String(payload.teamId ?? existing.teamId),
              currentWeek: Number(payload.currentWeek ?? existing.currentWeek),
              consecutiveAbsences: Number(payload.consecutiveAbsences ?? existing.consecutiveAbsences),
              pin: String(payload.pin ?? existing.pin),
            }
          : {
              id: payload.id,
              code: payload.code || payload.id,
              pin: String(payload.pin || '1025'),
              name: String(payload.name || 'Novo Participante').trim(),
              age: Number(payload.age || 25),
              turma: String(payload.turma || 'A'),
              teamId: String(payload.teamId || 'EQ-A1'),
              currentWeek: Number(payload.currentWeek || state.currentWeek || 1),
              consecutiveAbsences: Number(payload.consecutiveAbsences || 0),
              screening: {
                tcleAccepted: false,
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
        state = {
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
        };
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
