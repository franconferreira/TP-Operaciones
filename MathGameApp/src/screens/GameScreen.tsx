import React, {useState, useEffect, useRef, useCallback, useLayoutEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import { MaterialIcons as Icon } from '@expo/vector-icons';

import {RootStackParamList} from '@/navigation/AppNavigator';
import {useGame} from '@/contexts/GameContext';
import {generateMathProblem, getOperationSymbol} from '@/utils/mathUtils';
import {COLORS, GAME_CONSTANTS, GAME_MODES} from '@/constants/game';
import {
  MathProblem,
  GameMode,
  DifficultyLevel,
  OperationType,
} from '@/types/game';

type GameScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;
type GameScreenRouteProp = RouteProp<RootStackParamList, 'Game'>;

const HEADER_HEIGHT = Platform.OS === 'ios' ? 110 : 80;

const GameScreen = () => {
  const navigation = useNavigation<GameScreenNavigationProp>();
  const route = useRoute<GameScreenRouteProp>();
  const {startGameSession, endGameSession, updateGameSession, state} = useGame();

  const {mode, difficulty, operations} = route.params as {
    mode: GameMode;
    difficulty: any;
    operations: OperationType[];
  };
  const iterations = (route.params as any).iterations || 10;

  // Actualizar el título del header de navegación dinámicamente
  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '',
      headerTintColor: '#FFF',
      headerStyle: {
        backgroundColor: GAME_MODES[mode].color,
        height: HEADER_HEIGHT,
      } as any,
      headerTitleAlign: 'center',
      headerBackVisible: false, // Evita el flicker del botón volver nativo
      animation: 'none',
    });
  }, [navigation, mode]);

  const [currentProblem, setCurrentProblem] = useState<MathProblem | null>(null);
  const [score, setScore] = useState(0);
  const [pointValue, setPointValue] = useState(20);
  const [answerInput, setAnswerInput] = useState('');
  const answerInputRef = useRef<TextInput>(null);
  const [streak, setStreak] = useState(0);
  const [round, setRound] = useState(1);
  const [reactionTime, setReactionTime] = useState(0);
  const [responseCount, setResponseCount] = useState(0);
  const [totalResponseTime, setTotalResponseTime] = useState(0);
  const gameStartTimeRef = useRef<number>(Date.now());
  const problemStartTimeRef = useRef<number>(Date.now());
  const [timeRemaining, setTimeRemaining] = useState<number>(
    mode === 'timed' ? GAME_CONSTANTS.TIMER_DURATION : 0
  );
  const [isGameActive, setIsGameActive] = useState(true);
  const isExitingRef = useRef(false);
  const isInitializedRef = useRef(false);

  const generateNewProblem = useCallback((targetRound?: number) => {
    const currentRound = targetRound ?? round;
    setPointValue(20);
    setAnswerInput('');
    problemStartTimeRef.current = Date.now();

    let effectiveDifficulty = difficulty;
    let effectiveOperations = operations;

    if (difficulty === 'infinite') {
      if (currentRound <= 10) {
        effectiveDifficulty = 'easy';
        effectiveOperations = ['addition', 'subtraction'];
      } else if (currentRound <= 20) {
        effectiveDifficulty = 'medium';
        effectiveOperations = ['addition', 'subtraction', 'multiplication', 'division'];
      } else {
        effectiveDifficulty = 'hard';
        effectiveOperations = ['addition', 'subtraction', 'multiplication', 'division', 'power', 'root'];
      }
    }

    const operation = effectiveOperations[Math.floor(Math.random() * effectiveOperations.length)];

    if (mode === 'survival') {
      const problem = generateMathProblem(operation, effectiveDifficulty);
      const isTrueStatement = Math.random() < 0.5;
      const offset = Math.max(1, Math.floor(Math.random() * 3) + 1);
      const displayedAnswer = isTrueStatement
        ? problem.answer
        : problem.answer + (Math.random() < 0.5 ? offset : -offset);

      setCurrentProblem({
        ...problem,
        answer: displayedAnswer,
        options: [1, 0],
        correctIndex: isTrueStatement ? 0 : 1,
      });
      return;
    }

    const problem = generateMathProblem(operation, effectiveDifficulty);
    setCurrentProblem(problem);
  }, [difficulty, mode, operations, round]);

  useEffect(() => {
    // Evita que el juego se reinicie infinitamente si el contexto cambia
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    // Start game session
    startGameSession({
      mode,
      difficulty,
      operations,
      problems: [],
      currentProblemIndex: 0,
      score: 0,
      streak: 0,
      timeRemaining: mode === 'timed' ? GAME_CONSTANTS.TIMER_DURATION : undefined,
    });

    setReactionTime(0);
    setResponseCount(0);
    setTotalResponseTime(0);
    gameStartTimeRef.current = Date.now();
    setRound(1);
    problemStartTimeRef.current = Date.now();

    // Generate first problem
    generateNewProblem();
  }, [mode, difficulty, operations, startGameSession, generateNewProblem]);

  useEffect(() => {
    if (mode === 'timed' && timeRemaining > 0 && isGameActive) {
      const timer = setTimeout(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (mode === 'timed' && timeRemaining === 0) {
      endGame();
    }
  }, [timeRemaining, isGameActive, mode]);

  useEffect(() => {
    if (!isGameActive) return;

    const pointTimer = setInterval(() => {
      setPointValue(prev => Math.max(prev - 1, 0));
    }, 2000);

    return () => clearInterval(pointTimer);
  }, [isGameActive]);

  const handleAnswer = (selectedIndex: number) => {
    if (!currentProblem || !isGameActive) return;

    const isCorrect = selectedIndex === currentProblem.correctIndex;

    if (!isCorrect) {
      endGame();
      return;
    }

    const elapsed = Date.now() - problemStartTimeRef.current;
    const nextTotal = totalResponseTime + elapsed;
    const nextCount = responseCount + 1;
    const nextAvg = nextCount > 0 ? nextTotal / nextCount / 1000 : 0;

    const newScore = score + pointValue;
    const newStreak = streak + 1;
    const newRound = round + 1;

    setScore(newScore);
    setStreak(newStreak);
    setRound(newRound);
    setTotalResponseTime(nextTotal);
    setResponseCount(nextCount);
    setReactionTime(nextAvg);

    if (difficulty !== 'infinite' && newRound > iterations) {
      endGame(newScore, newRound, nextAvg);
      return;
    }

    if (mode === 'timed') {
      setTimeRemaining(prev => prev + GAME_CONSTANTS.TIMED_CORRECT_BONUS);
    }

    // Update game session
    updateGameSession({
      score: newScore,
      streak: newStreak,
    });

    generateNewProblem(newRound);
  };

  const handleTextAnswer = () => {
    if (!currentProblem || !isGameActive) return;

    const trimmed = answerInput.trim();
    if (trimmed === '') return;

    const parsedAnswer = Number(trimmed);
    if (Number.isNaN(parsedAnswer)) {
      Alert.alert('Respuesta inválida', 'Ingresa un número válido.');
      return;
    }

    const isCorrect = parsedAnswer === currentProblem.answer;
    if (!isCorrect) {
      endGame();
      return;
    }

    const elapsed = Date.now() - problemStartTimeRef.current;
    const nextTotal = totalResponseTime + elapsed;
    const nextCount = responseCount + 1;
    const nextAvg = nextCount > 0 ? nextTotal / nextCount / 1000 : 0;

    const newScore = score + pointValue;
    const newStreak = streak + 1;
    const newRound = round + 1;

    setScore(newScore);
    setStreak(newStreak);
    setRound(newRound);
    setAnswerInput('');
    setTotalResponseTime(nextTotal);
    setResponseCount(nextCount);
    setReactionTime(nextAvg);

    if (difficulty !== 'infinite' && newRound > iterations) {
      endGame(newScore, newRound, nextAvg);
      return;
    }

    if (mode === 'timed') {
      setTimeRemaining(prev => prev + GAME_CONSTANTS.TIMED_CORRECT_BONUS);
    }

    updateGameSession({
      score: newScore,
      streak: newStreak,
    });

    generateNewProblem(newRound);

    requestAnimationFrame(() => {
      answerInputRef.current?.focus();
    });
  };

  const endGame = useCallback((finalScore?: number, finalRound?: number, finalReactionTime?: number) => {
    isExitingRef.current = true;
    setIsGameActive(false);
    
    const fScore = finalScore ?? score;
    const fRound = finalRound ?? round;
    const fReactionTime = finalReactionTime ?? reactionTime;
    const totalTimeTaken = (Date.now() - gameStartTimeRef.current) / 1000;

    updateGameSession({
      score: fScore,
      roundReached: fRound,
      reactionTime: fReactionTime,
    } as any);

    endGameSession({
      score: fScore,
      roundReached: fRound,
      reactionTime: fReactionTime,
    });

    navigation.replace('GameResult', {
      score: fScore,
      reactionTime: fReactionTime,
      roundReached: fRound,
      totalTime: totalTimeTaken,
      mode,
    } as any);
  }, [endGameSession, navigation, score, reactionTime, round, updateGameSession, mode]);

  useEffect(() => {
    const beforeRemove = navigation.addListener('beforeRemove', (e) => {
      if (!isGameActive || isExitingRef.current) {
        return;
      }

      e.preventDefault();
      setIsGameActive(false);

      Alert.alert(
        '¿Desea terminar el juego?',
        'Si sales, el juego se terminará.',
        [
          {
            text: 'No',
            style: 'cancel',
            onPress: () => setIsGameActive(true),
          },
          {
            text: 'Sí',
            style: 'destructive',
            onPress: () => endGame(),
          },
        ],
      );
    });

    return beforeRemove;
  }, [navigation, isGameActive, endGame]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!currentProblem) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Cargando problema...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoidingContainer}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 80}>
      <View style={styles.container}>
        {/* Header con estadísticas */}
        <View style={styles.header}>
          <View style={styles.stats}>
            <Text style={styles.reactionTime}>Reacción: {reactionTime.toFixed(1)}s</Text>
            <Text style={styles.reactionTime}>Puntaje: {score}</Text>
          </View>

          {mode === 'timed' && (
            <View style={styles.headerRight}>
              <Text style={[styles.reactionTime, timeRemaining <= 10 && styles.timerWarning]}>
                {formatTime(timeRemaining)}
              </Text>
            </View>
          )}
        </View>

      {/* Problem */}
      <View style={styles.problemContainer}>
        <Text style={styles.problem}>
          {currentProblem.operation === 'root'
            ? `√${currentProblem.num1} =${mode === 'survival' ? ` ${currentProblem.answer}` : ' ?'}`
            : `${currentProblem.num1} ${getOperationSymbol(currentProblem.operation)} ${currentProblem.num2} =${mode === 'survival' ? ` ${currentProblem.answer}` : ' ?'}`}
        </Text>
      </View>

      {/* Options */}
      <View style={[styles.optionsContainer, mode === 'challenge' && styles.challengeContainer]}>
        {mode === 'challenge' ? (
          <TextInput
            ref={answerInputRef}
            style={[styles.answerInput, { borderColor: GAME_MODES[mode].color }]}
            value={answerInput}
            onChangeText={setAnswerInput}
            keyboardType="numeric"
            placeholder="Escribe tu respuesta"
            placeholderTextColor={COLORS.textSecondary}
            onSubmitEditing={handleTextAnswer}
            returnKeyType="done"
            blurOnSubmit={false}
            autoFocus={mode === 'challenge'}
          />
        ) : mode === 'survival' ? (
          ['Verdadero', 'Falso'].map((label, index) => (
            <TouchableOpacity
              key={label}
              style={[
                styles.optionButton,
                index === 0 ? styles.trueButton : styles.falseButton,
              ]}
              onPress={() => handleAnswer(index)}
              activeOpacity={0.8}>
              <Text style={[styles.optionText, styles.survivalOptionText]}>{label}</Text>
            </TouchableOpacity>
          ))
        ) : (
          currentProblem.options.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.optionButton, { backgroundColor: GAME_MODES[mode].color }]}
              onPress={() => handleAnswer(index)}
              activeOpacity={0.8}>
              <Text style={[styles.optionText, { color: '#FFF' }]}>{option}</Text>
            </TouchableOpacity>
          ))
        )}
      </View>

    </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#FFF',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    fontSize: 18,
    color: COLORS.text,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },
  stats: {
    flex: 1,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    marginRight: 10,
  },
  headerTitleText: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  reactionTime: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  score: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  streak: {
    fontSize: 16,
    color: COLORS.success,
    marginTop: 4,
  },
  timer: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  timerWarning: {
    color: COLORS.error,
  },
  keyboardAvoidingContainer: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  problemContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  problem: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  optionsContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  challengeContainer: {
    justifyContent: 'flex-start',
    paddingTop: 20,
  },
  optionButton: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  optionText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  survivalOptionText: {
    color: '#FFFFFF',
  },
  trueButton: {
    backgroundColor: '#4CAF50',
  },
  falseButton: {
    backgroundColor: '#F44336',
  },
  answerInput: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 20,
    color: COLORS.text,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  controls: {
    marginTop: 20,
  },
  endButton: {
    backgroundColor: COLORS.error,
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  endButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default GameScreen;