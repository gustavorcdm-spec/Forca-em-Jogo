import { PACES_ITEMS, PARQ_QUESTIONS } from '../../domain/constants.js';
import {
  calculateIpaqScore,
  calculatePacesScore,
  evaluateParq,
} from '../../domain/rules.js';
import { escapeHtml, icon } from '../utils.js';

export function renderScreeningView({
  student,
  activeSubTab = 'parq',
  ipaqMoment = 'ipaqInitial',
  pacesMoment = 'initial',
}) {
  const screening = student.screening || {};
  const parq = evaluateParq(screening.parqAnswers);
  const ipaqInit = student.assessments?.ipaqInitial || {};
  const ipaqFinal = student.assessments?.ipaqFinal || {};
  const ipaqCurrent = ipaqMoment === 'ipaqFinal' ? ipaqFinal : ipaqInit;
  const ipaqScoreInit = calculateIpaqScore(ipaqInit);
  const ipaqScoreFinal = student.assessments?.ipaqFinal ? calculateIpaqScore(ipaqFinal) : null;

  const pacesData = pacesMoment === 'final'
    ? (student.assessments?.pacesFinal || {})
    : (student.assessments?.pacesInitial || {});
  const pacesScore = calculatePacesScore(pacesData);

  return `
    <section class="max-w-3xl mx-auto w-full px-4 py-5 pb-8 space-y-5 animate-enter">
      <div class="card-hero-purple p-4 sm:p-5">
        <div class="relative z-10">
          <span class="inline-flex items-center gap-1.5 rounded-full bg-[#FFD426] text-[#2E1065] px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider">
            ${icon('lock', 'w-3.5 h-3.5')}
            <span>Prontuário Privado · LGPD</span>
          </span>
          <h2 class="text-2xl font-extrabold text-white mt-2">Triagem & Avaliações</h2>
          <p class="text-xs text-[#EDE9FE] mt-1">
            Acesso restrito a você e ao profissional coordenador.
          </p>

          <div class="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-[#2E1065] mt-4">
            <button type="button" data-action="switch-screening-tab" data-tab="parq"
              class="touch-target rounded-xl px-1 text-xs sm:text-sm font-extrabold cursor-pointer transition truncate ${activeSubTab === 'parq' ? 'bg-[#FFD426] text-[#2E1065]' : 'text-[#EDE9FE] hover:bg-white/10'}">
              1. PAR-Q
            </button>
            <button type="button" data-action="switch-screening-tab" data-tab="ipaq"
              class="touch-target rounded-xl px-1 text-xs sm:text-sm font-extrabold cursor-pointer transition truncate ${activeSubTab === 'ipaq' ? 'bg-[#FFD426] text-[#2E1065]' : 'text-[#EDE9FE] hover:bg-white/10'}">
              2. IPAQ
            </button>
            <button type="button" data-action="switch-screening-tab" data-tab="paces"
              class="touch-target rounded-xl px-1 text-xs sm:text-sm font-extrabold cursor-pointer transition truncate ${activeSubTab === 'paces' ? 'bg-[#FFD426] text-[#2E1065]' : 'text-[#EDE9FE] hover:bg-white/10'}">
              3. PACES
            </button>
          </div>
        </div>
      </div>

      ${activeSubTab === 'parq' ? renderParqForm(student, screening, parq) : ''}
      ${activeSubTab === 'ipaq' ? renderIpaqForm(ipaqCurrent, ipaqMoment, ipaqScoreInit, ipaqScoreFinal) : ''}
      ${activeSubTab === 'paces' ? renderPacesForm(pacesData, pacesScore, pacesMoment) : ''}
    </section>
  `;
}

function renderParqForm(student, screening, parq) {
  const answers = screening.parqAnswers || {};
  const anamnese = screening.anamnese || {};
  const ecName = student.emergencyContactName || screening.emergencyContact?.name || '';
  const ecPhone = student.emergencyContactPhone || screening.emergencyContact?.phone || '';

  return `
    <form id="form-screening-parq" class="card-athletic p-4 sm:p-5 space-y-5">
      <div>
        <h3 class="text-lg font-extrabold text-[#1E1038]">Termo de Consentimento (TCLE), Contato de Emergência & Anamnese</h3>
        <label class="tactile-tile flex items-start gap-3 mt-3 p-3.5 rounded-2xl bg-[#F5F3FF] cursor-pointer">
          <input type="checkbox" name="tcleAccepted" ${screening.tcleAccepted ? 'checked' : ''} required class="mt-0.5 w-5 h-5 accent-[#4C1D95] shrink-0" />
          <span class="text-sm text-[#1E1038]">
            Li e concordo com o <strong>TCLE</strong> do projeto <em>Força em Jogo (IESB · Academia Bluefit Ceilândia)</em>, declarando atender aos critérios de inclusão para público adulto (inatividade física há ≥ 6 meses ou histórico prévio de evasão e ausência de vínculo ativo com academias privadas) e autorizando o registro anônimo de indicadores para <strong>acompanhar e descrever a evolução</strong> sob proteção da LGPD.
          </span>
        </label>
      </div>

      <div class="rounded-2xl border-2 border-[#2E1065] bg-[#FEF9C3]/60 p-4 space-y-3">
        <div>
          <span class="inline-flex items-center gap-1.5 rounded-lg bg-[#2E1065] text-[#FFD426] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">
            ${icon('phone', 'w-3.5 h-3.5')}
            <span>Plano de Segurança · Contato de Emergência</span>
          </span>
          <p class="text-xs text-[#4C1D95] mt-1 font-medium">Preenchimento obrigatório para acionamento imediato em caso de intercorrência (privado: visível apenas para você e para a equipe técnica).</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label for="emergency-contact-name" class="block text-xs font-extrabold uppercase tracking-wide text-[#2E1065] mb-1">Nome do contato de emergência</label>
            <input id="emergency-contact-name" name="emergencyContactName" type="text" required autocomplete="name"
              placeholder="Ex.: Maria Souza (familiar)" value="${escapeHtml(ecName)}"
              class="w-full touch-target rounded-xl border-2 border-[#2E1065] px-3 text-sm bg-white font-bold" />
          </div>
          <div>
            <label for="emergency-contact-phone" class="block text-xs font-extrabold uppercase tracking-wide text-[#2E1065] mb-1">Telefone de emergência</label>
            <input id="emergency-contact-phone" name="emergencyContactPhone" type="tel" inputmode="tel" required autocomplete="tel"
              placeholder="Ex.: (61) 99999-0000" value="${escapeHtml(ecPhone)}"
              class="w-full touch-target rounded-xl border-2 border-[#2E1065] px-3 text-sm bg-white font-mono-num font-bold" />
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label for="anamnese-goal" class="block text-xs font-extrabold uppercase tracking-wide text-[#4C1D95] mb-1">Objetivo Principal</label>
          <input id="anamnese-goal" name="goal" type="text" value="${escapeHtml(anamnese.goal || '')}"
            class="w-full touch-target rounded-xl border-2 border-[#2E1065] px-3 text-sm bg-white" />
        </div>
        <div>
          <label for="anamnese-history" class="block text-xs font-extrabold uppercase tracking-wide text-[#4C1D95] mb-1">Histórico de Prática</label>
          <input id="anamnese-history" name="history" type="text" value="${escapeHtml(anamnese.history || '')}"
            class="w-full touch-target rounded-xl border-2 border-[#2E1065] px-3 text-sm bg-white" />
        </div>
      </div>

      <div>
        <label for="anamnese-notes" class="block text-xs font-extrabold uppercase tracking-wide text-[#4C1D95] mb-1">Observações clínicas / dores articulares</label>
        <textarea id="anamnese-notes" name="notes" rows="2"
          class="w-full rounded-xl border-2 border-[#2E1065] p-3 text-sm bg-white">${escapeHtml(anamnese.notes || '')}</textarea>
      </div>

      <div class="border-t-2 border-[#EDE9FE] pt-4">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 class="text-lg font-extrabold text-[#1E1038]">Questionário PAR-Q (7 perguntas)</h3>
          <span class="text-xs font-extrabold px-3 py-1 rounded-full border ${parq.hasPositive ? 'bg-[#FEE2E2] text-[#991B1B] border-[#B91C1C]' : 'bg-[#D1FAE5] text-[#047857] border-[#047857]'}">
            ${parq.hasPositive ? 'Requer Liberação Médica' : 'Sem restrição no PAR-Q'}
          </span>
        </div>

        <div class="space-y-3">
          ${PARQ_QUESTIONS.map((q, idx) => {
            const val = answers[q.id];
            return `
              <div class="rounded-2xl border-2 border-[#DDD6FE] p-3.5 bg-[#F8F7FC]">
                <p class="text-sm text-[#1E1038] font-semibold">${idx + 1}. ${escapeHtml(q.text)}</p>
                <div class="grid grid-cols-2 sm:flex gap-2.5 mt-2.5">
                  <label class="tactile-tile touch-target inline-flex items-center justify-center gap-2 rounded-xl px-5 cursor-pointer text-sm font-extrabold ${val === false ? 'bg-[#4C1D95] text-white border-[#2E1065] shadow-[0_3px_0_#2E1065]' : 'bg-white text-[#4C3F6B] border-[#DDD6FE]'}">
                    <input type="radio" name="${escapeHtml(q.id)}" value="no" ${val === false ? 'checked' : ''} required class="sr-only" />
                    Não
                  </label>
                  <label class="tactile-tile touch-target inline-flex items-center justify-center gap-2 rounded-xl px-5 cursor-pointer text-sm font-extrabold ${val === true ? 'bg-[#B91C1C] text-white border-[#2E1065] shadow-[0_3px_0_#2E1065]' : 'bg-white text-[#4C3F6B] border-[#DDD6FE]'}">
                    <input type="radio" name="${escapeHtml(q.id)}" value="yes" ${val === true ? 'checked' : ''} required class="sr-only" />
                    Sim
                  </label>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      ${screening.medicalClearance?.approved && parq.hasPositive ? `
        <div class="rounded-2xl bg-[#D1FAE5] border-2 border-[#047857] p-3.5 text-sm text-[#065F46]">
          <strong>Liberação médica registrada:</strong> ${escapeHtml(screening.medicalClearance.by || 'Professor')} em ${escapeHtml(screening.medicalClearance.date || '')}.
          ${screening.medicalClearance.note ? `Obs.: ${escapeHtml(screening.medicalClearance.note)}` : ''}
        </div>
      ` : ''}

      <button type="submit" class="btn-kinetic-yellow w-full px-5 text-base cursor-pointer">
        ${icon('check', 'w-5 h-5')}
        <span>Salvar TCLE, Anamnese e PAR-Q</span>
      </button>
    </form>
  `;
}

function renderIpaqForm(ipaqCurrent, ipaqMoment, scoreInit, scoreFinal) {
  return `
    <form id="form-assessment-ipaq" class="card-athletic p-4 sm:p-5 space-y-5">
      <div>
        <h3 class="text-lg font-extrabold text-[#1E1038]">IPAQ Versão Curta (Atividade Física Semanal)</h3>
        <p class="text-xs text-[#4C3F6B] mt-1">Preencha o diagnóstico na Semana 1 e a reavaliação na Semana 12.</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="rounded-2xl bg-[#F5F3FF] border-2 border-[#DDD6FE] p-3.5">
          <div class="text-xs font-extrabold uppercase text-[#4C1D95]">Semana 1 (Inicial)</div>
          <div class="text-lg font-extrabold text-[#1E1038] mt-1">${escapeHtml(scoreInit.classification)}</div>
          <div class="text-xs font-mono-num font-bold text-[#6B5E8A] mt-0.5">${scoreInit.totalMetMin} MET-min/semana</div>
        </div>
        <div class="rounded-2xl bg-[#FFD426] border-2 border-[#2E1065] p-3.5">
          <div class="text-xs font-extrabold uppercase text-[#2E1065]">Semana 12 (Final)</div>
          <div class="text-lg font-extrabold text-[#2E1065] mt-1">${scoreFinal ? escapeHtml(scoreFinal.classification) : 'Pendente'}</div>
          <div class="text-xs font-mono-num font-bold text-[#4C1D95] mt-0.5">${scoreFinal ? `${scoreFinal.totalMetMin} MET-min/semana` : 'Registrar ao final'}</div>
        </div>
      </div>

      <div>
        <label for="ipaq-moment" class="block text-xs font-extrabold uppercase text-[#4C1D95] mb-1.5">Momento do Registro</label>
        <select id="ipaq-moment" name="moment" data-action="change-ipaq-moment"
          class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-white px-3 text-sm font-bold">
          <option value="ipaqInitial" ${ipaqMoment === 'ipaqInitial' ? 'selected' : ''}>Semana 1 — Diagnóstico Inicial</option>
          <option value="ipaqFinal" ${ipaqMoment === 'ipaqFinal' ? 'selected' : ''}>Semana 12 — Reavaliação Final</option>
        </select>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <label for="ipaq-walk-days" class="block text-xs font-bold text-[#4C3F6B] mb-1">Caminhada (dias/sem)</label>
          <input id="ipaq-walk-days" name="walkingDays" type="number" min="0" max="7" value="${Number(ipaqCurrent?.walkingDays || 0)}"
            class="w-full touch-target rounded-xl border-2 border-[#2E1065] px-3 font-mono-num text-sm bg-white font-bold" />
        </div>
        <div>
          <label for="ipaq-walk-min" class="block text-xs font-bold text-[#4C3F6B] mb-1">Caminhada (min/dia)</label>
          <input id="ipaq-walk-min" name="walkingMin" type="number" min="0" max="600" value="${Number(ipaqCurrent?.walkingMin || 0)}"
            class="w-full touch-target rounded-xl border-2 border-[#2E1065] px-3 font-mono-num text-sm bg-white font-bold" />
        </div>
        <div>
          <label for="ipaq-mod-days" class="block text-xs font-bold text-[#4C3F6B] mb-1">Moderada (dias/sem)</label>
          <input id="ipaq-mod-days" name="moderateDays" type="number" min="0" max="7" value="${Number(ipaqCurrent?.moderateDays || 0)}"
            class="w-full touch-target rounded-xl border-2 border-[#2E1065] px-3 font-mono-num text-sm bg-white font-bold" />
        </div>
        <div>
          <label for="ipaq-mod-min" class="block text-xs font-bold text-[#4C3F6B] mb-1">Moderada (min/dia)</label>
          <input id="ipaq-mod-min" name="moderateMin" type="number" min="0" max="600" value="${Number(ipaqCurrent?.moderateMin || 0)}"
            class="w-full touch-target rounded-xl border-2 border-[#2E1065] px-3 font-mono-num text-sm bg-white font-bold" />
        </div>
        <div>
          <label for="ipaq-vig-days" class="block text-xs font-bold text-[#4C3F6B] mb-1">Vigorosa (dias/sem)</label>
          <input id="ipaq-vig-days" name="vigorousDays" type="number" min="0" max="7" value="${Number(ipaqCurrent?.vigorousDays || 0)}"
            class="w-full touch-target rounded-xl border-2 border-[#2E1065] px-3 font-mono-num text-sm bg-white font-bold" />
        </div>
        <div>
          <label for="ipaq-vig-min" class="block text-xs font-bold text-[#4C3F6B] mb-1">Vigorosa (min/dia)</label>
          <input id="ipaq-vig-min" name="vigorousMin" type="number" min="0" max="600" value="${Number(ipaqCurrent?.vigorousMin || 0)}"
            class="w-full touch-target rounded-xl border-2 border-[#2E1065] px-3 font-mono-num text-sm bg-white font-bold" />
        </div>
      </div>

      <button type="submit" class="btn-kinetic-yellow w-full px-5 text-base cursor-pointer">
        ${icon('check', 'w-5 h-5')}
        <span>Calcular e Salvar IPAQ</span>
      </button>
    </form>
  `;
}

function renderPacesForm(pacesData, pacesScore, pacesMoment) {
  return `
    <form id="form-assessment-paces" class="card-athletic p-4 sm:p-5 space-y-4">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 class="text-lg font-extrabold text-[#1E1038]">Escala PACES (Prazer na Prática)</h3>
          <p class="text-xs text-[#4C3F6B] mt-1">1 = Discordo totalmente · 7 = Concordo totalmente (itens negativos invertidos automaticamente).</p>
        </div>
        <div class="text-right font-mono-num bg-[#4C1D95] text-white px-3.5 py-2 rounded-2xl border-2 border-[#2E1065]">
          <div class="text-lg font-extrabold text-[#FFD426]">${pacesScore.total}/${pacesScore.maxPossible}</div>
          <div class="text-[11px] text-[#EDE9FE]">Média ${pacesScore.mean}/7</div>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#EDE9FE] border-2 border-[#2E1065]">
        <button type="button" data-action="switch-paces-moment" data-moment="initial"
          class="touch-target rounded-xl text-xs font-extrabold cursor-pointer ${pacesMoment === 'initial' ? 'bg-[#4C1D95] text-white' : 'text-[#4C1D95]'}">
          Semana 1 (Inicial)
        </button>
        <button type="button" data-action="switch-paces-moment" data-moment="final"
          class="touch-target rounded-xl text-xs font-extrabold cursor-pointer ${pacesMoment === 'final' ? 'bg-[#4C1D95] text-white' : 'text-[#4C1D95]'}">
          Semana 12 (Final)
        </button>
      </div>

      <input type="hidden" name="moment" value="${pacesMoment === 'final' ? 'pacesFinal' : 'pacesInitial'}" />

      <div class="space-y-3">
        ${PACES_ITEMS.map((item, idx) => {
          const current = Number(pacesData[item.id] || 4);
          return `
            <div class="rounded-2xl border-2 border-[#DDD6FE] p-3.5 bg-[#F8F7FC]">
              <p class="text-sm font-bold text-[#1E1038]">${idx + 1}. ${escapeHtml(item.label)}</p>
              <div class="grid grid-cols-7 gap-1 sm:gap-1.5 mt-2.5">
                ${[1, 2, 3, 4, 5, 6, 7].map((val) => `
                  <label class="tactile-tile touch-target w-full px-0 flex items-center justify-center rounded-xl text-xs font-mono-num font-extrabold cursor-pointer ${current === val ? 'bg-[#FFD426] text-[#2E1065] border-[#2E1065] shadow-[0_3px_0_#2E1065]' : 'bg-white text-[#4C3F6B] border-[#DDD6FE]'}">
                    <input type="radio" name="${escapeHtml(item.id)}" value="${val}" ${current === val ? 'checked' : ''} class="sr-only" />
                    ${val}
                  </label>
                `).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <button type="submit" class="btn-kinetic-yellow w-full px-5 text-base cursor-pointer">
        ${icon('check', 'w-5 h-5')}
        <span>Salvar Escala PACES (${pacesMoment === 'final' ? 'Semana 12' : 'Semana 1'})</span>
      </button>
    </form>
  `;
}
