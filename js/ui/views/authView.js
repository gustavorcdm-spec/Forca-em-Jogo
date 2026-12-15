import { APP_CONFIG } from '../../config.js';
import { escapeHtml, icon } from '../utils.js';

export function renderAuthView({ urlParams, demoMode, authTab = 'student' }) {
  const prefilledCode = urlParams?.aluno || '';
  const qrStation = urlParams?.estacao || '';
  const qrCheckin = urlParams?.checkin;

  return `
    <section class="max-w-xl mx-auto w-full px-4 py-6 pb-8 space-y-5 animate-enter">
      <!-- Poster de entrada Roxo + Amarelo -->
      <div class="card-hero-purple p-6 sm:p-7">
        <div class="relative z-10">
          <div class="inline-flex items-center gap-2 rounded-full bg-[#FFD426] text-[#2E1065] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider border border-[#2E1065]">
            ${icon('bolt', 'w-3.5 h-3.5')}
            <span>IESB · Educação Física · PCC II</span>
          </div>
          <h1 class="text-3xl sm:text-4xl font-extrabold text-white mt-3 leading-tight">
            Força em Jogo
          </h1>
          <p class="text-[#EDE9FE] text-sm sm:text-base mt-2">
            Treine em trio com autonomia pela PSE, conquiste o <strong class="text-[#FFD426]">Selo Base Segura</strong> e acompanhe sua evolução — zero disputa por carga máxima.
          </p>
          <p class="text-xs text-[#DDD6FE] mt-2 font-semibold">
            ${escapeHtml(APP_CONFIG.LOCATION_SHORT)} · Ciclo Março a Junho de 2027 · Contrapartida (sem custo)
          </p>
        </div>
      </div>

      ${(qrCheckin || qrStation || prefilledCode) ? `
        <div class="card-yellow-highlight p-4 flex items-start gap-3">
          <div class="w-10 h-10 rounded-xl bg-[#2E1065] text-[#FFD426] flex items-center justify-center shrink-0">
            ${icon('qr', 'w-5 h-5')}
          </div>
          <div class="text-sm">
            <p class="font-extrabold text-[#2E1065]">QR Code de Estação Reconhecido</p>
            <p class="text-[#4C1D95] font-medium mt-0.5">
              ${qrCheckin ? 'Check-in automático preparado. ' : ''}
              ${qrStation ? `Estação: <strong class="uppercase text-[#2E1065]">${escapeHtml(qrStation)}</strong>. ` : ''}
              ${prefilledCode ? `Código: <strong class="font-mono-num">${escapeHtml(prefilledCode)}</strong>.` : ''}
            </p>
          </div>
        </div>
      ` : ''}

      <!-- Card de Acesso -->
      <div class="card-athletic p-5 sm:p-6">
        <div class="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#EDE9FE] border-2 border-[#2E1065] mb-6" role="tablist" aria-label="Perfil de acesso">
          <button type="button" data-action="switch-auth-tab" data-tab="student"
            class="touch-target rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${authTab === 'student' ? 'bg-[#4C1D95] text-white shadow-[0_2px_0_#2E1065]' : 'text-[#4C1D95] hover:bg-white/60'}"
            aria-selected="${authTab === 'student'}">
            ${icon('dumbbell', 'w-4 h-4')}
            <span>Sou Aluno(a)</span>
          </button>
          <button type="button" data-action="switch-auth-tab" data-tab="teacher"
            class="touch-target rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 transition cursor-pointer ${authTab === 'teacher' ? 'bg-[#4C1D95] text-white shadow-[0_2px_0_#2E1065]' : 'text-[#4C1D95] hover:bg-white/60'}"
            aria-selected="${authTab === 'teacher'}">
            ${icon('shield', 'w-4 h-4')}
            <span>Coordenador / Monitor</span>
          </button>
        </div>

        ${authTab === 'student' ? `
          <form id="form-auth-student" class="space-y-4">
            <div>
              <label for="input-student-code" class="block text-xs font-extrabold uppercase tracking-wider text-[#4C1D95] mb-1.5">
                Código do participante
              </label>
              <input id="input-student-code" name="code" type="text" required autocomplete="username"
                placeholder="Ex.: ALN-02" value="${escapeHtml(prefilledCode)}"
                class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-[#F8F7FC] px-3.5 text-base font-mono-num font-bold uppercase text-[#1E1038]" />
              <p class="text-xs text-[#6B5E8A] mt-1">Código individual da aula inaugural (ALN-01 a ALN-24).</p>
            </div>
            <div>
              <label for="input-student-pin" class="block text-xs font-extrabold uppercase tracking-wider text-[#4C1D95] mb-1.5">
                PIN individual (4 dígitos)
              </label>
              <input id="input-student-pin" name="pin" type="password" inputmode="numeric" maxlength="6" required
                placeholder="••••"
                class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-[#F8F7FC] px-3.5 text-base font-mono-num font-bold text-[#1E1038]" />
            </div>
            <button type="submit" class="btn-kinetic-yellow w-full px-4 text-base cursor-pointer">
              ${icon('bolt', 'w-5 h-5')}
              <span>Entrar no meu treino</span>
            </button>
          </form>
        ` : `
          <form id="form-auth-teacher" class="space-y-4">
            <div>
              <label for="input-teacher-pin" class="block text-xs font-extrabold uppercase tracking-wider text-[#4C1D95] mb-1.5">
                PIN Administrativo (Coordenador / Monitores Voluntários)
              </label>
              <input id="input-teacher-pin" name="pin" type="password" inputmode="numeric" maxlength="8" required
                placeholder="Digite o PIN da equipe técnica"
                class="w-full touch-target rounded-xl border-2 border-[#2E1065] bg-[#F8F7FC] px-3.5 text-base font-mono-num font-bold text-[#1E1038]" />
              <p class="text-xs text-[#6B5E8A] mt-1">Acesso exclusivo para validação técnica, liberação PAR-Q, protocolo de segurança, radar de evasão e avaliações.</p>
            </div>
            <button type="submit" class="btn-kinetic-purple w-full px-4 text-base cursor-pointer">
              ${icon('shield', 'w-5 h-5')}
              <span>Abrir Painel Docente</span>
            </button>
          </form>
        `}
      </div>

      ${demoMode ? `
        <div class="card-athletic p-5 bg-white">
          <div class="flex items-center justify-between gap-2 mb-3">
            <div>
              <span class="inline-block rounded-lg bg-[#FFD426] text-[#2E1065] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider">Acesso Rápido para Avaliação · 1 Clique</span>
              <p class="text-xs text-[#4C3F6B] mt-1">24 participantes em 2 turmas (4 trios por turma) prontos para navegação imediata.</p>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button type="button" data-action="demo-login" data-role="student" data-code="ALN-02" data-pin="1002"
              class="btn-kinetic-white justify-start text-left px-3.5 py-2.5 cursor-pointer">
              <div class="w-9 h-9 rounded-xl bg-[#4C1D95] text-[#FFD426] flex items-center justify-center shrink-0 font-mono-num text-xs font-extrabold">02</div>
              <div class="min-w-0">
                <div class="text-sm font-extrabold text-[#1E1038] truncate">Lucas Mendes</div>
                <div class="text-[11px] font-semibold text-[#4C3F6B]">Turma 1 · Trio Raiz Forte</div>
              </div>
            </button>
            <button type="button" data-action="demo-login" data-role="student" data-code="ALN-01" data-pin="1001"
              class="btn-kinetic-white justify-start text-left px-3.5 py-2.5 cursor-pointer">
              <div class="w-9 h-9 rounded-xl bg-[#FFD426] text-[#2E1065] flex items-center justify-center shrink-0 font-mono-num text-xs font-extrabold border border-[#2E1065]">01</div>
              <div class="min-w-0">
                <div class="text-sm font-extrabold text-[#1E1038] truncate">Ana Beatriz</div>
                <div class="text-[11px] font-semibold text-[#4C3F6B]">Fase 3 · Selo + Sem 12</div>
              </div>
            </button>
            <button type="button" data-action="demo-login" data-role="student" data-code="ALN-04" data-pin="1004"
              class="btn-kinetic-white justify-start text-left px-3.5 py-2.5 cursor-pointer">
              <div class="w-9 h-9 rounded-xl bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center shrink-0 border border-[#B91C1C]">${icon('lock', 'w-4 h-4')}</div>
              <div class="min-w-0">
                <div class="text-sm font-extrabold text-[#1E1038] truncate">Rafael Silva</div>
                <div class="text-[11px] font-bold text-[#B91C1C]">PAR-Q positivo (bloqueado)</div>
              </div>
            </button>
            <button type="button" data-action="demo-login" data-role="teacher"
              class="btn-kinetic-purple justify-start text-left px-3.5 py-2.5 cursor-pointer">
              <div class="w-9 h-9 rounded-xl bg-[#FFD426] text-[#2E1065] flex items-center justify-center shrink-0">${icon('shield', 'w-4 h-4')}</div>
              <div class="min-w-0">
                <div class="text-sm font-extrabold text-white truncate">Prof. Gustavo</div>
                <div class="text-[11px] font-semibold text-[#EDE9FE]">PIN ${escapeHtml(APP_CONFIG.ADMIN_PIN)} · Painel Docente</div>
              </div>
            </button>
          </div>
          <p class="text-[11px] text-[#4C3F6B] bg-[#F5F3FF] border border-[#DDD6FE] rounded-xl px-3 py-2 mt-3 font-medium">
            <strong>Aviso de avaliação:</strong> o acesso pelos quadros acima é imediato para avaliação da banca; todos os nomes, contatos e registros preenchidos correspondem a <strong>simulações com finalidade exclusivamente educacional</strong>.
          </p>
        </div>
      ` : ''}

      <!-- Informações Oficiais do Programa (PCC II — IESB) -->
      <div class="card-athletic p-4 sm:p-5 bg-[#F8F7FC] space-y-2.5 text-xs text-[#4C3F6B]">
        <div class="flex items-center justify-between gap-2">
          <span class="font-extrabold uppercase tracking-wider text-[#4C1D95]">Sobre o Programa · PCC II (IESB)</span>
          <span class="rounded-full bg-[#EDE9FE] text-[#4C1D95] px-2.5 py-0.5 font-extrabold">Gratuidade Integral</span>
        </div>
        <p><strong class="text-[#1E1038]">Local:</strong> ${escapeHtml(APP_CONFIG.LOCATION_FULL)} — parceria via carta de intenção e Termo de Cooperação como <strong>Contrapartida (sem custo)</strong>.</p>
        <p><strong class="text-[#1E1038]">Cronograma:</strong> março a junho de 2027 (preparação em março/2027; 12 semanas de intervenção prática de abril a junho de 2027).</p>
        <p><strong class="text-[#1E1038]">Turmas e horários:</strong> <strong>Turma 1</strong> (Seg/Qua/Sex, 18h às 18h50) e <strong>Turma 2</strong> (Seg/Qua/Sex, 19h às 19h50) — planejados para não conflitar com a jornada habitual de trabalho e estudo do público adulto.</p>
        <p><strong class="text-[#1E1038]">Público-alvo e organização:</strong> público adulto sem limite máximo de idade (inatividade física há ≥ 6 meses ou histórico prévio de evasão, sem vínculo ativo com academias privadas e com triagem clínica obrigatória). Organização em <strong>4 equipes cooperativas em trio (3 integrantes)</strong> por turma (12 por turma / 24 no total), com rodízio em 4 estações.</p>
        <p><strong class="text-[#1E1038]">Equipe e custeio:</strong> coordenador responsável e <strong>2 Monitores Voluntários</strong> (estudantes de Educação Física em extensão, sem remuneração, sob supervisão). ${escapeHtml(APP_CONFIG.DIRECT_COST_NOTE)}</p>
      </div>
    </section>
  `;
}
