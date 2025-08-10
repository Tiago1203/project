import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function InfoScreen() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Quiénes somos</Text>
      <Text style={styles.text}>Liga 5 de Febrero: plataforma para gestión de ligas amateur con nivel profesional.</Text>

      <Text style={styles.title}>Políticas</Text>
      <Text style={styles.text}>Privacidad, uso de datos e imágenes, términos de participación y sanciones.</Text>

      <Text style={styles.title}>Contacto</Text>
      <Text style={styles.text}>Email: contacto@liga5defebrero.ec / WhatsApp: +593 99 000 0000</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0B132B', padding: 16 },
  title: { color: '#fff', fontSize: 20, fontWeight: '700', marginTop: 12, marginBottom: 6 },
  text: { color: '#A9BCD0', lineHeight: 20 },
});