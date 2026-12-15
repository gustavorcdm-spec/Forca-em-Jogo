import { APP_CONFIG } from '../../config.js';
import { buildIndividualEvolutionReport } from '../../domain/rules.js';
import { escapeHtml, icon } from '../utils.js';

export function renderReportView({ state, session, selectedStudentId }) {
  const targetId = session.role === 'student' ? session.studentId : (selectedStudentId || 'ALN-01');
  const report = buildIndividualEvolutionReport(state, targetId);

  if (!report) {
    return `<section class="max-w-3xl mx-auto px-4 py-8"><p class="text-sm">Participante não encontrado.</p></section>`;
  }

  return `
    <section class="max-w-3xl mx-auto w-full px-4 py-5 pb-8 space-y-5 print-container animate-enter">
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
                Código <span class="font-mono-num font-extrabold text-[#FFD426]">${escapeHtml(report.studentCode)}</span> · ${escapeHtml(report.turmaLabel)} (${escapeHtml(report.turmaSchedule)}) · ${escapeHtml(APP_CONFIG.LOCATION_SHORT)}
              </p>
              <p class="text-[11px] text-[#DDD6FE] mt-0.5">
                Centro Universitário IESB · Ciclo Março–Junho/2027 · Contrapartida (sem custo)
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
              <div class="text-[11px] font-extrabold uppercase text-[#6B5E8A]">Frequência</div>
              <div class="font-mono-num text-2xl font-extrabold mt-0.5">${report.attendancePct}%</div>
              <div class="text-[11px] font-bold text-[#4C3F6B]">${report.attendedCount}/${report.scheduledSessions} sessões (meta ≥ 80%)</div>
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
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-lg font-extrabold text-[#1E1038]">Evolução Física — Semana 1 vs. Semana 12</h3>
            <p class="text-xs text-[#4C3F6B] mt-0.5">Objetivo metodológico: <strong>acompanhar e descrever a evolução</strong> individual (sem grupo controle), incluindo cargas na zona de PSE.</p>
          </div>
          <span class="rounded-full bg-[#EDE9FE] text-[#4C1D95] px-3 py-1 text-[11px] font-extrabold">
            Meta Sentar/Levantar: ≥ +${report.sitStandTargetPct}%
          </span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
          ${report.physicalEvolution.map((m) => {
            const isSitStand = m.key === 'sitStand30s';
            const pctLabel = m.percentChange !== null ? `${m.percentChange >= 0 ? '+' : ''}${m.percentChange}%` : null;
            return `
              <div class="rounded-2xl border-2 p-3.5 ${isSitStand ? 'border-[#2E1065] bg-[#FEF9C3]/40' : 'border-[#DDD6FE] bg-[#F8F7FC]'}">
                <div class="text-xs font-extrabold uppercase text-[#4C1D95]">${escapeHtml(m.label)}</div>
                <div class="mt-2 flex items-baseline justify-between font-mono-num">
                  <span class="text-sm font-bold text-[#6B5E8A]">${m.initial !== null ? `${m.initial} ${m.unit}` : '—'} →</span>
                  <span class="text-xl font-extrabold text-[#1E1038]">${m.final !== null ? `${m.final} ${m.unit}` : 'Pendente'}</span>
                </div>
                <div class="text-xs font-extrabold mt-1 ${m.delta > 0 ? 'text-[#047857]' : 'text-[#6B5E8A]'}">
                  ${m.delta !== null ? `Variação: ${m.delta >= 0 ? '+' : ''}${m.delta} ${m.unit} (${pctLabel})` : 'Aguardando Semana 12'}
                </div>
                ${isSitStand ? `
                  <div class="text-[11px] font-bold mt-1 ${report.meetsSitStandTarget === true ? 'text-[#047857]' : report.meetsSitStandTarget === false ? 'text-[#B91C1C]' : 'text-[#4C1D95]'}">
                    ${report.meetsSitStandTarget === true
                      ? `✓ Meta mínima (+${report.sitStandTargetPct}%) alcançada`
                      : report.meetsSitStandTarget === false
                        ? `Abaixo da meta mínima de +${report.sitStandTargetPct}%`
                        : `Meta mínima: +${report.sitStandTargetPct}% na Semana 12`}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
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
        <p class="text-[11px] text-[#6B5E8A] mt-2 font-medium">
          <strong>Nota metodológica e institucional:</strong> os registros servem para <strong>acompanhar e descrever a evolução</strong> dos participantes no projeto <em>Força em Jogo</em> (${escapeHtml(APP_CONFIG.LOCATION_SHORT)}, Contrapartida sem custo; ${escapeHtml(APP_CONFIG.DIRECT_COST_NOTE)}).
        </p>
      </div>
    </section>
  `;
}
