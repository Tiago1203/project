import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { ensureDbReady, openDb } from '../../db';

export default function MatchesScreen() {
  const [busy, setBusy] = useState(false);

  useEffect(() => { ensureDbReady(); }, []);

  function generateFixture() {
    setBusy(true);
    try {
      const db = openDb();
      // Placeholder: here implement full rotation per reglas.
      // Guardamos un partido de demo para hoy para que Vocal pueda probar.
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth()+1).padStart(2,'0');
      const dd = String(today.getDate()).padStart(2,'0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      db.run("INSERT INTO matches (season_id, category_id, round, date, time_slot, home_club_id, away_club_id, created_at) VALUES (1, 1, 1, ?, '10-12', NULL, NULL, strftime('%s','now'))", [dateStr]);
      Alert.alert('Fixture', 'Se generó un partido de prueba para hoy (10-12)');
    } finally { setBusy(false); }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Partidos / Fixture</Text>
      <Text style={styles.muted}>Reglas: Máxima (domingos, 2 semanas juegan/1 descansan), Primera (sábados, 2/1), Femenino (sábados 2 partidos por horario)</Text>
      <TouchableOpacity style={[styles.btn, busy && styles.btnDisabled]} disabled={busy} onPress={generateFixture}>
        <Text style={styles.btnText}>{busy ? 'Generando...' : 'Generar fixture de prueba'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B132B', padding: 16 },
  title: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 12 },
  muted: { color: '#A9BCD0' },
  btn: { marginTop: 16, backgroundColor: '#00b894', padding: 14, borderRadius: 12, alignItems: 'center' },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: '#071e26', fontWeight: '800' }
});