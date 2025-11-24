import { Injectable, signal } from '@angular/core';
import { Subject, Lesson, ClassYear, VideoSession, Exercise, Comment, Vote } from '../models/content.model';
import subjectsData from '../../../assets/data/subjects.json';
import lessonsData from '../../../assets/data/lessons.json';
import classYearsData from '../../../assets/data/class-years.json';
import videoSessionsData from '../../../assets/data/video-sessions.json';
import exercisesData from '../../../assets/data/exercises.json';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  subjects = signal<Subject[]>(subjectsData as Subject[]);
  lessons = signal<Lesson[]>(lessonsData as Lesson[]);
  classYears = signal<ClassYear[]>(classYearsData as ClassYear[]);
  videoSessions = signal<VideoSession[]>(videoSessionsData as VideoSession[]);
  exercises = signal<Exercise[]>(exercisesData as Exercise[]);
  
  private comments = signal<Comment[]>([]);
  private votes = signal<Vote[]>([]);

  constructor() {
    this.loadFromLocalStorage();
  }

  private loadFromLocalStorage(): void {
    // Load subjects (merge JSON + localStorage)
    const subjectsStr = localStorage.getItem('tunedu_subjects');
    if (subjectsStr) {
      const storedSubjects = JSON.parse(subjectsStr);
      this.subjects.set([...subjectsData as Subject[], ...storedSubjects]);
    }

    // Load lessons (merge JSON + localStorage)
    const lessonsStr = localStorage.getItem('tunedu_lessons');
    if (lessonsStr) {
      const storedLessons = JSON.parse(lessonsStr);
      this.lessons.set([...lessonsData as Lesson[], ...storedLessons]);
    }

    // Load video sessions (merge JSON + localStorage)
    const videosStr = localStorage.getItem('tunedu_videos');
    if (videosStr) {
      const storedVideos = JSON.parse(videosStr);
      this.videoSessions.set([...videoSessionsData as VideoSession[], ...storedVideos]);
    }

    // Load exercises (merge JSON + localStorage)
    const exercisesStr = localStorage.getItem('tunedu_exercises');
    if (exercisesStr) {
      const storedExercises = JSON.parse(exercisesStr);
      this.exercises.set([...exercisesData as Exercise[], ...storedExercises]);
    }

    // Load comments
    const commentsStr = localStorage.getItem('tunedu_comments');
    if (commentsStr) {
      this.comments.set(JSON.parse(commentsStr));
    }
    
    // Load votes
    const votesStr = localStorage.getItem('tunedu_votes');
    if (votesStr) {
      this.votes.set(JSON.parse(votesStr));
    }
  }

  private saveSubjectsToLocalStorage(): void {
    const jsonIds = (subjectsData as Subject[]).map(s => s.id);
    const newSubjects = this.subjects().filter(s => !jsonIds.includes(s.id));
    localStorage.setItem('tunedu_subjects', JSON.stringify(newSubjects));
  }

  private saveLessonsToLocalStorage(): void {
    const jsonIds = (lessonsData as Lesson[]).map(l => l.id);
    const newLessons = this.lessons().filter(l => !jsonIds.includes(l.id));
    localStorage.setItem('tunedu_lessons', JSON.stringify(newLessons));
  }

  private saveVideosToLocalStorage(): void {
    const jsonIds = (videoSessionsData as VideoSession[]).map(v => v.id);
    const newVideos = this.videoSessions().filter(v => !jsonIds.includes(v.id));
    localStorage.setItem('tunedu_videos', JSON.stringify(newVideos));
  }

  private saveExercisesToLocalStorage(): void {
    const jsonIds = (exercisesData as Exercise[]).map(e => e.id);
    const newExercises = this.exercises().filter(e => !jsonIds.includes(e.id));
    localStorage.setItem('tunedu_exercises', JSON.stringify(newExercises));
  }

  // Subject CRUD
  getSubjects(): Subject[] {
    return this.subjects();
  }

  getSubjectById(id: number): Subject | undefined {
    return this.subjects().find(s => s.id === id);
  }

  getSubjectBySlug(slug: string): Subject | undefined {
    return this.subjects().find(s => s.slug === slug);
  }

  getSubjectsByClassYear(classYearId: number): Subject[] {
    return this.subjects().filter(s => s.classYearId === classYearId);
  }

  createSubject(subject: Omit<Subject, 'id'>): Subject {
    const newSubject: Subject = {
      ...subject,
      id: Math.max(...this.subjects().map(s => s.id), 0) + 1
    };
    this.subjects.update(subjects => [...subjects, newSubject]);
    this.saveSubjectsToLocalStorage();
    return newSubject;
  }

  updateSubject(id: number, updates: Partial<Subject>): void {
    this.subjects.update(subjects =>
      subjects.map(s => s.id === id ? { ...s, ...updates } : s)
    );
    this.saveSubjectsToLocalStorage();
  }

  deleteSubject(id: number): void {
    this.subjects.update(subjects => subjects.filter(s => s.id !== id));
    this.saveSubjectsToLocalStorage();
  }

  // Lesson CRUD
  getLessons(): Lesson[] {
    return this.lessons();
  }

  getLessonById(id: number): Lesson | undefined {
    return this.lessons().find(l => l.id === id);
  }

  getLessonBySlug(slug: string): Lesson | undefined {
    return this.lessons().find(l => l.slug === slug);
  }

  getLessonsBySubject(subjectId: number): Lesson[] {
    return this.lessons().filter(l => l.subjectId === subjectId);
  }

  createLesson(lesson: Omit<Lesson, 'id'>): Lesson {
    const newLesson: Lesson = {
      ...lesson,
      id: Math.max(...this.lessons().map(l => l.id), 0) + 1
    };
    this.lessons.update(lessons => [...lessons, newLesson]);
    this.saveLessonsToLocalStorage();
    return newLesson;
  }

  updateLesson(id: number, updates: Partial<Lesson>): void {
    this.lessons.update(lessons =>
      lessons.map(l => l.id === id ? { ...l, ...updates } : l)
    );
    this.saveLessonsToLocalStorage();
  }

  deleteLesson(id: number): void {
    this.lessons.update(lessons => lessons.filter(l => l.id !== id));
    this.saveLessonsToLocalStorage();
  }

  // Class Years
  getClassYears(): ClassYear[] {
    return this.classYears();
  }

  getClassYearById(id: number): ClassYear | undefined {
    return this.classYears().find(cy => cy.id === id);
  }

  getClassYearsByLevel(level: string): ClassYear[] {
    return this.classYears().filter(cy => cy.level === level);
  }

  getClassYearBySlug(slug: string): ClassYear | undefined {
    return this.classYears().find(cy => cy.slug === slug);
  }

  // Video Sessions
  getVideoSessionsByLesson(lessonId: number): VideoSession[] {
    return this.videoSessions().filter(vs => vs.lessonId === lessonId);
  }

  createVideoSession(session: Omit<VideoSession, 'id'>): VideoSession {
    const newSession: VideoSession = {
      ...session,
      id: Math.max(...this.videoSessions().map(vs => vs.id), 0) + 1
    };
    this.videoSessions.update(sessions => [...sessions, newSession]);
    this.saveVideosToLocalStorage();
    return newSession;
  }

  deleteVideoSession(id: number): void {
    this.videoSessions.update(sessions => sessions.filter(s => s.id !== id));
    this.saveVideosToLocalStorage();
  }

  // Exercises
  getExercisesByLesson(lessonId: number): Exercise[] {
    return this.exercises().filter(e => e.lessonId === lessonId);
  }

  createExercise(exercise: Omit<Exercise, 'id'>): Exercise {
    const newExercise: Exercise = {
      ...exercise,
      id: Math.max(...this.exercises().map(e => e.id), 0) + 1
    };
    this.exercises.update(exercises => [...exercises, newExercise]);
    this.saveExercisesToLocalStorage();
    return newExercise;
  }

  deleteExercise(id: number): void {
    this.exercises.update(exercises => exercises.filter(e => e.id !== id));
    this.saveExercisesToLocalStorage();
  }

  // Comments
  getCommentsByLesson(lessonId: number): Comment[] {
    return this.comments().filter(c => c.lessonId === lessonId);
  }

  addComment(comment: Omit<Comment, 'id'>): Comment {
    const newComment: Comment = {
      ...comment,
      id: Math.max(...this.comments().map(c => c.id), 0) + 1
    };
    this.comments.update(comments => {
      const updated = [...comments, newComment];
      localStorage.setItem('tunedu_comments', JSON.stringify(updated));
      return updated;
    });
    return newComment;
  }

  deleteComment(id: number, userId: number): void {
    this.comments.update(comments => {
      const updated = comments.filter(c => !(c.id === id && c.userId === userId));
      localStorage.setItem('tunedu_comments', JSON.stringify(updated));
      return updated;
    });
  }

  // Votes
  getVotesByLesson(lessonId: number): Vote[] {
    return this.votes().filter(v => v.lessonId === lessonId);
  }

  getUserVote(lessonId: number, userId: number): Vote | undefined {
    return this.votes().find(v => v.lessonId === lessonId && v.userId === userId);
  }

  vote(lessonId: number, userId: number, value: 1 | -1): void {
    const existingVote = this.getUserVote(lessonId, userId);
    
    if (existingVote) {
      // Update existing vote
      this.votes.update(votes => {
        const updated = votes.map(v =>
          v.lessonId === lessonId && v.userId === userId
            ? { ...v, value }
            : v
        );
        localStorage.setItem('tunedu_votes', JSON.stringify(updated));
        return updated;
      });
    } else {
      // Create new vote
      const newVote: Vote = {
        id: Math.max(...this.votes().map(v => v.id), 0) + 1,
        lessonId,
        userId,
        value
      };
      this.votes.update(votes => {
        const updated = [...votes, newVote];
        localStorage.setItem('tunedu_votes', JSON.stringify(updated));
        return updated;
      });
    }

    // Update lesson score
    this.updateLessonScore(lessonId);
  }

  private updateLessonScore(lessonId: number): void {
    const votes = this.getVotesByLesson(lessonId);
    const score = votes.reduce((sum, vote) => sum + vote.value, 0);
    this.updateLesson(lessonId, { score });
  }
}
