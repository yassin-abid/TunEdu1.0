import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DataService } from '../../../core/services/data.service';
import { EducationLevel } from '../../../core/models/content.model';

@Component({
  selector: 'app-years',
  imports: [CommonModule, RouterLink],
  templateUrl: './years.html',
  styleUrl: './years.css',
})
export class Years implements OnInit {
  private route = inject(ActivatedRoute);
  private dataService = inject(DataService);

  level = signal<EducationLevel | null>(null);
  levelLabel = signal('');

  years = computed(() => {
    const currentLevel = this.level();
    if (!currentLevel) return [];
    return this.dataService.getClassYearsByLevel(currentLevel);
  });

  ngOnInit(): void {
    const levelParam = this.route.snapshot.paramMap.get('level');
    if (levelParam) {
      const upperLevel = levelParam.toUpperCase() as EducationLevel;
      this.level.set(upperLevel);
      
      switch (upperLevel) {
        case 'PRIMAIRE':
          this.levelLabel.set('École Primaire');
          break;
        case 'COLLEGE':
          this.levelLabel.set('Collège');
          break;
        case 'LYCEE':
          this.levelLabel.set('Lycée');
          break;
      }
    }
  }
}
