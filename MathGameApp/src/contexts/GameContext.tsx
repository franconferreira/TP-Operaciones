import React, {createContext, useContext, useReducer, useEffect} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {GameSession, UserProfile, GameSettings, GameStats} from '@/types/game';
import {INITIAL_STATS_STRUCTURE, DEFAULT_STATS_ENTRY} from '@/constants/game';

interface GameState {
  currentSession: GameSession | null;
  userProfile: UserProfile | null;
  isLoading: boolean;
}

type GameAction =
  | {type: 'SET_LOADING'; payload: boolean}
  | {type: 'SET_USER_PROFILE'; payload: UserProfile}
  | {type: 'START_GAME_SESSION'; payload: GameSession}
  | {type: 'UPDATE_GAME_SESSION'; payload: Partial<GameSession>}
  | {type: 'END_GAME_SESSION'}
  | {type: 'UPDATE_USER_STATS'; payload: Partial<GameStats>};

const initialState: GameState = {
  currentSession: null,
  userProfile: null,
  isLoading: true,
};

const gameReducer = (state: GameState, action: GameAction): GameState => {
  switch (action.type) {
    case 'SET_LOADING':
      return {...state, isLoading: action.payload};
    case 'SET_USER_PROFILE':
      return {...state, userProfile: action.payload};
    case 'START_GAME_SESSION':
      return {...state, currentSession: action.payload};
    case 'UPDATE_GAME_SESSION':
      return state.currentSession
        ? {...state, currentSession: {...state.currentSession, ...action.payload}}
        : state;
    case 'END_GAME_SESSION':
      return {...state, currentSession: null};
    case 'UPDATE_USER_STATS':
      return state.userProfile
        ? {
            ...state,
            userProfile: {
              ...state.userProfile,
              stats: {...state.userProfile.stats, ...action.payload},
            },
          }
        : state;
    default:
      return state;
  }
};

interface GameContextType {
  state: GameState;
  startGameSession: (session: Omit<GameSession, 'id' | 'startTime' | 'isActive'>) => void;
  endGameSession: (results?: { score: number; roundReached: number; reactionTime: number }) => void;
  updateGameSession: (updates: Partial<GameSession>) => void;
  updateUserStats: (stats: Partial<GameStats>) => void;
  saveUserProfile: (profile: UserProfile) => Promise<void>;
  loadUserProfile: () => Promise<void>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const startGameSession = (sessionData: Omit<GameSession, 'id' | 'startTime' | 'isActive'>) => {
    const session: GameSession = {
      ...sessionData,
      id: Date.now().toString(),
      startTime: new Date(),
      isActive: true,
    };
    dispatch({type: 'START_GAME_SESSION', payload: session});
  };

  const endGameSession = (results?: { score: number; roundReached: number; reactionTime: number }) => {
    if (state.currentSession) {
      const endedSession = {
        ...state.currentSession,
        endTime: new Date(),
        isActive: false,
      };

      // Update user stats
      if (state.userProfile) {
        const newStats = JSON.parse(JSON.stringify(state.userProfile.stats)) as any; // Deep copy
        const {mode, difficulty} = state.currentSession as any;
        const finalScore = results?.score ?? state.currentSession.score;
        const finalRound = results?.roundReached ?? (state.currentSession as any).roundReached ?? 0;
        const finalReactionTime = results?.reactionTime ?? (state.currentSession as any).reactionTime ?? 0;

        // Asegurar que la estructura para el modo y dificultad exista (importante para migración)
        if (!newStats.modeStats[mode]) {
          newStats.modeStats[mode] = {};
        }
        if (!newStats.modeStats[mode][difficulty as any]) {
          newStats.modeStats[mode][difficulty as any] = { ...DEFAULT_STATS_ENTRY };
        }

        const currentModeStats = newStats.modeStats[mode][difficulty as any];
        
        // 1. Máxima ronda alcanzada
        currentModeStats.maxRound = Math.max(currentModeStats.maxRound || 0, finalRound);
        // 2. Cantidad de juegos jugados
        currentModeStats.gamesPlayed = (currentModeStats.gamesPlayed || 0) + 1;
        // 3. Tiempo de reacción (promedio)
        const totalTime = (currentModeStats.avgReactionTime || 0) * (currentModeStats.gamesPlayed - 1) + finalReactionTime;
        currentModeStats.avgReactionTime = totalTime / currentModeStats.gamesPlayed;
        // 4. Puntaje final (High Score)
        currentModeStats.highScore = Math.max(currentModeStats.highScore || 0, finalScore);
        // 5. Mejor tiempo de reacción promedio (el menor es mejor)
        const prevBest = currentModeStats.bestReactionTime;
        if (finalReactionTime > 0 && (!prevBest || finalReactionTime < prevBest)) {
          currentModeStats.bestReactionTime = finalReactionTime;
        }

        dispatch({type: 'UPDATE_USER_STATS', payload: newStats});
        saveUserProfile({...state.userProfile, stats: newStats});
      }
    }
    dispatch({type: 'END_GAME_SESSION'});
  };

  const updateGameSession = (updates: Partial<GameSession>) => {
    dispatch({type: 'UPDATE_GAME_SESSION', payload: updates});
  };

  const updateUserStats = (stats: Partial<GameStats>) => {
    dispatch({type: 'UPDATE_USER_STATS', payload: stats});
  };

  const saveUserProfile = async (profile: UserProfile) => {
    try {
      await AsyncStorage.setItem('userProfile', JSON.stringify(profile));
      dispatch({type: 'SET_USER_PROFILE', payload: profile});
    } catch (error) {
      console.error('Error saving user profile:', error);
    }
  };

  const loadUserProfile = async () => {
    try {
      const profileData = await AsyncStorage.getItem('userProfile');
      if (profileData) {
        const profile: UserProfile = JSON.parse(profileData);
        
        // Si detectamos que es la estructura vieja (no tiene modeStats), 
        // forzamos el reinicio que pediste
        if (!(profile.stats as any).modeStats) {
          await saveUserProfile({...profile, stats: INITIAL_STATS_STRUCTURE as any});
        } else {
          dispatch({type: 'SET_USER_PROFILE', payload: profile});
        }
      } else {
        // Create default profile
        const defaultProfile: UserProfile = {
          id: 'default',
          name: 'Jugador',
          level: 1,
          experience: 0,
          stats: INITIAL_STATS_STRUCTURE as any,
          achievements: [],
          settings: {
            soundEnabled: true,
            musicEnabled: true,
            vibrationEnabled: true,
            timerEnabled: true,
            defaultDifficulty: 'easy',
            lastIterations: 10,
            defaultMode: 'classic',
            operationsEnabled: {
              addition: true,
              subtraction: true,
              multiplication: true,
              division: true,
              power: false,
              root: false,
              mixed: false,
            },
          } as any,
        };
        await saveUserProfile(defaultProfile);
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    } finally {
      dispatch({type: 'SET_LOADING', payload: false});
    }
  };

  const value: GameContextType = {
    state,
    startGameSession,
    endGameSession,
    updateGameSession,
    updateUserStats,
    saveUserProfile,
    loadUserProfile,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};