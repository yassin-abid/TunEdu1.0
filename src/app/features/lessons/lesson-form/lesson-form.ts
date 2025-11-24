import { Component, inject, signal, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DataService } from '../../../core/services/data.service';
import { Lesson } from '../../../core/models/content.model';

@Component({
  selector: 'app-lesson-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './lesson-form.html',
  styleUrl: './lesson-form.css',
})
export class LessonForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dataService = inject(DataService);

  isEditMode = signal(false);
  lessonId = signal<number | null>(null);
  submitError = signal('');
  selectedYearId = signal<number | null>(null);

  subjects = this.dataService.subjects;
  classYears = this.dataService.classYears;
  
  // Existing videos and exercises (for edit mode)
  existingVideos = computed(() => {
    const lessonId = this.lessonId();
    return lessonId ? this.dataService.getVideoSessionsByLesson(lessonId) : [];
  });
  
  existingExercises = computed(() => {
    const lessonId = this.lessonId();
    return lessonId ? this.dataService.getExercisesByLesson(lessonId) : [];
  });
  
  // Filter subjects by selected class year
  filteredSubjects = computed(() => {
    const yearId = this.selectedYearId();
    console.log('Filtering subjects for yearId:', yearId);
    if (!yearId) return [];
    const filtered = this.dataService.getSubjectsByClassYear(yearId);
    console.log('Filtered subjects:', filtered);
    console.log('All subjects:', this.dataService.subjects());
    return filtered;
  });

  lessonForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    summary: ['', [Validators.required, Validators.minLength(10)]],
    subjectId: [{ value: null as number | null, disabled: true }, Validators.required],
    classYearId: [null as number | null, Validators.required],
    order: [1, [Validators.required, Validators.min(1)]],
    videoUrl: [''],
    videoTitle: [''],
    exercisePdfUrl: [''],
    exerciseTitle: [''],
    exerciseDifficulty: ['MEDIUM' as 'EASY' | 'MEDIUM' | 'HARD']
  });

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    
    // Watch for class year changes to enable/disable subject dropdown
    this.lessonForm.get('classYearId')?.valueChanges.subscribe(yearId => {
      console.log('Class year changed to:', yearId);
      this.selectedYearId.set(yearId);
      const subjectControl = this.lessonForm.get('subjectId');
      if (yearId) {
        subjectControl?.enable();
        subjectControl?.setValue(null); // Reset subject when year changes
      } else {
        subjectControl?.disable();
        subjectControl?.setValue(null);
      }
    });
    
    if (slug) {
      // Edit mode
      this.isEditMode.set(true);
      const lesson = this.dataService.getLessonBySlug(slug);
      
      if (lesson) {
        this.lessonId.set(lesson.id);
        const subject = this.dataService.getSubjectById(lesson.subjectId);
        const yearId = subject?.classYearId || null;
        this.selectedYearId.set(yearId);
        this.lessonForm.patchValue({
          title: lesson.title,
          summary: lesson.summary,
          subjectId: lesson.subjectId,
          classYearId: yearId,
          order: lesson.order
        });
      } else {
        this.router.navigate(['/lessons']);
      }
    }
  }

  onSubmit(): void {
    if (this.lessonForm.valid) {
      const formValue = this.lessonForm.getRawValue(); // Use getRawValue() to include disabled controls
      
      if (this.isEditMode() && this.lessonId()) {
        // Update existing lesson
        const updatedLesson: Partial<Lesson> = {
          id: this.lessonId()!,
          title: formValue.title!,
          summary: formValue.summary!,
          subjectId: formValue.subjectId!,
          order: formValue.order!,
          slug: this.generateSlug(formValue.title!)
        };
        
        this.dataService.updateLesson(this.lessonId()!, updatedLesson);
        
        // Add video if provided
        if (formValue.videoUrl && formValue.videoTitle) {
          this.dataService.createVideoSession({
            lessonId: this.lessonId()!,
            title: formValue.videoTitle,
            url: formValue.videoUrl,
            duration: '10:00', // Default duration
            order: 1
          });
        }
        
        // Add exercise if provided
        if (formValue.exercisePdfUrl && formValue.exerciseTitle) {
          this.dataService.createExercise({
            lessonId: this.lessonId()!,
            title: formValue.exerciseTitle,
            difficulty: formValue.exerciseDifficulty as 'EASY' | 'MEDIUM' | 'HARD',
            filePath: formValue.exercisePdfUrl,
            order: 1
          });
        }
        
        this.router.navigate(['/lessons', updatedLesson.slug]);
      } else {
        // Create new lesson
        const newLesson: Omit<Lesson, 'id'> = {
          title: formValue.title!,
          summary: formValue.summary!,
          subjectId: formValue.subjectId!,
          order: formValue.order!,
          score: 0,
          slug: this.generateSlug(formValue.title!)
        };
        
        console.log('Creating lesson with subjectId:', formValue.subjectId);
        console.log('Selected classYearId:', formValue.classYearId);
        console.log('Full lesson data:', newLesson);
        
        const created = this.dataService.createLesson(newLesson);
        
        // Add video if provided
        if (formValue.videoUrl && formValue.videoTitle) {
          this.dataService.createVideoSession({
            lessonId: created.id,
            title: formValue.videoTitle,
            url: formValue.videoUrl,
            duration: '10:00', // Default duration
            order: 1
          });
        }
        
        // Add exercise if provided
        if (formValue.exercisePdfUrl && formValue.exerciseTitle) {
          this.dataService.createExercise({
            lessonId: created.id,
            title: formValue.exerciseTitle,
            difficulty: formValue.exerciseDifficulty as 'EASY' | 'MEDIUM' | 'HARD',
            filePath: formValue.exercisePdfUrl,
            order: 1
          });
        }
        
        this.router.navigate(['/lessons', created.slug]);
      }
    } else {
      this.lessonForm.markAllAsTouched();
      this.submitError.set('Veuillez corriger les erreurs dans le formulaire');
    }
  }

  private generateSlug(title: string): string {
    let baseSlug = title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    
    // Ensure uniqueness by checking existing lessons
    let slug = baseSlug;
    let counter = 1;
    while (this.dataService.getLessonBySlug(slug)) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    
    return slug;
  }

  get title() { return this.lessonForm.get('title')!; }
  get summary() { return this.lessonForm.get('summary')!; }
  get subjectId() { return this.lessonForm.get('subjectId')!; }
  get classYearId() { return this.lessonForm.get('classYearId')!; }
  get order() { return this.lessonForm.get('order')!; }
  get videoUrl() { return this.lessonForm.get('videoUrl')!; }
  get videoTitle() { return this.lessonForm.get('videoTitle')!; }
  get exercisePdfUrl() { return this.lessonForm.get('exercisePdfUrl')!; }
  get exerciseTitle() { return this.lessonForm.get('exerciseTitle')!; }

  deleteVideo(videoId: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette vidéo ?')) {
      this.dataService.deleteVideoSession(videoId);
      // Mark form as dirty to enable save button
      this.lessonForm.markAsDirty();
    }
  }

  deleteExercise(exerciseId: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet exercice ?')) {
      this.dataService.deleteExercise(exerciseId);
      // Mark form as dirty to enable save button
      this.lessonForm.markAsDirty();
    }
  }
}
