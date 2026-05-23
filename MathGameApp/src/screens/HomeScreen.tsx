import React, {useState, useEffect, useRef, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Dimensions,
  Platform,
  TextInput,
} from 'react-native';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import { MaterialIcons as Icon } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDecay,
  withTiming,
  runOnJS,
  useDerivedValue,
  cancelAnimation,
} from 'react-native-reanimated';
import {GestureDetector, Gesture} from 'react-native-gesture-handler';

import {RootStackParamList} from '@/navigation/AppNavigator';
import {useGame} from '@/contexts/GameContext';
import {GAME_MODES, DIFFICULTY_LEVELS, COLORS} from '@/constants/game';
import {GameMode, DifficultyLevel, OperationType} from '@/types/game';

type HomeScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const WHEEL_SIZE = 220;
const RADIUS = WHEEL_SIZE / 2;

const HEADER_HEIGHT = Platform.OS === 'ios' ? 110 : 80;
const STATUS_BAR_HEIGHT = Platform.OS === 'ios' ? 44 : 0;

const HomeScreen = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const {state, saveUserProfile} = useGame();
  const [selectedDifficulty, setSelectedDifficulty] = useState<any>(
    state.userProfile?.settings.defaultDifficulty ?? 'easy',
  );
  const [iterations, setIterations] = useState(
    (state.userProfile?.settings as any)?.lastIterations?.toString() ?? '10',
  );

  const handleIterationsChange = (text: string) => {
    const numericValue = text.replace(/[^0-9]/g, '');
    if (numericValue === '') {
      setIterations('');
      return;
    }
    const val = parseInt(numericValue, 10);
    if (val >= 1 && val <= 99) {
      setIterations(val.toString());
    } else if (val > 99) {
      setIterations('99');
    }
  };

  useEffect(() => {
    if (state.userProfile) {
      setSelectedDifficulty(state.userProfile.settings.defaultDifficulty);
      if ((state.userProfile.settings as any).lastIterations) {
        setIterations((state.userProfile.settings as any).lastIterations.toString());
      }
    }
  }, [state.userProfile]);

  const operationsByDifficulty: Record<string, OperationType[]> = {
    easy: ['addition', 'subtraction'],
    medium: ['addition', 'subtraction', 'multiplication', 'division'],
    hard: ['addition', 'subtraction', 'multiplication', 'division', 'power', 'root'],
    infinite: ['addition', 'subtraction', 'multiplication', 'division', 'power', 'root'],
  };

  // Valor compartido para la rotación de la rueda
  const rotation = useSharedValue(0);
  const lastAngle = useSharedValue(0);
  const lastAngularDelta = useSharedValue(0);
  const isGestureActive = useSharedValue(false);
  const isInitialized = useRef(false);

  // Refs para medir la posición de los botones
  const cardRefs = useRef<Record<string, View | null>>({});

  // Valores compartidos para la animación de expansión del botón
  const exTop = useSharedValue(0);
  const exLeft = useSharedValue(0);
  const exWidth = useSharedValue(0);
  const exHeight = useSharedValue(0);
  const exOpacity = useSharedValue(0);
  const exBorderRadius = useSharedValue(12);
  const exContentTranslateX = useSharedValue(0);
  const exContentTranslateY = useSharedValue(0);
  const exContentScale = useSharedValue(1);
  const exChevronOpacity = useSharedValue(1);
  const exBgOpacity = useSharedValue(0);

  const [expandingColor, setExpandingColor] = useState<string>('transparent');
  const [expandingMode, setExpandingMode] = useState<GameMode | null>(null);

  // Resetear la animación al volver a la pantalla
  useFocusEffect(
    useCallback(() => {
      exOpacity.value = 0;
      exContentTranslateX.value = 0;
      exContentTranslateY.value = 0;
      exContentScale.value = 1;
      exBgOpacity.value = 0;
      setExpandingColor('transparent');
      setExpandingMode(null);
    }, [exOpacity, exContentScale, exContentTranslateX, exContentTranslateY, exBgOpacity])
  );

  const navigateToGame = useCallback(
    (params: { mode: GameMode; difficulty: any; operations: OperationType[]; iterations: number }) => {
      navigation.navigate('Game', params);
    },
    [navigation]
  );

  const handleStartGame = (mode: GameMode) => {
    const card = cardRefs.current[mode];
    if (card) {
      const numIterations = parseInt(iterations, 10) || 10;

      // Guardar el número de iteraciones en el perfil para que se recuerde la próxima vez
      if (state.userProfile && (state.userProfile.settings as any).lastIterations !== numIterations) {
        const updatedProfile = {
          ...state.userProfile,
          settings: {
            ...state.userProfile.settings,
            lastIterations: numIterations,
          },
        } as any;
        saveUserProfile(updatedProfile);
      }

      card.measure((x, y, width, height, pageX, pageY) => {
        // 1. Posicionar el overlay exactamente sobre el botón
        exTop.value = pageY;
        exLeft.value = pageX;
        exWidth.value = width;
        exHeight.value = height;
        exOpacity.value = 1;
        exBgOpacity.value = 0;
        exBorderRadius.value = 12;
        exContentTranslateX.value = 0;
        exContentTranslateY.value = 0;
        exContentScale.value = 1;
        exChevronOpacity.value = 1;
        setExpandingColor(GAME_MODES[mode].color);
        setExpandingMode(mode);

        // 2. Animar el contenedor para que se convierta en el Header
        exTop.value = withTiming(0, { duration: 400 });
        exLeft.value = withTiming(0, { duration: 400 });
        exWidth.value = withTiming(SCREEN_WIDTH, { duration: 400 });
        exHeight.value = withTiming(HEADER_HEIGHT, { duration: 400 });
        exBgOpacity.value = withTiming(1, { duration: 300 });
        
        exBorderRadius.value = withTiming(0, { duration: 300 }, (finished) => {
          if (finished) {
            runOnJS(navigateToGame)({
              mode,
              difficulty: selectedDifficulty,
              operations: operationsByDifficulty[selectedDifficulty],
              iterations: numIterations,
            });
          }
        });
      });
    }
  };

  // Inicializar rotación según la dificultad guardada
  useEffect(() => {
    if (!isInitialized.current && state.userProfile) {
      const diff = state.userProfile.settings.defaultDifficulty as any;
      if (diff === 'easy') rotation.value = 0;
      if (diff === 'medium') rotation.value = -90;
      if (diff === 'hard') rotation.value = -180;
      if (diff === 'infinite') rotation.value = -270;
      isInitialized.current = true;
    }
  }, [state.userProfile, rotation]);

  const updateProfileDifficulty = (difficulty: any) => {
    if (state.userProfile && (state.userProfile.settings.defaultDifficulty as any) !== difficulty) {
      const updatedProfile = {
        ...state.userProfile,
        settings: {
          ...state.userProfile.settings,
          defaultDifficulty: difficulty,
        },
      } as any;
      saveUserProfile(updatedProfile);
    }
  };

  const getDifficultyFromAngle = (angle: number): any => {
    'worklet';
    // Calcula el ángulo en la rueda *sin rotar* que está actualmente bajo la flecha fija (a 90 grados)
    let targetAngleOnUnrotatedWheel = (90 - (angle % 360) + 360) % 360;

    if (targetAngleOnUnrotatedWheel >= 45 && targetAngleOnUnrotatedWheel < 135) {
      return 'easy';
    }
    if (targetAngleOnUnrotatedWheel >= 135 && targetAngleOnUnrotatedWheel < 225) {
      return 'medium';
    }
    if (targetAngleOnUnrotatedWheel >= 225 && targetAngleOnUnrotatedWheel < (315 as any)) {
      return 'hard';
    }
    return 'infinite'; 
  };

  // Reaccionar a cambios de rotación para actualizar estado y perfil
  useDerivedValue(() => {
    const diff = getDifficultyFromAngle(rotation.value);
    // Solo actualizamos el estado visual (UI) durante el giro
    if ((diff as any) !== (selectedDifficulty as any)) {
      runOnJS(setSelectedDifficulty)(diff);
    }
  });

  const startInertia = (event: any) => {
    'worklet';
    const rX = event.x - RADIUS;
    const rY = event.y - RADIUS;
    
    // Cálculo de velocidad angular pura
    let velocity = ((rX * event.velocityY - rY * event.velocityX) / (RADIUS * RADIUS)) * (180 / Math.PI);
    
    // Sincronizamos el signo con el último movimiento para evitar rebotes
    if (lastAngularDelta.value !== 0 && Math.sign(velocity) !== Math.sign(lastAngularDelta.value)) {
      velocity = -velocity;
    }

    const MAX_VELOCITY = 3500;
    velocity = Math.max(Math.min(velocity, MAX_VELOCITY), -MAX_VELOCITY);

    rotation.value = withDecay({
      velocity: velocity,
      deceleration: 0.99995,
    }, (finished) => {
      if (finished) {
        runOnJS(updateProfileDifficulty)(getDifficultyFromAngle(rotation.value) as any);
      }
    });
  };

  const panGesture = Gesture.Pan()
    .onBegin((event) => {
      // Detener cualquier animación de giro/inercia previa inmediatamente al tocar
      cancelAnimation(rotation);
      
      // Calculamos el ángulo inicial del toque relativo al centro de la rueda
      lastAngle.value = Math.atan2(event.y - RADIUS, event.x - RADIUS);
      lastAngularDelta.value = 0;
      isGestureActive.value = true;
    })
    .onUpdate((event) => {
      const rX = event.x - RADIUS;
      const rY = event.y - RADIUS;
      const distSq = rX * rX + rY * rY;
      const currentAngle = Math.atan2(rY, rX);
      
      if (distSq <= RADIUS * RADIUS) {
        // Re-activar si volvemos a entrar a la rueda sin haber levantado el dedo
        if (!isGestureActive.value) {
          cancelAnimation(rotation);
          isGestureActive.value = true;
          lastAngle.value = currentAngle;
          lastAngularDelta.value = 0;
          return;
        }
      } else {
        // Si salimos de la rueda, pasamos a inercia y desactivamos el control directo
        if (isGestureActive.value) {
          isGestureActive.value = false;
          startInertia(event);
        }
        return;
      }

      // Calculamos cuánto se ha movido el dedo desde el último frame
      let delta = currentAngle - lastAngle.value;

      // Corregimos el salto de 360 grados (PI * 2) al cruzar el eje horizontal
      if (delta > Math.PI) delta -= 2 * Math.PI;
      if (delta < -Math.PI) delta += 2 * Math.PI;

      // Normalizamos la velocidad angular basada en la distancia al centro.
      // Esto evita que el giro sea "frenético" cerca del hub.
      const dist = Math.sqrt(rX * rX + rY * rY);
      const scale = Math.min(dist / RADIUS, 1);
      const scaledDelta = delta * scale;

      lastAngularDelta.value = scaledDelta;
      rotation.value += (scaledDelta * 180) / Math.PI;
      lastAngle.value = currentAngle;
    })
    .onEnd((event) => {
      if (isGestureActive.value) {
        isGestureActive.value = false;
        startInertia(event);
      }
    });

  const wheelAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const expansionStyle = useAnimatedStyle(() => ({
    top: exTop.value,
    left: exLeft.value,
    width: exWidth.value,
    height: exHeight.value,
    opacity: exOpacity.value,
    borderRadius: exBorderRadius.value,
    backgroundColor: expandingColor,
  }));

  const bgOverlayStyle = useAnimatedStyle(() => ({
    opacity: exBgOpacity.value,
  }));

  const expansionContentStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: exContentTranslateX.value },
      { translateY: exContentTranslateY.value },
      { scale: exContentScale.value }
    ],
    padding: 16,
  }));

  const exChevronStyle = useAnimatedStyle(() => ({
    opacity: exChevronOpacity.value,
  }));

  const renderGameModeCard = (mode: GameMode) => {
    const gameMode = GAME_MODES[mode];
    return (
      <View
        ref={el => { cardRefs.current[mode] = el; }}
        key={mode}
        collapsable={false}
      >
        <TouchableOpacity
        style={[styles.gameModeCard, { backgroundColor: gameMode.color }]}
        onPress={() => handleStartGame(mode)}
        activeOpacity={0.8}>
        <View style={styles.cardContent}>
          <View style={styles.modeTitleContainer}>
            <Icon name={gameMode.icon as any} size={18} color="#FFF" style={styles.modeIcon} />
            <Text style={styles.modeTitle}>{gameMode.name}</Text>
          </View>
          <Icon name="chevron-right" size={24} color="#FFF" />
        </View>
        </TouchableOpacity>
      </View>
    );
  };

  if (state.isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Cargando...</Text>
      </View>
    );
  }

  return (
    <>
    {/* Fondo blanco que aparece durante la transición */}
    <Animated.View 
      pointerEvents="none"
      style={[StyleSheet.absoluteFill, { backgroundColor: '#FFF', zIndex: 9998 }, bgOverlayStyle]} 
    />

    {/* Overlay de la tarjeta que se mueve al header */}
    <Animated.View
      pointerEvents="none"
      style={[styles.expansionOverlay, expansionStyle]}
    />
    
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Math Game</Text>
      </View>

      <View style={styles.innerContent}>
        <View style={styles.section}>
          {Object.keys(GAME_MODES).map(mode => renderGameModeCard(mode as GameMode))}
          <View style={styles.iterationsContainer}>
            <Text style={styles.iterationsLabel}>Iteraciones</Text>
            <TextInput
              style={styles.iterationsInput}
              value={iterations}
              onChangeText={handleIterationsChange}
              keyboardType="number-pad"
              maxLength={2}
            />
          </View>
        </View>

        <View style={styles.difficultySection}>
          
          <View style={styles.wheelWrapper}>
            <GestureDetector gesture={panGesture}>
              <Animated.View style={[styles.wheel, wheelAnimatedStyle]}>
                {/* Líneas divisorias entre dificultades */}
                <View style={[styles.separatorContainer, { transform: [{ rotate: '45deg' }] }]}>
                  <View style={styles.separatorLine} />
                </View>
                <View style={[styles.separatorContainer, { transform: [{ rotate: '135deg' }] }]}>
                  <View style={styles.separatorLine} />
                </View>
                <View style={[styles.separatorContainer, { transform: [{ rotate: '225deg' }] }]}>
                  <View style={styles.separatorLine} />
                </View>
                <View style={[styles.separatorContainer, { transform: [{ rotate: '315deg' }] }]}>
                  <View style={styles.separatorLine} />
                </View>

                {/* Sección Fácil */}
                <View style={[styles.segment, { transform: [{ rotate: '90deg' }] }]}>
                   <View style={styles.segmentContent}>
                      <Text style={styles.segmentText}>FÁCIL</Text>
                      <Icon name="sentiment-satisfied" size={24} color={COLORS.success} />
                   </View>
                </View>

                {/* Sección Medio */}
                <View style={[styles.segment, { transform: [{ rotate: '180deg' }] }]}>
                   <View style={styles.segmentContent}>
                      <Text style={styles.segmentText}>MEDIO</Text>
                      <Icon name="sentiment-neutral" size={24} color={COLORS.warning} />
                   </View>
                </View>

                {/* Sección Difícil */}
                <View style={[styles.segment, { transform: [{ rotate: '270deg' }] }]}>
                   <View style={styles.segmentContent}>
                      <Text style={styles.segmentText}>DIFÍCIL</Text>
                      <Icon name="sentiment-very-dissatisfied" size={24} color={COLORS.error} />
                   </View>
                </View>

                {/* Sección Infinito */}
                <View style={[styles.segment, { transform: [{ rotate: '0deg' }] }]}>
                   <View style={styles.segmentContent}>
                      <Text style={styles.segmentText}>INFINITO</Text>
                      <Icon name="all-inclusive" size={24} color="#000" />
                   </View>
                </View>
                
                <View style={styles.wheelHub} />
              </Animated.View>
            </GestureDetector>
            
            {/* Flecha de selección a la derecha apuntando a la izquierda */}
            <View style={styles.arrowContainer}>
              <Icon name="play-arrow" size={50} color={COLORS.text} style={styles.arrowIcon} />
            </View>
          </View>
        </View>
      </View>
    </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: 20,
  },
  innerContent: {
    paddingHorizontal: 20,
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
    alignItems: 'center',
    marginBottom: 15,
    backgroundColor: COLORS.primary,
    padding: 20,
    width: '100%',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.surface,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.surface,
    textAlign: 'center',
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },
  iterationsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginBottom: 12,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  iterationsLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginRight: 8,
  },
  iterationsInput: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
    width: 30,
    textAlign: 'center',
    padding: 0,
  },
  difficultySection: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 10,
  },
  difficultyValue: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  wheelWrapper: {
    width: WHEEL_SIZE + 80,
    height: WHEEL_SIZE,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheel: {
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    borderRadius: WHEEL_SIZE / 2,
    backgroundColor: '#FDFDFD',
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    borderWidth: 2,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  segment: {
    position: 'absolute',
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  separatorContainer: {
    position: 'absolute',
    width: WHEEL_SIZE,
    height: WHEEL_SIZE,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  separatorLine: {
    width: 2,
    height: RADIUS,
    backgroundColor: COLORS.primary,
  },
  segmentContent: {
    alignItems: 'center',
    paddingTop: 20,
  },
  segmentText: {
    color: COLORS.text,
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 5,
  },
  wheelHub: {
    position: 'absolute',
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.surface,
    borderWidth: 5,
    borderColor: COLORS.primary,
  },
  arrowContainer: {
    position: 'absolute',
    right: -10,
    zIndex: 100,
  },
  arrowIcon: {
    transform: [{ rotate: '180deg' }],
  },
  instructionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 20,
    fontStyle: 'italic',
  },
  gameModeCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modeTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modeIcon: {
    marginRight: 6.5, // 6.5 * 1.556 ≈ 10px (el margen final en el header)
  },
  modeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
  },
  expansionOverlay: {
    position: 'absolute',
    zIndex: 9999,
    overflow: 'hidden',
  },
  difficultyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  difficultyButton: {
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 10,
    minWidth: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  difficultyButtonSelected: {
    opacity: 1,
    borderWidth: 2,
    borderColor: COLORS.surface,
  },
  difficultyText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.surface,
  },
  statsPreview: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
});

export default HomeScreen;