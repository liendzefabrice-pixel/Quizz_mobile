export const categories = [
  { id: 'general', name: 'Culture Générale', file: 'general.js' },
  { id: 'informatique', name: 'Informatique', file: 'informatique.js' },
  { id: 'geographie', name: 'Géographie', file: 'geographie.js' },
  { id: 'histoire', name: 'Histoire', file: 'histoire.js' },
  { id: 'musique', name: 'Musique', file: 'musique.js' },
  { id: 'films', name: 'Films & Cinéma', file: 'films.js' },
  { id: 'sports', name: 'Sports', file: 'sports.js' },
  { id: 'science', name: 'Science & Nature', file: 'science.js' },
  { id: 'art', name: 'Art', file: 'art.js' },
  { id: 'litterature', name: 'Littérature', file: 'litterature.js' },
];

export const getQuestionsByCategory = (categoryId) => {
  const modules = {
    general: require('./general.js'),
    informatique: require('./informatique.js'),
    geographie: require('./geographie.js'),
    histoire: require('./histoire.js'),
    musique: require('./musique.js'),
    films: require('./films.js'),
    sports: require('./sports.js'),
    science: require('./science.js'),
    art: require('./art.js'),
    litterature: require('./litterature.js'),
  };
  return modules[categoryId]?.questions || [];
};

export const getRandomQuestions = (categoryId, count, difficulty = 'medium') => {
  let questions = getQuestionsByCategory(categoryId);
  
  if (difficulty && difficulty !== 'all') {
    questions = questions.filter(q => q.difficulty === difficulty);
  }
  
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};