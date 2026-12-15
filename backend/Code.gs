/**
 * Força em Jogo (PWA) — Backend Google Apps Script + Google Sheets
 *
 * Regras da Constituição:
 * - Toda escrita adquire LockService.getScriptLock() com timeout >= 15000 ms e libera em finally.
 * - Toda atualização localiza o registro por chave única (`id`), nunca por número fixo de linha.
 * - Idempotência garantida via aba `MutationsLog` (coluna `mutationId`).
 */

var LOCK_TIMEOUT_MS = 15000;

var SHEETS_SCHEMA = {
  // Colunas 1..13 preservadas intactas; colunas 14..15 adicionadas apenas no final (retrocompatibilidade)
  Alunos: ['id', 'code', 'pin', 'name', 'age', 'turma', 'teamId', 'currentWeek', 'consecutiveAbsences', 'screeningJson', 'motorMasteryJson', 'assessmentsJson', 'updatedAt', 'emergencyContactName', 'emergencyContactPhone'],
  Sessoes: ['id', 'studentId', 'date', 'week', 'pse', 'checkinMethod', 'exercisesJson', 'challengeCardsJson', 'notes', 'updatedAt'],
  CartasRelampago: ['id', 'studentId', 'cardId', 'correct', 'answeredAt'],
  Recuperacoes: ['id', 'studentId', 'yearMonth', 'week', 'completedAt', 'durationMinutes'],
  Prescricoes: ['id', 'phaseId', 'title', 'exercisesJson', 'updatedAt'],
  AlertasContato: ['id', 'studentId', 'date', 'by', 'channel', 'note'],
  DesafiosTreinador: ['id', 'teamId', 'submittedBy', 'cardIdsJson', 'approved', 'approvedBy', 'submittedAt', 'approvedAt'],
  MutationsLog: ['mutationId', 'action', 'timestamp', 'processedAt'],
};

function normalizeTurmaCompat(value) {
  var raw = String(value || '').trim().toUpperCase();
  if (raw === '2' || raw === 'B' || raw === 'TURMA_B' || raw === 'TURMA B' || raw === 'TURMA_2' || raw === 'TURMA 2') {
    return '2';
  }
  return '1';
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSpreadsheet() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function ensureSheet(ss, name) {
  var sheet = ss.getSheetByName(name);
  var headers = SHEETS_SCHEMA[name];
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (headers && headers.length) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    }
  } else if (sheet.getLastRow() === 0 && headers && headers.length) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else if (headers && headers.length) {
    // Anexa apenas novas colunas ao final do cabeçalho sem renomear nem reordenar as existentes
    var existingHeaderRow = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
    var missingAdded = false;
    for (var c = 0; c < headers.length; c++) {
      if (!existingHeaderRow[c]) {
        existingHeaderRow[c] = headers[c];
        missingAdded = true;
      }
    }
    if (missingAdded) {
      sheet.getRange(1, 1, 1, headers.length).setValues([existingHeaderRow]);
    }
  }
  return sheet;
}

/** Cria todas as abas e cabeçalhos necessários na planilha. */
function setupForcaEmJogoSheets() {
  var ss = getSpreadsheet();
  var names = Object.keys(SHEETS_SCHEMA);
  for (var i = 0; i < names.length; i++) {
    ensureSheet(ss, names[i]);
  }
  return { ok: true, sheets: names };
}

/** Localiza uma linha pela coluna `id` (nunca por índice fixo). */
function findRowById(sheet, idValue, idColumnIndex) {
  var colIdx = idColumnIndex || 1;
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  var values = sheet.getRange(2, colIdx, lastRow - 1, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    if (String(values[i][0]) === String(idValue)) {
      return i + 2; // 1-based sheet row
    }
  }
  return -1;
}

function upsertRowById(sheet, headers, record) {
  if (!record || !record.id) {
    throw new Error('Registro requer campo único id.');
  }
  var rowValues = [];
  for (var i = 0; i < headers.length; i++) {
    var key = headers[i];
    rowValues.push(record[key] !== undefined ? record[key] : '');
  }
  var existingRow = findRowById(sheet, record.id, 1);
  if (existingRow > 1) {
    sheet.getRange(existingRow, 1, 1, headers.length).setValues([rowValues]);
    return { row: existingRow, updated: true };
  }
  sheet.appendRow(rowValues);
  return { row: sheet.getLastRow(), updated: false };
}

function readAllRows(sheet, headers) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  var matrix = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  var items = [];
  for (var r = 0; r < matrix.length; r++) {
    var obj = {};
    for (var c = 0; c < headers.length; c++) {
      obj[headers[c]] = matrix[r][c] !== undefined ? matrix[r][c] : '';
    }
    items.push(obj);
  }
  return items;
}

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : 'health';
  if (action === 'health') {
    return jsonResponse({ ok: true, service: 'ForcaEmJogo', serverTime: new Date().toISOString() });
  }
  if (action === 'bootstrap') {
    var ss = getSpreadsheet();
    var studentsRaw = readAllRows(ensureSheet(ss, 'Alunos'), SHEETS_SCHEMA.Alunos);
    var students = studentsRaw.map(function (row) {
      var parsedScreening = safeJsonParse(row.screeningJson, {});
      var ecFallback = parsedScreening && parsedScreening.emergencyContact ? parsedScreening.emergencyContact : {};
      return {
        id: row.id,
        code: row.code,
        pin: String(row.pin),
        name: row.name,
        age: Number(row.age || 0),
        turma: normalizeTurmaCompat(row.turma),
        teamId: row.teamId,
        currentWeek: Number(row.currentWeek || 1),
        consecutiveAbsences: Number(row.consecutiveAbsences || 0),
        emergencyContactName: String(row.emergencyContactName || ecFallback.name || ''),
        emergencyContactPhone: String(row.emergencyContactPhone || ecFallback.phone || ''),
        screening: parsedScreening,
        motorMastery: safeJsonParse(row.motorMasteryJson, {}),
        assessments: safeJsonParse(row.assessmentsJson, {}),
      };
    });
    var prescriptions = readAllRows(ensureSheet(ss, 'Prescricoes'), SHEETS_SCHEMA.Prescricoes).map(function (row) {
      return {
        id: row.id,
        phaseId: row.phaseId,
        title: row.title,
        exercises: safeJsonParse(row.exercisesJson, []),
      };
    });
    return jsonResponse({
      ok: true,
      data: {
        students: students,
        prescriptions: prescriptions,
        sessions: readAllRows(ensureSheet(ss, 'Sessoes'), SHEETS_SCHEMA.Sessoes),
        recoveries: readAllRows(ensureSheet(ss, 'Recuperacoes'), SHEETS_SCHEMA.Recuperacoes),
        lightningResponses: readAllRows(ensureSheet(ss, 'CartasRelampago'), SHEETS_SCHEMA.CartasRelampago),
        dropoutContacts: readAllRows(ensureSheet(ss, 'AlertasContato'), SHEETS_SCHEMA.AlertasContato),
        trainerChallenges: readAllRows(ensureSheet(ss, 'DesafiosTreinador'), SHEETS_SCHEMA.DesafiosTreinador),
      },
      serverTime: new Date().toISOString(),
    });
  }
  return jsonResponse({ ok: false, error: 'Ação GET desconhecida.' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(LOCK_TIMEOUT_MS);

  try {
    var rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var body = JSON.parse(rawBody);
    var mutationId = String(body.mutationId || '');
    var action = String(body.action || '');
    var payload = body.payload || {};
    var nowIso = new Date().toISOString();

    var ss = getSpreadsheet();
    var logSheet = ensureSheet(ss, 'MutationsLog');

    if (mutationId && findRowById(logSheet, mutationId, 1) > 1) {
      return jsonResponse({ ok: true, mutationId: mutationId, duplicate: true, serverTime: nowIso });
    }

    processMutation(ss, action, payload, nowIso);

    if (mutationId) {
      upsertRowById(logSheet, SHEETS_SCHEMA.MutationsLog, {
        mutationId: mutationId,
        id: mutationId,
        action: action,
        timestamp: body.timestamp || nowIso,
        processedAt: nowIso,
      });
    }

    return jsonResponse({ ok: true, mutationId: mutationId, duplicate: false, serverTime: nowIso });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : String(err) });
  } finally {
    lock.releaseLock();
  }
}

function processMutation(ss, action, payload, nowIso) {
  var alunosSheet = ensureSheet(ss, 'Alunos');
  if (action === 'saveScreening' || action === 'approveMedicalClearance' || action === 'saveAssessment' || action === 'validateMotorPattern') {
    var rowIdx = findRowById(alunosSheet, payload.studentId, 1);
    if (rowIdx < 2) {
      throw new Error('Aluno não encontrado por id: ' + payload.studentId);
    }
    var headers = SHEETS_SCHEMA.Alunos;
    var row = alunosSheet.getRange(rowIdx, 1, 1, headers.length).getValues()[0];
    var student = {};
    for (var i = 0; i < headers.length; i++) student[headers[i]] = row[i] !== undefined ? row[i] : '';

    if (action === 'saveScreening') {
      var prevScr = safeJsonParse(student.screeningJson, {});
      for (var k in payload.screening) prevScr[k] = payload.screening[k];
      if (payload.emergencyContactName !== undefined) {
        student.emergencyContactName = String(payload.emergencyContactName || '');
      } else if (prevScr.emergencyContact && prevScr.emergencyContact.name !== undefined) {
        student.emergencyContactName = String(prevScr.emergencyContact.name || '');
      }
      if (payload.emergencyContactPhone !== undefined) {
        student.emergencyContactPhone = String(payload.emergencyContactPhone || '');
      } else if (prevScr.emergencyContact && prevScr.emergencyContact.phone !== undefined) {
        student.emergencyContactPhone = String(prevScr.emergencyContact.phone || '');
      }
      prevScr.emergencyContact = {
        name: String(student.emergencyContactName || ''),
        phone: String(student.emergencyContactPhone || ''),
      };
      student.screeningJson = JSON.stringify(prevScr);
    } else if (action === 'approveMedicalClearance') {
      var scr = safeJsonParse(student.screeningJson, {});
      scr.medicalClearance = {
        approved: Boolean(payload.approved),
        by: payload.by || 'Professor',
        date: payload.date || nowIso.slice(0, 10),
        note: payload.note || '',
      };
      student.screeningJson = JSON.stringify(scr);
    } else if (action === 'saveAssessment') {
      var prevAss = safeJsonParse(student.assessmentsJson, {});
      prevAss[payload.field] = payload.value;
      student.assessmentsJson = JSON.stringify(prevAss);
    } else if (action === 'validateMotorPattern') {
      var prevMot = safeJsonParse(student.motorMasteryJson, {});
      prevMot[payload.patternId] = Boolean(payload.validated);
      student.motorMasteryJson = JSON.stringify(prevMot);
    }
    student.updatedAt = nowIso;
    upsertRowById(alunosSheet, headers, student);
    return;
  }

  if (action === 'saveStudentProfile') {
    var existingRowIdx = findRowById(alunosSheet, payload.id, 1);
    var headersAluno = SHEETS_SCHEMA.Alunos;
    var alunoObj = {
      id: payload.id,
      code: payload.code || payload.id,
      pin: String(payload.pin || '1025'),
      name: String(payload.name || ''),
      age: Number(payload.age || 25),
      turma: normalizeTurmaCompat(payload.turma || '1'),
      teamId: String(payload.teamId || 'EQ-A1'),
      currentWeek: Number(payload.currentWeek || 1),
      consecutiveAbsences: Number(payload.consecutiveAbsences || 0),
      screeningJson: JSON.stringify(payload.screening || { tcleAccepted: false, anamnese: {}, parqAnswers: {}, medicalClearance: { approved: false } }),
      motorMasteryJson: JSON.stringify(payload.motorMastery || { agachar: false, dobradica_quadril: false, empurrar: false, puxar: false, core: false }),
      assessmentsJson: JSON.stringify(payload.assessments || {}),
      updatedAt: nowIso,
      emergencyContactName: String(payload.emergencyContactName || ''),
      emergencyContactPhone: String(payload.emergencyContactPhone || ''),
    };
    if (existingRowIdx > 1) {
      var prevRow = alunosSheet.getRange(existingRowIdx, 1, 1, headersAluno.length).getValues()[0];
      var prevObj = {};
      for (var j = 0; j < headersAluno.length; j++) prevObj[headersAluno[j]] = prevRow[j] !== undefined ? prevRow[j] : '';
      alunoObj.screeningJson = prevObj.screeningJson || alunoObj.screeningJson;
      alunoObj.motorMasteryJson = prevObj.motorMasteryJson || alunoObj.motorMasteryJson;
      alunoObj.assessmentsJson = prevObj.assessmentsJson || alunoObj.assessmentsJson;
      if (payload.emergencyContactName === undefined) {
        alunoObj.emergencyContactName = String(prevObj.emergencyContactName || '');
      }
      if (payload.emergencyContactPhone === undefined) {
        alunoObj.emergencyContactPhone = String(prevObj.emergencyContactPhone || '');
      }
      if (payload.turma === undefined && prevObj.turma) {
        alunoObj.turma = prevObj.turma;
      }
    }
    upsertRowById(alunosSheet, headersAluno, alunoObj);
    return;
  }

  if (action === 'saveSession') {
    upsertRowById(ensureSheet(ss, 'Sessoes'), SHEETS_SCHEMA.Sessoes, {
      id: payload.id || ('SES-' + payload.studentId + '-' + Date.now()),
      studentId: payload.studentId,
      date: payload.date || nowIso.slice(0, 10),
      week: payload.week || 1,
      pse: payload.pse || 6,
      checkinMethod: payload.checkinMethod || 'app',
      exercisesJson: JSON.stringify(payload.exercises || []),
      challengeCardsJson: JSON.stringify(payload.challengeCards || []),
      notes: payload.notes || '',
      updatedAt: nowIso,
    });
    return;
  }

  if (action === 'logLightningResponse') {
    upsertRowById(ensureSheet(ss, 'CartasRelampago'), SHEETS_SCHEMA.CartasRelampago, {
      id: payload.id || ('LR-' + payload.studentId + '-' + Date.now()),
      studentId: payload.studentId,
      cardId: payload.cardId,
      correct: Boolean(payload.correct),
      answeredAt: payload.answeredAt || nowIso,
    });
    return;
  }

  if (action === 'useRecoveryCard') {
    upsertRowById(ensureSheet(ss, 'Recuperacoes'), SHEETS_SCHEMA.Recuperacoes, {
      id: payload.id || ('REC-' + payload.studentId + '-' + payload.yearMonth),
      studentId: payload.studentId,
      yearMonth: payload.yearMonth,
      week: payload.week || 1,
      completedAt: payload.completedAt || nowIso,
      durationMinutes: 15,
    });
    return;
  }

  if (action === 'savePrescription') {
    upsertRowById(ensureSheet(ss, 'Prescricoes'), SHEETS_SCHEMA.Prescricoes, {
      id: payload.id,
      phaseId: payload.phaseId,
      title: payload.title,
      exercisesJson: JSON.stringify(payload.exercises || []),
      updatedAt: nowIso,
    });
    return;
  }

  if (action === 'logDropoutContact') {
    upsertRowById(ensureSheet(ss, 'AlertasContato'), SHEETS_SCHEMA.AlertasContato, {
      id: payload.id || ('CNT-' + Date.now()),
      studentId: payload.studentId,
      date: payload.date || nowIso.slice(0, 10),
      by: payload.by || 'Professor',
      channel: payload.channel || 'WhatsApp',
      note: payload.note || '',
    });
    return;
  }

  if (action === 'saveTrainerChallenge') {
    upsertRowById(ensureSheet(ss, 'DesafiosTreinador'), SHEETS_SCHEMA.DesafiosTreinador, {
      id: payload.id || ('DES-' + payload.teamId),
      teamId: payload.teamId,
      submittedBy: payload.submittedBy || '',
      cardIdsJson: JSON.stringify(payload.cardIds || []),
      approved: Boolean(payload.approved),
      approvedBy: payload.approvedBy || '',
      submittedAt: payload.submittedAt || nowIso,
      approvedAt: payload.approvedAt || '',
    });
    return;
  }

  throw new Error('Ação desconhecida: ' + action);
}
