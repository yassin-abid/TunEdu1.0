import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { EducationLevel } from '../../../core/models/content.model';

@Component({
  selector: 'app-levels',
  imports: [CommonModule, RouterLink],
  templateUrl: './levels.html',
  styleUrl: './levels.css',
})
export class Levels {
  levels: { value: EducationLevel; label: string; icon: string; description: string; color: string }[] = [
    {
      value: 'PRIMAIRE',
      label: 'École Primaire',
      icon: '🎓',
      description: '1ère à 6ème année',
      color: 'bg-blue-500'
    },
    {
      value: 'COLLEGE',
      label: 'Collège',
      icon: '📚',
      description: '7ème à 9ème année',
      color: 'bg-green-500'
    },
    {
      value: 'LYCEE',
      label: 'Lycée',
      icon: '🏫',
      description: '1ère, 2ème, 3ème secondaire et Bac',
      color: 'bg-purple-500'
    }
  ];
}
