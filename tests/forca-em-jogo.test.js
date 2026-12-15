import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

import { APP_CONFIG } from '../js/config.js';
import { LIGHTNING_CARDS, MOTOR_PATTERNS } from '../js/domain/constants.js';
import {
  authenticateUser,
  buildIndividualEvolutionReport,
  calculateIpaqScore,
  calculatePacesScore,
  calculatePhysicalEvolution,
  canAccessWorkout,
  canUseRecoveryCard,
  detectDropoutRisk,
  evaluateParq,
  evaluatePseZone,
  formatTurmaLabel,
  getPhaseForWeek,
  getTurmaSchedule,
  hasBaseSeguraSeal,
  motorMasteryProgress,
  normalizeTurma,
  projectTeamCooperativeView,
  upsertById,
  validateTrainerChallengeDeck,
} from '../js/domain/rules.js';
import { createInitialMockState } from '../js/data/mockData.js';
import { createSyncEngine } from '../js/data/syncEngine.js';
import { escapeHtml, parseUrlParams } from '../js/ui/utils.js';

const ROOT = process.cwd();

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

test('@spec:AC-001 autentica aluno por código/PIN e professor por PIN administrativo', () => {
  const state = createInitialMockState('2027-04');
  assert.equal(state.students.length, 24);
  assert.equal(state.teams.length, 8);
  assert.ok(state.students.some((s) => s.age > 40), 'Deve aceitar público adulto sem limite de 40 anos');

  const okStudent = authenticateUser(state, { role: 'student', code: 'aln-01', pin: '1001' });
  assert.equal(okStudent.ok, true);
  assert.equal(okStudent.session.studentId, 'ALN-01');
  assert.equal(okStudent.session.turma, '1');

  const badStudent = authenticateUser(state, { role: 'student', code: 'ALN-01', pin: '9999' });
  assert.equal(badStudent.ok, false);

  const okTeacher = authenticateUser(state, { role: 'teacher', pin: APP_CONFIG.ADMIN_PIN });
  assert.equal(okTeacher.ok, true);
  assert.equal(okTeacher.session.role, 'teacher');

  const badTeacher = authenticateUser(state, { role: 'teacher', pin: '0000' });
  assert.equal(badTeacher.ok, false);

  // Retrocompatibilidade de valores antigos de turma
  assert.equal(normalizeTurma('A'), '1');
  assert.equal(normalizeTurma('TURMA_A'), '1');
  assert.equal(normalizeTurma('B'), '2');
  assert.equal(normalizeTurma('TURMA_B'), '2');
  assert.equal(formatTurmaLabel('TURMA_A'), 'Turma 1');
  assert.equal(formatTurmaLabel('B'), 'Turma 2');
  assert.equal(getTurmaSchedule('A'), 'Seg/Qua/Sex · 18h–18h50');
  assert.equal(getTurmaSchedule('TURMA_B'), 'Seg/Qua/Sex · 19h–19h50');
});

test('@spec:AC-002 reconhece parâmetros de QR Code na URL', () => {
  const parsed = parseUrlParams('?aluno=aln-02&checkin=1&estacao=Agachar&turma=a');
  assert.equal(parsed.aluno, 'ALN-02');
  assert.equal(parsed.checkin, true);
  assert.equal(parsed.estacao, 'agachar');
  assert.equal(parsed.turma, 'A');
});

test('@spec:AC-003 @principle:P-007 bloqueia treino quando PAR-Q tem resposta positiva sem liberação médica', () => {
  const state = createInitialMockState('2027-04');
  const blockedStudent = state.students.find((s) => s.id === 'ALN-04');
  const parq = evaluateParq(blockedStudent.screening.parqAnswers);
  assert.equal(parq.hasPositive, true);
  assert.deepEqual(parq.positiveItems, ['parq_5']);

  const access = canAccessWorkout(blockedStudent);
  assert.equal(access.allowed, false);
  assert.equal(access.code, 'LIBERACAO_MEDICA_PENDENTE');
});

test('@spec:AC-004 desbloqueia treino após registro de liberação médica pelo professor', async () => {
  const engine = createSyncEngine({
    config: { ...APP_CONFIG, MOCK_MODE: true },
    storage: createMemoryStorage(),
  });
  await engine.mutate('approveMedicalClearance', {
    studentId: 'ALN-04',
    approved: true,
    by: 'Prof. Gustavo Rocha',
    note: 'Atestado médico entregue em sala.',
  });
  const updated = engine.getSnapshot().state.students.find((s) => s.id === 'ALN-04');
  const access = canAccessWorkout(updated);
  assert.equal(access.allowed, true);
  assert.equal(updated.screening.medicalClearance.approved, true);
});

test('@spec:AC-005 calcula IPAQ curto em MET-min/semana e classifica nível de atividade', () => {
  const sedentary = calculateIpaqScore({ walkingDays: 1, walkingMin: 15, moderateDays: 0, moderateMin: 0, vigorousDays: 0, vigorousMin: 0 });
  assert.equal(sedentary.classification, 'Insuficientemente Ativo');

  const active = calculateIpaqScore({ walkingDays: 4, walkingMin: 30, moderateDays: 3, moderateMin: 50, vigorousDays: 3, vigorousMin: 40 });
  assert.equal(active.classification, 'Fisicamente Ativo');
  assert.ok(active.totalMetMin >= 1500);
});

test('@spec:AC-006 calcula escala PACES invertendo corretamente os itens negativos', () => {
  const maxEnjoyment = calculatePacesScore({
    paces_1: 7, paces_2: 1, paces_3: 1, paces_4: 7,
    paces_5: 1, paces_6: 7, paces_7: 1, paces_8: 7,
  });
  assert.equal(maxEnjoyment.total, 56);
  assert.equal(maxEnjoyment.mean, 7);
  assert.equal(maxEnjoyment.isComplete, true);
});

test('@spec:AC-007 compara bateria física Semana 1 vs Semana 12 com deltas e percentuais', () => {
  const evo = calculatePhysicalEvolution(
    { sitStand30s: 10, adaptedPushup: 8, plankSeconds: 20 },
    { sitStand30s: 15, adaptedPushup: 12, plankSeconds: 40 }
  );
  assert.equal(evo[0].delta, 5);
  assert.equal(evo[0].percentChange, 50);
  assert.equal(evo[2].delta, 20);
  assert.equal(evo[2].percentChange, 100);
});

test('@spec:AC-008 registra sessão otimista e avalia zona de PSE da fase', async () => {
  assert.equal(evaluatePseZone(6, 'fase-1').status, 'na-zona');
  assert.equal(evaluatePseZone(9, 'fase-2').excessive, true);

  const engine = createSyncEngine({
    config: { ...APP_CONFIG, MOCK_MODE: true },
    storage: createMemoryStorage(),
  });
  const before = engine.getSnapshot().state.sessions.length;
  await engine.mutate('saveSession', {
    studentId: 'ALN-02',
    date: '2027-04-18',
    week: 6,
    pse: 7,
    checkinMethod: 'app',
  });
  const after = engine.getSnapshot().state.sessions.length;
  assert.equal(after, before + 1);
});

test('@spec:AC-009 contabiliza acerto de Carta Relâmpago educativa nos intervalos', async () => {
  assert.ok(LIGHTNING_CARDS.length >= 12);
  const engine = createSyncEngine({
    config: { ...APP_CONFIG, MOCK_MODE: true },
    storage: createMemoryStorage(),
  });
  const card = LIGHTNING_CARDS[0];
  await engine.mutate('logLightningResponse', {
    studentId: 'ALN-02',
    cardId: card.id,
    correct: card.answer === 'mito',
    answeredAt: '2027-04-18T18:20:00Z',
  });
  const responses = engine.getSnapshot().state.lightningResponses.filter((r) => r.studentId === 'ALN-02');
  assert.ok(responses.some((r) => r.cardId === card.id));
});

test('@spec:AC-010 registra check-in presencial via QR ou app na assiduidade', async () => {
  const engine = createSyncEngine({
    config: { ...APP_CONFIG, MOCK_MODE: true },
    storage: createMemoryStorage(),
  });
  await engine.mutate('saveSession', {
    id: 'SES-QR-TEST',
    studentId: 'ALN-02',
    date: '2027-04-19',
    week: 6,
    pse: 7,
    checkinMethod: 'qr',
  });
  const saved = engine.getSnapshot().state.sessions.find((s) => s.id === 'SES-QR-TEST');
  assert.equal(saved.checkinMethod, 'qr');
});

test('@spec:AC-011 libera Selo Base Segura ao validar os 5 padrões motores fundamentais', async () => {
  const engine = createSyncEngine({
    config: { ...APP_CONFIG, MOCK_MODE: true },
    storage: createMemoryStorage(),
  });
  let lucas = engine.getSnapshot().state.students.find((s) => s.id === 'ALN-02');
  assert.equal(hasBaseSeguraSeal(lucas.motorMastery), false);

  await engine.mutate('validateMotorPattern', {
    studentId: 'ALN-02',
    patternId: 'core',
    validated: true,
  });
  lucas = engine.getSnapshot().state.students.find((s) => s.id === 'ALN-02');
  assert.equal(motorMasteryProgress(lucas.motorMastery).validatedCount, MOTOR_PATTERNS.length);
  assert.equal(hasBaseSeguraSeal(lucas.motorMastery), true);
});

test('@spec:AC-012 @principle:P-005 @principle:P-006 projeta visão cooperativa do trio sem ranking de carga nem vazamento LGPD', () => {
  const state = createInitialMockState('2027-04');
  const teamView = projectTeamCooperativeView(state, 'EQ-A1');
  const serialized = JSON.stringify(teamView);

  assert.equal(teamView.memberCount, 3);
  assert.equal(teamView.weeklyGoal, 6);
  assert.equal(teamView.weeklyGoalMax, 9);
  assert.ok(teamView.monthlyGoal > 0);
  assert.equal('parqAnswers' in teamView.members[0], false);
  assert.equal('assessments' in teamView.members[0], false);
  assert.equal('load' in teamView.members[0], false);
  assert.equal('emergencyContactPhone' in teamView.members[0], false);
  assert.equal(serialized.includes('parq_5'), false);
  assert.equal(serialized.includes('Desconforto'), false);
  assert.equal(serialized.includes('1001'), false);
  assert.equal(serialized.includes('99000-0101'), false);
});

test('@spec:AC-013 limita Carta de Recuperação a 1 uso por mês e compensa falta', async () => {
  const engine = createSyncEngine({
    config: { ...APP_CONFIG, MOCK_MODE: true },
    storage: createMemoryStorage(),
  });
  assert.equal(canUseRecoveryCard(engine.getSnapshot().state.recoveries, 'ALN-02', '2027-04').allowed, true);
  await engine.mutate('useRecoveryCard', { studentId: 'ALN-02', yearMonth: '2027-04', week: 6 });

  const secondCheck = canUseRecoveryCard(engine.getSnapshot().state.recoveries, 'ALN-02', '2027-04');
  assert.equal(secondCheck.allowed, false);
  await assert.rejects(() => engine.mutate('useRecoveryCard', { studentId: 'ALN-02', yearMonth: '2027-04', week: 6 }));
});

test('@spec:AC-014 aplica prescrição e zona de PSE conforme Fases 1, 2 e 3', () => {
  assert.equal(getPhaseForWeek(2).id, 'fase-1');
  assert.equal(getPhaseForWeek(6).id, 'fase-2');
  assert.equal(getPhaseForWeek(10).id, 'fase-3');
});

test('@spec:AC-015 valida equilíbrio motor do Desafio do Treinador na Fase 3', () => {
  const unbalanced = validateTrainerChallengeDeck(['EX-AG-1', 'EX-EM-1']);
  assert.equal(unbalanced.valid, false);
  assert.ok(unbalanced.missing.includes('Puxar'));
  assert.ok(unbalanced.missing.includes('Estabilizar o Core'));

  const balanced = validateTrainerChallengeDeck(['EX-AG-1', 'EX-EM-1', 'EX-PU-1', 'EX-CO-1']);
  assert.equal(balanced.valid, true);
});

test('@spec:AC-016 detecta risco de evasão por 2 faltas seguidas, frequência < 7/mês ou PSE excessiva', () => {
  const state = createInitialMockState('2027-04');
  const camila = state.students.find((s) => s.id === 'ALN-03');
  const risk = detectDropoutRisk(camila, state.sessions, state.recoveries, '2027-04');
  assert.equal(risk.atRisk, true);
  assert.equal(risk.severity, 'alta');
  assert.ok(risk.reasons.some((r) => r.includes('faltas consecutivas')));
  assert.ok(risk.reasons.some((r) => r.includes('PSE 9')));
  assert.ok(risk.reasons.some((r) => r.includes('< 7 sessões/mês')));
});

test('@spec:AC-017 @principle:P-004 permite registro manual sem celular e edição de prescrição por ID mesmo fora de ordem', async () => {
  const list = [
    { id: 'PRESC-FASE-3', title: 'Fase 3' },
    { id: 'PRESC-FASE-1', title: 'Fase 1' },
  ];
  const updatedList = upsertById(list, { id: 'PRESC-FASE-1', title: 'Fase 1 Atualizada' });
  assert.equal(updatedList[1].title, 'Fase 1 Atualizada');
  assert.equal(updatedList[0].title, 'Fase 3');

  const engine = createSyncEngine({
    config: { ...APP_CONFIG, MOCK_MODE: true },
    storage: createMemoryStorage(),
  });
  await engine.mutate('saveSession', {
    id: 'SES-MANUAL-01',
    studentId: 'ALN-02',
    date: '2027-04-20',
    week: 6,
    pse: 6,
    checkinMethod: 'manual-docente',
  });
  const saved = engine.getSnapshot().state.sessions.find((s) => s.id === 'SES-MANUAL-01');
  assert.equal(saved.checkinMethod, 'manual-docente');

  // Edição de prescrição com Bi-set por ID e edição/cadastro de perfil de aluno por ID
  const presc = engine.getSnapshot().state.prescriptions.find((p) => p.id === 'PRESC-FASE-2');
  const bisetEx = presc.exercises.find((e) => e.isBiset);
  assert.ok(bisetEx, 'PRESC-FASE-2 deve possuir exercício Bi-set');
  await engine.mutate('savePrescription', {
    ...presc,
    exercises: presc.exercises.map((e) =>
      e.id === bisetEx.id ? { ...e, partnerName: 'Elevação Lateral Halter', partnerLoad: 6 } : e
    ),
  });
  const updatedPresc = engine.getSnapshot().state.prescriptions.find((p) => p.id === 'PRESC-FASE-2');
  assert.equal(updatedPresc.exercises.find((e) => e.id === bisetEx.id).partnerName, 'Elevação Lateral Halter');

  await engine.mutate('saveStudentProfile', {
    id: 'ALN-02',
    name: 'Lucas Mendes Atualizado',
    currentWeek: 7,
    consecutiveAbsences: 0,
    emergencyContactName: 'Marcos Costa',
    emergencyContactPhone: '(61) 99999-1234',
  });
  const updatedStudent = engine.getSnapshot().state.students.find((s) => s.id === 'ALN-02');
  assert.equal(updatedStudent.name, 'Lucas Mendes Atualizado');
  assert.equal(updatedStudent.currentWeek, 7);
  assert.equal(updatedStudent.screening.tcleAccepted, true);
  assert.equal(updatedStudent.emergencyContactPhone, '(61) 99999-1234');
});

test('@spec:AC-018 gera Relatório Individual de Evolução consolidado da Semana 12 com meta +10% em Sentar/Levantar', () => {
  const state = createInitialMockState('2027-04');
  const report = buildIndividualEvolutionReport(state, 'ALN-01');
  assert.equal(report.motor.hasSeloBaseSegura, true);
  assert.equal(report.turmaLabel, 'Turma 1');
  assert.equal(report.sitStandTargetPct, 10);
  assert.equal(report.meetsSitStandTarget, true);
  assert.equal(report.ipaqInitial.classification, 'Insuficientemente Ativo');
  assert.equal(report.ipaqFinal.classification, 'Fisicamente Ativo');
  assert.ok(report.pacesDelta > 0);
  assert.ok(report.lightningPct > 0);
  assert.ok(report.physicalEvolution.every((item) => item.delta > 0));
});

test('@spec:AC-019 mantém fila otimista offline em localStorage e limpa apenas após confirmação', async () => {
  const storage = createMemoryStorage();
  let failNetwork = true;
  const mockFetch = async () => {
    if (failNetwork) throw new Error('Sem internet');
    return { ok: true, json: async () => ({ ok: true }) };
  };

  const engine = createSyncEngine({
    config: { ...APP_CONFIG, MOCK_MODE: false, APPS_SCRIPT_URL: 'https://example.test/exec' },
    storage,
    fetchFn: mockFetch,
  });

  await engine.mutate('saveSession', {
    id: 'SES-OFFLINE-1',
    studentId: 'ALN-02',
    date: '2027-04-21',
    week: 6,
    pse: 7,
  });

  assert.equal(engine.getSnapshot().queueCount, 1);
  assert.ok(engine.getSnapshot().state.sessions.some((s) => s.id === 'SES-OFFLINE-1'));

  failNetwork = false;
  const flushed = await engine.flushQueue();
  assert.equal(flushed.flushed, 1);
  assert.equal(engine.getSnapshot().queueCount, 0);
});

test('@spec:AC-020 @principle:P-004 executa backend Code.gs com LockService (>=15s), idempotência e busca por id', () => {
  const code = fs.readFileSync(path.join(ROOT, 'backend', 'Code.gs'), 'utf8');
  const lockCalls = [];
  const sheets = new Map();

  function makeSheet(name) {
    const rows = [];
    return {
      getName: () => name,
      getLastRow: () => rows.length,
      appendRow: (arr) => rows.push([...arr]),
      getRange: (row, col, numRows, numCols) => ({
        getValues: () => {
          const out = [];
          for (let r = 0; r < numRows; r++) {
            const line = rows[row - 1 + r] || [];
            out.push(line.slice(col - 1, col - 1 + numCols));
          }
          return out;
        },
        setValues: (matrix) => {
          for (let r = 0; r < matrix.length; r++) {
            const idx = row - 1 + r;
            if (!rows[idx]) rows[idx] = [];
            for (let c = 0; c < matrix[r].length; c++) {
              rows[idx][col - 1 + c] = matrix[r][c];
            }
          }
        },
      }),
      _rows: rows,
    };
  }

  const sandbox = {
    JSON,
    Date,
    String,
    Number,
    Boolean,
    Object,
    Error,
    Math,
    LockService: {
      getScriptLock: () => ({
        waitLock: (ms) => lockCalls.push({ op: 'waitLock', ms }),
        releaseLock: () => lockCalls.push({ op: 'releaseLock' }),
      }),
    },
    ContentService: {
      MimeType: { JSON: 'JSON' },
      createTextOutput: (txt) => ({
        setMimeType: () => txt,
      }),
    },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: (name) => sheets.get(name) || null,
        insertSheet: (name) => {
          const s = makeSheet(name);
          sheets.set(name, s);
          return s;
        },
      }),
    },
  };

  vm.createContext(sandbox);
  vm.runInContext(code, sandbox);
  sandbox.setupForcaEmJogoSheets();

  // Inserir duas prescrições e reordenar linhas manualmente para provar busca por id
  sandbox.doPost({
    postData: {
      contents: JSON.stringify({
        mutationId: 'MUT-1',
        action: 'savePrescription',
        payload: { id: 'PRESC-A', phaseId: 'fase-1', title: 'Original A', exercises: [] },
      }),
    },
  });
  sandbox.doPost({
    postData: {
      contents: JSON.stringify({
        mutationId: 'MUT-2',
        action: 'savePrescription',
        payload: { id: 'PRESC-B', phaseId: 'fase-2', title: 'Original B', exercises: [] },
      }),
    },
  });

  const prescSheet = sheets.get('Prescricoes');
  const tmp = prescSheet._rows[1];
  prescSheet._rows[1] = prescSheet._rows[2];
  prescSheet._rows[2] = tmp;

  // Atualizar PRESC-A após reordenação
  sandbox.doPost({
    postData: {
      contents: JSON.stringify({
        mutationId: 'MUT-3',
        action: 'savePrescription',
        payload: { id: 'PRESC-A', phaseId: 'fase-1', title: 'Atualizado por ID', exercises: [] },
      }),
    },
  });

  // Reenviar MUT-3 para confirmar idempotência
  const dupRaw = sandbox.doPost({
    postData: {
      contents: JSON.stringify({
        mutationId: 'MUT-3',
        action: 'savePrescription',
        payload: { id: 'PRESC-A', phaseId: 'fase-1', title: 'Duplicado', exercises: [] },
      }),
    },
  });
  const dup = JSON.parse(dupRaw);
  assert.equal(dup.duplicate, true);
  assert.equal(prescSheet._rows.find((r) => r[0] === 'PRESC-A')[2], 'Atualizado por ID');

  // Cadastro e atualização de aluno por ID em Code.gs preservando JSON clínico e colunas finais de emergência
  sandbox.doPost({
    postData: {
      contents: JSON.stringify({
        mutationId: 'MUT-4',
        action: 'saveStudentProfile',
        payload: {
          id: 'ALN-99',
          code: 'ALN-99',
          name: 'Aluno Teste VM',
          age: 55,
          turma: 'TURMA_B',
          teamId: 'EQ-B1',
          pin: '1099',
          currentWeek: 3,
          emergencyContactName: 'Maria Teste',
          emergencyContactPhone: '(61) 99111-2222',
          screening: { tcleAccepted: true, parqAnswers: {} },
        },
      }),
    },
  });
  sandbox.doPost({
    postData: {
      contents: JSON.stringify({
        mutationId: 'MUT-5',
        action: 'saveStudentProfile',
        payload: { id: 'ALN-99', name: 'Aluno Teste Editado', currentWeek: 4 },
      }),
    },
  });
  const alunosSheet = sheets.get('Alunos');
  const alunoRow = alunosSheet._rows.find((r) => r[0] === 'ALN-99');
  assert.equal(alunoRow[3], 'Aluno Teste Editado');
  assert.equal(alunoRow[5], '2'); // TURMA_B normalizada retrocompatível para '2'
  assert.equal(alunoRow[7], 4);
  assert.equal(JSON.parse(alunoRow[9]).tcleAccepted, true);
  assert.equal(alunoRow[13], 'Maria Teste');
  assert.equal(alunoRow[14], '(61) 99111-2222');

  // Simular registro legado de 13 colunas sem contato de emergência e confirmar fallback seguro no bootstrap
  alunosSheet._rows.push([
    'ALN-LEGADO', 'ALN-LEGADO', '1098', 'Participante Legado', 46, 'A', 'EQ-A1', 5, 0,
    JSON.stringify({ tcleAccepted: true }), JSON.stringify({}), JSON.stringify({}), '2027-04-01T00:00:00Z',
  ]);
  const bootRaw = sandbox.doGet({ parameter: { action: 'bootstrap' } });
  const boot = JSON.parse(bootRaw);
  const legacyLoaded = boot.data.students.find((s) => s.id === 'ALN-LEGADO');
  assert.equal(legacyLoaded.turma, '1');
  assert.equal(legacyLoaded.emergencyContactName, '');
  assert.equal(legacyLoaded.emergencyContactPhone, '');

  assert.ok(lockCalls.some((c) => c.op === 'waitLock' && c.ms >= 15000));
  assert.equal(lockCalls.filter((c) => c.op === 'releaseLock').length, 6);
});

test('@principle:P-008 valida estrutura PWA, acabamento comercial e escape XSS', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

  assert.equal(manifest.display, 'standalone');
  assert.equal(fs.existsSync(path.join(ROOT, 'sw.js')), true);
  assert.equal(fs.existsSync(path.join(ROOT, 'assets', 'favicon.svg')), true);
  assert.ok(html.includes('property="og:title"'));
  assert.ok(html.includes('property="og:description"'));
  assert.ok(html.includes('property="og:image"'));
  assert.ok(html.includes('name="twitter:card"'));
  assert.equal(escapeHtml('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;');
});
