import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DataService } from '../../../core/services/data.service';
import { AuthService } from '../../../core/services/auth.service';
import { Subject } from '../../../core/models/content.model';

@Component({
  selector: 'app-subject-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './subject-detail.html',
  styleUrl: './subject-detail.css',
})
export class SubjectDetail implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private dataService = inject(DataService);
  private authService = inject(AuthService);

  isAdmin = this.authService.isAdmin;
  subject = signal<Subject | null>(null);
  notFound = signal(false);

  lessons = computed(() => {
    const subjectId = this.subject()?.id;
    return subjectId ? this.dataService.getLessonsBySubject(subjectId) : [];
  });

  classYear = computed(() => {
    const yearId = this.subject()?.classYearId;
    return yearId ? this.dataService.classYears().find(y => y.id === yearId) : null;
  });

  ngOnInit(): void {
    const slug = this.route.snapshot.paramMap.get('slug');
    if (slug) {
      const found = this.dataService.getSubjectBySlug(slug);
      if (found) {
        this.subject.set(found);
      } else {
        this.notFound.set(true);
      }
    } else {
      this.notFound.set(true);
    }
  }

  openPDF(): void {
    const manualPath = this.subject()?.manualPath;
    if (manualPath) {
      window.open(manualPath, '_blank');
    }
  }

  deleteSubject(): void {
    const subjectId = this.subject()?.id;
    if (subjectId && confirm('Êtes-vous sûr de vouloir supprimer cette matière ?')) {
      this.dataService.deleteSubject(subjectId);
      this.router.navigate(['/browse']);
    }
  }
}
