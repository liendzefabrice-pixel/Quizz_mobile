import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../constants/Colors';
import { useTheme } from '../context/ThemeContext';

export default function WelcomeScreen() {
  const router = useRouter();
  const { isDark, toggleTheme } = useTheme();
  const theme = isDark ? Colors.dark : Colors.light;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      
      <TouchableOpacity style={styles.themeToggle} onPress={toggleTheme}>
        <Text style={{ fontSize: 30 }}>{isDark ? '☀️' : '🌙'}</Text>
      </TouchableOpacity>

      <Text style={styles.emoji}>🧠</Text>
      <Text style={[styles.title, { color: theme.text }]}>Quizz Master</Text>
      <Text style={[styles.subtitle, { color: theme.secondary }]}>
        Prêt à tester tes connaissances ?
      </Text>

      <TouchableOpacity 
        style={[styles.startButton, { backgroundColor: theme.primary }]} 
        onPress={() => router.push('/settings')}
      >
        <Text style={styles.buttonText}>COMMENCER</Text>
      </TouchableOpacity>

      <Text style={[styles.footer, { color: theme.secondary }]}>
        Developed by Fabrice Liendze.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  themeToggle: { position: 'absolute', top: 50, right: 20, padding: 10 },
  emoji: { fontSize: 80, marginBottom: 20 },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 10 },
  subtitle: { fontSize: 18, textAlign: 'center', marginBottom: 40 },
  startButton: { paddingVertical: 15, paddingHorizontal: 60, borderRadius: 30, elevation: 5 },
  buttonText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  footer: { position: 'absolute', bottom: 30, fontSize: 12, }
});