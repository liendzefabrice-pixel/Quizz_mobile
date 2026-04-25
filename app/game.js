import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors } from '../constants/Colors';
import { useTheme } from '../context/ThemeContext';
import { getRandomQuestions } from '../backend/data';

const { width } = Dimensions.get('window');

const categoryMap = {
  '9': 'general',
  '18': 'informatique',
  '22': 'geographie',
  '23': 'histoire',
  '12': 'musique',
  '11': 'films',
  '21': 'sports',
  '17': 'science',
  '25': 'art',
  '10': 'litterature'
};

const categoryNames = {
  '9': 'Culture Générale',
  '18': 'Informatique',
  '22': 'Géographie',
  '23': 'Histoire',
  '12': 'Musique',
  '11': 'Films & Cinéma',
  '21': 'Sports',
  '17': 'Science & Nature',
  '25': 'Art',
  '10': 'Littérature'
};

export default function Game() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const { isDark } = useTheme();
  const theme = isDark ? Colors.dark : Colors.light;
  
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [loading, setLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const [userAnswers, setUserAnswers] = useState([]);
  const [lives, setLives] = useState(3);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [fiftyFiftyUsed, setFiftyFiftyUsed] = useState(false);
  const [fiftyOptions, setFiftyOptions] = useState([]);
  const [questionTransition] = useState(new Animated.Value(0));
  const [timerAnimation] = useState(new Animated.Value(1));

  useEffect(() => { 
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (loading || finished) return;
    if (timeLeft === 0) { 
      handleAnswer(null, true); 
      return; 
    }
    
    Animated.timing(timerAnimation, {
      toValue: 0,
      duration: timeLeft * 1000,
      useNativeDriver: false
    }).start();

    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => {
      clearInterval(timer);
      timerAnimation.setValue(1);
    };
  }, [timeLeft, loading, finished]);

  useEffect(() => {
    if (showFeedback) {
      const timeout = setTimeout(() => {
        nextQuestion();
      }, 1200);
      return () => clearTimeout(timeout);
    }
  }, [showFeedback]);

  const fetchQuestions = () => {
    try {
      const categoryId = categoryMap[params.category] || 'general';
      const difficulty = params.difficulty || 'medium';
      const amount = parseInt(params.amount) || 10;
      
      const formatted = getRandomQuestions(categoryId, amount, difficulty).map(q => ({
        question: q.question,
        correctAnswer: q.correctAnswer,
        options: [...q.options].sort(() => Math.random() - 0.5)
      }));
      
      setQuestions(formatted);
      setLoading(false);
    } catch (e) { 
      setLoading(false);
    }
  };

  const handleAnswer = (choice, isTimeout = false) => {
    if (showFeedback) return;
    
    const isCorrect = !isTimeout && choice === questions[currentIndex].correctAnswer;
    setSelectedAnswer(choice);
    setShowFeedback(true);
    
    if (isCorrect) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setScore(s => s + 1);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      if (!isTimeout) setLives(l => l - 1);
    }

    setUserAnswers([...userAnswers, {
      question: questions[currentIndex].question,
      selected: choice || "Temps écoulé ⏱️",
      correct: questions[currentIndex].correctAnswer,
      isCorrect: isCorrect
    }]);
  };

  const nextQuestion = () => {
    Animated.timing(questionTransition, {
      toValue: -width,
      duration: 300,
      useNativeDriver: true
    }).start(() => {
      if (lives <= 0 || currentIndex >= questions.length - 1) {
        setFinished(true);
      } else {
        setCurrentIndex(c => c + 1);
        setTimeLeft(15);
        setSelectedAnswer(null);
        setShowFeedback(false);
        setFiftyFiftyUsed(false);
        setFiftyOptions([]);
        questionTransition.setValue(width);
        Animated.timing(questionTransition, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true
        }).start();
      }
    });
  };

  const useFiftyFifty = () => {
    if (fiftyFiftyUsed || showFeedback) return;
    const correct = questions[currentIndex].correctAnswer;
    const wrong = questions[currentIndex].options.filter(o => o !== correct);
    const toRemove = wrong.sort(() => Math.random() - 0.5).slice(0, 2);
    setFiftyOptions(toRemove);
    setFiftyFiftyUsed(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const getAnswerStyle = (option) => {
    if (!showFeedback) return [{ backgroundColor: theme.card, borderColor: theme.primary }];
    if (option === questions[currentIndex].correctAnswer) return [{ backgroundColor: '#2ecc71', borderColor: '#27ae60' }];
    if (option === selectedAnswer && option !== questions[currentIndex].correctAnswer) return [{ backgroundColor: '#e74c3c', borderColor: '#c0392b' }];
    return [{ backgroundColor: theme.card, borderColor: theme.optionBorder, opacity: 0.5 }];
  };

  if (loading) return (
    <View style={[styles.center, {backgroundColor: theme.background}]}>
      <Text style={{color: theme.primary, fontSize: 18}}>Chargement...</Text>
    </View>
  );

  if (finished || lives <= 0) return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <Text style={styles.emoji}>{lives <= 0 ? '💔' : score >= questions.length / 2 ? '🏆' : '🎮'}</Text>
      <Text style={[styles.title, {color: theme.text}]}>{lives <= 0 ? 'Game Over!' : 'Terminé!'}</Text>
      <Text style={[styles.scoreBig, {color: theme.primary}]}>{score} / {questions.length}</Text>
      <Text style={[styles.subtitle, {color: theme.secondary}]}>
        {score >= questions.length * 0.8 ? 'Excellent!' : score >= questions.length * 0.5 ? 'Bien joué!' : 'Continue à pratiquer!'}
      </Text>
      <View style={[styles.statsCard, {backgroundColor: theme.card}]}>
        <Text style={[styles.statText, {color: theme.text}]}>Catégorie: {categoryNames[params.category]}</Text>
        <Text style={[styles.statText, {color: theme.text}]}>Difficulté: {params.difficulty}</Text>
        <Text style={[styles.statText, {color: theme.text}]}>Vies restantes: {lives}</Text>
      </View>
      <TouchableOpacity style={[styles.button, {backgroundColor: theme.primary, marginTop: 20}]} onPress={() => router.replace('/')}>
        <Text style={styles.buttonText}>RETOUR ACCUEIL</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.button, {backgroundColor: theme.primary, marginTop: 10}]} onPress={() => router.replace({ pathname: '/settings' })}>
        <Text style={styles.buttonText}>REJOUER</Text>
      </TouchableOpacity>
    </View>
  );

  const timerWidth = (timeLeft / 15) * 100;

  return (
    <View style={[styles.container, {backgroundColor: theme.background}]}>
      <View style={styles.header}>
        <View style={styles.livesContainer}>
          {[...Array(3)].map((_, i) => (
            <Text key={i} style={styles.life}>{i < lives ? '❤️' : '🖤'}</Text>
          ))}
        </View>
        <Text style={[styles.progressText, {color: theme.text}]}>{currentIndex + 1} / {questions.length} ({Math.round(((currentIndex + 1) / questions.length) * 100)}%)</Text>
      </View>

      <View style={[styles.timerBar, {backgroundColor: theme.optionBorder}]}>
        <View style={[styles.timerFill, {width: `${timerWidth}%`, backgroundColor: timeLeft <= 5 ? '#e74c3c' : theme.primary}]} />
      </View>
      <Text style={[styles.timer, {color: timeLeft <= 5 ? '#e74c3c' : theme.text}]}>⏱ {timeLeft}s</Text>

      <Animated.View style={[styles.qCard, {backgroundColor: theme.card, transform: [{ translateX: questionTransition }]}]}>
        <Text style={[styles.qText, {color: theme.text}]}>{questions[currentIndex].question}</Text>
      </Animated.View>

      {fiftyFiftyUsed && !showFeedback && (
        <TouchableOpacity style={[styles.hintBtn, {backgroundColor: theme.secondary}]} onPress={useFiftyFifty} disabled={fiftyFiftyUsed}>
          <Text style={styles.hintText}>❌ 50/50 utilisé</Text>
        </TouchableOpacity>
      )}
      {!fiftyFiftyUsed && !showFeedback && (
        <TouchableOpacity style={[styles.hintBtn, {backgroundColor: '#f39c12'}]} onPress={useFiftyFifty}>
          <Text style={styles.hintText}>💡 50/50</Text>
        </TouchableOpacity>
      )}

      <View style={styles.optionsContainer}>
        {questions[currentIndex].options.map((opt, i) => {
          const isHidden = fiftyFiftyUsed && fiftyOptions.includes(opt);
          if (isHidden) return null;
          return (
            <TouchableOpacity 
              key={i} 
              style={[styles.option, getAnswerStyle(opt)]} 
              onPress={() => !showFeedback && handleAnswer(opt)}
              disabled={showFeedback}
            >
              <Text style={[styles.optionText, {color: showFeedback && opt === questions[currentIndex].correctAnswer ? '#fff' : theme.primary}]}>{opt}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 40, marginBottom: 10 },
  livesContainer: { flexDirection: 'row' },
  life: { fontSize: 24, marginRight: 5 },
  progressText: { fontSize: 16, fontWeight: 'bold' },
  timerBar: { height: 8, borderRadius: 4, overflow: 'hidden', marginBottom: 5 },
  timerFill: { height: '100%', borderRadius: 4 },
  timer: { fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 15 },
  qCard: { padding: 25, borderRadius: 20, marginBottom: 20, elevation: 4 },
  qText: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', lineHeight: 26 },
  hintBtn: { alignSelf: 'center', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20, marginBottom: 15 },
  hintText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  optionsContainer: { flex: 1 },
  option: { padding: 18, borderRadius: 15, marginBottom: 12, borderWidth: 2, alignItems: 'center' },
  optionText: { textAlign: 'center', fontSize: 16, fontWeight: '600' },
  emoji: { fontSize: 60, textAlign: 'center', marginTop: 40 },
  title: { fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginTop: 10 },
  scoreBig: { fontSize: 48, fontWeight: 'bold', textAlign: 'center', marginVertical: 20 },
  subtitle: { fontSize: 20, textAlign: 'center', marginBottom: 20 },
  statsCard: { padding: 20, borderRadius: 15, marginHorizontal: 20 },
  statText: { fontSize: 16, marginBottom: 8, textAlign: 'center' },
  button: { padding: 18, borderRadius: 15, marginHorizontal: 40, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});