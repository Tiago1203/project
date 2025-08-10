import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { openDb, ensureDbReady } from '../../db';

export default function HomeScreen() {
  const [data, setData] = useState<Array<{category:string; clubs:string[]}>>([]);

  useEffect(() => { ensureDbReady().then(load); }, []);

  function load() {
    const db = openDb();
    const categories = db.getAll<{id:number; name:string}>('SELECT id, name FROM categories ORDER BY id');
    const agg: Array<{category:string; clubs:string[]}> = [];
    categories.forEach(c => {
      const clubs = db.getAll<{name:string}>('SELECT name FROM clubs WHERE category_id=? ORDER BY name', [c.id]).map(r=>r.name);
      agg.push({ category: c.name, clubs });
    });
    setData(agg);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Clubes por categoría</Text>
      {data.map((row, idx) => (
        <View key={idx} style={styles.card}>
          <Text style={styles.cat}>{row.category}</Text>
          <Text style={styles.clubs}>{row.clubs.length ? row.clubs.join(', ') : 'Sin clubes'}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B132B', padding: 16 },
  title: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 12 },
  card: { backgroundColor: '#1C2541', borderRadius: 12, padding: 12, marginBottom: 10 },
  cat: { color: '#fff', fontWeight: '700' },
  clubs: { color: '#A9BCD0', marginTop: 6 },
});