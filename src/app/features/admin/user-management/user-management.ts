import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { DataService } from '../../../core/services/data.service';

interface UserWithYear {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'STUDENT' | 'ADMIN';
  classYearId?: number;
  dateJoined: string;
  avatarUrl?: string;
  password?: string;
  isFromJson: boolean;
}

@Component({
  selector: 'app-user-management',
  imports: [CommonModule, FormsModule],
  templateUrl: './user-management.html',
  styleUrl: './user-management.css',
})
export class UserManagement {
  private authService = inject(AuthService);
  private dataService = inject(DataService);

  allUsers = signal<UserWithYear[]>([]);
  editingUser = signal<UserWithYear | null>(null);
  searchTerm = signal('');
  roleFilter = signal<string>('ALL');

  classYears = this.dataService.classYears;

  filteredUsers = computed(() => {
    let users = this.allUsers();
    const search = this.searchTerm().toLowerCase();
    const role = this.roleFilter();

    if (search) {
      users = users.filter(u => 
        u.firstName.toLowerCase().includes(search) ||
        u.lastName.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search)
      );
    }

    if (role !== 'ALL') {
      users = users.filter(u => u.role === role);
    }

    return users;
  });

  studentsCount = computed(() => this.allUsers().filter(u => u.role === 'STUDENT').length);
  adminsCount = computed(() => this.allUsers().filter(u => u.role === 'ADMIN').length);

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    const jsonUsers = this.authService.getAllUsersForManagement();
    const registeredUsers = this.authService.getRegisteredUsers();
    const registeredIds = registeredUsers.map((u: any) => u.id);

    // Mark JSON users as non-editable
    const allUsers = jsonUsers.map(u => ({
      ...u,
      isFromJson: !registeredIds.includes(u.id)
    }));

    this.allUsers.set(allUsers);
  }

  getClassYearName(classYearId?: number): string {
    if (!classYearId) return 'N/A';
    const year = this.classYears().find(y => y.id === classYearId);
    return year ? year.name : 'N/A';
  }

  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'ADMIN': return 'bg-red-100 text-red-700';
      case 'STUDENT': return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  }

  editUser(user: UserWithYear): void {
    if (user.isFromJson) {
      alert('Les utilisateurs prédéfinis ne peuvent pas être modifiés.');
      return;
    }
    this.editingUser.set({ ...user });
  }

  saveUser(): void {
    const user = this.editingUser();
    if (user && !user.isFromJson) {
      const success = this.authService.updateUser(user.id, user);
      if (success) {
        this.loadUsers();
        this.editingUser.set(null);
        alert('Utilisateur modifié avec succès!');
      }
    }
  }

  cancelEdit(): void {
    this.editingUser.set(null);
  }

  deleteUser(user: UserWithYear): void {
    if (user.isFromJson) {
      alert('Les utilisateurs prédéfinis ne peuvent pas être supprimés.');
      return;
    }

    if (confirm(`Êtes-vous sûr de vouloir supprimer ${user.firstName} ${user.lastName}?`)) {
      const success = this.authService.deleteUser(user.id);
      if (success) {
        this.loadUsers();
        alert('Utilisateur supprimé avec succès!');
      }
    }
  }
}
