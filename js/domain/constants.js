export const MOTOR_PATTERNS = [
  {
    id: 'agachar',
    name: 'Agachar',
    station: 'Estação 1 · Agachamento / Leg Press',
    cue: 'Pés firmes no chão, joelhos alinhados aos dedos e tronco estável durante toda a descida.',
  },
  {
    id: 'dobradica_quadril',
    name: 'Dobradiça de Quadril',
    station: 'Estação 2 · RDL / Mesa Flexora',
    cue: 'Quadril projeta para trás mantendo a coluna neutra e ombros encaixados.',
  },
  {
    id: 'empurrar',
    name: 'Empurrar',
    station: 'Estação 3 · Supino Máquina / Desenvolvimento',
    cue: 'Escápulas apoiadas no banco, cotovelos em ângulo confortável e controle na volta.',
  },
  {
    id: 'puxar',
    name: 'Puxar',
    station: 'Estação 4 · Puxada Frontal / Remada Baixa',
    cue: 'Inicie o movimento aproximando as escápulas sem elevar os ombros até as orelhas.',
  },
  {
    id: 'core',
    name: 'Estabilizar o Core',
    station: 'Estação 4 · Core / Prancha e Pallof',
    cue: 'Respiração contínua, pelve neutra e abdômen firme sem compensação lombar.',
  },
];

export const TRAINING_STATIONS = [
  {
    id: 'estacao-1',
    number: 1,
    title: 'Estação 1 · Membros Inferiores (Agachar)',
    qrParam: 'agachar',
    description: 'Agachamento Goblet / Leg Press — 1 integrante executa enquanto os outros 2 cumprem 60–90s de intervalo ativo com Cartas Relâmpago.',
  },
  {
    id: 'estacao-2',
    number: 2,
    title: 'Estação 2 · Cadeia Posterior (Dobradiça)',
    qrParam: 'dobradica_quadril',
    description: 'RDL / Mesa Flexora — rodízio em trio com controle excêntrico e foco postural.',
  },
  {
    id: 'estacao-3',
    number: 3,
    title: 'Estação 3 · Empurrar (Peitoral / Ombros)',
    qrParam: 'empurrar',
    description: 'Supino Máquina / Desenvolvimento — rodízio em trio com pausa de 60–90s e revisão de respiração.',
  },
  {
    id: 'estacao-4',
    number: 4,
    title: 'Estação 4 · Puxar & Estabilização do Core',
    qrParam: 'puxar',
    description: 'Puxada Frontal / Remada Baixa combinada à estabilização do core (Prancha / Pallof) em rodízio de trio.',
  },
];

export const SAFETY_PROTOCOL = {
  title: 'Protocolo de Segurança e Emergência (Item 7.3)',
  emergencyNumber: '192',
  emergencyService: 'SAMU 192',
  rules: [
    {
      id: 'parq',
      title: 'Conferência de PAR-Q e Liberação Médica',
      detail: 'Verificar triagem pré-participação antes de iniciar o ciclo. Qualquer resposta positiva no PAR-Q exige avaliação e liberação médica registrada antes da prática.',
    },
    {
      id: 'pa',
      title: 'Aferição de Pressão Arterial em Mal-Estar',
      detail: 'Em caso de relato ou sinal de mal-estar, interromper o exercício, acomodar o participante sentado e orientar/realizar aferição de pressão arterial antes de qualquer decisão.',
    },
    {
      id: 'stop',
      title: 'Sinais de Interrupção Imediata',
      detail: 'Interromper imediatamente a sessão diante de dor no peito, tontura, falta de ar desproporcional, sudorese fria ou mal-estar agudo.',
    },
    {
      id: 'supervision',
      title: 'Supervisão Técnica Obrigatória',
      detail: 'Nenhuma sessão pode ocorrer sem a presença do coordenador responsável ou de Monitores Voluntários sob supervisão direta.',
    },
  ],
};

export const PHASES = [
  {
    id: 'fase-1',
    number: 1,
    name: 'Fase 1 — Base Segura',
    weeks: [1, 4],
    prescription: '2–3 séries × 12–15 repetições',
    pseMin: 5,
    pseMax: 6,
    focus: 'Adaptação neural, aprendizagem motora e conquista do Selo Base Segura.',
    unlocks: ['Triagem e avaliações iniciais', 'Mapa dos 5 padrões motores', 'Cartas Relâmpago'],
  },
  {
    id: 'fase-2',
    number: 2,
    name: 'Fase 2 — Progressão Ativa',
    weeks: [5, 8],
    prescription: '3 séries × 8–12 repetições',
    pseMin: 7,
    pseMax: 8,
    focus: 'Sobrecarga progressiva controlada, prevenção de abandono e consolidação da rotina.',
    unlocks: ['Cartas de Desafio Técnico', 'Cartas de Hábitos (Sono e Hidratação)', 'Monitoramento ativo de risco'],
  },
  {
    id: 'fase-3',
    number: 3,
    name: 'Fase 3 — Autonomia em Campo',
    weeks: [9, 12],
    prescription: '3 séries × 8–12 repetições (autorregulada)',
    pseMin: 7,
    pseMax: 8,
    focus: 'Desafio do Treinador em equipe, reavaliação Semana 12 e autonomia para continuidade.',
    unlocks: ['Desafio do Treinador', 'Reavaliação IPAQ, PACES e Testes Físicos', 'Relatório Individual Final'],
  },
];

export const PARQ_QUESTIONS = [
  {
    id: 'parq_1',
    text: 'Algum médico já disse que você possui algum problema de coração e que só deveria realizar atividade física supervisionada por profissionais de saúde?',
  },
  {
    id: 'parq_2',
    text: 'Você sente dores no peito quando pratica atividade física?',
  },
  {
    id: 'parq_3',
    text: 'No último mês, você sentiu dores no peito quando praticava atividade física?',
  },
  {
    id: 'parq_4',
    text: 'Você apresenta desequilíbrio devido à tontura e/ou perda de consciência?',
  },
  {
    id: 'parq_5',
    text: 'Você possui algum problema ósseo ou articular que poderia ser piorado pela atividade física?',
  },
  {
    id: 'parq_6',
    text: 'Você toma atualmente algum medicamento para pressão arterial e/ou problema de coração?',
  },
  {
    id: 'parq_7',
    text: 'Sabe de alguma outra razão pela qual você não deve praticar atividade física?',
  },
];

export const PACES_ITEMS = [
  { id: 'paces_1', label: 'Eu gosto de praticar musculação', reverse: false },
  { id: 'paces_2', label: 'Eu me sinto entediado(a) durante o treino', reverse: true },
  { id: 'paces_3', label: 'Eu não gosto dessa prática', reverse: true },
  { id: 'paces_4', label: 'Acho a experiência prazerosa', reverse: false },
  { id: 'paces_5', label: 'Não me divirto fazendo os exercícios', reverse: true },
  { id: 'paces_6', label: 'Dá uma sensação muito boa fisicamente', reverse: false },
  { id: 'paces_7', label: 'É muito frustrante para mim', reverse: true },
  { id: 'paces_8', label: 'É estimulante e revigorante', reverse: false },
];

export const LIGHTNING_CARDS = [
  {
    id: 'CR-01',
    topic: 'Dor Muscular Tardia',
    statement: 'Só houve resultado no treino se você sentir dor muscular forte no dia seguinte.',
    answer: 'mito',
    explanation: 'Mito. A dor muscular tardia indica microestresse novo ou excesso excêntrico, não é requisito para hipertrofia ou ganho de força.',
  },
  {
    id: 'CR-02',
    topic: 'Frequência Semanal',
    statement: 'Treinar força 2 a 3 vezes por semana já atende às diretrizes da OMS para adultos.',
    answer: 'verdade',
    explanation: 'Verdade. OMS (2020) e Guia Brasileiro (2021) recomendam fortalecimento muscular em 2 ou mais dias na semana.',
  },
  {
    id: 'CR-03',
    topic: 'Sono e Adaptação',
    statement: 'Dormir menos de 6 horas por noite pode prejudicar a recuperação muscular e aumentar a fadiga percebida.',
    answer: 'verdade',
    explanation: 'Verdade. O sono regula secreção hormonal anabólica, síntese proteica e percepção de esforço na sessão seguinte.',
  },
  {
    id: 'CR-04',
    topic: 'Hidratação',
    statement: 'Você só precisa beber água na sala de musculação quando sentir muita sede.',
    answer: 'mito',
    explanation: 'Mito. A sede é um sinal tardio; manter pequenos goles ao longo do dia e entre séries preserva desempenho e termorregulação.',
  },
  {
    id: 'CR-05',
    topic: 'Respiração',
    statement: 'Prender a respiração durante toda a série (manobra de Valsalva prolongada) é obrigatório para iniciantes.',
    answer: 'mito',
    explanation: 'Mito. Para iniciantes, expirar na fase de maior esforço e inspirar na volta evita picos bruscos de pressão arterial.',
  },
  {
    id: 'CR-06',
    topic: 'Controle pela PSE',
    statement: 'Na Fase 1, manter a PSE entre 5 e 6 gera adaptação segura sem exaustão excessiva.',
    answer: 'verdade',
    explanation: 'Verdade. Intensidade moderada inicial favorece aprendizagem técnica, confiança e constância semanal.',
  },
  {
    id: 'CR-07',
    topic: 'Segurança Articular',
    statement: 'Agachar até um ângulo confortável com controle postural faz bem para os joelhos.',
    answer: 'verdade',
    explanation: 'Verdade. Quando executado com técnica adequada e carga progressiva, o agachamento fortalece quadríceps, glúteos e tendões.',
  },
  {
    id: 'CR-08',
    topic: 'Constância vs. Perfeição',
    statement: 'Se você perder um treino na semana, o melhor a fazer é desistir daquela semana inteira.',
    answer: 'mito',
    explanation: 'Mito. O efeito "tudo ou nada" acelera o abandono. Retomar logo na sessão seguinte ou usar a Carta de Recuperação protege o hábito.',
  },
  {
    id: 'CR-09',
    topic: 'Intervalo entre Séries',
    statement: 'Descansar entre 60 e 90 segundos ajuda a recuperar energia para manter boa técnica na série seguinte.',
    answer: 'verdade',
    explanation: 'Verdade. Pausas organizadas permitem qualidade de movimento sem esfriar o corpo.',
  },
  {
    id: 'CR-10',
    topic: 'Saúde Mental',
    statement: 'O treinamento resistido regular contribui para reduzir sintomas de ansiedade e melhorar o humor.',
    answer: 'verdade',
    explanation: 'Verdade. Estudos mostram benefícios consistentes do treino de força na saúde mental e na sensação de autoeficácia.',
  },
  {
    id: 'CR-11',
    topic: 'Amplitude e Velocidade',
    statement: 'Fazer as repetições o mais rápido possível, quicando o peso, traz mais segurança para iniciantes.',
    answer: 'mito',
    explanation: 'Mito. Controlar principalmente a descida (fase excêntrica) protege articulações e melhora o recrutamento muscular.',
  },
  {
    id: 'CR-12',
    topic: 'Competição por Carga',
    statement: 'O progresso na musculação pode ser medido por melhor técnica e mais controle com a mesma carga.',
    answer: 'verdade',
    explanation: 'Verdade. Sobrecarga progressiva inclui melhorar amplitude, cadência, estabilidade e número de repetições, não apenas subir peso.',
  },
];

export const TECHNICAL_CHALLENGE_CARDS = [
  {
    id: 'CT-01',
    title: 'Excêntrica Controlada (3s)',
    description: 'Desça o peso contando 3 segundos completos em pelo menos 2 exercícios da sessão.',
    phaseMin: 2,
  },
  {
    id: 'CT-02',
    title: 'Amplitude Completa Segura',
    description: 'Execute toda a amplitude confortável sem compensar lombar ou encolher os ombros.',
    phaseMin: 2,
  },
  {
    id: 'CT-03',
    title: 'Respiração Ritmada',
    description: 'Expire durante a fase concêntrica (subida/empurrada) em todas as séries.',
    phaseMin: 2,
  },
];

export const HABIT_CARDS = [
  {
    id: 'HB-01',
    title: 'Meta de Hidratação',
    description: 'Levar garrafa de água para o treino e ingerir ≥ 2L ao longo do dia.',
    phaseMin: 2,
  },
  {
    id: 'HB-02',
    title: 'Higiene do Sono',
    description: 'Desligar telas 30 minutos antes de dormir e buscar 7–8h de sono após o treino.',
    phaseMin: 2,
  },
];

export const RECOVERY_ROUTINE = {
  title: 'Carta de Recuperação — Rotina Guiada de 15 Minutos',
  subtitle: 'Use até 1 vez por mês quando um imprevisto impedir sua ida à academia. Mantém seu hábito vivo sem culpa.',
  durationMinutes: 15,
  steps: [
    { id: 'rec_1', duration: '3 min', title: 'Respiração diafragmática e mobilidade torácica', detail: '10 respirações profundas + 8 rotações de tronco por lado.' },
    { id: 'rec_2', duration: '4 min', title: 'Mobilidade de quadril e tornozelo', detail: '2 séries de 10 movimentos suaves de cócoras apoiado + ponte de glúteos.' },
    { id: 'rec_3', duration: '5 min', title: 'Circuito leve com peso corporal', detail: '2 voltas de 10 sentar/levantar na cadeira + 8 flexões na parede + 20s de prancha inclinada.' },
    { id: 'rec_4', duration: '3 min', title: 'Alongamento suave e hidratação', detail: 'Alongamento de cadeia posterior, peitoral e registro no aplicativo.' },
  ],
};

export const TRAINER_EXERCISE_CARDS = [
  { id: 'EX-AG-1', name: 'Agachamento Goblet com Halter', pattern: 'agachar', category: 'inferior' },
  { id: 'EX-AG-2', name: 'Leg Press 45° Controlado', pattern: 'agachar', category: 'inferior' },
  { id: 'EX-DQ-1', name: 'Levantamento Terra Romeno (RDL)', pattern: 'dobradica_quadril', category: 'inferior' },
  { id: 'EX-DQ-2', name: 'Mesa Flexora / Elevação Pélvica', pattern: 'dobradica_quadril', category: 'inferior' },
  { id: 'EX-EM-1', name: 'Supino Máquina Articulado', pattern: 'empurrar', category: 'empurrar' },
  { id: 'EX-EM-2', name: 'Desenvolvimento com Halteres', pattern: 'empurrar', category: 'empurrar' },
  { id: 'EX-PU-1', name: 'Puxada Frontal Aberta na Polia', pattern: 'puxar', category: 'puxar' },
  { id: 'EX-PU-2', name: 'Remada Baixa Neutra na Polia', pattern: 'puxar', category: 'puxar' },
  { id: 'EX-CO-1', name: 'Prancha Isométrica no Colchonete', pattern: 'core', category: 'core' },
  { id: 'EX-CO-2', name: 'Pallof Press na Polia', pattern: 'core', category: 'core' },
];
