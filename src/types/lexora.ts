export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type AccentType = 'en-US' | 'en-GB';
export type UILanguage = 'fa' | 'en';
export type ThemeMode = 'light' | 'dark';
export type PracticeMode = 'quiz' | 'listening' | 'sentence' | 'speaking' | 'speed' | 'lesson';

export interface UserProfile {
  uid: string;
  displayName: string;
  level: CEFRLevel;
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  dailyGoalXp: number;
  dailyXpEarned: number;
  accent: AccentType;
  uiLanguage: UILanguage;
  theme: ThemeMode;
  completedLessons: string[];
  completedStories: string[];
  masteredGrammar: string[];
}

export interface VocabItem {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  meaningFa: string;
  exampleEn: string;
  exampleFa: string;
  category: 'Daily Life' | 'Travel' | 'Business' | 'Academic' | 'Idioms' | 'Phrasal Verbs';
  level: CEFRLevel;
}

export interface VocabProgressRecord {
  id: string;
  word: string;
  phonetic: string;
  meaningFa: string;
  exampleEn: string;
  exampleFa: string;
  category: string;
  level: CEFRLevel;
  mastery: number; // 0 to 5
  nextReviewAt: number; // epoch ms
  reviewsCount: number;
  isBookmarked: boolean;
  isCustom: boolean;
}

export interface LessonExercise {
  id: string;
  type: 'choice' | 'listening' | 'sentence';
  promptFa: string;
  promptEn?: string;
  audioText?: string;
  options?: string[];
  correctAnswer: string;
  explanationFa: string;
}

export interface DialogueLine {
  speaker: string;
  textEn: string;
  textFa: string;
}

export interface LessonUnit {
  id: string;
  unitNumber: number;
  level: CEFRLevel;
  titleEn: string;
  titleFa: string;
  subtitleFa: string;
  durationMinutes: number;
  xpReward: number;
  vocabIds: string[];
  dialogue: DialogueLine[];
  exercises: LessonExercise[];
}

export interface GrammarRule {
  id: string;
  level: CEFRLevel;
  titleEn: string;
  titleFa: string;
  formula: string;
  summaryFa: string;
  commonMistakeEn: string;
  correctionEn: string;
  examples: { en: string; fa: string }[];
  quiz: {
    questionEn: string;
    options: string[];
    correct: string;
    tipFa: string;
  }[];
}

export interface StorySentence {
  en: string;
  fa: string;
}

export interface ReadingStory {
  id: string;
  level: CEFRLevel;
  titleEn: string;
  titleFa: string;
  readMinutes: number;
  categoryFa: string;
  sentences: StorySentence[];
  keyWords: string[];
  comprehension: {
    questionEn: string;
    options: string[];
    correct: string;
  }[];
}

export interface QuizSessionRecord {
  id: string;
  mode: PracticeMode;
  topic: string;
  score: number;
  xpEarned: number;
  correctCount: number;
  totalQuestions: number;
  createdAtMs: number;
}
