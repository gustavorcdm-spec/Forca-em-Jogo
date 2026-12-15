export const APP_CONFIG = {
  APP_NAME: 'Força em Jogo',
  INSTITUTION: 'Centro Universitário IESB · Educação Física',
  AUTHOR: 'Gustavo Rocha Caldas',
  VERSION: '1.1.0',
  FOOTER_DISCLAIMER: 'Projeto demonstrativo educacional — PCC II (Educação Física · IESB).',
  LOCATION_SHORT: 'Academia Bluefit Ceilândia',
  LOCATION_FULL: 'Academia Bluefit Ceilândia — Setor N, Quadra NN 7, Conjunto A, nº 44, Ceilândia, Brasília – DF, CEP 72225-071',
  PARTNERSHIP_MODEL: 'Contrapartida (sem custo) via carta de intenção e Termo de Cooperação',
  CYCLE_LABEL: 'Março a Junho de 2027 (preparação em mar/2027 · 12 semanas práticas de abr a jun/2027)',
  DIRECT_COST_NOTE: 'Custeio direto (R$ 2.360,00) com recursos próprios do coordenador · Gratuidade integral aos participantes · Espaço em Contrapartida (sem custo).',
  SCHEDULE_JUSTIFICATION: 'Horários planejados para não conflitar com a jornada habitual de trabalho e estudo do público adulto.',
  GITHUB_URL: 'https://github.com/gustavorcdm-spec/Forca-em-Jogo',

  // Altere MOCK_MODE para false e cole a URL publicada do Web App do Google Apps Script
  MOCK_MODE: false,
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbw_IuY-TcAd_gclmkh4FMtAk37m2ykFHW9nuv6Qd5GWU5uY3UncVVIuKWCTz9HzkjFJ/exec',

  // PIN administrativo para acesso do coordenador e dos Monitores Voluntários
  ADMIN_PIN: '2026',

  // Parâmetros científicos do programa (PCC II — 12 semanas)
  PROGRAM_WEEKS: 12,
  TOTAL_PARTICIPANTS: 24,
  PARTICIPANTS_PER_TURMA: 12,
  TEAMS_PER_TURMA: 4,
  TEAM_SIZE: 3,
  STATIONS_COUNT: 4,
  MIN_COMPLETERS_TARGET: 18,
  RETENTION_TARGET_PERCENT: 75,
  ATTENDANCE_TARGET_PERCENT: 80,
  BASE_SEGURA_TARGET_PERCENT: 85,
  SIT_STAND_IMPROVEMENT_TARGET_PERCENT: 10,
  MONTHLY_ATTENDANCE_TARGET: 8,
  MONTHLY_ATTENDANCE_IDEAL: 12,
  CRITICAL_ATTENDANCE_FLOOR: 7,
  DROPOUT_CONSECUTIVE_ABSENCES: 2,
  EXCESSIVE_PSE_THRESHOLD: 9,
  DEFAULT_REST_SECONDS: 75,
  RECOVERY_CARD_MONTHLY_LIMIT: 1,

  TURMAS: {
    '1': { id: '1', label: 'Turma 1', days: 'Seg/Qua/Sex', hours: '18h às 18h50', schedule: 'Seg/Qua/Sex · 18h–18h50' },
    '2': { id: '2', label: 'Turma 2', days: 'Seg/Qua/Sex', hours: '19h às 19h50', schedule: 'Seg/Qua/Sex · 19h–19h50' },
  },

  // Canal opcional de acolhimento (vazio ou link wa.me do coordenador)
  SUPPORT_WHATSAPP_URL: '',

  STORAGE_KEYS: {
    STATE: 'fej_v1_state',
    QUEUE: 'fej_v1_outbox',
    SESSION: 'fej_v1_auth_session',
    META: 'fej_v1_sync_meta',
  },
};
