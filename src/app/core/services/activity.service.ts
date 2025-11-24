import { Injectable, signal, computed } from '@angular/core';
import { Activity } from '../models/content.model';

@Injectable({
  providedIn: 'root'
})
export class ActivityService {
  private activities = signal<Map<number, Activity>>(new Map());

  constructor() {
    this.loadFromLocalStorage();
  }

  private loadFromLocalStorage(): void {
    const activitiesStr = localStorage.getItem('tunedu_activities');
    if (activitiesStr) {
      try {
        const data = JSON.parse(activitiesStr);
        this.activities.set(new Map(Object.entries(data).map(([k, v]) => [Number(k), v as Activity])));
      } catch (e) {
        console.error('Error loading activities:', e);
      }
    }
  }

  private saveToLocalStorage(): void {
    const data = Object.fromEntries(this.activities());
    localStorage.setItem('tunedu_activities', JSON.stringify(data));
  }

  getUserActivity(userId: number): Activity | null {
    return this.activities().get(userId) || null;
  }

  getOrCreateUserActivity(userId: number): Activity {
    const existing = this.activities().get(userId);
    if (existing) {
      return existing;
    }

    const newActivity: Activity = {
      userId,
      lessonsViewed: [],
      exercisesOpened: [],
      timeSpentToday: 0,
      timeSpentThisWeek: 0,
      lastActive: new Date().toISOString()
    };

    this.activities.update(activities => {
      const updated = new Map(activities);
      updated.set(userId, newActivity);
      return updated;
    });
    this.saveToLocalStorage();

    return newActivity;
  }

  trackLessonView(userId: number, lessonId: number): void {
    const activity = this.getOrCreateUserActivity(userId);
    
    if (!activity.lessonsViewed.includes(lessonId)) {
      activity.lessonsViewed.push(lessonId);
      this.updateActivity(userId, activity);
    }
  }

  trackExerciseOpen(userId: number, exerciseId: number): void {
    const activity = this.getOrCreateUserActivity(userId);
    
    if (!activity.exercisesOpened.includes(exerciseId)) {
      activity.exercisesOpened.push(exerciseId);
      this.updateActivity(userId, activity);
    }
  }

  addTimeSpent(userId: number, minutes: number): void {
    const activity = this.getOrCreateUserActivity(userId);
    const lastActive = new Date(activity.lastActive);
    const now = new Date();
    
    // Check if it's still today
    if (this.isSameDay(lastActive, now)) {
      activity.timeSpentToday += minutes;
    } else {
      activity.timeSpentToday = minutes;
    }

    // Check if it's still this week
    if (this.isSameWeek(lastActive, now)) {
      activity.timeSpentThisWeek += minutes;
    } else {
      activity.timeSpentThisWeek = minutes;
    }

    activity.lastActive = now.toISOString();
    this.updateActivity(userId, activity);
  }

  private updateActivity(userId: number, activity: Activity): void {
    this.activities.update(activities => {
      const updated = new Map(activities);
      updated.set(userId, activity);
      return updated;
    });
    this.saveToLocalStorage();
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
  }

  private isSameWeek(date1: Date, date2: Date): boolean {
    const oneWeek = 7 * 24 * 60 * 60 * 1000;
    return Math.abs(date2.getTime() - date1.getTime()) < oneWeek;
  }

  formatTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    
    if (hours === 0) {
      return `${mins}m`;
    }
    return `${hours}h ${mins}m`;
  }

  getTotalLessonsViewed(userId: number): number {
    const activity = this.getUserActivity(userId);
    return activity?.lessonsViewed.length || 0;
  }

  getTotalExercisesOpened(userId: number): number {
    const activity = this.getUserActivity(userId);
    return activity?.exercisesOpened.length || 0;
  }
}
