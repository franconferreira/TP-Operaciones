import React, {useLayoutEffect} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {RootStackParamList} from '@/navigation/AppNavigator';
import {COLORS, GAME_MODES} from '@/constants/game';
import {GameMode} from '@/types/game';

type GameResultScreenNavigationProp = NativeStackNavigationProp<RootStackParamList>;
type GameResultScreenRouteProp = RouteProp<RootStackParamList, 'GameResult'>;

const HEADER_HEIGHT = Platform.OS === 'ios' ? 110 : 80;

const GameResultScreen = () => {
  const navigation = useNavigation<GameResultScreenNavigationProp>();
  const route = useRoute<GameResultScreenRouteProp>();
  const {score, reactionTime, roundReached, totalTime, mode} = route.params as {
    score: number;
    reactionTime: number;
    roundReached: number;
    totalTime: number;
    mode: GameMode;
  };

  useLayoutEffect(() => {
    navigation.setOptions({
      headerStyle: {
        backgroundColor: GAME_MODES[mode].color,
        height: HEADER_HEIGHT,
      } as any,
      headerTintColor: '#FFF',
      headerTitle: '¡Fin del Juego!',
      headerTitleAlign: 'center',
      headerBackVisible: false,
      animation: 'none',
    });
  }, [navigation, mode]);

  const totalCorrect = roundReached - 1;
  const maxPossibleScore = totalCorrect * 20;
  const accuracyPercentage = totalCorrect > 0 
    ? Math.min(Math.round((score / maxPossibleScore) * 100), 100) 
    : 0;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.contentContainer}>
        <View style={styles.resultsCard}>
          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Puntaje final</Text>
            <Text style={styles.resultValue}>{score}</Text>
          </View>
          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Tiempo de reacción</Text>
            <Text style={styles.resultValue}>{reactionTime.toFixed(1)}s</Text>
          </View>
          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Tiempo total</Text>
            <Text style={styles.resultValue}>{totalTime.toFixed(1)}s</Text>
          </View>
          <View style={[styles.resultRow, styles.accuracyRow]}>
          <Text style={styles.resultLabel}>Precisión de respuesta</Text>
          <Text style={styles.accuracyValue}>{accuracyPercentage}%</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.button, { backgroundColor: GAME_MODES[mode].color }]}
          activeOpacity={0.8}
          onPress={() => navigation.replace('MainTabs')}>
          <Text style={styles.buttonText}>Volver al inicio</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  contentContainer: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
  },
  innerContainer: {
    flex: 1,
  },
  resultsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
    marginBottom: 24,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  resultLabel: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  resultValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  accuracyRow: {
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    paddingTop: 18,
    marginTop: 6,
  },
  accuracyValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default GameResultScreen;
