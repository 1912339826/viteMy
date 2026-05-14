export interface User {
  id: number;
  username: string;
  email: string;
  avatar: string;
  level: number;
  xp: number;
  streakDays: number;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Course {
  id: number;
  title: string;
  language: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  description: string;
  totalUnits: number;
  completedUnits: number;
  estimatedHours: number;
  thumbnail: string;
}

export interface CourseUnit {
  id: number;
  title: string;
  type: 'vocabulary' | 'grammar' | 'speaking' | 'listening';
  order: number;
  isLocked: boolean;
  isCompleted: boolean;
}

export interface CourseDetail extends Course {
  objectives: string[];
  units: CourseUnit[];
}

export interface VocabularyItem {
  id: number;
  word: string;
  translation: string;
  pronunciation: string;
  exampleSentence: string;
  audioUrl: string;
}

export interface GrammarExercise {
  id: number;
  type: 'fill-blank' | 'multiple-choice' | 'error-correction';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface SpeakingExercise {
  id: number;
  sentence: string;
  translation: string;
  audioUrl: string;
}

export interface ListeningExercise {
  id: number;
  audioUrl: string;
  transcript: string;
  questions: ListeningQuestion[];
}

export interface ListeningQuestion {
  id: number;
  type: 'dictation' | 'comprehension';
  question: string;
  options?: string[];
  correctAnswer: string;
}

export interface LearningProgress {
  totalCourses: number;
  completedCourses: number;
  totalUnits: number;
  completedUnits: number;
  totalWords: number;
  learnedWords: number;
  totalExercises: number;
  completedExercises: number;
  averageScore: number;
  skillRadar: {
    vocabulary: number;
    grammar: number;
    speaking: number;
    listening: number;
  };
  streakDays: number;
  todayMinutes: number;
  weeklyMinutes: number[];
  calendarData: CalendarDay[];
}

export interface CalendarDay {
  date: string;
  minutes: number;
  completed: boolean;
}

export interface LanguageProgress {
  language: string;
  level: string;
  progress: number;
  xp: number;
}

export interface CommunityPost {
  id: number;
  userId: number;
  username: string;
  avatar: string;
  content: string;
  images: string[];
  likes: number;
  comments: number;
  createdAt: string;
  isLiked: boolean;
}

export interface Comment {
  id: number;
  postId: number;
  userId: number;
  username: string;
  avatar: string;
  content: string;
  createdAt: string;
}

export interface Achievement {
  id: number;
  name: string;
  description: string;
  icon: string;
  category: string;
  isUnlocked: boolean;
  unlockedAt?: string;
  progress: number;
  target: number;
}

export interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  avatar: string;
  score: number;
  level: number;
}

export interface PathRecommendation {
  currentLevel: string;
  nextMilestone: string;
  recommendedCourses: Course[];
  weakAreas: string[];
  focusModules: string[];
}