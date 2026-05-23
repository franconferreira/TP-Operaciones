import {OperationType, DifficultyLevel, GameMode} from '@/types/game';

export const GAME_CONSTANTS = {
  TIMER_DURATION: 60, // seconds
  TIMED_CORRECT_BONUS: 2, // seconds added for each correct answer in timed mode
  SURVIVAL_START_TIME: 30, // seconds
  CHALLENGE_ROUNDS: 10,
  POINTS_PER_CORRECT: 10,
  STREAK_BONUS: 5,
  TIME_BONUS_MULTIPLIER: 0.1,
} as const;

export const DIFFICULTY_RANGES = {
  easy: {
    addition: { min: 1, max: 20 },
    subtraction: { min: 1, max: 20 },
    multiplication: { min: 1, max: 10 },
    division: { min: 1, max: 10 },
    power: { min: 2, max: 3 },
    root: { min: 2, max: 5 },
  },
  medium: {
    addition: { min: 10, max: 50 },
    subtraction: { min: 10, max: 50 },
    multiplication: { min: 5, max: 15 },
    division: { min: 5, max: 15 },
    power: { min: 2, max: 4 },
    root: { min: 2, max: 8 },
  },
  hard: {
    addition: { min: 20, max: 100 },
    subtraction: { min: 20, max: 100 },
    multiplication: { min: 10, max: 20 },
    division: { min: 10, max: 20 },
    power: { min: 2, max: 5 },
    root: { min: 2, max: 10 },
  },
  infinite: {
    addition: { min: 20, max: 100 },
    subtraction: { min: 20, max: 100 },
    multiplication: { min: 10, max: 20 },
    division: { min: 10, max: 20 },
    power: { min: 2, max: 5 },
    root: { min: 2, max: 10 },
  },
} as const;

export const OPERATION_SYMBOLS = {
  addition: '+',
  subtraction: '-',
  multiplication: '×',
  division: '÷',
  power: '^',
  root: '√',
} as const;

export const COLORS = {
  primary: '#4A90E2',
  secondary: '#50E3C2',
  accent: '#F5A623',
  success: '#7ED321',
  error: '#D0021B',
  warning: '#F8E71C',
  background: '#F5F5F5',
  surface: '#FFFFFF',
  text: '#333333',
  textSecondary: '#666666',
} as const;

export const GAME_MODES: Record<GameMode, { name: string; description: string; icon: string; color: string }> = {
  classic: {
    name: 'Clásico',
    description: 'Resuelve operaciones sin límite de tiempo',
    icon: 'track-changes',
    color: COLORS.primary,
  },
  timed: {
    name: 'Cronometrado',
    description: 'Resuelve tantas operaciones como puedas en 60 segundos',
    icon: 'timer',
    color: COLORS.secondary,
  },
  survival: {
    name: 'Verdadero/Falso',
    description: 'Responde si la ecuación mostrada es verdadera o falsa',
    icon: 'fact-check',
    color: COLORS.accent,
  },
  challenge: {
    name: 'Desafío',
    description: 'Resuelve operaciones escribiendo el resultado sin opciones múltiples',
    icon: 'emoji-events',
    color: '#9C27B0',
  },
};

export const DIFFICULTY_LEVELS: Record<any, { name: string; color: string }> = {
  easy: { name: 'Fácil', color: COLORS.success },
  medium: { name: 'Medio', color: COLORS.warning },
  hard: { name: 'Difícil', color: COLORS.error },
  infinite: { name: 'Infinito', color: '#000000' },
};

export const OPERATIONS: Record<OperationType, { name: string; symbol: string }> = {
  addition: { name: 'Suma', symbol: '+' },
  subtraction: { name: 'Resta', symbol: '-' },
  multiplication: { name: 'Multiplicación', symbol: '×' },
  division: { name: 'División', symbol: '÷' },
  power: { name: 'Potencia', symbol: '^' },
  root: { name: 'Raíz', symbol: '√' },
  mixed: { name: 'Mixto', symbol: '🔀' },
};

export const DEFAULT_STATS_ENTRY = {
  maxRound: 0,
  gamesPlayed: 0,
  avgReactionTime: 0,
  highScore: 0,
  bestReactionTime: 0,
};

export const INITIAL_STATS_STRUCTURE = {
  modeStats: Object.keys(GAME_MODES).reduce((acc, mode) => ({
    ...acc,
    [mode]: {
      easy: { ...DEFAULT_STATS_ENTRY },
      medium: { ...DEFAULT_STATS_ENTRY },
      hard: { ...DEFAULT_STATS_ENTRY },
      infinite: { ...DEFAULT_STATS_ENTRY },
    },
  }), {}),
};