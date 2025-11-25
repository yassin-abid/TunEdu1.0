import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../core/services/data.service';
import { AuthService } from '../../../core/services/auth.service';
import { Lesson, Subject } from '../../../core/models/content.model';

@Component({
  selector: 'app-lesson-list',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './lesson-list.html',
  styleUrl: './lesson-list.css',
})
export class LessonList {
  private dataService = inject(DataService);
  private authService = inject(AuthService);

  isAdmin = this.authService.isAdmin;

  // Search and filter
  searchQuery = signal('');
  selectedSubjectId = signal<number | null>(null);
  sortOrder = signal<'asc' | 'desc'>('desc');

  // Pagination
  currentPage = signal(1);
  itemsPerPage = 10;

  // Data
  allLessons = this.dataService.lessons;
  subjects = this.dataService.subjects;
  
  // Get subject display name with year
  getSubjectDisplayName(subjectId: number): string {
    const subject = this.subjects().find(s => s.id === subjectId);
    if (!subject) return 'Inconnue';
    const classYear = this.dataService.classYears().find(y => y.id === subject.classYearId);
    return classYear ? `${subject.name} (${classYear.name})` : subject.name;
  }

  // Filtered and sorted lessons
  filteredLessons = computed(() => {
    let lessons = this.allLessons();
    console.log('All lessons:', lessons);

    // Filter by search query
    const query = this.searchQuery().toLowerCase().trim();
    if (query) {
      lessons = lessons.filter(lesson => 
        lesson.title.toLowerCase().includes(query) ||
        lesson.summary.toLowerCase().includes(query)
      );
    }

    // Filter by subject
    const subjectId = this.selectedSubjectId();
    console.log('Selected subject ID:', subjectId);
    if (subjectId) {
      lessons = lessons.filter(lesson => {
        console.log(`Lesson "${lesson.title}" has subjectId:`, lesson.subjectId, 'comparing with:', subjectId, 'match:', lesson.subjectId === subjectId);
        return lesson.subjectId === subjectId;
      });
    }
    console.log('Filtered lessons:', lessons);

    // Sort by score
    const order = this.sortOrder();
    lessons = [...lessons].sort((a, b) => 
      order === 'asc' ? a.score - b.score : b.score - a.score
    );

    return lessons;
  });

  // Paginated lessons
  paginatedLessons = computed(() => {
    const lessons = this.filteredLessons();
    const start = (this.currentPage() - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return lessons.slice(start, end);
  });

  // Total pages
  totalPages = computed(() => 
    Math.ceil(this.filteredLessons().length / this.itemsPerPage)
  );

  // Get subject name by ID
  getSubjectName(subjectId: number): string {
    return this.subjects().find(s => s.id === subjectId)?.name || 'Inconnue';
  }

  // Get class year info for a lesson
  getClassYearInfo(subjectId: number): string {
    const subject = this.subjects().find(s => s.id === subjectId);
    console.log('Looking for subject with ID:', subjectId);
    console.log('Found subject:', subject);
    if (!subject) return '';
    
    const classYear = this.dataService.classYears().find(y => y.id === subject.classYearId);
    console.log('Found class year:', classYear);
    return classYear ? classYear.name : '';
  }

  // Reset filters
  resetFilters(): void {
    this.searchQuery.set('');
    this.selectedSubjectId.set(null);
    this.currentPage.set(1);
  }

  // Toggle sort order
  toggleSort(): void {
    this.sortOrder.update(order => order === 'asc' ? 'desc' : 'asc');
  }

  // Pagination methods
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  nextPage(): void {
    this.goToPage(this.currentPage() + 1);
  }

  previousPage(): void {
    this.goToPage(this.currentPage() - 1);
  }
}
