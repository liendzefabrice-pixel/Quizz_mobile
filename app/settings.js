import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../constants/Colors';
import { useTheme } from '../context/ThemeContext';

const categories = [
  { id: '9', name: 'Culture Générale', emoji: '🧠' },
  { id: '18', name: 'Informatique', emoji: '💻' },
  { id: '22', name: 'Géographie', emoji: '🌍' },
  { id: '23', name: 'Histoire', emoji: '🏛️' },
  { id: '12', name: 'Musique', emoji: '🎵' },
  { id: '11', name: 'Films & Cinéma', emoji: '🎬' },
  { id: '21', name: 'Sports', emoji: '⚽' },
  { id: '17', name: 'Science & Nature', emoji: '🔬' },
  { id: '25', name: 'Art', emoji: '🎨' },
  { id: '10', name: 'Littérature', emoji: '📚' },
];

const difficulties = [
  { id: 'easy', name: 'Facile', color: '#2ecc71' },
  { id: 'medium', name: 'Moyen', color: '#f39c12' },
  { id: 'hard', name: 'Difficile', color: '#e74c3c' },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { isDark } = useTheme();
  const theme = isDark ? Colors.dark : Colors.light;

  const [amount, setAmount] = useState('10');
  const [category, setCategory] = useState('9');
  const [difficulty, setDifficulty] = useState('easy');

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>Configuration</Text>

      <View style={styles.form}>
        <Text style={[styles.label, { color: theme.secondary }]}>Nombre de questions :</Text>
        <View style={styles.amountContainer}>
          {['5', '10', '15', '20'].map((num) => (
            <TouchableOpacity
              key={num}
              style={[
                styles.amountBtn,
                { backgroundColor: amount === num ? theme.primary : theme.card, borderColor: theme.optionBorder }
              ]}
              onPress={() => setAmount(num)}
            >
              <Text style={[styles.amountText, { color: amount === num ? '#fff' : theme.text }]}>{num}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.secondary }]}>Catégorie :</Text>
        <View style={styles.categoryContainer}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryBtn,
                { backgroundColor: category === cat.id ? theme.primary : theme.card, borderColor: theme.optionBorder }
              ]}
              onPress={() => setCategory(cat.id)}
            >
              <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
              <Text style={[styles.categoryText, { color: category === cat.id ? '#fff' : theme.text }]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.label, { color: theme.secondary }]}>Difficulté :</Text>
        <View style={styles.difficultyContainer}>
          {difficulties.map((diff) => (
            <TouchableOpacity
              key={diff.id}
              style={[
                styles.difficultyBtn,
                { backgroundColor: difficulty === diff.id ? diff.color : theme.card, borderColor: theme.optionBorder }
              ]}
              onPress={() => setDifficulty(diff.id)}
            >
              <Text style={[styles.difficultyText, { color: difficulty === diff.id ? '#fff' : theme.text }]}>{diff.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.btn, { backgroundColor: theme.primary }]} 
        onPress={() => router.push({ pathname: '/game', params: { amount, category, difficulty } })}
      >
        <Text style={styles.btnText}>LANCER LE QUIZ</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, minHeight: '100%' },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', marginTop: 40 },
  label: { fontSize: 16, fontWeight: 'bold', marginTop: 20, marginBottom: 10 },
  amountContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  amountBtn: { flex: 1, padding: 15, marginHorizontal: 4, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  amountText: { fontSize: 18, fontWeight: 'bold' },
  categoryContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  categoryBtn: { width: '48%', padding: 15, marginBottom: 10, borderRadius: 12, borderWidth: 1, alignItems: 'center', flexDirection: 'row' },
  categoryEmoji: { fontSize: 24, marginRight: 10 },
  categoryText: { fontSize: 14, fontWeight: '600', flex: 1 },
  difficultyContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  difficultyBtn: { flex: 1, padding: 15, marginHorizontal: 4, borderRadius: 12, borderWidth: 1, alignItems: 'center' },
  difficultyText: { fontSize: 16, fontWeight: 'bold' },
  btn: { padding: 18, borderRadius: 15, marginTop: 30, alignItems: 'center', elevation: 3 },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});