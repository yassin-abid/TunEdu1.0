# TunEdu - Plateforme Éducative Tunisienne

## 🎓 Vue d'ensemble du projet

TunEdu est une plateforme éducative complète basée sur le curriculum tunisien, développée avec Angular 20+ et mettant en œuvre des fonctionnalités modernes incluant l'authentification, les opérations CRUD, et la gestion des données.

## ✅ Fonctionnalités implémentées

### Core Features
- ✅ Architecture standalone components (Angular 20+)
- ✅ Signals pour la gestion d'état réactive
- ✅ Services avec `inject()`
- ✅ Guards (authGuard, adminGuard)
- ✅ TailwindCSS pour le design
- ✅ JSON en tant que base de données simulée
- ✅ LocalStorage pour la persistance

### Modules

#### 1. **Authentification** ✅
- Login avec formulaire réactif
- Système de 3 tentatives max avec blocage
- Validation complète des champs
- Simulation de token JWT
- Page d'inscription avec validation

#### 2. **Dashboard** (À compléter)
- Statistiques en temps réel
- Temps passé (aujourd'hui/semaine)
- Leçons consultées
- Message de bienvenue

#### 3. **Navigation/Exploration** (À compléter)
Hiérarchie à 5 niveaux:
1. Niveaux (Primaire/Collège/Lycée)
2. Années scolaires (1ère primaire → Bac)
3. Matières (Math, Physique, Français...)
4. Leçons
5. Ressources (vidéos, exercices)

#### 4. **Gestion des Leçons** (À compléter)
- Liste avec filtres, recherche, pagination, tri
- Détail de leçon avec routing dynamique
- Formulaire CRUD (création/édition)
- Suppression avec confirmation

#### 5. **Gestion des Matières** (À compléter)
- Liste de matières avec filtres
- Détail avec visualiseur PDF
- Formulaire CRUD
- Upload de fichiers (bonus)

## 📂 Structure du projet

```
src/app/
├── core/
│   ├── models/
│   │   ├── user.model.ts          ✅ Interfaces User, LoginCredentials, RegisterData
│   │   └── content.model.ts       ✅ Interfaces Lesson, Subject, Exercise, etc.
│   ├── services/
│   │   ├── auth.service.ts        ✅ Authentification avec signals
│   │   ├── data.service.ts        ✅ CRUD pour toutes les entités
│   │   └── activity.service.ts    ✅ Tracking d'activité
│   └── guards/
│       └── auth.guard.ts          ✅ authGuard + adminGuard
│
├── features/
│   ├── auth/
│   │   ├── login/                 ✅ Formulaire réactif + 3 attempts
│   │   └── register/              ✅ Inscription avec validation
│   ├── dashboard/                 📝 À implémenter
│   ├── browse/
│   │   ├── levels/                📝 Afficher Primaire/Collège/Lycée
│   │   ├── years/                 📝 Liste des années par niveau
│   │   └── subjects-list/         📝 Liste des matières par année
│   ├── lessons/
│   │   ├── lesson-list/           📝 Table + filtres + pagination
│   │   ├── lesson-detail/         📝 Détail avec vidéos/exercices
│   │   └── lesson-form/           📝 CRUD form
│   └── subjects/
│       ├── subject-detail/        📝 Détail + PDF viewer
│       └── subject-form/          📝 CRUD form
│
├── shared/
│   └── header/                    📝 Navbar avec navigation
│
└── assets/data/                   ✅ Fichiers JSON
    ├── users.json
    ├── class-years.json
    ├── subjects.json
    ├── lessons.json
    ├── video-sessions.json
    └── exercises.json
```

## 🗄️ Données disponibles

### Utilisateurs de test
```
Étudiant:  student@tunedu.tn / password123
Professeur: teacher@tunedu.tn / teacher123
Admin:      admin@tunedu.tn / admin123
```

### Curriculum
- **Primaire:** 6 années (1ère → 6ème primaire)
- **Collège:** 3 années (7ème → 9ème)
- **Lycée:** 4 années (1ère → 3ème secondaire + Bac)

### Matières (2ème secondaire)
- Mathématiques (4 leçons)
- Physique-Chimie (3 leçons)
- Français (2 leçons)
- SVT (2 leçons)
- Philosophie, Arabe, Histoire-Géo, Anglais, Informatique

## 🚀 Commandes

```bash
# Installation
npm install

# Développement
ng serve

# Build production
ng build

# Générer un composant
ng g c features/nom-du-composant --skip-tests
```

## 📝 Prochaines étapes d'implémentation

### 1. Configurer le routing (URGENT)
Fichier: `src/app/app.routes.ts`

```typescript
import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/auth/login', pathMatch: 'full' },
  
  // Auth routes
  { path: 'auth/login', loadComponent: () => import('./features/auth/login/login').then(m => m.Login) },
  { path: 'auth/register', loadComponent: () => import('./features/auth/register/register').then(m => m.Register) },
  
  // Protected routes
  { 
    path: 'dashboard', 
    loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard),
    canActivate: [authGuard]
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
    path: 'lessons/:slug',
    loadComponent: () => import('./features/lessons/lesson-detail/lesson-detail').then(m => m.LessonDetail),
    canActivate: [authGuard]
  },
  
  // Subjects
  {
    path: 'subjects/:slug',
    loadComponent: () => import('./features/subjects/subject-detail/subject-detail').then(m => m.SubjectDetail),
    canActivate: [authGuard]
  },
  
  { path: '**', redirectTo: '/auth/login' }
];
```

### 2. Implémenter le Header
Créer une navbar avec:
- Logo TunEdu
- Links: Dashboard, Explorer, Leçons
- User menu avec logout
- Afficher seulement si authentifié

### 3. Implémenter Dashboard
- Utiliser `ActivityService` pour récupérer les stats
- Afficher avec signals
- Cards pour chaque métrique
- Boutons d'action rapide

### 4. Implémenter Browse Module
- **Levels:** 3 cards cliquables (Primaire/Collège/Lycée)
- **Years:** Filtrer par level depuis route params
- **Subjects:** Filtrer par year depuis route params

### 5. Implémenter Lesson List
- Table avec @for
- Filtre par nom de leçon
- Recherche textuelle
- Pagination manuelle (10 par page)
- Tri par score (asc/desc)
- Click → navigate to detail

### 6. Implémenter Lesson Detail
- Récupérer ID depuis ActivatedRoute
- Afficher infos leçon
- Lister vidéos avec getVideoSessionsByLesson()
- Lister exercices avec getExercisesByLesson()
- Boutons vote (+1/-1)
- Section commentaires

### 7. Implémenter Lesson Form
- FormBuilder avec validation
- Mode création/édition (vérifier route params)
- Dropdown pour sélectionner subject
- Submit → redirect to list

### 8. Implémenter Subject Detail
- Afficher infos matière
- Embed PDF si manualPath existe
- Lister toutes les leçons de cette matière
- Breadcrumb complet

### 9. Implémenter Subject Form
- Reactive form
- Sélecteurs pour level + classYear
- Upload PDF (bonus)

### 10. Module Studio (Admin)
- Protected by adminGuard
- Forms pour ajouter Subject, Lesson, VideoSession, Exercise
- Tous avec validation complète

## 💡 Concepts Angular utilisés

### Signals
```typescript
currentUser = signal<User | null>(null);
isAuthenticated = computed(() => !!this.currentUser());
```

### inject()
```typescript
private authService = inject(AuthService);
private router = inject(Router);
```

### Directives modernes
```html
@if (condition) { ... }
@for (item of items(); track item.id) { ... }
@switch (value) { @case ('A') { ... } }
```

### Reactive Forms
```typescript
this.form = this.fb.group({
  title: ['', [Validators.required, Validators.minLength(3)]],
  summary: ['', Validators.required]
});
```

### Guards
```typescript
export const authGuard: CanActivateFn = () => {
  return inject(AuthService).isAuthenticated() || inject(Router).navigate(['/auth/login']);
};
```

## 🎨 Classes Tailwind disponibles

```css
btn-primary       /* Bouton primaire bleu */
btn-secondary     /* Bouton gris */
btn-danger        /* Bouton rouge */
card              /* Card avec ombre */
badge-green       /* Badge vert (Easy) */
badge-yellow      /* Badge jaune (Medium) */
badge-red         /* Badge rouge (Hard) */
```

## 📚 Services disponibles

### AuthService
- `login(credentials)` - Connexion avec 3 attempts tracking
- `register(data)` - Inscription
- `logout()` - Déconnexion
- `currentUser()` - Signal de l'utilisateur actuel
- `isAuthenticated()` - Computed signal
- `isAdmin()` - Computed signal

### DataService
- CRUD complet pour Subject, Lesson
- `getSubjects()`, `getLessons()`
- `getLessonsBySubject(id)`
- `getVideoSessionsByLesson(id)`
- `getExercisesByLesson(id)`
- `vote(lessonId, userId, value)`
- `addComment()`, `deleteComment()`

### ActivityService
- `trackLessonView(userId, lessonId)`
- `trackExerciseOpen(userId, exerciseId)`
- `addTimeSpent(userId, minutes)`
- `getTotalLessonsViewed(userId)`
- `formatTime(minutes)` - "2h 15m"

## ✨ Features Bonus

- [ ] Upload fichiers (PDF, exercices)
- [ ] Tests unitaires
- [ ] Lazy loading des routes
- [ ] Module Studio (admin)
- [ ] Système de votes
- [ ] Système de commentaires
- [ ] Breadcrumb navigation
- [ ] Déploiement (Netlify/Vercel)

## 🐛 Debugging

### Login ne fonctionne pas
- Vérifier que le routing est configuré
- Vérifier que AuthService est bien importé
- Console: voir les erreurs

### Données ne s'affichent pas
- Vérifier que les JSON sont dans `src/assets/data/`
- Vérifier que DataService utilise les bons imports
- Console: `dataService.getSubjects()`

### Guards bloquent l'accès
- Vérifier que l'utilisateur est connecté
- Console: `authService.isAuthenticated()`
- Vérifier le localStorage: `tunedu_token`

## 📄 Licence

Projet académique - IGL1 2025
