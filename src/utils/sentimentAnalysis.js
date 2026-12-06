// Sentiment Analysis using vader-sentiment
import vader from 'vader-sentiment';

/**
 * Analyzes text sentiment and returns compound score
 */
export const analyzeSentiment = (text) => {
  if (!text || text.trim().length === 0) {
    return { compound: 0, positive: 0, neutral: 1, negative: 0 };
  }

  try {
    const scores = vader.SentimentIntensityAnalyzer.polarity_scores(text);
    return scores;
  } catch (error) {
    console.error('Error analyzing sentiment:', error);
    return { compound: 0, positive: 0, neutral: 1, negative: 0 };
  }
};

/**
 * Expanded keyword lists per mood — broadened to generalize across
 * many different phrasings, not just exact test sentences
 */
const moodKeywords = {
  happy: [
    'happy', 'joy', 'joyful', 'excited', 'wonderful', 'amazing', 'great',
    'fantastic', 'love', 'beautiful', 'blessed', 'thrilled', 'delighted',
    'cheerful', 'glad', 'grateful', 'awesome', 'proud', 'smiling', 'elated',
  ],
  anxious: [
    'anxious', 'worried', 'nervous', 'tension', 'tense', 'fear', 'afraid',
    'panicking', 'panic', 'uneasy', 'apprehensive', 'restless', 'dread',
    'on edge', 'jittery', 'scared',
  ],
  stressed: [
    'stress', 'stressed', 'overwhelmed', 'pressure', 'burden', 'exhausted',
    'tired', 'burnt out', 'burned out', 'drained', 'too much', 'can\'t keep up',
    'juggling', 'deadline', 'swamped',
  ],
  angry: [
    'angry', 'furious', 'rage', 'mad', 'irritated', 'frustrated', 'annoyed',
    'pissed', 'resentful', 'outraged', 'fed up', 'infuriated', 'livid',
    'seething',
  ],
  lonely: [
    'lonely', 'alone', 'isolated', 'disconnected', 'abandoned', 'left out',
    'excluded', 'no one understands', 'nobody around', 'friendless',
    'unseen', 'invisible', 'distant from everyone',
  ],
  sad: [
    'sad', 'down', 'unhappy', 'upset', 'blue', 'miserable', 'heartbroken',
    'crying', 'tearful', 'hurt', 'disappointed', 'gloomy', 'low',
    'grieving', 'missing',
  ],
  depressed: [
    'depressed', 'hopeless', 'worthless', 'despair', 'dark', 'numb', 'empty',
    'nothing matters', 'no motivation', 'can\'t get out of bed', 'pointless',
    'giving up', 'exhausted with life', 'no energy', 'lost interest',
  ],
};

const NEGATION_WORDS = new Set([
  'not', 'never', 'no', "don't", 'dont', "didn't", 'didnt',
  "isn't", 'isnt', "aren't", 'arent', "wasn't", "weren't",
  "can't", 'cant', "won't", 'wont', 'hardly', 'barely',
]);

/**
 * Returns matched keywords for a mood, ignoring any keyword preceded by a negation word
 * within the previous 3 words (e.g. "not feeling very happy").
 */
const getUnnegatedMatches = (lowerText, keywords) => {
  const words = lowerText.replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).filter(Boolean);
  return keywords.filter((kw) => {
    const idx = lowerText.indexOf(kw);
    if (idx === -1) return false;
    const prefixWords = lowerText.slice(0, idx).replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).filter(Boolean);
    const windowWords = prefixWords.slice(-3);
    return !windowWords.some((w) => NEGATION_WORDS.has(w));
  });
};

/**
 * Detects mood using negation-aware keyword matching first, VADER sentiment as fallback
 */
export const detectMood = (text, sentimentScores) => {
  const { compound } = sentimentScores;
  const lowerText = text.toLowerCase();

  const moodScores = {};
  for (const [mood, keywords] of Object.entries(moodKeywords)) {
    // Never match 'happy' if VADER compound is clearly negative
    if (mood === 'happy' && compound < -0.1) {
      moodScores[mood] = 0;
      continue;
    }
    moodScores[mood] = getUnnegatedMatches(lowerText, keywords).length;
  }

  const maxKeywordScore = Math.max(...Object.values(moodScores));

  if (maxKeywordScore > 0) {
    for (const [mood, score] of Object.entries(moodScores)) {
      if (score === maxKeywordScore) {
        return mood;
      }
    }
  }

  // Fallback purely on sentiment compound score if no keywords matched
  if (compound > 0.5) return 'happy';
  if (compound > -0.2) return 'neutral';
  if (compound > -0.5) return 'sad';
  if (compound > -0.7) return 'anxious';
  return 'depressed';
};

/**
 * Explainable NLP classification details: returns mood, confidence level,
 * matched emotion signal words, and which classification path was used.
 */
export const analyzeMoodDetails = (text, sentimentScores) => {
  const { compound } = sentimentScores;
  const lowerText = text.toLowerCase();

  let bestMood = null;
  let bestMatches = [];

  for (const [mood, keywords] of Object.entries(moodKeywords)) {
    if (mood === 'happy' && compound < -0.1) continue;
    const matches = getUnnegatedMatches(lowerText, keywords);
    if (matches.length > bestMatches.length) {
      bestMood = mood;
      bestMatches = matches;
    }
  }

  if (bestMatches.length > 0 && bestMood) {
    const confidence =
      bestMatches.length >= 2 || Math.abs(compound) >= 0.6
        ? 'high'
        : 'medium';
    return {
      mood: bestMood,
      confidence,
      matchedSignals: bestMatches.slice(0, 5),
      method: 'Lexicon + VADER Polarity',
    };
  }

  const mood = detectMood(text, sentimentScores);
  const absCompound = Math.abs(compound);
  const confidence = absCompound >= 0.55 ? 'high' : absCompound >= 0.2 ? 'medium' : 'low';

  return {
    mood,
    confidence,
    matchedSignals: [],
    method: 'VADER Polarity Model',
  };
};

/**
 * Calculates wellness score (0-100) based on detected MOOD (not raw compound),
 * so scores are consistent and practical per mood category.
 * Uses the compound score to place the result within the mood's defined range,
 * so entries within the same mood still show some natural variation.
 */
export const calculateWellnessScore = (compound, mood) => {
  const moodRanges = {
    happy: [90, 100],
    neutral: [65, 89],
    anxious: [45, 64],
    stressed: [40, 59],
    lonely: [30, 49],
    sad: [25, 44],
    angry: [20, 39],
    depressed: [0, 24],
  };

  const [min, max] = moodRanges[mood] || moodRanges.neutral;

  // Normalize compound (-1 to 1) into a 0-1 position within the mood's range
  // so stronger sentiment within a mood still lands higher/lower in that range
  const normalizedPosition = (compound + 1) / 2; // 0 to 1
  const score = Math.round(min + normalizedPosition * (max - min));

  return Math.max(min, Math.min(max, score));
};

/**
 * Get mood color for UI display
 */
export const getMoodColor = (mood) => {
  const colors = {
    happy: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    neutral: 'bg-blue-100 text-blue-800 border-blue-300',
    sad: 'bg-indigo-100 text-indigo-800 border-indigo-300',
    anxious: 'bg-orange-100 text-orange-800 border-orange-300',
    stressed: 'bg-red-100 text-red-800 border-red-300',
    angry: 'bg-red-200 text-red-900 border-red-400',
    lonely: 'bg-purple-100 text-purple-800 border-purple-300',
    depressed: 'bg-slate-200 text-slate-800 border-slate-400',
  };
  return colors[mood] || colors.neutral;
};

/**
 * Get emoji for mood
 */
export const getMoodEmoji = (mood) => {
  const emojis = {
    happy: '😊',
    neutral: '😐',
    sad: '😢',
    anxious: '😰',
    stressed: '😟',
    angry: '😠',
    lonely: '😔',
    depressed: '😞',
  };
  return emojis[mood] || '😐';
};