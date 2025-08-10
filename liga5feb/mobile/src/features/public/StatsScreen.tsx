import React, { useEffect, useState } from 'react';
import { View, Text, Dimensions, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { ensureDbReady, openDb } from '../../db';

type Category = { id: number; name: string };

export default function StatsScreen() {
  const chartConfig = {
    backgroundGradientFrom: '#0B132B',
    backgroundGradientTo: '#0B132B',
    color: (opacity = 1) => `rgba(0, 184, 148, ${opacity})`,
    labelColor: () => '#E6EEF5',
    barPercentage: 0.7,
  } as const;

  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number>(1);
  const [topScorers, setTopScorers] = useState<Array<{player:string; goals:number}>>([]);

  useEffect(() => { ensureDbReady().then(loadCategories); }, []);
  useEffect(() => { if (selectedCategoryId) loadTopScorers(selectedCategoryId); }, [selectedCategoryId]);

  function loadCategories() {
    const db = openDb();
    setCategories(db.getAll('SELECT id, name FROM categories ORDER BY id'));
  }
  function loadTopScorers(categoryId: number) {
    const db = openDb();
    // Placeholder: sin eventos aún, devolvemos mock vacío
    const rows: Array<{player:string; goals:number}> = [];
    setTopScorers(rows);
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Estadísticas</Text>

      <View style={styles.row}>
        {categories.map(c => (
          <TouchableOpacity key={c.id} style={[styles.chip, selectedCategoryId===c.id && styles.chipActive]} onPress={()=>setSelectedCategoryId(c.id)}>
            <Text style={[styles.chipText, selectedCategoryId===c.id && styles.chipTextActive]}>{c.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.section}>Goles promedio por jornada</Text>
      <BarChart
        data={{
          labels: ['J1','J2','J3','J4','J5','J6'],
          datasets: [{ data: [2.4, 2.1, 3.0, 2.6, 2.2, 2.9] }],
        }}
        width={Dimensions.get('window').width - 32}
        height={220}
        chartConfig={chartConfig}
        fromZero
        style={{ borderRadius: 12 }}
      />

      <Text style={styles.section}>Goleadores</Text>
      {topScorers.length === 0 && <Text style={styles.muted}>Sin datos aún</Text>}
      {topScorers.map((r, idx) => (
        <View key={idx} style={styles.rowItem}>
          <Text style={styles.cellLeft}>{idx+1}. {r.player}</Text>
          <Text style={styles.cell}>Goles {r.goals}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B132B', padding: 16 },
  title: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 12 },
  section: { color: '#A9BCD0', marginTop: 12, marginBottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderColor: '#A9BCD0', borderWidth: 1, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 14 },
  chipActive: { backgroundColor: '#00b894', borderColor: '#00b894' },
  chipText: { color: '#A9BCD0' },
  chipTextActive: { color: '#071e26', fontWeight: '800' },
  rowItem: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#1C2541', borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12, marginBottom: 8 },
  cellLeft: { color: '#fff', fontWeight: '700' },
  cell: { color: '#E6EEF5' },
  muted: { color: '#A9BCD0' },
});