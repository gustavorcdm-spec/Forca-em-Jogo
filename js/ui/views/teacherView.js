import { APP_CONFIG } from '../../config.js';
import { MOTOR_PATTERNS, SAFETY_PROTOCOL, TRAINING_STATIONS } from '../../domain/constants.js';
import {
  canAccessWorkout,
  detectDropoutRisk,
  evaluateParq,
  formatTelHref,
  formatTurmaLabel,
  getTurmaSchedule,
  motorMasteryProgress,
  normalizeTurma,
} from '../../domain/rules.js';
import { escapeHtml, formatDateBR, icon } from '../utils.js';

function renderEmergencyBadge(student) {
  const ecName = student?.emergencyContactName || student?.screening?.emergencyContact?.name || '';
  const ecPhone = student?.emergencyContactPhone || student?.screening?.emergencyContact?.phone || '';
  const telHref = formatTelHref(ecPhone);
  if (!ecName && !ecPhone) {
    return `<div class="text-xs text-[#6B5E8A] font-medium">Contato de emergência: <em>não informado</em></div>`;
  }
  return `
    <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#DDD6FE] bg-white px-3 py-2 text-xs">
      <div class="text-[#1E1038]">
        <span class="font-extrabold text-[#4C1D95]">Emergência:</span>
        <span class="font-bold">${escapeHtml(ecName || 'Contato cadastrado')}</span>
        ${ecPhone ? `<span class="font-mono-num text-[#4C3F6B]"> · ${escapeHtml(ecPhone)}</span>` : ''}
      </div>
      ${telHref ? `
        <a href="${escapeHtml(telHref)}" class="inline-flex items-center gap-1 rounded-lg bg-[#2E1065] text-[#FFD426] px-2.5 py-1 font-extrabold hover:opacity-90">
          ${icon('phone', 'w-3.5 h-3.5')}
          <span>Ligar</span>
        </a>
      ` : ''}
    </div>
  `;
}

export function renderTeacherView({
  state,
  teacherSubTab = 'alerts',
  selectedStudentId = 'ALN-02',
  selectedPrescriptionId = 'PRESC-FASE-2',
  creatingNewStudent = false,
  turmaFilter = 'ALL',
  showSafetyProtocol = false,
}) {
  const students = state.students || [];
  const filteredStudents =
    turmaFilter === 'ALL'
      ? students
      : students.filter((s) => normalizeTurma(s.turma) === turmaFilter);

  const selectedStudent =
    students.find((s) => s.id === selectedStudentId) || students[0];

  const atRiskList = students
    .map((s) => ({
      student: s,
      risk: detectDropoutRisk(s, state.sessions, state.recoveries, state.currentYearMonth),
    }))
    .filter((entry) => entry.risk.atRisk);

  const parqPendingList = students.filter((s) => {
    const p = evaluateParq(s.screening?.parqAnswers);
    return p.hasPositive && !s.screening?.medicalClearance?.approved;
  });

  const baseSeguraCount = students.filter(
    (s) => motorMasteryProgress(s.motorMastery).hasSeloBaseSegura
  ).length;
  const baseSeguraPct = students.length ? Math.round((baseSeguraCount / students.length) * 100) : 0;
  const retainedCount = students.filter((s) => Number(s.consecutiveAbsences || 0) < 2).length;
  const retentionPct = students.length ? Math.round((retainedCount / students.length) * 100) : 0;

  const currentMonth = state.currentYearMonth || '';
  const activeStudents = students.filter((s) => canAccessWorkout(s).allowed);
  const avgAttendancePct = activeStudents.length
    ? Math.round(
        (activeStudents.reduce((acc, s) => {
          const monthSes = (state.sessions || []).filter(
            (ses) => ses.studentId === s.id && (!currentMonth || String(ses.date || '').startsWith(currentMonth))
          ).length;
          const monthRec = (state.recoveries || []).filter(
            (rec) => rec.studentId === s.id && (!currentMonth || rec.yearMonth === currentMonth)
          ).length;
          const ratio = Math.min(1, (monthSes + monthRec) / APP_CONFIG.MONTHLY_ATTENDANCE_TARGET);
          return acc + ratio;
        }, 0) /
          activeStudents.length) *
          100
      )
    : 0;

  return `
    <section class="max-w-4xl mx-auto w-full px-4 py-5 pb-8 space-y-5 animate-enter">
      <!-- Painel Roxo de Coordenação + 4 KPIs -->
      <div class="card-hero-purple p-4 sm:p-6">
        <div class="relative z-10">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span class="inline-flex items-center gap-1.5 rounded-full bg-[#FFD426] text-[#2E1065] px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider">
                ${icon('shield', 'w-3.5 h-3.5')}
                <span>Coordenação & Monitores Voluntários · IESB</span>
              </span>
              <h2 class="text-xl sm:text-2xl font-extrabold text-white mt-2">Acompanhamento (${students.length} participantes · 8 trios)</h2>
              <p class="text-xs text-[#DDD6FE] mt-0.5">${escapeHtml(APP_CONFIG.LOCATION_SHORT)} · Mar–Jun/2027 · Contrapartida (sem custo)</p>
            </div>
            <div class="flex flex-wrap gap-1.5">
              ${['ALL', '1', '2'].map((t) => `
                <button type="button" data-action="set-turma-filter" data-turma="${t}"
                  class="touch-target rounded-xl px-3 text-xs font-extrabold border-2 border-[#2E1065] cursor-pointer transition ${turmaFilter === t ? 'bg-[#FFD426] text-[#2E1065]' : 'bg-white text-[#2E1065] hover:bg-[#EDE9FE]'}">
                  ${t === 'ALL' ? `Todas (${students.length})` : t === '1' ? 'Turma 1 (18h)' : 'Turma 2 (19h)'}
                </button>
              `).join('')}
              <button type="button" data-action="toggle-safety-protocol" aria-expanded="${showSafetyProtocol}"
                class="touch-target rounded-xl px-3 text-xs font-extrabold border-2 border-[#2E1065] cursor-pointer transition inline-flex items-center gap-1.5 ${showSafetyProtocol ? 'bg-[#FEE2E2] text-[#991B1B]' : 'bg-[#B91C1C] text-white hover:opacity-95'}">
                ${icon('phone', 'w-3.5 h-3.5')}
                <span>Protocolo de Segurança / SAMU 192</span>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
            <div class="rounded-2xl border-2 border-[#2E1065] bg-white p-3 text-[#1E1038]">
              <div class="text-[11px] font-extrabold uppercase text-[#6B5E8A]">Permanência</div>
              <div class="font-mono-num text-2xl font-extrabold mt-0.5">${retentionPct}%</div>
              <div class="text-[11px] font-bold ${retentionPct >= APP_CONFIG.RETENTION_TARGET_PERCENT ? 'text-[#047857]' : 'text-[#B91C1C]'}">Meta ≥ ${APP_CONFIG.RETENTION_TARGET_PERCENT}% (≥ ${APP_CONFIG.MIN_COMPLETERS_TARGET} concl.)</div>
            </div>
            <div class="rounded-2xl border-2 border-[#2E1065] bg-white p-3 text-[#1E1038]">
              <div class="text-[11px] font-extrabold uppercase text-[#6B5E8A]">Frequência Média</div>
              <div class="font-mono-num text-2xl font-extrabold mt-0.5">${avgAttendancePct}%</div>
              <div class="text-[11px] font-bold ${avgAttendancePct >= APP_CONFIG.ATTENDANCE_TARGET_PERCENT ? 'text-[#047857]' : 'text-[#B91C1C]'}">Meta ≥ ${APP_CONFIG.ATTENDANCE_TARGET_PERCENT}% (alerta &lt; 7/mês)</div>
            </div>
            <div class="rounded-2xl border-2 border-[#2E1065] bg-[#FFD426] p-3 text-[#2E1065]">
              <div class="text-[11px] font-extrabold uppercase text-[#4C1D95]">Selo Base Segura</div>
              <div class="font-mono-num text-2xl font-extrabold mt-0.5">${baseSeguraPct}%</div>
              <div class="text-[11px] font-bold">${baseSeguraCount}/${students.length} (meta ≥ ${APP_CONFIG.BASE_SEGURA_TARGET_PERCENT}%)</div>
            </div>
            <div class="rounded-2xl border-2 border-[#2E1065] bg-white p-3 text-[#1E1038]">
              <div class="text-[11px] font-extrabold uppercase text-[#6B5E8A]">Radar & PAR-Q</div>
              <div class="font-mono-num text-2xl font-extrabold text-[#B91C1C] mt-0.5">${atRiskList.length} <span class="text-sm text-[#4C1D95]">/ ${parqPendingList.length}</span></div>
              <div class="text-[11px] font-medium text-[#4C3F6B]">&lt; 7/mês, ≥ 2 faltas, PSE ≥ 9</div>
            </div>
          </div>

          <div class="grid grid-cols-3 sm:grid-cols-6 gap-1.5 p-1.5 rounded-2xl bg-[#2E1065] mt-4">
            ${[
              ['alerts', `Alertas (${atRiskList.length + parqPendingList.length})`],
              ['mastery', 'Motor'],
              ['assessments', 'Avaliação'],
              ['prescriptions', 'Prescrição'],
              ['students', 'Alunos'],
              ['qrcodes', 'QR Codes'],
            ].map(([key, label]) => `
              <button type="button" data-action="switch-teacher-tab" data-tab="${key}"
                class="touch-target rounded-xl px-1.5 text-[11px] sm:text-xs font-extrabold cursor-pointer transition truncate ${teacherSubTab === key ? 'bg-[#FFD426] text-[#2E1065]' : 'text-[#EDE9FE] hover:bg-white/10'}">
                ${escapeHtml(label)}
              </button>
            `).join('')}
          </div>
        </div>
      </div>

      ${showSafetyProtocol ? renderSafetyProtocolPanel(students, selectedStudent) : ''}

      ${teacherSubTab === 'alerts' ? renderAlertsTab(atRiskList, parqPendingList, state.dropoutContacts, state.trainerChallenges) : ''}
      ${teacherSubTab === 'mastery' ? renderMasteryTab(filteredStudents) : ''}
      ${teacherSubTab === 'assessments' ? renderAssessmentsTab(students, selectedStudent) : ''}
      ${teacherSubTab === 'prescriptions' ? renderPrescriptionsAndManualTab(state, students, selectedStudent, selectedPrescriptionId) : ''}
      ${teacherSubTab === 'students' ? renderStudentsEditorTab(state, students, selectedStudent, creatingNewStudent) : ''}
      ${teacherSubTab === 'qrcodes' ? renderQrCodesTab(students) : ''}
    </section>
  `;
}

function renderSafetyProtocolPanel(students, selectedStudent) {
  return `
    <div id="safety-protocol-panel" class="card-athletic border-[#B91C1C] bg-[#FEF2F2] p-4 sm:p-5 space-y-4 animate-enter">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span class="inline-flex items-center gap-1.5 rounded-full bg-[#B91C1C] text-white px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
            ${icon('alert', 'w-3.5 h-3.5')}
            <span>Emergência & Conduta Clínica</span>
          </span>
          <h3 class="text-lg sm:text-xl font-extrabold text-[#7F1D1D] mt-1.5">${escapeHtml(SAFETY_PROTOCOL.title)}</h3>
        </div>
        <div class="flex items-center gap-2">
          <a href="tel:192" class="touch-target inline-flex items-center gap-2 rounded-xl border-2 border-[#2E1065] bg-[#B91C1C] text-white px-4 text-sm font-extrabold shadow-[0_3px_0_#2E1065] hover:opacity-95">
            ${icon('phone', 'w-4 h-4')}
            <span>Acionar SAMU (192)</span>
          </a>
          <button type="button" data-action="toggle-safety-protocol"
            class="touch-target rounded-xl border-2 border-[#2E1065] bg-white text-[#2E1065] px-3 text-xs font-extrabold cursor-pointer">
            Fechar
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        ${SAFETY_PROTOCOL.rules.map((rule) => `
          <div class="rounded-2xl border-2 border-[#FECACA] bg-white p-3.5">
            <div class="text-sm font-extrabold text-[#7F1D1D]">${escapeHtml(rule.title)}</div>
            <p class="text-xs text-[#4C3F6B] mt-1 font-medium">${escapeHtml(rule.detail)}</p>
          </div>
        `).join('')}
      </div>

      <div class="rounded-2xl border-2 border-[#2E1065] bg-white p-3.5 space-y-2.5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <label for="safety-select-student" class="text-xs font-extrabold uppercase text-[#4C1D95]">
            Consultar Contato de Emergência do Participante
          </label>
          <select id="safety-select-student" data-action="teacher-select-student"
            class="touch-target rounded-xl border-2 border-[#2E1065] bg-[#F8F7FC] px-3 text-xs font-bold">
            ${students.map((s) => `
              <option value="${escapeHtml(s.id)}" ${s.id === selectedStudent?.id ? 'selected' : ''}>
                ${escapeHtml(s.code)} — ${escapeHtml(s.name)} (${escapeHtml(formatTurmaLabel(s.turma))})
              </option>
            `).join('')}
          </select>
        </div>
        ${selectedStudent ? renderEmergencyBadge(selectedStudent) : ''}
      </div>
    </div>
  `;
}

function renderAlertsTab(atRiskList, parqPendingList, contacts, trainerChallenges) {
  const pendingChallenges = (trainerChallenges || []).filter((c) => !c.approved);

  return `
    <div class="space-y-4">
      <div class="card-athletic p-4 sm:p-5">
        <h3 class="text-lg font-extrabold text-[#1E1038]">Liberação Médica PAR-Q (${parqPendingList.length})</h3>
        <p class="text-xs text-[#4C3F6B] mt-0.5">Alunos com resposta positiva permanecem bloqueados até liberação médica.</p>
        ${parqPendingList.length === 0 ? `
          <p class="text-sm text-[#047857] font-extrabold mt-3">✓ Nenhuma pendência médica no momento.</p>
        ` : `
          <div class="space-y-3 mt-3">
            ${parqPendingList.map((s) => `
              <form class="form-parq-clearance rounded-2xl border-2 border-[#B91C1C] bg-[#FEE2E2]/70 p-4 space-y-2.5" data-student-id="${escapeHtml(s.id)}">
                <div>
                  <div class="font-extrabold text-[#1E1038]">${escapeHtml(s.name)} (${escapeHtml(s.code)} · ${escapeHtml(formatTurmaLabel(s.turma))})</div>
                  <div class="text-xs font-semibold text-[#7F1D1D]">${escapeHtml(s.screening?.anamnese?.notes || 'PAR-Q positivo relatado.')}</div>
                </div>
                ${renderEmergencyBadge(s)}
                <div class="flex flex-col sm:flex-row gap-2">
                  <input name="note" type="text" required placeholder="Ex.: Atestado médico validado em sala"
                    class="flex-1 touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm" />
                  <button type="submit" class="btn-kinetic-emerald px-4 text-xs sm:text-sm cursor-pointer">
                    ${icon('check', 'w-4 h-4')}
                    <span>Registrar Liberação</span>
                  </button>
                </div>
              </form>
            `).join('')}
          </div>
        `}
      </div>

      <div class="card-athletic p-4 sm:p-5">
        <h3 class="text-lg font-extrabold text-[#1E1038]">Radar de Evasão (${atRiskList.length})</h3>
        <p class="text-xs text-[#4C3F6B] mt-0.5">Acionado automaticamente para frequência &lt; 7 sessões/mês, 2 faltas seguidas ou relato de PSE ≥ 9.</p>
        <div class="space-y-3 mt-3">
          ${atRiskList.map(({ student, risk }) => {
            const logs = (contacts || []).filter((c) => c.studentId === student.id);
            return `
              <div class="rounded-2xl border-2 border-[#DDD6FE] p-4 bg-[#F8F7FC] space-y-2.5">
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div class="font-extrabold text-[#1E1038]">${escapeHtml(student.name)} (${escapeHtml(student.code)} · ${escapeHtml(formatTurmaLabel(student.turma))})</div>
                    <div class="text-xs font-bold text-[#B91C1C] mt-0.5">${escapeHtml(risk.reasons.join(' · '))}</div>
                  </div>
                  <span class="text-xs font-extrabold uppercase px-2.5 py-1 rounded-full border border-[#B91C1C] bg-[#FEE2E2] text-[#991B1B]">
                    Risco ${escapeHtml(risk.severity)}
                  </span>
                </div>
                ${renderEmergencyBadge(student)}
                ${logs.length ? `
                  <div class="text-xs bg-white border border-[#DDD6FE] rounded-xl p-2.5 text-[#4C3F6B] font-medium">
                    Último acolhimento (${formatDateBR(logs[logs.length - 1].date)}): ${escapeHtml(logs[logs.length - 1].note)}
                  </div>
                ` : ''}
                <form class="form-dropout-contact flex flex-col sm:flex-row gap-2" data-student-id="${escapeHtml(student.id)}">
                  <input name="note" type="text" required placeholder="Registrar contato preventivo ou ajuste de carga..."
                    class="flex-1 touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm" />
                  <button type="submit" class="btn-kinetic-yellow px-4 text-xs sm:text-sm cursor-pointer">
                    Salvar Acolhimento
                  </button>
                </form>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      ${pendingChallenges.length ? `
        <div class="card-athletic p-4 sm:p-5">
          <h3 class="text-lg font-extrabold text-[#1E1038]">Desafios do Treinador Aguardando Validação (${pendingChallenges.length})</h3>
          <div class="space-y-2.5 mt-3">
            ${pendingChallenges.map((c) => `
              <div class="rounded-2xl border-2 border-[#DDD6FE] p-3.5 bg-[#F8F7FC] flex flex-wrap items-center justify-between gap-3">
                <div class="text-sm">
                  <div class="font-extrabold text-[#1E1038]">Equipe ${escapeHtml(c.teamId)} · ${c.cardIds.length} cartas escolhidas</div>
                  <div class="text-xs text-[#4C3F6B] font-mono-num">${escapeHtml(c.cardIds.join(', '))}</div>
                </div>
                <button type="button" data-action="approve-trainer-challenge" data-challenge-id="${escapeHtml(c.id)}"
                  class="btn-kinetic-emerald px-4 text-xs cursor-pointer">
                  Aprovar Sessão da Equipe
                </button>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function renderMasteryTab(students) {
  return `
    <div class="card-athletic p-4 sm:p-5 space-y-4">
      <div>
        <h3 class="text-lg font-extrabold text-[#1E1038]">Validação de Domínio Motor (Selo Base Segura)</h3>
        <p class="text-xs text-[#4C3F6B] mt-0.5">Toque para carimbar cada padrão executado com técnica segura. Ao completar os 5, o selo é liberado.</p>
      </div>

      <!-- Cards responsivos no celular (sem rolagem apertada) -->
      <div class="space-y-3 md:hidden">
        ${students.map((s) => {
          const progress = motorMasteryProgress(s.motorMastery);
          return `
            <div class="rounded-2xl border-2 border-[#DDD6FE] bg-[#F8F7FC] p-3.5 space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <div class="font-extrabold text-sm text-[#1E1038]">${escapeHtml(s.name)}</div>
                  <div class="text-xs text-[#6B5E8A] font-mono-num">${escapeHtml(s.code)} · ${escapeHtml(formatTurmaLabel(s.turma))}</div>
                </div>
                <span class="text-xs font-extrabold px-2.5 py-1 rounded-full border ${progress.hasSeloBaseSegura ? 'bg-[#FFD426] text-[#2E1065] border-[#2E1065]' : 'bg-white text-[#4C3F6B] border-[#DDD6FE]'}">
                  ${progress.hasSeloBaseSegura ? '★ Base Segura' : `${progress.validatedCount}/5`}
                </span>
              </div>
              <div class="grid grid-cols-2 gap-1.5">
                ${MOTOR_PATTERNS.map((p) => {
                  const ok = Boolean(s.motorMastery?.[p.id]);
                  return `
                    <button type="button" data-action="toggle-motor-pattern"
                      data-student-id="${escapeHtml(s.id)}" data-pattern-id="${escapeHtml(p.id)}" data-next="${ok ? '0' : '1'}"
                      class="tactile-tile touch-target rounded-xl px-2.5 text-xs font-extrabold flex items-center justify-between cursor-pointer ${ok ? 'bg-[#FFD426] text-[#2E1065] border-[#2E1065]' : 'bg-white text-[#4C3F6B] border-[#DDD6FE]'}">
                      <span class="truncate">${escapeHtml(p.name.split(' ')[0])}</span>
                      <span>${ok ? '✓' : '—'}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Matriz compacta no tablet/desktop -->
      <div class="hidden md:block overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b-2 border-[#2E1065] text-[11px] font-extrabold uppercase text-[#4C1D95]">
              <th class="py-2.5 pr-3">Participante</th>
              ${MOTOR_PATTERNS.map((p) => `<th class="py-2.5 px-2 text-center">${escapeHtml(p.name.split(' ')[0])}</th>`).join('')}
              <th class="py-2.5 pl-2 text-right">Selo</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#EDE9FE] text-sm">
            ${students.map((s) => {
              const progress = motorMasteryProgress(s.motorMastery);
              return `
                <tr>
                  <td class="py-2.5 pr-3">
                    <div class="font-extrabold text-[#1E1038]">${escapeHtml(s.name)}</div>
                    <div class="text-xs text-[#6B5E8A] font-mono-num">${escapeHtml(s.code)} · ${escapeHtml(formatTurmaLabel(s.turma))}</div>
                  </td>
                  ${MOTOR_PATTERNS.map((p) => {
                    const ok = Boolean(s.motorMastery?.[p.id]);
                    return `
                      <td class="py-2 px-1 text-center">
                        <button type="button" data-action="toggle-motor-pattern"
                          data-student-id="${escapeHtml(s.id)}" data-pattern-id="${escapeHtml(p.id)}" data-next="${ok ? '0' : '1'}"
                          class="tactile-tile touch-target w-11 rounded-xl text-xs font-extrabold cursor-pointer ${ok ? 'bg-[#FFD426] text-[#2E1065] border-[#2E1065] shadow-[0_2px_0_#2E1065]' : 'bg-white text-[#6B5E8A] border-[#DDD6FE]'}"
                          aria-label="${escapeHtml(p.name)} para ${escapeHtml(s.name)}">
                          ${ok ? '✓' : '—'}
                        </button>
                      </td>
                    `;
                  }).join('')}
                  <td class="py-2 pl-2 text-right font-mono-num text-xs font-extrabold ${progress.hasSeloBaseSegura ? 'text-[#4C1D95]' : 'text-[#6B5E8A]'}">
                    ${progress.hasSeloBaseSegura ? '★ Base Segura' : `${progress.validatedCount}/5`}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderAssessmentsTab(students, selectedStudent) {
  const init = selectedStudent.assessments?.physicalInitial || {};
  const fin = selectedStudent.assessments?.physicalFinal || {};

  return `
    <div class="card-athletic p-4 sm:p-5 space-y-4">
      <div>
        <h3 class="text-lg font-extrabold text-[#1E1038]">Bateria Física (Semana 1 e Semana 12)</h3>
        <p class="text-xs text-[#4C3F6B] mt-0.5">Registre os testes presenciais padronizados (Sentar/Levantar 30s, Flexão adaptada e Prancha isométrica).</p>
      </div>

      <div>
        <label for="teacher-select-student-eval" class="block text-xs font-extrabold uppercase text-[#4C1D95] mb-1">Participante</label>
        <select id="teacher-select-student-eval" data-action="teacher-select-student"
          class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm font-bold">
          ${students.map((s) => `
            <option value="${escapeHtml(s.id)}" ${s.id === selectedStudent.id ? 'selected' : ''}>
              ${escapeHtml(s.code)} — ${escapeHtml(s.name)} (${escapeHtml(formatTurmaLabel(s.turma))})
            </option>
          `).join('')}
        </select>
      </div>

      <form id="form-physical-evaluation" data-student-id="${escapeHtml(selectedStudent.id)}" class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="rounded-2xl border-2 border-[#DDD6FE] p-4 bg-[#F8F7FC] space-y-3">
            <h4 class="text-sm font-extrabold text-[#4C1D95]">Semana 1 (Inicial)</h4>
            <div>
              <label class="block text-xs font-bold text-[#4C3F6B] mb-1">Sentar e Levantar 30s (reps)</label>
              <input name="init_sitStand30s" type="number" min="0" value="${Number(init.sitStand30s ?? 0)}" class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 font-mono-num text-sm font-bold" />
            </div>
            <div>
              <label class="block text-xs font-bold text-[#4C3F6B] mb-1">Flexão Adaptada (reps)</label>
              <input name="init_adaptedPushup" type="number" min="0" value="${Number(init.adaptedPushup ?? 0)}" class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 font-mono-num text-sm font-bold" />
            </div>
            <div>
              <label class="block text-xs font-bold text-[#4C3F6B] mb-1">Prancha Isométrica (segundos)</label>
              <input name="init_plankSeconds" type="number" min="0" value="${Number(init.plankSeconds ?? 0)}" class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 font-mono-num text-sm font-bold" />
            </div>
          </div>

          <div class="rounded-2xl border-2 border-[#2E1065] p-4 bg-[#FEF9C3]/50 space-y-3">
            <h4 class="text-sm font-extrabold text-[#2E1065]">Semana 12 (Final)</h4>
            <div>
              <label class="block text-xs font-bold text-[#4C1D95] mb-1">Sentar e Levantar 30s (reps)</label>
              <input name="fin_sitStand30s" type="number" min="0" value="${fin.sitStand30s ?? ''}" placeholder="Aguardando Sem 12" class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 font-mono-num text-sm font-bold" />
            </div>
            <div>
              <label class="block text-xs font-bold text-[#4C1D95] mb-1">Flexão Adaptada (reps)</label>
              <input name="fin_adaptedPushup" type="number" min="0" value="${fin.adaptedPushup ?? ''}" placeholder="Aguardando Sem 12" class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 font-mono-num text-sm font-bold" />
            </div>
            <div>
              <label class="block text-xs font-bold text-[#4C1D95] mb-1">Prancha Isométrica (segundos)</label>
              <input name="fin_plankSeconds" type="number" min="0" value="${fin.plankSeconds ?? ''}" placeholder="Aguardando Sem 12" class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 font-mono-num text-sm font-bold" />
            </div>
          </div>
        </div>
        <button type="submit" class="btn-kinetic-yellow w-full px-5 text-sm cursor-pointer">
          ${icon('check', 'w-4 h-4')}
          <span>Salvar Avaliação Física de ${escapeHtml(selectedStudent.name.split(' ')[0])}</span>
        </button>
      </form>
    </div>
  `;
}

function renderPrescriptionsAndManualTab(state, students, selectedStudent, selectedPrescriptionId) {
  const prescriptions = state.prescriptions || [];
  const activePresc = prescriptions.find((p) => p.id === selectedPrescriptionId) || prescriptions[0];

  return `
    <div class="space-y-4">
      <!-- Registro Manual para Aluno sem Celular -->
      <form id="form-manual-session" class="card-athletic p-4 sm:p-5 space-y-3">
        <div>
          <h3 class="text-lg font-extrabold text-[#1E1038]">Registro Manual em Sala (Aluno sem Celular)</h3>
          <p class="text-xs text-[#4C3F6B]">Inclusão integral: credita presença, PSE e observação técnica diretamente para o aluno.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select name="studentId" class="touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm font-bold">
            ${students.map((s) => `
              <option value="${escapeHtml(s.id)}" ${s.id === selectedStudent.id ? 'selected' : ''}>
                ${escapeHtml(s.code)} — ${escapeHtml(s.name)}
              </option>
            `).join('')}
          </select>
          <input name="pse" type="number" min="1" max="10" value="6" required aria-label="PSE"
            class="touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 font-mono-num text-sm font-bold" placeholder="PSE (1-10)" />
          <input name="notes" type="text" value="Registrado pelo Monitor Voluntário em sala"
            class="touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm" />
        </div>
        <button type="submit" class="btn-kinetic-purple w-full sm:w-auto px-5 text-sm cursor-pointer">
          Lançar Sessão Manualmente
        </button>
      </form>

      <!-- Editor Completo de Prescrições & Bi-sets por ID único -->
      <div class="card-athletic p-4 sm:p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-lg font-extrabold text-[#1E1038]">Editor de Prescrições & Bi-sets (por ID)</h3>
            <p class="text-xs text-[#4C3F6B]">Edite título, séries, repetições, cargas e combine exercícios em Bi-set (A + B).</p>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#EDE9FE] border-2 border-[#2E1065]">
          ${prescriptions.map((p, i) => `
            <button type="button" data-action="select-prescription" data-prescription-id="${escapeHtml(p.id)}"
              class="touch-target rounded-xl px-2 text-xs font-extrabold cursor-pointer ${activePresc?.id === p.id ? 'bg-[#4C1D95] text-[#FFD426]' : 'text-[#4C1D95]'}">
              Fase ${i + 1}
            </button>
          `).join('')}
        </div>

        ${activePresc ? `
          <form id="form-edit-prescription-full" class="space-y-4" data-prescription-id="${escapeHtml(activePresc.id)}">
            <div>
              <label for="presc-title-input" class="block text-xs font-extrabold uppercase text-[#4C1D95] mb-1">
                Título da Prescrição (<span class="font-mono-num">${escapeHtml(activePresc.id)}</span>)
              </label>
              <input id="presc-title-input" name="title" type="text" value="${escapeHtml(activePresc.title)}" required
                class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm font-bold" />
            </div>

            <div class="space-y-3">
              ${activePresc.exercises.map((ex, idx) => `
                <div class="rounded-2xl border-2 border-[#DDD6FE] bg-[#F8F7FC] p-3.5 space-y-3" data-ex-row="${escapeHtml(ex.id)}">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="font-mono-num text-xs font-extrabold text-white bg-[#4C1D95] px-2.5 py-1 rounded-lg">
                      Estação ${idx + 1} · ${escapeHtml(ex.id)}
                    </span>
                    <div class="flex items-center gap-2">
                      <label class="inline-flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1 text-xs font-extrabold cursor-pointer ${ex.isBiset ? 'border-[#2E1065] bg-[#FFD426] text-[#2E1065]' : 'border-[#DDD6FE] bg-white text-[#4C3F6B]'}">
                        <input type="checkbox" data-action="toggle-ex-biset-field" data-ex-id="${escapeHtml(ex.id)}" name="ex_${idx}_isBiset" ${ex.isBiset ? 'checked' : ''} class="accent-[#4C1D95]" />
                        <span>Bi-set (A+B)</span>
                      </label>
                      <button type="button" data-action="remove-prescription-exercise" data-prescription-id="${escapeHtml(activePresc.id)}" data-ex-id="${escapeHtml(ex.id)}"
                        class="touch-target rounded-xl border-2 border-[#B91C1C] bg-[#FEE2E2] text-[#991B1B] px-2.5 text-xs font-extrabold cursor-pointer">
                        Remover
                      </button>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label class="block text-[11px] font-bold text-[#4C3F6B] mb-1">Exercício A</label>
                      <input name="ex_${idx}_name" type="text" value="${escapeHtml(ex.name)}" required
                        class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm font-bold" />
                    </div>
                    <div>
                      <label class="block text-[11px] font-bold text-[#4C3F6B] mb-1">Padrão Motor</label>
                      <select name="ex_${idx}_pattern" class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm font-bold">
                        ${MOTOR_PATTERNS.map((mp) => `<option value="${escapeHtml(mp.id)}" ${ex.pattern === mp.id ? 'selected' : ''}>${escapeHtml(mp.name)}</option>`).join('')}
                      </select>
                    </div>
                  </div>

                  <div class="grid grid-cols-3 gap-2">
                    <div>
                      <label class="block text-[11px] font-bold text-[#4C3F6B] mb-1">Séries</label>
                      <input name="ex_${idx}_sets" type="number" min="1" max="10" value="${Number(ex.sets || 3)}" required
                        class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-2.5 font-mono-num text-sm font-bold" />
                    </div>
                    <div>
                      <label class="block text-[11px] font-bold text-[#4C3F6B] mb-1">Reps</label>
                      <input name="ex_${idx}_reps" type="text" value="${escapeHtml(ex.reps)}" required
                        class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-2.5 font-mono-num text-sm font-bold" />
                    </div>
                    <div>
                      <label class="block text-[11px] font-bold text-[#4C3F6B] mb-1">Carga (kg)</label>
                      <input name="ex_${idx}_defaultLoad" type="number" min="0" max="500" value="${Number(ex.defaultLoad || 0)}"
                        class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-2.5 font-mono-num text-sm font-bold" />
                    </div>
                  </div>

                  ${ex.isBiset ? `
                    <div class="rounded-xl border-2 border-[#2E1065] bg-[#FEF9C3]/70 p-3 space-y-2.5">
                      <div class="text-[11px] font-extrabold uppercase tracking-wider text-[#2E1065]">+ Exercício B do Bi-set (sem descanso)</div>
                      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <div class="sm:col-span-1">
                          <label class="block text-[11px] font-bold text-[#4C1D95] mb-1">Nome Exercício B</label>
                          <input name="ex_${idx}_partnerName" type="text" value="${escapeHtml(ex.partnerName || '')}" placeholder="Ex.: Elevação Lateral"
                            class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm font-bold" />
                        </div>
                        <div>
                          <label class="block text-[11px] font-bold text-[#4C1D95] mb-1">Reps B</label>
                          <input name="ex_${idx}_partnerReps" type="text" value="${escapeHtml(ex.partnerReps || ex.reps)}"
                            class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-2.5 font-mono-num text-sm font-bold" />
                        </div>
                        <div>
                          <label class="block text-[11px] font-bold text-[#4C1D95] mb-1">Carga B (kg)</label>
                          <input name="ex_${idx}_partnerLoad" type="number" min="0" max="500" value="${Number(ex.partnerLoad ?? 0)}"
                            class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-2.5 font-mono-num text-sm font-bold" />
                        </div>
                      </div>
                    </div>
                  ` : ''}
                </div>
              `).join('')}
            </div>

            <div class="flex flex-col sm:flex-row gap-2.5">
              <button type="button" data-action="add-prescription-exercise" data-prescription-id="${escapeHtml(activePresc.id)}"
                class="btn-kinetic-white px-4 text-sm cursor-pointer">
                + Adicionar Estação / Bi-set
              </button>
              <button type="submit" class="btn-kinetic-yellow flex-1 px-5 text-sm cursor-pointer">
                ${icon('check', 'w-4 h-4')}
                <span>Salvar Prescrição (${escapeHtml(activePresc.id)})</span>
              </button>
            </div>
          </form>
        ` : ''}
      </div>
    </div>
  `;
}

function renderStudentsEditorTab(state, students, selectedStudent, creatingNewStudent) {
  const teams = state.teams || [];
  const nextNumber = String(students.length + 1).padStart(2, '0');
  const formStudent = creatingNewStudent
    ? {
        id: `ALN-${nextNumber}`,
        code: `ALN-${nextNumber}`,
        pin: `10${nextNumber}`,
        name: '',
        age: 30,
        turma: '1',
        teamId: teams[0]?.id || 'EQ-A1',
        currentWeek: state.currentWeek || 1,
        consecutiveAbsences: 0,
        emergencyContactName: '',
        emergencyContactPhone: '',
      }
    : selectedStudent;
  const normalizedFormTurma = normalizeTurma(formStudent.turma);
  const ecName = formStudent.emergencyContactName || formStudent.screening?.emergencyContact?.name || '';
  const ecPhone = formStudent.emergencyContactPhone || formStudent.screening?.emergencyContact?.phone || '';

  return `
    <div class="card-athletic p-4 sm:p-5 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="text-lg font-extrabold text-[#1E1038]">Cadastro e Edição de Alunos (por ID)</h3>
          <p class="text-xs text-[#4C3F6B]">Público adulto sem limite máximo de idade · Edite turma, trio, contato de emergência, semana, faltas ou PIN.</p>
        </div>
        <button type="button" data-action="new-student-profile"
          class="btn-kinetic-purple px-4 text-xs sm:text-sm cursor-pointer">
          ${creatingNewStudent ? 'Voltar para Lista' : '+ Novo Participante'}
        </button>
      </div>

      ${!creatingNewStudent ? `
        <div class="space-y-2.5">
          <div>
            <label for="teacher-select-student-profile" class="block text-xs font-extrabold uppercase text-[#4C1D95] mb-1">Selecionar Participante</label>
            <select id="teacher-select-student-profile" data-action="teacher-select-student"
              class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm font-bold">
              ${students.map((s) => `
                <option value="${escapeHtml(s.id)}" ${s.id === selectedStudent.id ? 'selected' : ''}>
                  ${escapeHtml(s.code)} — ${escapeHtml(s.name)} (${escapeHtml(formatTurmaLabel(s.turma))})
                </option>
              `).join('')}
            </select>
          </div>
          ${renderEmergencyBadge(selectedStudent)}
        </div>
      ` : ''}

      <form id="form-student-profile" data-student-id="${escapeHtml(formStudent.id)}" class="space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block text-xs font-bold text-[#4C3F6B] mb-1">Código / ID</label>
            <input name="code" type="text" value="${escapeHtml(formStudent.code)}" readonly
              class="w-full touch-target rounded-xl border-2 border-[#DDD6FE] bg-[#F5F3FF] px-3 font-mono-num text-sm font-extrabold text-[#4C1D95]" />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-xs font-bold text-[#4C3F6B] mb-1">Nome completo</label>
            <input name="name" type="text" value="${escapeHtml(formStudent.name)}" required placeholder="Ex.: João Pedro Almeida"
              class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm font-bold" />
          </div>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label class="block text-xs font-bold text-[#4C3F6B] mb-1">Idade (informativo)</label>
            <input name="age" type="number" min="18" value="${Number(formStudent.age || 30)}" required
              class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 font-mono-num text-sm font-bold" />
          </div>
          <div>
            <label class="block text-xs font-bold text-[#4C3F6B] mb-1">Turma</label>
            <select name="turma" class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm font-bold">
              <option value="1" ${normalizedFormTurma === '1' ? 'selected' : ''}>Turma 1 (18h–18h50)</option>
              <option value="2" ${normalizedFormTurma === '2' ? 'selected' : ''}>Turma 2 (19h–19h50)</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-[#4C3F6B] mb-1">Trio / Equipe</label>
            <select name="teamId" class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm font-bold">
              ${teams.map((t) => `<option value="${escapeHtml(t.id)}" ${formStudent.teamId === t.id ? 'selected' : ''}>${escapeHtml(t.name)} (${escapeHtml(formatTurmaLabel(t.turma))})</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-bold text-[#4C3F6B] mb-1">PIN de Acesso</label>
            <input name="pin" type="text" maxlength="6" value="${escapeHtml(formStudent.pin)}" required
              class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 font-mono-num text-sm font-bold" />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border-2 border-[#DDD6FE] bg-[#F8F7FC] p-3">
          <div>
            <label class="block text-xs font-bold text-[#4C1D95] mb-1">Nome do Contato de Emergência</label>
            <input name="emergencyContactName" type="text" value="${escapeHtml(ecName)}" placeholder="Ex.: Maria Souza (familiar)"
              class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm font-bold" />
          </div>
          <div>
            <label class="block text-xs font-bold text-[#4C1D95] mb-1">Telefone de Emergência</label>
            <input name="emergencyContactPhone" type="tel" inputmode="tel" value="${escapeHtml(ecPhone)}" placeholder="Ex.: (61) 99999-0000"
              class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 font-mono-num text-sm font-bold" />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-[#4C3F6B] mb-1">Semana do Ciclo (1–12)</label>
            <input name="currentWeek" type="number" min="1" max="12" value="${Number(formStudent.currentWeek || 1)}" required
              class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 font-mono-num text-sm font-bold" />
          </div>
          <div>
            <label class="block text-xs font-bold text-[#4C3F6B] mb-1">Faltas Consecutivas</label>
            <input name="consecutiveAbsences" type="number" min="0" max="12" value="${Number(formStudent.consecutiveAbsences || 0)}" required
              class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 font-mono-num text-sm font-bold" />
          </div>
        </div>

        <button type="submit" class="btn-kinetic-yellow w-full px-5 text-sm cursor-pointer">
          ${icon('check', 'w-4 h-4')}
          <span>${creatingNewStudent ? `Cadastrar ${escapeHtml(formStudent.code)}` : `Salvar Alterações de ${escapeHtml(formStudent.code)}`}</span>
        </button>
      </form>
    </div>
  `;
}

function renderQrCodesTab(students) {
  const origin = typeof globalThis.location !== 'undefined' && globalThis.location.origin
    ? globalThis.location.origin
    : 'https://forca-em-jogo.pages.dev';

  return `
    <div class="card-athletic p-4 sm:p-5 space-y-4">
      <div>
        <h3 class="text-lg font-extrabold text-[#1E1038]">Etiquetas QR Code — 4 Estações em Rodízio de Trios</h3>
        <p class="text-xs text-[#4C3F6B] mt-0.5">Use estas URLs nos QR Codes plastificados da ${escapeHtml(APP_CONFIG.LOCATION_SHORT)} (1 trio por estação: 1 executa, 2 cumprem 60–90s com Cartas Relâmpago).</p>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono-num">
        ${TRAINING_STATIONS.map((st) => {
          const url = `${origin}/?checkin=1&estacao=${encodeURIComponent(st.qrParam)}`;
          return `
            <div class="rounded-2xl border-2 border-[#2E1065] p-3.5 bg-[#F8F7FC]">
              <div class="font-sans font-extrabold text-sm text-[#4C1D95] flex items-center gap-1.5">
                ${icon('qr', 'w-4 h-4')}
                <span>${escapeHtml(st.title)}</span>
              </div>
              <p class="font-sans text-[11px] text-[#4C3F6B] mt-1">${escapeHtml(st.description)}</p>
              <div class="text-[#1E1038] break-all mt-1.5 font-semibold">${escapeHtml(url)}</div>
            </div>
          `;
        }).join('')}
      </div>
      <div class="border-t-2 border-[#EDE9FE] pt-3">
        <p class="text-xs font-bold text-[#4C3F6B] mb-2">Exemplo de acesso direto por aluno (ALN-01..ALN-24):</p>
        <div class="text-xs font-mono-num font-bold text-[#2E1065] bg-[#FFD426] border-2 border-[#2E1065] rounded-xl p-3 break-all">
          ${escapeHtml(`${origin}/?aluno=${students[0]?.code || 'ALN-01'}&checkin=1`)}
        </div>
      </div>
    </div>
  `;
}
