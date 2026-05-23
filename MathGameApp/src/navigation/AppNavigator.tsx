import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import { MaterialIcons as Icon } from '@expo/vector-icons';

// Screens
import HomeScreen from '@/screens/HomeScreen';
import GameScreen from '@/screens/GameScreen';
import GameResultScreen from '@/screens/GameResultScreen';
import StatsScreen from '@/screens/StatsScreen';
import SettingsScreen from '@/screens/SettingsScreen';
import {OperationType} from '@/types/game';
import {COLORS} from '@/constants/game';

export type RootStackParamList = {
  MainTabs: undefined;
  Game: {
    mode: 'classic' | 'timed' | 'survival' | 'challenge';
    difficulty: 'easy' | 'medium' | 'hard';
    operations: OperationType[];
  };
  GameResult: {
    score: number;
    reactionTime: number;
    roundReached: number;
  };
};

export type MainTabParamList = {
  Home: undefined;
  Stats: undefined;
  Settings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        tabBarIcon: ({focused, color, size}) => {
          let iconName: string;

          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'Stats':
              iconName = 'bar-chart';
              break;
            case 'Settings':
              iconName = 'settings';
              break;
            default:
              iconName = 'home';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.surface,
        tabBarInactiveTintColor: 'rgba(255,255,255,0.7)',
        tabBarStyle: {
          backgroundColor: COLORS.primary,
          borderTopColor: COLORS.primary,
        },
        tabBarLabelStyle: {
          fontWeight: '600',
        },
        headerShown: false,
      })}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{title: 'Inicio'}}
      />
      <Tab.Screen
        name="Stats"
        component={StatsScreen}
        options={{title: 'Estadísticas'}}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{title: 'Configuración'}}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#4A90E2',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}>
      <Stack.Screen
        name="MainTabs"
        component={MainTabNavigator}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="Game"
        component={GameScreen}
        options={{
          title: 'Juego',
        }}
      />
      <Stack.Screen
        name="GameResult"
        component={GameResultScreen}
        options={{
          title: 'Resultado',
        }}
      />
    </Stack.Navigator>
  );
};