import { Component, inject, signal, OnInit } from '@angular/core';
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

  subjects = this.dataService.subjects;

  lessonForm = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    summary: ['', [Validators.required, Validators.minLength(10)]],
    subjectId: [null as number | null, Validators.required],
    order: [1, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    
    if (slug) {
      // Edit mode
      this.isEditMode.set(true);
      const lesson = this.dataService.getLessonBySlug(slug);
      
      if (lesson) {
        this.lessonId.set(lesson.id);
        this.lessonForm.patchValue({
          title: lesson.title,
          summary: lesson.summary,
          subjectId: lesson.subjectId,
          order: lesson.order
        });
      } else {
        this.router.navigate(['/lessons']);
      }
    }
  }

  onSubmit(): void {
    if (this.lessonForm.valid) {
      const formValue = this.lessonForm.value;
      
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
        
        const created = this.dataService.createLesson(newLesson);
        this.router.navigate(['/lessons', created.slug]);
      }
    } else {
      this.lessonForm.markAllAsTouched();
      this.submitError.set('Veuillez corriger les erreurs dans le formulaire');
    }
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  get title() { return this.lessonForm.get('title')!; }
  get summary() { return this.lessonForm.get('summary')!; }
  get subjectId() { return this.lessonForm.get('subjectId')!; }
  get order() { return this.lessonForm.get('order')!; }
}
