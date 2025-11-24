import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';

@Component({
  selector: 'app-profile',
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  private authService = inject(AuthService);
  private dataService = inject(DataService);

  currentUser = this.authService.currentUser;

  classYear = computed(() => {
    const yearId = this.currentUser()?.classYearId;
    return yearId ? this.dataService.classYears().find(y => y.id === yearId) : null;
  });

  subjects = computed(() => {
    const yearId = this.currentUser()?.classYearId;
    return yearId ? this.dataService.getSubjectsByClassYear(yearId) : [];
  });

  lessons = this.dataService.lessons;

  getLessonCount(subjectId: number): number {
    return this.lessons().filter(l => l.subjectId === subjectId).length;
  }
}
