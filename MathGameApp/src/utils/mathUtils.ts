import {MathProblem, OperationType, DifficultyLevel} from '@/types/game';
import {DIFFICULTY_RANGES} from '@/constants/game';

export const generateMathProblem = (
  operation: OperationType,
  difficulty: DifficultyLevel,
): MathProblem => {
  const ranges = DIFFICULTY_RANGES[difficulty];
  let num1: number, num2: number, answer: number;

  switch (operation) {
    case 'addition':
      num1 = Math.floor(Math.random() * (ranges.addition.max - ranges.addition.min + 1)) + ranges.addition.min;
      num2 = Math.floor(Math.random() * (ranges.addition.max - ranges.addition.min + 1)) + ranges.addition.min;
      answer = num1 + num2;
      break;

    case 'subtraction':
      num1 = Math.floor(Math.random() * (ranges.subtraction.max - ranges.subtraction.min + 1)) + ranges.subtraction.min;
      num2 = Math.floor(Math.random() * (ranges.subtraction.max - ranges.subtraction.min + 1)) + ranges.subtraction.min;
      // Ensure positive result
      if (num1 < num2) [num1, num2] = [num2, num1];
      answer = num1 - num2;
      break;

    case 'multiplication':
      num1 = Math.floor(Math.random() * (ranges.multiplication.max - ranges.multiplication.min + 1)) + ranges.multiplication.min;
      num2 = Math.floor(Math.random() * (ranges.multiplication.max - ranges.multiplication.min + 1)) + ranges.multiplication.min;
      answer = num1 * num2;
      break;

    case 'division':
      num2 = Math.floor(Math.random() * (ranges.division.max - ranges.division.min + 1)) + ranges.division.min;
      answer = Math.floor(Math.random() * (ranges.division.max - ranges.division.min + 1)) + ranges.division.min;
      num1 = num2 * answer; // Ensure clean division
      break;

    case 'power':
      num1 = Math.floor(Math.random() * (ranges.power.max - ranges.power.min + 1)) + ranges.power.min;
      num2 = Math.floor(Math.random() * 2) + 2; // exponent 2 or 3
      answer = Math.pow(num1, num2);
      break;

    case 'root':
      const root = Math.floor(Math.random() * (ranges.root.max - ranges.root.min + 1)) + ranges.root.min;
      num1 = root * root;
      num2 = 0;
      answer = root;
      break;

    case 'mixed':
      const operations: OperationType[] = ['addition', 'subtraction', 'multiplication', 'division'];
      const randomOp = operations[Math.floor(Math.random() * operations.length)];
      return generateMathProblem(randomOp, difficulty);

    default:
      throw new Error(`Unsupported operation: ${operation}`);
  }

  // Generate wrong options
  const options = [answer];
  const range = Math.max(10, Math.floor(answer * 0.3)); // Range for wrong answers

  while (options.length < 4) {
    const wrongAnswer = answer + Math.floor(Math.random() * range * 2) - range;
    if (wrongAnswer > 0 && !options.includes(wrongAnswer)) {
      options.push(wrongAnswer);
    }
  }

  // Shuffle options
  const shuffledOptions = options.sort(() => Math.random() - 0.5);
  const correctIndex = shuffledOptions.indexOf(answer);

  return {
    id: `${operation}-${num1}-${num2}-${Date.now()}`,
    operation,
    num1,
    num2,
    answer,
    options: shuffledOptions,
    correctIndex,
  };
};

export const generateProblemSet = (
  operations: OperationType[],
  difficulty: DifficultyLevel,
  count: number,
): MathProblem[] => {
  const problems: MathProblem[] = [];

  for (let i = 0; i < count; i++) {
    const operation = operations[Math.floor(Math.random() * operations.length)];
    problems.push(generateMathProblem(operation, difficulty));
  }

  return problems;
};

export const calculateScore = (
  correctAnswers: number,
  totalTime: number,
  streak: number,
): number => {
  const baseScore = correctAnswers * 10;
  const timeBonus = Math.max(0, 60 - totalTime) * 0.1; // Bonus for speed
  const streakBonus = streak * 5;
  return Math.floor(baseScore + timeBonus + streakBonus);
};

export const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const getOperationSymbol = (operation: OperationType): string => {
  switch (operation) {
    case 'addition': return '+';
    case 'subtraction': return '-';
    case 'multiplication': return '×';
    case 'division': return '÷';
    case 'power': return '^';
    case 'root': return '√';
    case 'mixed': return '?';
    default: return '?';
  }
};