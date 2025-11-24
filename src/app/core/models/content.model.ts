export type EducationLevel = 'PRIMAIRE' | 'COLLEGE' | 'LYCEE';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface ClassYear {
  id: number;
  name: string;
  level: EducationLevel;
  slug: string;
  order: number;
}

export interface Subject {
  id: number;
  name: string;
  description: string;
  classYearId: number;
  manualPath?: string;
  thumbnailUrl?: string;
  slug: string;
}

export interface Lesson {
  id: number;
  title: string;
  summary: string;
  subjectId: number;
  score: number;
  order: number;
  slug: string;
}

export interface VideoSession {
  id: number;
  lessonId: number;
  title: string;
  url: string;
  duration: string;
  order: number;
}

export interface Exercise {
  id: number;
  lessonId: number;
  title: string;
  difficulty: Difficulty;
  filePath: string;
  order: number;
}

export interface Comment {
  id: number;
  lessonId: number;
  userId: number;
  userName: string;
  content: string;
  createdAt: string;
}

export interface Vote {
  id: number;
  lessonId: number;
  userId: number;
  value: 1 | -1;
}

export interface Activity {
  userId: number;
  lessonsViewed: number[];
  exercisesOpened: number[];
  timeSpentToday: number; // in minutes
  timeSpentThisWeek: number; // in minutes
  lastActive: string;
}
