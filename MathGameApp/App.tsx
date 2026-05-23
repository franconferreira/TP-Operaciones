import React from 'react';
import {StatusBar, StyleSheet} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {GestureHandlerRootView} from 'react-native-gesture-handler';

import {GameProvider} from '@/contexts/GameContext';
import {AppNavigator} from '@/navigation/AppNavigator';

const App = () => {
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{flex: 1}}>
        <GameProvider>
          <NavigationContainer>
            <StatusBar barStyle="light-content" backgroundColor="#4A90E2" />
            <AppNavigator />
          </NavigationContainer>
        </GameProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
};

export default App;