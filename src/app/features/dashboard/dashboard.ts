import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ActivityService } from '../../core/services/activity.service';
import { DataService } from '../../core/services/data.service';
import { Chatbot } from '../../shared/chatbot/chatbot';
import { ChatContext } from '../../core/services/chat';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink, Chatbot],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private authService = inject(AuthService);
  private activityService = inject(ActivityService);
  private dataService = inject(DataService);

  currentUser = this.authService.currentUser;
  isAdmin = this.authService.isAdmin;

  // Statistics from activity service
  stats = computed(() => {
    const userId = this.currentUser()?.id || 0;
    const activity = this.activityService.getUserActivity(userId);
    return {
      lessonsViewed: activity?.lessonsViewed?.length || 0,
      exercisesOpened: activity?.exercisesOpened?.length || 0,
      timeSpent: this.activityService.formatTime(activity?.timeSpentToday || 0),
      weeklyTime: this.activityService.formatTime(activity?.timeSpentThisWeek || 0)
    };
  });

  // Get popular lessons sorted by score
  popularLessons = computed(() => {
    return this.dataService.lessons()
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  });

  // Get subjects count
  totalSubjects = computed(() => this.dataService.subjects().length);
  totalLessons = computed(() => this.dataService.lessons().length);

  // Chatbot context
  chatContext = computed<ChatContext>(() => {
    const user = this.currentUser();
    const classYear = user?.classYearId ? 
      this.dataService.classYears().find(cy => cy.id === user.classYearId) : 
      null;
    
    // Get all lessons with their subject info
    const lessons = this.dataService.lessons();
    const subjects = this.dataService.subjects();
    const lessonsWithSubjects = lessons.map(lesson => {
      const subject = subjects.find(s => s.id === lesson.subjectId);
      return {
        id: lesson.id,
        title: lesson.title,
        summary: lesson.summary,
        subjectName: subject?.name || '',
        slug: lesson.slug,
        subjectSlug: subject?.slug || ''
      };
    });
    
    return {
      type: 'dashboard',
      data: {
        subjects: subjects,
        lessons: lessonsWithSubjects,
        totalLessons: this.totalLessons(),
        userName: user?.firstName || 'Étudiant',
        classYear: classYear?.name || null,
        classYearId: user?.classYearId || null
      }
    };
  });
}
