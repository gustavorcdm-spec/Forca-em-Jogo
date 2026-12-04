export const APP_CONFIG = {
  APP_NAME: 'Força em Jogo',
  INSTITUTION: 'Centro Universitário IESB · Educação Física',
  AUTHOR: 'Gustavo Rocha Caldas',
  VERSION: '1.0.0',
  FOOTER_DISCLAIMER: 'Projeto demonstrativo para o Projeto de Conclusão de Curso (TCC).',
  GITHUB_URL: 'https://github.com/gustavorcdm-spec/Forca-em-Jogo',

  // Altere MOCK_MODE para false e cole a URL publicada do Web App do Google Apps Script
  MOCK_MODE: false,
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbw_IuY-TcAd_gclmkh4FMtAk37m2ykFHW9nuv6Qd5GWU5uY3UncVVIuKWCTz9HzkjFJ/exec',

  // PIN administrativo para acesso do professor coordenador e dos estagiários
  ADMIN_PIN: '2026',

  // Parâmetros científicos do programa (TCC 12 semanas)
  PROGRAM_WEEKS: 12,
  TOTAL_PARTICIPANTS: 24,
  RETENTION_TARGET_PERCENT: 75,
  ATTENDANCE_TARGET_PERCENT: 80,
  BASE_SEGURA_TARGET_PERCENT: 85,
  MONTHLY_ATTENDANCE_TARGET: 8,
  MONTHLY_ATTENDANCE_IDEAL: 12,
  CRITICAL_ATTENDANCE_FLOOR: 7,
  DROPOUT_CONSECUTIVE_ABSENCES: 2,
  EXCESSIVE_PSE_THRESHOLD: 9,
  DEFAULT_REST_SECONDS: 75,
  RECOVERY_CARD_MONTHLY_LIMIT: 1,

  // Canal opcional de acolhimento (vazio ou link wa.me do coordenador)
  SUPPORT_WHATSAPP_URL: '',

  STORAGE_KEYS: {
    STATE: 'fej_v1_state',
    QUEUE: 'fej_v1_outbox',
    SESSION: 'fej_v1_auth_session',
    META: 'fej_v1_sync_meta',
  },
};
