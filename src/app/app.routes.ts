import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/auth/login', pathMatch: 'full' },
  
  // Auth routes
  { 
    path: 'auth/login', 
    loadComponent: () => import('./features/auth/login/login').then(m => m.Login) 
  },
  { 
    path: 'auth/register', 
    loadComponent: () => import('./features/auth/register/register').then(m => m.Register) 
  },
  
  // Protected routes
  {
    path: 'dashboard',
    loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard),
    canActivate: [authGuard]
  },
  {
    path: 'profile',
    loadComponent: () => import('./features/profile/profile').then(m => m.Profile),
    canActivate: [authGuard]
  },
  {
    path: 'admin',
    loadComponent: () => import('./features/admin/admin-dashboard/admin-dashboard').then(m => m.AdminDashboard),
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'admin/users',
    loadComponent: () => import('./features/admin/user-management/user-management').then(m => m.UserManagement),
    canActivate: [authGuard, adminGuard]
  },
  // Browse hierarchy
  {
    path: 'browse',
    loadComponent: () => import('./features/browse/levels/levels').then(m => m.Levels),
    canActivate: [authGuard]
  },
  {
    path: 'browse/:level',
    loadComponent: () => import('./features/browse/years/years').then(m => m.Years),
    canActivate: [authGuard]
  },
  {
    path: 'browse/:level/:year',
    loadComponent: () => import('./features/browse/subjects-list/subjects-list').then(m => m.SubjectsList),
    canActivate: [authGuard]
  },
  
  // Lessons
  {
    path: 'lessons',
    loadComponent: () => import('./features/lessons/lesson-list/lesson-list').then(m => m.LessonList),
    canActivate: [authGuard]
  },
  {
    path: 'lessons/new',
    loadComponent: () => import('./features/lessons/lesson-form/lesson-form').then(m => m.LessonForm),
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'lessons/:slug/edit',
    loadComponent: () => import('./features/lessons/lesson-form/lesson-form').then(m => m.LessonForm),
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'lessons/:slug',
    loadComponent: () => import('./features/lessons/lesson-detail/lesson-detail').then(m => m.LessonDetail),
    canActivate: [authGuard]
  },
  
  // Subjects
  {
    path: 'subjects/new',
    loadComponent: () => import('./features/subjects/subject-form/subject-form').then(m => m.SubjectForm),
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'subjects/:slug/edit',
    loadComponent: () => import('./features/subjects/subject-form/subject-form').then(m => m.SubjectForm),
    canActivate: [authGuard, adminGuard]
  },
  {
    path: 'subjects/:slug',
    loadComponent: () => import('./features/subjects/subject-detail/subject-detail').then(m => m.SubjectDetail),
    canActivate: [authGuard]
  },
  
  { path: '**', redirectTo: '/auth/login' }
];
