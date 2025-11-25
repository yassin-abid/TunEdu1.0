import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DataService } from '../../../core/services/data.service';
import { Subject } from '../../../core/models/content.model';

@Component({
  selector: 'app-subject-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './subject-form.html',
  styleUrl: './subject-form.css',
})
export class SubjectForm implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dataService = inject(DataService);

  isEditMode = signal(false);
  subjectId = signal<number | null>(null);
  submitError = signal('');

  classYears = this.dataService.classYears;

  subjectForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.minLength(10)]],
    classYearId: [null as number | null, Validators.required],
    manualPath: [''],
    thumbnailUrl: ['']
  });

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    
    if (slug) {
      // Edit mode
      this.isEditMode.set(true);
      const subject = this.dataService.getSubjectBySlug(slug);
      
      if (subject) {
        this.subjectId.set(subject.id);
        this.subjectForm.patchValue({
          name: subject.name,
          description: subject.description,
          classYearId: subject.classYearId,
          manualPath: subject.manualPath || '',
          thumbnailUrl: subject.thumbnailUrl || ''
        });
      } else {
        this.router.navigate(['/browse']);
      }
    }
  }

  onSubmit(): void {
    if (this.subjectForm.valid) {
      const formValue = this.subjectForm.value;
      
      if (this.isEditMode() && this.subjectId()) {
        // Update existing subject
        const updatedSubject: Partial<Subject> = {
          id: this.subjectId()!,
          name: formValue.name!,
          description: formValue.description!,
          classYearId: formValue.classYearId!,
          manualPath: formValue.manualPath || undefined,
          thumbnailUrl: formValue.thumbnailUrl || undefined,
          slug: this.generateSlug(formValue.name!)
        };
        
        this.dataService.updateSubject(this.subjectId()!, updatedSubject);
        this.router.navigate(['/subjects', updatedSubject.slug]);
      } else {
        // Create new subject
        const newSubject: Omit<Subject, 'id'> = {
          name: formValue.name!,
          description: formValue.description!,
          classYearId: formValue.classYearId!,
          manualPath: formValue.manualPath || undefined,
          thumbnailUrl: formValue.thumbnailUrl || undefined,
          slug: this.generateSlug(formValue.name!)
        };
        
        const created = this.dataService.createSubject(newSubject);
        this.router.navigate(['/subjects', created.slug]);
      }
    } else {
      this.subjectForm.markAllAsTouched();
      this.submitError.set('Veuillez corriger les erreurs dans le formulaire');
    }
  }

  private generateSlug(name: string): string {
    let baseSlug = name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    
    // Ensure uniqueness by checking existing subjects
    let slug = baseSlug;
    let counter = 1;
    while (this.dataService.getSubjectBySlug(slug)) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    
    return slug;
  }

  get name() { return this.subjectForm.get('name')!; }
  get description() { return this.subjectForm.get('description')!; }
  get classYearId() { return this.subjectForm.get('classYearId')!; }
  get manualPath() { return this.subjectForm.get('manualPath')!; }
  get thumbnailUrl() { return this.subjectForm.get('thumbnailUrl')!; }

  deleteManual(): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce manuel ?')) {
      this.subjectForm.get('manualPath')?.setValue('');
      this.subjectForm.markAsDirty();
    }
  }
}
