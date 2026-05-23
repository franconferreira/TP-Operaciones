import React from 'react';
import {View, Text, StyleSheet, ScrollView, Switch, TouchableOpacity, Alert} from 'react-native';
import {useGame} from '@/contexts/GameContext';
import {COLORS, INITIAL_STATS_STRUCTURE} from '@/constants/game';

const SettingsScreen = () => {
  const {state, saveUserProfile} = useGame();

  if (!state.userProfile) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Cargando configuración...</Text>
      </View>
    );
  }

  const {settings} = state.userProfile;

  const updateSetting = (key: keyof typeof settings, value: any) => {
    const updatedProfile = {
      ...state.userProfile!,
      settings: {
        ...settings,
        [key]: value,
      },
    };
    saveUserProfile(updatedProfile);
  };

  const handleResetData = () => {
    Alert.alert(
      'Reiniciar Datos',
      '¿Estás seguro? Esto borrará todas tus estadísticas y progreso de forma permanente.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Sí, borrar todo', 
          style: 'destructive',
          onPress: () => {
            const resetProfile: any = {
              ...state.userProfile!,
              level: 1,
              stats: INITIAL_STATS_STRUCTURE,
            };
            saveUserProfile(resetProfile as any);
          }
        },
      ]
    );
  };

  const renderSettingItem = (
    title: string,
    subtitle: string,
    value: boolean,
    onValueChange: (value: boolean) => void,
  ) => (
    <View style={styles.settingItem}>
      <View style={styles.settingInfo}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{false: '#767577', true: COLORS.primary}}
        thumbColor={value ? COLORS.surface : '#f4f3f4'}
      />
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Configuración</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Audio y Vibración</Text>
        {renderSettingItem(
          'Música',
          'Música de fondo',
          settings.musicEnabled,
          (value) => updateSetting('musicEnabled', value),
        )}
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: COLORS.error }]}>Zona de Peligro</Text>
        <TouchableOpacity 
          style={styles.resetButton}
          onPress={handleResetData}
        >
          <Text style={styles.resetButtonText}>Borrar todos los datos</Text>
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
    padding: 20,
    backgroundColor: COLORS.primary,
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
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  settingSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  resetButton: {
    backgroundColor: '#FFE5E5',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  resetButtonText: {
    color: COLORS.error,
    fontWeight: 'bold',
  },
  operationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
  },
  operationInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  operationSymbol: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginRight: 12,
  },
  operationName: {
    fontSize: 16,
    color: COLORS.text,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkmark: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 16,
    color: COLORS.text,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});

export default SettingsScreen;