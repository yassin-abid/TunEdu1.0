import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { DataService } from '../../../core/services/data.service';
import { AuthService } from '../../../core/services/auth.service';
import { ActivityService } from '../../../core/services/activity.service';
import { Lesson, VideoSession, Exercise, Comment } from '../../../core/models/content.model';
import { Chatbot } from '../../../shared/chatbot/chatbot';
import { ChatContext } from '../../../core/services/chat';

@Component({
  selector: 'app-lesson-detail',
  imports: [CommonModule, RouterLink, FormsModule, Chatbot],
  templateUrl: './lesson-detail.html',
  styleUrl: './lesson-detail.css',
})
export class LessonDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dataService = inject(DataService);
  private authService = inject(AuthService);
  private activityService = inject(ActivityService);
  private sanitizer = inject(DomSanitizer);

  currentUser = this.authService.currentUser;
  isAdmin = this.authService.isAdmin;

  lesson = signal<Lesson | null>(null);
  notFound = signal(false);
  
  // Related content
  videoSessions = computed(() => {
    const lessonId = this.lesson()?.id;
    return lessonId ? this.dataService.getVideoSessionsByLesson(lessonId) : [];
  });

  exercises = computed(() => {
    const lessonId = this.lesson()?.id;
    return lessonId ? this.dataService.getExercisesByLesson(lessonId) : [];
  });

  comments = computed(() => {
    const lessonId = this.lesson()?.id;
    return lessonId ? this.dataService.getCommentsByLesson(lessonId) : [];
  });

  subject = computed(() => {
    const subjectId = this.lesson()?.subjectId;
    return subjectId ? this.dataService.getSubjectById(subjectId) : null;
  });

  // Chatbot context
  chatContext = computed<ChatContext>(() => ({
    type: 'lesson',
    data: {
      id: this.lesson()?.id,
      title: this.lesson()?.title,
      summary: this.lesson()?.summary,
      subjectName: this.subject()?.name
    }
  }));

  // Voting
  userVote = computed(() => {
    const lessonId = this.lesson()?.id;
    const userId = this.currentUser()?.id;
    return lessonId && userId ? this.dataService.getUserVote(lessonId, userId) : null;
  });

  // Comments
  newComment = signal('');
  showCommentForm = signal(false);

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      const foundLesson = this.dataService.getLessonBySlug(slug);
      if (foundLesson) {
        this.lesson.set(foundLesson);
        // Track view
        const userId = this.currentUser()?.id;
        if (userId) {
          this.activityService.trackLessonView(userId, foundLesson.id);
        }
      } else {
        this.notFound.set(true);
      }
    } else {
      this.notFound.set(true);
    }
  }

  vote(value: 1 | -1): void {
    const lessonId = this.lesson()?.id;
    const userId = this.currentUser()?.id;
    if (lessonId && userId) {
      this.dataService.vote(lessonId, userId, value);
      // Refresh lesson to get updated score
      const updated = this.dataService.getLessonById(lessonId);
      if (updated) {
        this.lesson.set(updated);
      }
    }
  }

  addComment(): void {
    const content = this.newComment().trim();
    const lessonId = this.lesson()?.id;
    const userId = this.currentUser()?.id;
    const user = this.currentUser();
    
    if (content && lessonId && userId && user) {
      this.dataService.addComment({
        lessonId,
        userId,
        userName: `${user.firstName} ${user.lastName}`,
        content,
        createdAt: new Date().toISOString().split('T')[0]
      });
      this.newComment.set('');
      this.showCommentForm.set(false);
    }
  }

  deleteComment(commentId: number): void {
    const userId = this.currentUser()?.id;
    if (userId && confirm('Supprimer ce commentaire ?')) {
      this.dataService.deleteComment(commentId, userId);
    }
  }

  getUserName(userId: number): string {
    // Use userName from comment itself (already stored)
    const comment = this.comments().find(c => c.userId === userId);
    return comment?.userName || `Utilisateur ${userId}`;
  }

  getSafeVideoUrl(url: string): SafeResourceUrl {
    // Convert YouTube watch URLs to embed URLs
    let embedUrl = url;
    if (url.includes('youtube.com/watch?v=')) {
      const videoId = url.split('v=')[1]?.split('&')[0];
      embedUrl = `https://www.youtube.com/embed/${videoId}`;
    } else if (url.includes('youtu.be/')) {
      const videoId = url.split('youtu.be/')[1]?.split('?')[0];
      embedUrl = `https://www.youtube.com/embed/${videoId}`;
    }
    return this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
  }

  openExercise(exercise: Exercise): void {
    const userId = this.currentUser()?.id;
    if (userId) {
      this.activityService.trackExerciseOpen(userId, exercise.id);
    }
    window.open(exercise.filePath, '_blank');
  }

  deleteLesson(): void {
    const lessonId = this.lesson()?.id;
    if (lessonId && confirm('Êtes-vous sûr de vouloir supprimer cette leçon ?')) {
      this.dataService.deleteLesson(lessonId);
      this.router.navigate(['/lessons']);
    }
  }
}
