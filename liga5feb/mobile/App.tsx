import React, { useEffect, useMemo, useState } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, TouchableOpacity, StyleSheet, Image, StatusBar, TextInput, Alert } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import HomeScreen from './src/features/public/HomeScreen';
import FixtureScreen from './src/features/public/FixtureScreen';
import StatsScreen from './src/features/public/StatsScreen';
import InfoScreen from './src/features/public/InfoScreen';
import TeamsScreen from './src/features/admin/TeamsScreen';
import PlayersScreen from './src/features/admin/PlayersScreen';
import MatchesScreen from './src/features/admin/MatchesScreen';
import ManageMatchScreen from './src/features/vocal/ManageMatchScreen';
import PositionsScreen from './src/features/public/PositionsScreen';
import { ensureDbReady, openDb } from './src/db';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function SplashScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    ensureDbReady().then(() => {
      const t = setTimeout(onDone, 1800);
      return () => clearTimeout(t);
    });
  }, [onDone]);

  return (
    <LinearGradient colors={["#0B132B", "#1C2541"]} style={styles.flex1}>
      <View style={styles.centered}>
        <Animated.View entering={ZoomIn.duration(600)} exiting={ZoomOut.duration(400)}>
          <Image source={require('./assets/football-splash.png')} style={{ width: 220, height: 220 }} resizeMode="contain" />
        </Animated.View>
        <Animated.Text entering={FadeIn.delay(300)} exiting={FadeOut} style={styles.brandTitle}>
          5 de febrero
        </Animated.Text>
        <Text style={styles.brandSubtitle}>Liga 5 de Febrero</Text>
      </View>
    </LinearGradient>
  );
}

function RoleSelectScreen({ navigation }: any) {
  return (
    <LinearGradient colors={["#0B132B", "#3A506B"]} style={styles.flex1}>
      <View style={styles.headerPortada}>
        <Image source={require('./assets/hero-football.png')} style={{ width: '100%', height: 180 }} resizeMode="cover" />
        <Text style={styles.headerTitle}>Liga 5 de Febrero</Text>
        <Text style={styles.headerDesc}>Gestión de ligas amateur profesional y sencilla</Text>
      </View>
      <View style={styles.roleButtons}>
        <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate('PublicTabs')}> 
          <Text style={styles.primaryText}>Público general</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('AdminLogin')}> 
          <Text style={styles.secondaryText}>Directivo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('VocalLogin')}> 
          <Text style={styles.secondaryText}>Vocal</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

function AdminLoginScreen({ navigation }: any) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');

  function doLogin() {
    const db = openDb();
    // Para demo, la contraseña es literal 5deFebrero!
    const ok = db.getFirst<{id:number}>("SELECT id FROM users WHERE username=? AND password_hash=? AND role_id=2", [user.trim(), pass.trim()==='5deFebrero!'?'demo-hash-admin':'']);
    if (ok) navigation.replace('AdminTabs'); else Alert.alert('Error', 'Credenciales inválidas');
  }

  return (
    <View style={styles.screenPad}> 
      <Text style={styles.screenTitle}>Acceso Directivo</Text>
      <TextInput placeholder="Usuario" placeholderTextColor="#A9BCD0" value={user} onChangeText={setUser} style={styles.input} />
      <TextInput placeholder="Contraseña" placeholderTextColor="#A9BCD0" secureTextEntry value={pass} onChangeText={setPass} style={styles.input} />
      <TouchableOpacity style={styles.primaryBtn} onPress={doLogin}>
        <Text style={styles.primaryText}>Ingresar</Text>
      </TouchableOpacity>
      <Text style={styles.muted}>Demo: usuario admin / clave 5deFebrero!</Text>
    </View>
  );
}

function VocalLoginScreen({ navigation }: any) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  function doLogin() {
    const db = openDb();
    const ok = db.getFirst<{id:number}>("SELECT id FROM users WHERE username=? AND password_hash=? AND role_id=3", [user.trim(), pass.trim()==='5deFebrero!'?'demo-hash-vocal':'']);
    if (ok) navigation.replace('VocalTabs'); else Alert.alert('Error', 'Credenciales inválidas');
  }
  return (
    <View style={styles.screenPad}> 
      <Text style={styles.screenTitle}>Acceso Vocal</Text>
      <TextInput placeholder="Usuario" placeholderTextColor="#A9BCD0" value={user} onChangeText={setUser} style={styles.input} />
      <TextInput placeholder="Contraseña" placeholderTextColor="#A9BCD0" secureTextEntry value={pass} onChangeText={setPass} style={styles.input} />
      <TouchableOpacity style={styles.primaryBtn} onPress={doLogin}>
        <Text style={styles.primaryText}>Ingresar</Text>
      </TouchableOpacity>
      <Text style={styles.muted}>Demo: usuario vocal / clave 5deFebrero!</Text>
    </View>
  );
}

// Público tabs
function PublicTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Inicio" component={HomeScreen} />
      <Tab.Screen name="Fixture" component={FixtureScreen} />
      <Tab.Screen name="Posiciones" component={PositionsScreen} />
      <Tab.Screen name="Estadísticas" component={StatsScreen} />
      <Tab.Screen name="Info" component={InfoScreen} />
    </Tab.Navigator>
  );
}

// Admin tabs
function AdminTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Equipos" component={TeamsScreen} />
      <Tab.Screen name="Jugadores" component={PlayersScreen} />
      <Tab.Screen name="Partidos" component={MatchesScreen} />
      <Tab.Screen name="Ajustes" component={InfoScreen} />
    </Tab.Navigator>
  );
}

// Vocal tabs
function VocalTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Partido" component={ManageMatchScreen} />
      <Tab.Screen name="Informes" component={InfoScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  useEffect(() => { StatusBar.setBarStyle('light-content'); }, []);

  return (
    <NavigationContainer theme={DarkTheme}>
      {showSplash ? (
        <SplashScreen onDone={() => setShowSplash(false)} />
      ) : (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
          <Stack.Screen name="PublicTabs" component={PublicTabs} />
          <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
          <Stack.Screen name="AdminTabs" component={AdminTabs} />
          <Stack.Screen name="VocalLogin" component={VocalLoginScreen} />
          <Stack.Screen name="VocalTabs" component={VocalTabs} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  brandTitle: { color: '#EEF', fontSize: 36, fontWeight: '800', marginTop: 12 },
  brandSubtitle: { color: '#CCD', fontSize: 16, marginTop: 4 },
  headerPortada: { paddingTop: 48 },
  headerTitle: { position: 'absolute', top: 32, left: 20, color: '#fff', fontSize: 24, fontWeight: '700' },
  headerDesc: { position: 'absolute', top: 64, left: 20, color: '#DDE', fontSize: 14 },
  roleButtons: { padding: 20, gap: 12 },
  primaryBtn: { backgroundColor: '#00b894', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  primaryText: { color: '#071e26', fontSize: 16, fontWeight: '800' },
  secondaryBtn: { borderColor: '#A9BCD0', borderWidth: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  secondaryText: { color: '#E6EEF5', fontSize: 16, fontWeight: '600' },
  screenPad: { flex: 1, backgroundColor: '#0B132B', padding: 16 },
  screenTitle: { color: '#fff', fontSize: 22, fontWeight: '700' },
  muted: { color: '#A9BCD0', marginTop: 8 },
  input: { backgroundColor: '#1C2541', color: '#fff', padding: 12, borderRadius: 10, marginTop: 10 },
});
