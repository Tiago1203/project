import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function FixtureScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Fixture de la temporada</Text>
      <Text style={styles.muted}>Pendiente: generador con reglas de horarios y rotación</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B132B', padding: 16 },
  title: { color: '#fff', fontSize: 20, fontWeight: '700', marginBottom: 12 },
  muted: { color: '#A9BCD0' },
});