import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { openDb, ensureDbReady } from '../../db';
import * as ImagePicker from 'expo-image-picker';

export default function TeamsScreen() {
  const [categories, setCategories] = useState<Array<{id:number; name:string}>>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(1);
  const [name, setName] = useState('');
  const [foundedYear, setFoundedYear] = useState('');
  const [board, setBoard] = useState('');
  const [badgeUri, setBadgeUri] = useState<string | null>(null);

  useEffect(() => { ensureDbReady().then(loadCategories); }, []);

  function loadCategories() {
    const db = openDb();
    const res = db.getAll<{id:number; name:string}>('SELECT id, name FROM categories ORDER BY id');
    setCategories(res);
  }

  async function pickBadge() {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, quality: 0.8 });
    if (!result.canceled && result.assets?.length) {
      setBadgeUri(result.assets[0].uri);
    }
  }

  function saveClub() {
    if (!selectedCategoryId || !name.trim()) return;
    const db = openDb();
    db.run(
      'INSERT INTO clubs (category_id, name, founded_year, board, badge_uri, created_at) VALUES (?,?,?,?,?,strftime("%s","now"))',
      [selectedCategoryId, name.trim(), foundedYear ? Number(foundedYear) : null, board || null, badgeUri || null]
    );
    setName(''); setFoundedYear(''); setBoard(''); setBadgeUri(null);
    alert('Club registrado');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Registrar Club</Text>
      <View style={styles.row}>
        {categories.map(c => (
          <TouchableOpacity key={c.id} style={[styles.chip, selectedCategoryId===c.id && styles.chipActive]} onPress={() => setSelectedCategoryId(c.id)}>
            <Text style={[styles.chipText, selectedCategoryId===c.id && styles.chipTextActive]}>{c.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TextInput placeholder="Nombre del club" placeholderTextColor="#A9BCD0" value={name} onChangeText={setName} style={styles.input} />
      <TextInput placeholder="Año de fundación" placeholderTextColor="#A9BCD0" value={foundedYear} onChangeText={setFoundedYear} keyboardType="numeric" style={styles.input} />
      <TextInput placeholder="Directiva (opcional)" placeholderTextColor="#A9BCD0" value={board} onChangeText={setBoard} style={styles.input} />
      <TouchableOpacity style={styles.badgeBtn} onPress={pickBadge}><Text style={styles.badgeBtnText}>{badgeUri ? 'Cambiar escudo' : 'Subir escudo'}</Text></TouchableOpacity>
      {badgeUri && <Image source={{ uri: badgeUri }} style={{ width: 96, height: 96, borderRadius: 12, marginTop: 8 }} />}
      <TouchableOpacity style={styles.saveBtn} onPress={saveClub}><Text style={styles.saveText}>Guardar</Text></TouchableOpacity>
    </View>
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
  input: { backgroundColor: '#1C2541', color: '#fff', padding: 12, borderRadius: 10, marginTop: 10 },
  badgeBtn: { marginTop: 10, backgroundColor: '#3A506B', padding: 12, borderRadius: 10, alignItems: 'center' },
  badgeBtnText: { color: '#fff' },
  saveBtn: { marginTop: 16, backgroundColor: '#00b894', padding: 14, borderRadius: 12, alignItems: 'center' },
  saveText: { color: '#071e26', fontWeight: '800' },
});