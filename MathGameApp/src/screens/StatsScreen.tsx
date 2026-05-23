import React from 'react';
import {View, Text, StyleSheet, Dimensions, ScrollView} from 'react-native';
import {PieChart, BarChart} from 'react-native-chart-kit';
import {useGame} from '@/contexts/GameContext';
import {COLORS, GAME_MODES, DIFFICULTY_LEVELS} from '@/constants/game';
import {GameMode, DifficultyLevel} from '@/types/game';

const screenWidth = Dimensions.get('window').width;

const colorVariations: Record<string, Record<string, string>> = {
  classic: { easy: '#5A9CE5', medium: COLORS.primary, hard: '#3A84DF', infinite: COLORS.primary },
  timed: { easy: '#62E7C9', medium: COLORS.secondary, hard: '#3EDAB8', infinite: COLORS.secondary },
  survival: { easy: '#F7B13E', medium: COLORS.accent, hard: '#DB951F', infinite: COLORS.accent },
  challenge: { easy: '#CE93D8', medium: '#9C27B0', hard: '#6A1B9A', infinite: '#9C27B0' },
};

const StatsScreen = () => {
  const {state} = useGame();

  if (!state.userProfile) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Cargando estadísticas...</Text>
      </View>
    );
  }

  const stats = state.userProfile.stats as any;

  // Orden solicitado: Azul (Classic), Verde (Timed), Amarillo (Survival), Rojo (Challenge)
  const gridOrder: GameMode[] = ['classic', 'timed', 'survival', 'challenge'];

  const chartData: any[] = [];

  gridOrder.forEach(mode => {
    (Object.keys(DIFFICULTY_LEVELS) as DifficultyLevel[]).forEach(diff => {
      const count = stats.modeStats?.[mode]?.[diff]?.gamesPlayed || 0;
      if (count > 0) {
        chartData.push({
          name: `${GAME_MODES[mode].name} (${DIFFICULTY_LEVELS[diff].name})`,
          population: count,
          color: colorVariations[mode]?.[diff] || COLORS.primary,
          legendFontColor: COLORS.text,
          legendFontSize: 10,
        });
      }
    });
  });

  // Datos para el gráfico de columnas de Ronda Máxima (Modo + Dificultad)
  const barChartEntries: any[] = [];
  gridOrder.forEach((mode) => {
    const diff = 'infinite';
    const maxR = stats.modeStats?.[mode]?.[diff]?.maxRound || 0;
    
    if (maxR > 0) {
      barChartEntries.push({
        value: maxR,
        color: colorVariations[mode]?.[diff] || '#777777',
      });
      // Añadimos un espacio transparente para mantener la estética de las barras
      barChartEntries.push({ value: 0, color: 'transparent' });
    }
  });

  const barData = {
    labels: barChartEntries.map(() => ''),
    datasets: [
      {
        data: barChartEntries.map(item => item.value),
        colors: barChartEntries.map(item => (opacity = 1) => item.color),
      },
    ],
  };

  // Datos para el gráfico de columnas de Tiempo de Reacción (Todas las dificultades)
  const globalBarChartEntries: any[] = [];
  gridOrder.forEach((mode) => {
    let modeHasData = false;
    (['easy', 'medium', 'hard', 'infinite'] as any[]).forEach(diff => {
      const avgRT = stats.modeStats?.[mode]?.[diff]?.avgReactionTime || 0;
      if (avgRT > 0) {
        globalBarChartEntries.push({
          value: avgRT,
          color: colorVariations[mode]?.[diff] || COLORS.primary,
        });
        modeHasData = true;
      }
    });

    if (modeHasData) globalBarChartEntries.push({ value: 0, color: 'transparent' });
  });

  const globalBarData = {
    labels: globalBarChartEntries.map(() => ''),
    datasets: [
      {
        data: globalBarChartEntries.map(item => item.value),
        colors: globalBarChartEntries.map(item => (opacity = 1) => item.color),
      },
    ],
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Text style={styles.title}>Estadísticas</Text>
      </View>

      <View style={styles.chartContainer}>
        <View style={styles.statsCard}>
          <Text style={styles.chartTitle}>Juegos Jugados</Text>
          {chartData.length > 0 ? (
            <>
              <PieChart
                data={chartData}
                width={screenWidth * 0.85}
                height={200}
                chartConfig={{
                  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                }}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft={(screenWidth * 0.22).toString()}
                center={[0, 0]}
                hasLegend={false}
              />

              <View style={styles.divider} />

              <View style={styles.customLegend}>
                {gridOrder.map(mode => {
                  const modeEntries = (Object.keys(DIFFICULTY_LEVELS) as DifficultyLevel[])
                    .filter(diff => (stats.modeStats?.[mode]?.[diff]?.gamesPlayed || 0) > 0);

                  return (
                    <View key={mode} style={styles.legendGroup}>
                      <Text style={styles.legendModeTitle}>{GAME_MODES[mode].name}</Text>
                      {modeEntries.map(diff => {
                        const count = stats.modeStats[mode][diff].gamesPlayed;
                        const color = colorVariations[mode]?.[diff] || COLORS.primary;
                        return (
                          <View key={diff} style={styles.legendItem}>
                            <View style={[styles.legendDot, {backgroundColor: color}]} />
                            <Text style={styles.legendText}>
                              {DIFFICULTY_LEVELS[diff].name}: 
                              <Text style={styles.legendCount}> {count}</Text>
                            </Text>
                          </View>
                        );
                      })}
                      {modeEntries.length === 0 && (
                        <Text style={styles.noDataSubText}>Sin partidas</Text>
                      )}
                    </View>
                  );
                })}
              </View>
            </>
          ) : (
            <Text style={styles.noDataText}>No hay juegos registrados aún</Text>
          )}
        </View>

        {/* Gráfico Global: Máxima Ronda Alcanzada (Normal) */}
        <View style={[styles.statsCard, {marginTop: 20}]}>
          <Text style={styles.chartTitle}>Promedio Tiempo de Reacción</Text>
          {globalBarChartEntries.length > 0 ? (
            <>
              <BarChart
                data={globalBarData}
                width={screenWidth * 0.88}
                height={220}
                yAxisLabel=""
                yAxisSuffix="s"
                chartConfig={{
                  backgroundColor: COLORS.surface,
                  backgroundGradientFrom: COLORS.surface,
                  backgroundGradientTo: COLORS.surface,
                  decimalPlaces: 1,
                  color: (opacity = 1) => 'transparent',
                  labelColor: (opacity = 1) => COLORS.textSecondary,
                  barPercentage: 0.85,
                }}
                style={{ 
                  marginVertical: 8, 
                  borderRadius: 16,
                  paddingRight: 20
                }}
                fromZero
                withCustomBarColorFromData={true}
                flatColor={true}
                withHorizontalLabels={false}
                withInnerLines={false}
              />

              <View style={styles.divider} />

              <View style={styles.customLegend}>
                {gridOrder.map(mode => {
                  const modeEntries = (['easy', 'medium', 'hard', 'infinite'] as any[])
                    .filter(diff => (stats.modeStats?.[mode]?.[diff]?.avgReactionTime || 0) > 0);

                  return (
                    <View key={mode} style={styles.legendGroup}>
                      <Text style={styles.legendModeTitle}>{GAME_MODES[mode].name}</Text>
                      {modeEntries.map(diff => {
                        const time = stats.modeStats[mode][diff].avgReactionTime;
                        const color = colorVariations[mode]?.[diff] || COLORS.primary;
                        return (
                          <View key={diff} style={styles.legendItem}>
                            <View style={[styles.legendDot, {backgroundColor: color}]} />
                            <Text style={styles.legendText}>
                              {DIFFICULTY_LEVELS[diff].name}: <Text style={styles.legendCount}>{time.toFixed(1)}s</Text>
                            </Text>
                          </View>
                        );
                      })}
                      {modeEntries.length === 0 && <Text style={styles.noDataSubText}>Sin partidas</Text>}
                    </View>
                  );
                })}
              </View>
            </>
          ) : (
            <Text style={styles.noDataText}>No hay juegos registrados aún</Text>
          )}
        </View>

        <View style={[styles.statsCard, {marginTop: 20}]}>
          <Text style={styles.chartTitle}>Máximo Infinito Alcanzado</Text>
          {barChartEntries.length > 0 ? (
            <>
              <BarChart
                data={barData}
                width={screenWidth * 0.88}
                height={220}
                yAxisLabel=""
                yAxisSuffix=""
                chartConfig={{
                  backgroundColor: COLORS.surface,
                  backgroundGradientFrom: COLORS.surface,
                  backgroundGradientTo: COLORS.surface,
                  decimalPlaces: 0,
                  color: (opacity = 1) => 'transparent',
                  labelColor: (opacity = 1) => COLORS.textSecondary,
                  barPercentage: 0.85,
                }}
                style={{ 
                  marginVertical: 8, 
                  borderRadius: 16,
                  paddingRight: 20
                }}
                fromZero
                withCustomBarColorFromData={true}
                flatColor={true}
                withHorizontalLabels={false}
                withInnerLines={false}
              />

              <View style={styles.divider} />

              <View style={styles.customLegend}>
                {gridOrder.map(mode => {
                  const modeEntries = (Object.keys(DIFFICULTY_LEVELS) as DifficultyLevel[])
                    .filter(diff => (diff as any) === 'infinite' && (stats.modeStats?.[mode]?.[diff]?.maxRound || 0) > 0);

                  return (
                    <View key={mode} style={styles.legendGroup}>
                      <Text style={styles.legendModeTitle}>{GAME_MODES[mode].name}</Text>
                      {modeEntries.map(diff => {
                        const count = stats.modeStats[mode][diff].maxRound;
                        const color = colorVariations[mode]?.[diff] || COLORS.primary;
                        return (
                          <View key={diff} style={styles.legendItem}>
                            <View style={[styles.legendDot, {backgroundColor: color}]} />
                            <Text style={styles.legendText}>
                              {DIFFICULTY_LEVELS[diff].name}: 
                              <Text style={styles.legendCount}> {count}</Text>
                            </Text>
                          </View>
                        );
                      })}
                      {modeEntries.length === 0 && (
                        <Text style={styles.noDataSubText}>Sin partidas</Text>
                      )}
                    </View>
                  );
                })}
              </View>
            </>
          ) : (
            <Text style={styles.noDataText}>No hay juegos registrados aún</Text>
          )}
        </View>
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
  scrollContent: {
    paddingBottom: 40,
  },
  chartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  chartTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 15,
  },
  noDataText: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  statsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    width: screenWidth * 0.92,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    marginTop: 5,
    overflow: 'hidden', // Evita que el contenido se dibuje fuera de los bordes redondeados
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: 15,
  },
  customLegend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    width: '100%',
  },
  legendGroup: {
    width: '45%',
    marginHorizontal: '2%',
    marginBottom: 25,
  },
  legendModeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    flex: 1,
  },
  legendCount: {
    fontWeight: 'bold',
    color: COLORS.text,
  },
  noDataSubText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
});

export default StatsScreen;