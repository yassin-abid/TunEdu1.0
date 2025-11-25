import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

interface AdminSection {
  title: string;
  description: string;
  icon: string;
  actions: {
    label: string;
    route: string;
    color: string;
  }[];
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [RouterLink],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard {
  private authService = inject(AuthService);
  private router = inject(Router);

  sections: AdminSection[] = [
    {
      title: 'Gestion des Leçons',
      description: 'Créer, modifier ou supprimer des leçons',
      icon: '📚',
      actions: [
        { label: 'Voir toutes les leçons', route: '/lessons', color: 'blue' },
        { label: 'Créer une nouvelle leçon', route: '/lessons/new', color: 'green' }
      ]
    },
    {
      title: 'Gestion des Matières',
      description: 'Créer, modifier ou supprimer des matières',
      icon: '📖',
      actions: [
        { label: 'Voir toutes les matières', route: '/browse', color: 'blue' },
        { label: 'Créer une nouvelle matière', route: '/subjects/new', color: 'green' }
      ]
    },
    {
      title: 'Gestion des Utilisateurs',
      description: 'Voir, modifier ou supprimer les utilisateurs inscrits',
      icon: '👥',
      actions: [
        { label: 'Gérer les utilisateurs', route: '/admin/users', color: 'purple' }
      ]
    }
  ];

  getColorClasses(color: string) {
    const colors: Record<string, string> = {
      blue: 'bg-blue-500 hover:bg-blue-600',
      green: 'bg-green-500 hover:bg-green-600',
      purple: 'bg-purple-500 hover:bg-purple-600',
      orange: 'bg-orange-500 hover:bg-orange-600',
      red: 'bg-red-500 hover:bg-red-600'
    };
    return colors[color] || colors['blue'];
  }
}
