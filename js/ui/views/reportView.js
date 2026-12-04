import { buildIndividualEvolutionReport } from '../../domain/rules.js';
import { escapeHtml, icon } from '../utils.js';

export function renderReportView({ state, session, selectedStudentId }) {
  const targetId = session.role === 'student' ? session.studentId : (selectedStudentId || 'ALN-01');
  const report = buildIndividualEvolutionReport(state, targetId);

  if (!report) {
    return `<section class="max-w-3xl mx-auto px-4 py-8"><p class="text-sm">Participante não encontrado.</p></section>`;
  }

  return `
    <section class="max-w-3xl mx-auto w-full px-4 py-5 pb-28 space-y-5 print-container animate-enter">
      <div class="card-hero-purple p-5 sm:p-6">
        <div class="relative z-10">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span class="inline-flex items-center gap-1.5 rounded-full bg-[#FFD426] text-[#2E1065] px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider">
                ${icon('award', 'w-3.5 h-3.5')}
                <span>Relatório Individual · 12 Semanas</span>
              </span>
              <h2 class="text-2xl sm:text-3xl font-extrabold text-white mt-2">${escapeHtml(report.studentName)}</h2>
              <p class="text-xs text-[#EDE9FE] mt-0.5">
                Código <span class="font-mono-num font-extrabold text-[#FFD426]">${escapeHtml(report.studentCode)}</span> · Turma ${escapeHtml(report.turma)} · Centro Universitário IESB
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2 no-print">
              ${session.role === 'teacher' ? `
                <select data-action="report-select-student" aria-label="Selecionar aluno do relatório"
                  class="touch-target rounded-xl border-2 border-[#2E1065] bg-white text-[#1E1038] px-3 text-xs font-bold">
                  ${state.students.map((s) => `
                    <option value="${escapeHtml(s.id)}" ${s.id === report.studentId ? 'selected' : ''}>
                      ${escapeHtml(s.code)} — ${escapeHtml(s.name)}
                    </option>
                  `).join('')}
                </select>
              ` : ''}
              <button type="button" data-action="print-report" class="btn-kinetic-yellow px-4 text-xs sm:text-sm cursor-pointer">
                ${icon('printer', 'w-4 h-4')}
                <span>Imprimir / Salvar PDF</span>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5">
            <div class="rounded-2xl border-2 border-[#2E1065] bg-white p-3 text-[#1E1038]">
              <div class="text-[11px] font-extrabold uppercase text-[#6B5E8A]">Assiduidade</div>
              <div class="font-mono-num text-2xl font-extrabold mt-0.5">${report.attendancePct}%</div>
              <div class="text-[11px] font-bold text-[#4C3F6B]">${report.attendedCount}/${report.scheduledSessions} sessões</div>
            </div>
            <div class="rounded-2xl border-2 border-[#2E1065] bg-[#FFD426] p-3 text-[#2E1065]">
              <div class="text-[11px] font-extrabold uppercase text-[#4C1D95]">Base Segura</div>
              <div class="font-mono-num text-2xl font-extrabold mt-0.5">
                ${report.motor.validatedCount}/${report.motor.total}
              </div>
              <div class="text-[11px] font-extrabold">${report.motor.hasSeloBaseSegura ? '★ Selo Conquistado' : 'Em progresso'}</div>
            </div>
            <div class="rounded-2xl border-2 border-[#2E1065] bg-white p-3 text-[#1E1038]">
              <div class="text-[11px] font-extrabold uppercase text-[#6B5E8A]">Letramento</div>
              <div class="font-mono-num text-2xl font-extrabold mt-0.5">${report.lightningPct}%</div>
              <div class="text-[11px] font-bold text-[#4C3F6B]">${report.lightningCorrect}/${report.lightningTotal} Cartas</div>
            </div>
            <div class="rounded-2xl border-2 border-[#2E1065] bg-white p-3 text-[#1E1038]">
              <div class="text-[11px] font-extrabold uppercase text-[#6B5E8A]">Prazer (PACES)</div>
              <div class="font-mono-num text-2xl font-extrabold text-[#4C1D95] mt-0.5">
                ${report.pacesDelta !== null ? `${report.pacesDelta >= 0 ? '+' : ''}${report.pacesDelta}` : '—'}
              </div>
              <div class="text-[11px] font-bold text-[#4C3F6B]">
                ${report.pacesInitial?.total || '—'} → ${report.pacesFinal?.total || 'Pendente'} pts
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card-athletic p-5">
        <h3 class="text-lg font-extrabold text-[#1E1038]">Aptidão Muscular — Semana 1 vs. Semana 12</h3>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
          ${report.physicalEvolution.map((m) => `
            <div class="rounded-2xl border-2 border-[#DDD6FE] p-3.5 bg-[#F8F7FC]">
              <div class="text-xs font-extrabold uppercase text-[#4C1D95]">${escapeHtml(m.label)}</div>
              <div class="mt-2 flex items-baseline justify-between font-mono-num">
                <span class="text-sm font-bold text-[#6B5E8A]">${m.initial !== null ? `${m.initial} ${m.unit}` : '—'} →</span>
                <span class="text-xl font-extrabold text-[#1E1038]">${m.final !== null ? `${m.final} ${m.unit}` : 'Pendente'}</span>
              </div>
              <div class="text-xs font-extrabold mt-1 ${m.delta > 0 ? 'text-[#047857]' : 'text-[#6B5E8A]'}">
                ${m.delta !== null ? `Ganho: ${m.delta >= 0 ? '+' : ''}${m.delta} ${m.unit} (${m.percentChange ?? 0}%)` : 'Aguardando Semana 12'}
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card-athletic p-5">
        <h3 class="text-lg font-extrabold text-[#1E1038]">Nível de Atividade Física (IPAQ Curto)</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
          <div class="rounded-2xl bg-[#F8F7FC] border-2 border-[#DDD6FE] p-3.5">
            <div class="text-xs font-extrabold uppercase text-[#6B5E8A]">Semana 1 (Entrada)</div>
            <div class="text-base font-extrabold text-[#1E1038] mt-1">${escapeHtml(report.ipaqInitial?.classification || 'Não preenchido')}</div>
            <div class="text-xs font-mono-num font-bold text-[#4C3F6B] mt-0.5">${report.ipaqInitial ? `${report.ipaqInitial.totalMetMin} MET-min/sem` : ''}</div>
          </div>
          <div class="rounded-2xl bg-[#FFD426] border-2 border-[#2E1065] p-3.5">
            <div class="text-xs font-extrabold uppercase text-[#2E1065]">Semana 12 (Saída)</div>
            <div class="text-base font-extrabold text-[#2E1065] mt-1">${escapeHtml(report.ipaqFinal?.classification || 'Aguardando Semana 12')}</div>
            <div class="text-xs font-mono-num font-bold text-[#4C1D95] mt-0.5">${report.ipaqFinal ? `${report.ipaqFinal.totalMetMin} MET-min/sem` : ''}</div>
          </div>
        </div>
        <p class="text-xs text-[#4C3F6B] mt-4 border-t-2 border-[#EDE9FE] pt-3 font-medium">
          <strong class="text-[#1E1038]">Recomendação de continuidade:</strong> manter frequência mínima de 2 a 3 sessões semanais de treinamento resistido, utilizando a escala PSE (6–8) para autorregulação segura das cargas.
        </p>
      </div>
    </section>
  `;
}
