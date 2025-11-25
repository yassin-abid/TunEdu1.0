import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DataService } from '../../../core/services/data.service';
import { ClassYear } from '../../../core/models/content.model';

@Component({
  selector: 'app-subjects-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './subjects-list.html',
  styleUrl: './subjects-list.css',
})
export class SubjectsList implements OnInit {
  private route = inject(ActivatedRoute);
  private dataService = inject(DataService);

  level = signal<string>('');
  yearSlug = signal<string>('');
  classYear = signal<ClassYear | null>(null);

  subjects = computed(() => {
    const year = this.classYear();
    if (!year) return [];
    return this.dataService.getSubjectsByClassYear(year.id);
  });

  lessons = this.dataService.lessons;

  getLessonCount(subjectId: number): number {
    return this.lessons().filter(l => l.subjectId === subjectId).length;
  }

  onImageError(event: any): void {
    event.target.style.display = 'none';
  }

  ngOnInit(): void {
    const level = this.route.snapshot.paramMap.get('level');
    const year = this.route.snapshot.paramMap.get('year');
    
    if (level && year) {
      this.level.set(level);
      this.yearSlug.set(year);
      
      const foundYear = this.dataService.getClassYearBySlug(year);
      this.classYear.set(foundYear || null);
    }
  }
}
