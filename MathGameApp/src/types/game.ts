export type OperationType = 'addition' | 'subtraction' | 'multiplication' | 'division' | 'power' | 'root' | 'mixed';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export type GameMode = 'classic' | 'timed' | 'survival' | 'challenge';

export interface MathProblem {
  id: string;
  operation: OperationType;
  num1: number;
  num2: number;
  answer: number;
  options: number[];
  correctIndex: number;
}

export interface GameStats {
  totalGames: number;
  totalCorrect: number;
  totalIncorrect: number;
  bestStreak: number;
  averageTime: number;
  gamesByMode: Record<GameMode, number>;
  gamesByDifficulty: Record<DifficultyLevel, number>;
  gamesByOperation: Record<OperationType, number>;
}

export interface GameSession {
  id: string;
  mode: GameMode;
  difficulty: DifficultyLevel;
  operations: OperationType[];
  startTime: Date;
  endTime?: Date;
  problems: MathProblem[];
  currentProblemIndex: number;
  score: number;
  streak: number;
  timeRemaining?: number;
  isActive: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  avatar?: string;
  level: number;
  experience: number;
  stats: GameStats;
  achievements: string[];
  settings: GameSettings;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  timerEnabled: boolean;
  defaultDifficulty: DifficultyLevel;
  defaultMode: GameMode;
  operationsEnabled: Record<OperationType, boolean>;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  condition: (stats: GameStats) => boolean;
  reward: number;
}