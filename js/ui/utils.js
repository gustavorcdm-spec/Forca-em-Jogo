const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (char) => HTML_ESCAPE_MAP[char]);
}

export function parseUrlParams(search = '') {
  const query = typeof search === 'string'
    ? search
    : typeof globalThis.location !== 'undefined'
      ? globalThis.location.search
      : '';
  const params = new URLSearchParams(query.startsWith('?') ? query : `?${query}`);
  return {
    aluno: (params.get('aluno') || '').trim().toUpperCase(),
    checkin: params.get('checkin') === '1' || params.get('checkin') === 'true',
    estacao: (params.get('estacao') || '').trim().toLowerCase(),
    turma: (params.get('turma') || '').trim().toUpperCase(),
  };
}

export function formatDateBR(isoDate) {
  if (!isoDate) return '—';
  const match = String(isoDate).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[3]}/${match[2]}/${match[1]}`;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return escapeHtml(isoDate);
  return parsed.toLocaleDateString('pt-BR');
}

export function formatSecondsClock(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const min = String(Math.floor(total / 60)).padStart(2, '0');
  const sec = String(total % 60).padStart(2, '0');
  return `${min}:${sec}`;
}

export function triggerHaptic(durationMs = 12) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(durationMs);
    }
  } catch {
    // Vibração opcional — ignorar em navegadores sem suporte
  }
}

const ICONS = {
  home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/>',
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 8.3-7 9.5-4-1.2-7-5-7-9.5V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  chart: '<path d="M4 19h16M7 15v-4M12 15V7M17 15v-6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M5 13l4 4L19 7"/>',
  alert: '<path d="M12 9v4M12 17h.01M10.3 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M8.21 13.89L7 22l5-3 5 3-1.21-8.12"/>',
  printer: '<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15.3-6.36L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.3 6.36L3 16M3 21v-5h5"/>',
  flame: '<path d="M12 2c1 4-2 6-2 10a4 4 0 0 0 8 0c0-3-2-5-2-8 2 2 4 5 4 8a8 8 0 1 1-16 0c0-4 3-7 8-10z"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
};

export function icon(name, className = 'w-5 h-5') {
  const path = ICONS[name] || ICONS.bolt;
  return `<svg class="${escapeHtml(className)} shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function showToast(message, type = 'info') {
  if (typeof document === 'undefined') return;
  const region = document.getElementById('toast-region');
  if (!region) return;

  const toneClasses = {
    success: 'bg-[#047857] text-white border-[#2E1065]',
    warning: 'bg-[#FFD426] text-[#2E1065] border-[#2E1065]',
    error: 'bg-[#B91C1C] text-white border-[#2E1065]',
    info: 'bg-[#2E1065] text-[#FFFFFF] border-[#FFD426]',
  };

  const toast = document.createElement('div');
  toast.className = `pointer-events-auto rounded-2xl border-2 px-4 py-3 text-sm font-bold shadow-[0_4px_0_#2E1065] animate-enter flex items-center gap-2.5 ${toneClasses[type] || toneClasses.info}`;
  toast.setAttribute('role', 'status');
  toast.innerHTML = `${icon(type === 'error' ? 'alert' : type === 'success' ? 'check' : 'bolt', 'w-4 h-4')}<span>${escapeHtml(message)}</span>`;
  region.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3600);
}
