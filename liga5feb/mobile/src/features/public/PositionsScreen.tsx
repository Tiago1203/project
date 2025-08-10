import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { ensureDbReady, openDb } from '../../db';

type Category = { id: number; name: string };

type Standing = {
  club_id: number;
  club_name: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goals_for: number;
  goals_against: number;
  points: number;
};

export default function PositionsScreen() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number>(1);
  const [rows, setRows] = useState<Standing[]>([]);

  useEffect(() => { ensureDbReady().then(loadCategories); }, []);
  useEffect(() => { if (selectedCategoryId) loadStandings(selectedCategoryId); }, [selectedCategoryId]);

  function loadCategories() {
    const db = openDb();
    const cats = db.getAll<Category>('SELECT id, name FROM categories ORDER BY id');
    setCategories(cats);
    if (cats.length && !selectedCategoryId) setSelectedCategoryId(cats[0].id);
  }

  function loadStandings(categoryId: number) {
    const db = openDb();
    const res = db.getAll<Standing>(
      `SELECT s.club_id, c.name as club_name, s.played, s.won, s.drawn, s.lost, s.goals_for, s.goals_against, s.points
       FROM standings s JOIN clubs c ON c.id=s.club_id
       WHERE s.season_id=1 AND s.category_id=?
       ORDER BY s.points DESC, (s.goals_for - s.goals_against) DESC, s.won DESC, c.name ASC` , [categoryId]
    );
    setRows(res);
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Posiciones</Text>
      <View style={styles.row}>
        {categories.map(c => (
          <TouchableOpacity key={c.id} style={[styles.chip, selectedCategoryId===c.id && styles.chipActive]} onPress={()=>setSelectedCategoryId(c.id)}>
            <Text style={[styles.chipText, selectedCategoryId===c.id && styles.chipTextActive]}>{c.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ marginTop: 12 }}>
        {rows.length === 0 && (
          <Text style={styles.muted}>Sin registros aún</Text>
        )}
        {rows.map((r, idx) => (
          <View key={r.club_id} style={styles.rowItem}>
            <Text style={styles.cellLeft}>{idx+1}. {r.club_name}</Text>
            <Text style={styles.cell}>PJ {r.played}</Text>
            <Text style={styles.cell}>Pts {r.points}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B132B', padding: 16 },
  title: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 12 },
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