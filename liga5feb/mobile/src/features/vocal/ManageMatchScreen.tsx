import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native';
import { ensureDbReady, openDb } from '../../db';

export default function ManageMatchScreen() {
  const [todayMatches, setTodayMatches] = useState<Array<any>>([]);
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);
  const [refereeName, setRefereeName] = useState('');
  const [locked, setLocked] = useState(false);

  useEffect(() => { ensureDbReady().then(loadToday); }, []);

  function loadToday() {
    const db = openDb();
    const rows = db.getAll<any>(`SELECT m.id, m.time_slot, c.name as category FROM matches m JOIN categories c ON c.id=m.category_id WHERE date(date)=date('now') ORDER BY time_slot`);
    setTodayMatches(rows);
  }

  function saveReferee() {
    if (!selectedMatchId) return;
    const db = openDb();
    db.run('UPDATE matches SET referee_name=? WHERE id=?', [refereeName, selectedMatchId]);
    Alert.alert('Guardado', 'Árbitro asignado');
  }

  function lockMatch() {
    if (!selectedMatchId) return;
    Alert.alert('Confirmar', 'No se podrán realizar cambios después de aceptar', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Aceptar', style: 'destructive', onPress: () => {
        const db = openDb();
        db.run('UPDATE matches SET status="locked" WHERE id=?', [selectedMatchId]);
        setLocked(true);
        Alert.alert('Partido bloqueado');
      }}
    ]);
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Gestionar partido (hoy)</Text>
      <View style={styles.row}>
        {todayMatches.map(m => (
          <TouchableOpacity key={m.id} disabled={locked} onPress={()=>setSelectedMatchId(m.id)} style={[styles.chip, selectedMatchId===m.id && styles.chipActive]}>
            <Text style={[styles.chipText, selectedMatchId===m.id && styles.chipTextActive]}>#{m.id} {m.category} {m.time_slot}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.section}>Árbitro</Text>
      <TextInput editable={!locked} placeholder="Nombre del árbitro" placeholderTextColor="#A9BCD0" value={refereeName} onChangeText={setRefereeName} style={styles.input} />
      <TouchableOpacity disabled={!selectedMatchId || locked} onPress={saveReferee} style={[styles.button, (!selectedMatchId || locked) && styles.buttonDisabled]}><Text style={styles.buttonText}>Guardar árbitro</Text></TouchableOpacity>

      <Text style={styles.section}>Titulares / Cambios / Tarjetas</Text>
      <Text style={styles.muted}>Pendiente: selector de plantillas y eventos por equipo</Text>

      <TouchableOpacity disabled={!selectedMatchId || locked} onPress={lockMatch} style={[styles.lockBtn, (!selectedMatchId || locked) && styles.buttonDisabled]}><Text style={styles.lockText}>Bloquear partido</Text></TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B132B', padding: 16 },
  title: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderColor: '#A9BCD0', borderWidth: 1, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 14, marginTop: 6 },
  chipActive: { backgroundColor: '#00b894', borderColor: '#00b894' },
  chipText: { color: '#A9BCD0' },
  chipTextActive: { color: '#071e26', fontWeight: '800' },
  section: { color: '#fff', fontSize: 16, fontWeight: '700', marginTop: 16 },
  input: { backgroundColor: '#1C2541', color: '#fff', padding: 12, borderRadius: 10, marginTop: 10 },
  button: { backgroundColor: '#3A506B', padding: 12, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: '#fff' },
  muted: { color: '#A9BCD0', marginTop: 4 },
  lockBtn: { backgroundColor: '#e17055', padding: 12, borderRadius: 10, alignItems: 'center', marginTop: 24 },
  lockText: { color: '#fff', fontWeight: '700' }
});