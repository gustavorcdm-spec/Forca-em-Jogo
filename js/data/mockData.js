import { currentYearMonth } from '../domain/rules.js';

export function createInitialMockState(yearMonth = currentYearMonth()) {
  const teams = [
    // Turma 1 — 4 equipes cooperativas em formato de trio (Seg/Qua/Sex · 18h às 18h50)
    { id: 'EQ-A1', name: 'Raiz Forte', turma: '1', schedule: 'Seg/Qua/Sex · 18h–18h50' },
    { id: 'EQ-A2', name: 'Ritmo Vivo', turma: '1', schedule: 'Seg/Qua/Sex · 18h–18h50' },
    { id: 'EQ-A3', name: 'Base Unida', turma: '1', schedule: 'Seg/Qua/Sex · 18h–18h50' },
    { id: 'EQ-A4', name: 'Força Plena', turma: '1', schedule: 'Seg/Qua/Sex · 18h–18h50' },
    // Turma 2 — 4 equipes cooperativas em formato de trio (Seg/Qua/Sex · 19h às 19h50)
    { id: 'EQ-B1', name: 'Passo Firme', turma: '2', schedule: 'Seg/Qua/Sex · 19h–19h50' },
    { id: 'EQ-B2', name: 'Pulso Ativo', turma: '2', schedule: 'Seg/Qua/Sex · 19h–19h50' },
    { id: 'EQ-B3', name: 'Elo Seguro', turma: '2', schedule: 'Seg/Qua/Sex · 19h–19h50' },
    { id: 'EQ-B4', name: 'Movimento Livre', turma: '2', schedule: 'Seg/Qua/Sex · 19h–19h50' },
  ];

  const baseRoster = [
    // Turma 1 — Trio Raiz Forte (Personas de demonstração educacional)
    { id: 'ALN-01', name: 'Ana Beatriz Ferreira', age: 29, turma: '1', teamId: 'EQ-A1', week: 12, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Cláudia Ferreira', ecPhone: '(61) 99000-0101' },
    { id: 'ALN-02', name: 'Lucas Mendes Costa', age: 34, turma: '1', teamId: 'EQ-A1', week: 6, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, false], ecName: 'Marcos Costa', ecPhone: '(61) 99000-0102' },
    { id: 'ALN-03', name: 'Camila Rocha Lima', age: 44, turma: '1', teamId: 'EQ-A1', week: 6, absences: 2, parqPos: false, cleared: true, mastery: [true, true, false, true, false], ecName: 'Sérgio Lima', ecPhone: '(61) 99000-0103' },

    // Turma 1 — Trio Ritmo Vivo
    { id: 'ALN-04', name: 'Rafael Silva Oliveira', age: 52, turma: '1', teamId: 'EQ-A2', week: 2, absences: 0, parqPos: true, cleared: false, mastery: [false, false, false, false, false], ecName: 'Lúcia Oliveira', ecPhone: '(61) 99000-0104' },
    { id: 'ALN-05', name: 'Mariana Alves Souza', age: 31, turma: '1', teamId: 'EQ-A2', week: 12, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Paulo Souza', ecPhone: '(61) 99000-0105' },
    { id: 'ALN-06', name: 'Gabriel Santos Dias', age: 23, turma: '1', teamId: 'EQ-A2', week: 8, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Sandra Dias', ecPhone: '(61) 99000-0106' },

    // Turma 1 — Trio Base Unida
    { id: 'ALN-07', name: 'Juliana Pereira Nunes', age: 47, turma: '1', teamId: 'EQ-A3', week: 8, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Roberto Nunes', ecPhone: '(61) 99000-0107' },
    { id: 'ALN-08', name: 'Thiago Cardoso Gomes', age: 28, turma: '1', teamId: 'EQ-A3', week: 8, absences: 1, parqPos: false, cleared: true, mastery: [true, true, true, false, true], ecName: 'Helena Gomes', ecPhone: '(61) 99000-0108' },
    { id: 'ALN-09', name: 'Fernanda Ribeiro Martins', age: 56, turma: '1', teamId: 'EQ-A3', week: 10, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Carlos Martins', ecPhone: '(61) 99000-0109' },

    // Turma 1 — Trio Força Plena
    { id: 'ALN-10', name: 'Bruno Henrique Castro', age: 25, turma: '1', teamId: 'EQ-A4', week: 10, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Marta Castro', ecPhone: '(61) 99000-0110' },
    { id: 'ALN-11', name: 'Larissa Teixeira Duarte', age: 39, turma: '1', teamId: 'EQ-A4', week: 10, absences: 2, parqPos: false, cleared: true, mastery: [true, false, true, false, true], ecName: 'Fábio Duarte', ecPhone: '(61) 99000-0111' },
    { id: 'ALN-12', name: 'Diego Moreira Ramos', age: 42, turma: '1', teamId: 'EQ-A4', week: 10, absences: 0, parqPos: true, cleared: true, mastery: [true, true, true, true, true], ecName: 'Aline Ramos', ecPhone: '(61) 99000-0112' },

    // Turma 2 — Trio Passo Firme
    { id: 'ALN-13', name: 'Patrícia Vieira Barros', age: 48, turma: '2', teamId: 'EQ-B1', week: 12, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Jorge Barros', ecPhone: '(61) 99000-0113' },
    { id: 'ALN-14', name: 'Matheus Azevedo Pinto', age: 22, turma: '2', teamId: 'EQ-B1', week: 6, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, false], ecName: 'Rita Pinto', ecPhone: '(61) 99000-0114' },
    { id: 'ALN-15', name: 'Amanda Correia Borges', age: 35, turma: '2', teamId: 'EQ-B1', week: 6, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Daniel Borges', ecPhone: '(61) 99000-0115' },

    // Turma 2 — Trio Pulso Ativo
    { id: 'ALN-16', name: 'Vinícius Lopes Freitas', age: 54, turma: '2', teamId: 'EQ-B2', week: 6, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Beatriz Freitas', ecPhone: '(61) 99000-0116' },
    { id: 'ALN-17', name: 'Renata Monteiro Cunha', age: 41, turma: '2', teamId: 'EQ-B2', week: 9, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'André Cunha', ecPhone: '(61) 99000-0117' },
    { id: 'ALN-18', name: 'Felipe Araujo Machado', age: 26, turma: '2', teamId: 'EQ-B2', week: 9, absences: 1, parqPos: false, cleared: true, mastery: [true, true, true, true, false], ecName: 'Simone Machado', ecPhone: '(61) 99000-0118' },

    // Turma 2 — Trio Elo Seguro
    { id: 'ALN-19', name: 'Beatriz Nascimento Melo', age: 24, turma: '2', teamId: 'EQ-B3', week: 9, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Vera Melo', ecPhone: '(61) 99000-0119' },
    { id: 'ALN-20', name: 'Rodrigo Barbosa Tavares', age: 58, turma: '2', teamId: 'EQ-B3', week: 9, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Sônia Tavares', ecPhone: '(61) 99000-0120' },
    { id: 'ALN-21', name: 'Natália Campos Moura', age: 33, turma: '2', teamId: 'EQ-B3', week: 12, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Renato Moura', ecPhone: '(61) 99000-0121' },

    // Turma 2 — Trio Movimento Livre
    { id: 'ALN-22', name: 'Eduardo Santana Farias', age: 45, turma: '2', teamId: 'EQ-B4', week: 7, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Mônica Farias', ecPhone: '(61) 99000-0122' },
    { id: 'ALN-23', name: 'Isabela Rezende Peixoto', age: 21, turma: '2', teamId: 'EQ-B4', week: 7, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, false], ecName: 'Tânia Peixoto', ecPhone: '(61) 99000-0123' },
    { id: 'ALN-24', name: 'Gustavo Henrique Neves', age: 61, turma: '2', teamId: 'EQ-B4', week: 7, absences: 0, parqPos: false, cleared: true, mastery: [true, true, true, true, true], ecName: 'Eliane Neves', ecPhone: '(61) 99000-0124' },
  ];

  const students = baseRoster.map((item, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const parqAnswers = {
      parq_1: false,
      parq_2: false,
      parq_3: false,
      parq_4: false,
      parq_5: item.parqPos,
      parq_6: false,
      parq_7: false,
    };

    const isWeek12Complete = item.week === 12;

    return {
      id: item.id,
      code: item.id,
      pin: `10${num}`,
      name: item.name,
      age: item.age,
      turma: item.turma,
      teamId: item.teamId,
      currentWeek: item.week,
      consecutiveAbsences: item.absences,
      emergencyContactName: item.ecName,
      emergencyContactPhone: item.ecPhone,
      screening: {
        tcleAccepted: true,
        tcleAcceptedAt: '2027-04-05T18:00:00Z',
        emergencyContact: {
          name: item.ecName,
          phone: item.ecPhone,
        },
        anamnese: {
          goal: 'Melhorar disposição, saúde osteoarticular e criar rotina ativa',
          history: idx % 2 === 0 ? 'Desistiu após 4 semanas em academia convencional' : 'Inativo fisicamente há mais de 6 meses',
          notes: item.parqPos ? 'Relato de desconforto prévio no joelho esquerdo ao subir escadas.' : 'Sem restrições clínicas relatadas.',
        },
        parqAnswers,
        medicalClearance: item.parqPos
          ? item.cleared
            ? { approved: true, by: 'Prof. Gustavo Rocha', date: '2027-04-07', note: 'Atestado ortopédico entregue. Evitar flexão profunda inicial.' }
            : { approved: false, by: null, date: null, note: '' }
          : { approved: true, by: 'Automático (PAR-Q negativo)', date: '2027-04-05', note: '' },
      },
      motorMastery: {
        agachar: item.mastery[0],
        dobradica_quadril: item.mastery[1],
        empurrar: item.mastery[2],
        puxar: item.mastery[3],
        core: item.mastery[4],
      },
      assessments: {
        ipaqInitial: { walkingDays: 2, walkingMin: 15, moderateDays: 0, moderateMin: 0, vigorousDays: 0, vigorousMin: 0, sittingHours: 8 },
        ipaqFinal: isWeek12Complete
          ? { walkingDays: 4, walkingMin: 30, moderateDays: 3, moderateMin: 40, vigorousDays: 3, vigorousMin: 40, sittingHours: 6 }
          : null,
        pacesInitial: {
          paces_1: 3, paces_2: 5, paces_3: 4, paces_4: 3,
          paces_5: 5, paces_6: 4, paces_7: 5, paces_8: 3,
        },
        pacesFinal: isWeek12Complete
          ? {
              paces_1: 7, paces_2: 1, paces_3: 1, paces_4: 6,
              paces_5: 1, paces_6: 7, paces_7: 1, paces_8: 6,
            }
          : null,
        physicalInitial: { sitStand30s: 11 + (idx % 3), adaptedPushup: 7 + (idx % 4), plankSeconds: 22 + (idx % 5) * 4 },
        physicalFinal: isWeek12Complete
          ? { sitStand30s: 18 + (idx % 3), adaptedPushup: 14 + (idx % 4), plankSeconds: 52 + (idx % 5) * 5 }
          : null,
      },
    };
  });

  const prescriptions = [
    {
      id: 'PRESC-FASE-1',
      phaseId: 'fase-1',
      title: 'Corpo Inteiro — Base Segura (4 Estações em Trio)',
      exercises: [
        { id: 'EX-1', name: 'Agachamento Goblet / Leg Press', pattern: 'agachar', sets: 2, reps: '12–15', defaultLoad: 12 },
        { id: 'EX-2', name: 'Mesa Flexora / RDL Leve', pattern: 'dobradica_quadril', sets: 2, reps: '12–15', defaultLoad: 15 },
        { id: 'EX-3', name: 'Supino Máquina Articulado', pattern: 'empurrar', sets: 2, reps: '12–15', defaultLoad: 15 },
        { id: 'EX-4', name: 'Puxada Frontal Aberta', pattern: 'puxar', sets: 2, reps: '12–15', defaultLoad: 20 },
        { id: 'EX-5', name: 'Prancha Isométrica', pattern: 'core', sets: 2, reps: '25–30s', defaultLoad: 0 },
      ],
    },
    {
      id: 'PRESC-FASE-2',
      phaseId: 'fase-2',
      title: 'Corpo Inteiro — Progressão Ativa (4 Estações em Trio)',
      exercises: [
        { id: 'EX-6', name: 'Agachamento Taça Controlado (3s exc.)', pattern: 'agachar', sets: 3, reps: '8–12', defaultLoad: 16 },
        { id: 'EX-7', name: 'Levantamento Terra Romeno (RDL)', pattern: 'dobradica_quadril', sets: 3, reps: '8–12', defaultLoad: 20 },
        { id: 'EX-8', name: 'Supino Máquina Articulado', pattern: 'empurrar', sets: 3, reps: '8–12', defaultLoad: 20, isBiset: true, partnerName: 'Desenvolvimento com Halteres', partnerReps: '10–12', partnerLoad: 8 },
        { id: 'EX-9', name: 'Remada Baixa Neutra na Polia', pattern: 'puxar', sets: 3, reps: '8–12', defaultLoad: 25 },
        { id: 'EX-10', name: 'Pallof Press na Polia', pattern: 'core', sets: 3, reps: '10/lado', defaultLoad: 10 },
      ],
    },
    {
      id: 'PRESC-FASE-3',
      phaseId: 'fase-3',
      title: 'Corpo Inteiro — Autonomia em Campo (4 Estações em Trio)',
      exercises: [
        { id: 'EX-11', name: 'Leg Press 45° / Agachamento Livre', pattern: 'agachar', sets: 3, reps: '8–12', defaultLoad: 30 },
        { id: 'EX-12', name: 'RDL com Halteres', pattern: 'dobradica_quadril', sets: 3, reps: '8–12', defaultLoad: 24 },
        { id: 'EX-13', name: 'Supino Inclinado com Halteres', pattern: 'empurrar', sets: 3, reps: '8–12', defaultLoad: 14 },
        { id: 'EX-14', name: 'Puxada Frontal Aberta', pattern: 'puxar', sets: 3, reps: '8–12', defaultLoad: 30, isBiset: true, partnerName: 'Remada Baixa Neutra na Polia', partnerReps: '10–12', partnerLoad: 25 },
        { id: 'EX-15', name: 'Prancha Dinâmica + Core', pattern: 'core', sets: 3, reps: '35–45s', defaultLoad: 0 },
      ],
    },
  ];

  // Gerar histórico simulado de sessões e acertos em Cartas Relâmpago
  const sessions = [];
  const lightningResponses = [];
  students.forEach((student, idx) => {
    if (student.id === 'ALN-04') return; // Rafael ainda está bloqueado pelo PAR-Q
    const count = student.id === 'ALN-01' ? 31 : student.id === 'ALN-03' ? 6 : 12 + (idx % 6);
    for (let s = 0; s < count; s++) {
      const weekNum = Math.min(student.currentWeek, Math.max(1, Math.ceil(((s + 1) / count) * student.currentWeek)));
      const day = String(Math.min(28, 1 + (s % 25))).padStart(2, '0');
      const isRecentHighPse = student.id === 'ALN-03' && s === count - 1;
      const pse = isRecentHighPse ? 9 : weekNum <= 4 ? 5 + (s % 2) : 7 + (s % 2);
      sessions.push({
        id: `SES-${student.id}-${s + 1}`,
        studentId: student.id,
        date: `${yearMonth}-${day}`,
        week: weekNum,
        pse,
        checkinMethod: s % 5 === 0 ? 'manual-docente' : 'qr',
        exercises: [{ name: 'Circuito Base Segura', sets: 3, reps: '10', load: 14 + (s % 6) }],
        challengeCards: weekNum >= 5 ? ['CT-01', 'HB-01'] : [],
        notes: isRecentHighPse ? 'Relatou cansaço elevado ao fim do dia.' : 'Execução estável.',
      });
    }

    const totalCards = student.id === 'ALN-01' ? 12 : 5;
    for (let c = 0; c < totalCards; c++) {
      lightningResponses.push({
        id: `LR-${student.id}-${c + 1}`,
        studentId: student.id,
        cardId: `CR-${String((c % 12) + 1).padStart(2, '0')}`,
        correct: student.id === 'ALN-01' ? c !== 2 : c % 4 !== 0,
        answeredAt: `${yearMonth}-10T18:25:00Z`,
      });
    }
  });

  const recoveries = [
    {
      id: `REC-ALN-05-${yearMonth}`,
      studentId: 'ALN-05',
      yearMonth,
      week: 6,
      completedAt: `${yearMonth}-09T19:10:00Z`,
      durationMinutes: 15,
    },
  ];

  const dropoutContacts = [
    {
      id: 'CNT-01',
      studentId: 'ALN-11',
      date: `${yearMonth}-11`,
      by: 'Prof. Gustavo Rocha',
      channel: 'WhatsApp',
      note: 'Acolhimento feito; ajustada carga da Fase 2 para PSE 6–7 temporariamente.',
    },
  ];

  const trainerChallenges = [
    {
      id: 'DES-EQ-A1',
      teamId: 'EQ-A1',
      submittedBy: 'ALN-01',
      cardIds: ['EX-AG-1', 'EX-DQ-1', 'EX-EM-1', 'EX-PU-1', 'EX-CO-1'],
      approved: true,
      approvedBy: 'Prof. Gustavo Rocha',
      submittedAt: `${yearMonth}-12T18:40:00Z`,
    },
  ];

  return {
    currentWeek: 6,
    currentYearMonth: yearMonth,
    totalScheduledSessions: 36,
    teams,
    students,
    prescriptions,
    sessions,
    recoveries,
    lightningResponses,
    dropoutContacts,
    trainerChallenges,
  };
}
