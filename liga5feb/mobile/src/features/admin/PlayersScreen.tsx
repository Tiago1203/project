import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ScrollView } from 'react-native';
import { ensureDbReady, openDb } from '../../db';
import * as ImagePicker from 'expo-image-picker';

export default function PlayersScreen() {
  const [categories, setCategories] = useState<Array<{id:number; name:string}>>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(1);
  const [clubs, setClubs] = useState<Array<{id:number; name:string}>>([]);
  const [selectedClubId, setSelectedClubId] = useState<number | null>(null);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [address, setAddress] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [idFrontUri, setIdFrontUri] = useState<string | null>(null);
  const [idBackUri, setIdBackUri] = useState<string | null>(null);

  useEffect(() => { ensureDbReady().then(() => { loadCategories(); }); }, []);
  useEffect(() => { if (selectedCategoryId) loadClubs(selectedCategoryId); }, [selectedCategoryId]);

  function loadCategories() {
    const db = openDb();
    setCategories(db.getAll('SELECT id, name FROM categories ORDER BY id'));
  }
  function loadClubs(categoryId: number) {
    const db = openDb();
    setClubs(db.getAll('SELECT id, name FROM clubs WHERE category_id = ? ORDER BY name', [categoryId]));
  }

  async function pick(setter: (uri: string) => void) {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, quality: 0.8 });
    if (!result.canceled && result.assets?.length) setter(result.assets[0].uri);
  }

  function savePlayer() {
    if (!selectedClubId || !firstName.trim() || !lastName.trim()) return;
    const db = openDb();
    db.run(
      'INSERT INTO players (club_id, first_name, last_name, birth_date, national_id, address, photo_uri, id_front_uri, id_back_uri, created_at) VALUES (?,?,?,?,?,?,?,?,?,strftime("%s","now"))',
      [selectedClubId, firstName.trim(), lastName.trim(), birthDate || null, nationalId || null, address || null, photoUri || null, idFrontUri || null, idBackUri || null]
    );
    setFirstName(''); setLastName(''); setBirthDate(''); setNationalId(''); setAddress(''); setPhotoUri(null); setIdFrontUri(null); setIdBackUri(null);
    alert('Jugador registrado');
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 50 }}>
      <Text style={styles.title}>Registrar Jugador</Text>
      <View style={styles.row}>
        {categories.map(c => (
          <TouchableOpacity key={c.id} style={[styles.chip, selectedCategoryId===c.id && styles.chipActive]} onPress={() => setSelectedCategoryId(c.id)}>
            <Text style={[styles.chipText, selectedCategoryId===c.id && styles.chipTextActive]}>{c.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.row}>
        {clubs.map(club => (
          <TouchableOpacity key={club.id} style={[styles.chip, selectedClubId===club.id && styles.chipActive]} onPress={() => setSelectedClubId(club.id)}>
            <Text style={[styles.chipText, selectedClubId===club.id && styles.chipTextActive]}>{club.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput placeholder="Nombres" placeholderTextColor="#A9BCD0" value={firstName} onChangeText={setFirstName} style={styles.input} />
      <TextInput placeholder="Apellidos" placeholderTextColor="#A9BCD0" value={lastName} onChangeText={setLastName} style={styles.input} />
      <TextInput placeholder="Fecha de nacimiento (YYYY-MM-DD)" placeholderTextColor="#A9BCD0" value={birthDate} onChangeText={setBirthDate} style={styles.input} />
      <TextInput placeholder="Cédula" placeholderTextColor="#A9BCD0" value={nationalId} onChangeText={setNationalId} style={styles.input} />
      <TextInput placeholder="Dirección domiciliaria" placeholderTextColor="#A9BCD0" value={address} onChangeText={setAddress} style={styles.input} />

      <View style={{ height: 8 }} />
      <TouchableOpacity style={styles.badgeBtn} onPress={() => pick((u)=>setPhotoUri(u))}><Text style={styles.badgeBtnText}>{photoUri ? 'Cambiar foto jugador' : 'Subir/Tomar foto jugador'}</Text></TouchableOpacity>
      {photoUri && <Image source={{ uri: photoUri }} style={{ width: 96, height: 96, borderRadius: 12, marginTop: 8 }} />}

      <TouchableOpacity style={styles.badgeBtn} onPress={() => pick((u)=>setIdFrontUri(u))}><Text style={styles.badgeBtnText}>{idFrontUri ? 'Cambiar cédula (frente)' : 'Subir cédula (frente)'}</Text></TouchableOpacity>
      {idFrontUri && <Image source={{ uri: idFrontUri }} style={{ width: 96, height: 60, borderRadius: 8, marginTop: 8 }} />}

      <TouchableOpacity style={styles.badgeBtn} onPress={() => pick((u)=>setIdBackUri(u))}><Text style={styles.badgeBtnText}>{idBackUri ? 'Cambiar cédula (reverso)' : 'Subir cédula (reverso)'}</Text></TouchableOpacity>
      {idBackUri && <Image source={{ uri: idBackUri }} style={{ width: 96, height: 60, borderRadius: 8, marginTop: 8 }} />}

      <TouchableOpacity style={styles.saveBtn} onPress={savePlayer}><Text style={styles.saveText}>Guardar</Text></TouchableOpacity>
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
  input: { backgroundColor: '#1C2541', color: '#fff', padding: 12, borderRadius: 10, marginTop: 10 },
  badgeBtn: { marginTop: 10, backgroundColor: '#3A506B', padding: 12, borderRadius: 10, alignItems: 'center' },
  badgeBtnText: { color: '#fff' },
  saveBtn: { marginTop: 16, backgroundColor: '#00b894', padding: 14, borderRadius: 12, alignItems: 'center' },
  saveText: { color: '#071e26', fontWeight: '800' },
});