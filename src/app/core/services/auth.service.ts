import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { User, LoginCredentials, RegisterData } from '../models/user.model';
import usersData from '../../../assets/data/users.json';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private router = inject(Router);
  
  currentUser = signal<User | null>(null);
  isAuthenticated = computed(() => !!this.currentUser());
  isAdmin = computed(() => {
    const user = this.currentUser();
    return user?.role === 'ADMIN';
  });

  private loginAttempts = signal<number>(0);
  isAccountLocked = computed(() => this.loginAttempts() >= 3);

  constructor() {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const token = localStorage.getItem('tunedu_token');
    const userStr = localStorage.getItem('tunedu_user');
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        this.currentUser.set(user);
      } catch (e) {
        this.logout();
      }
    }
  }

  login(credentials: LoginCredentials): { success: boolean; message?: string } {
    if (this.isAccountLocked()) {
      return {
        success: false,
        message: 'Compte bloqué temporairement. Réessayez plus tard.'
      };
    }

    // Get all users (from JSON and localStorage)
    const allUsers = this.getAllUsers();
    const user = allUsers.find(
      u => u.email === credentials.email && (u as any).password === credentials.password
    );

    if (user) {
      // Successful login
      this.loginAttempts.set(0);
      const token = this.generateToken(user);
      
      localStorage.setItem('tunedu_token', token);
      localStorage.setItem('tunedu_user', JSON.stringify(user));
      
      this.currentUser.set(user);
      
      return { success: true };
    } else {
      // Failed login
      this.loginAttempts.update(count => count + 1);
      
      if (this.loginAttempts() >= 3) {
        return {
          success: false,
          message: 'Compte bloqué temporairement. Réessayez plus tard.'
        };
      }
      
      return {
        success: false,
        message: 'Email ou mot de passe incorrect'
      };
    }
  }

  private getAllUsers(): any[] {
    // Get users from JSON
    const jsonUsers: User[] = usersData as User[];
    
    // Get registered users from localStorage
    const registeredUsersStr = localStorage.getItem('tunedu_registered_users');
    const registeredUsers = registeredUsersStr ? JSON.parse(registeredUsersStr) : [];
    
    // Combine both
    return [...jsonUsers, ...registeredUsers];
  }

  register(data: RegisterData): { success: boolean; message?: string } {
    // Get all users to check for duplicates
    const allUsers = this.getAllUsers();
    
    // Check if email already exists
    if (allUsers.find(u => u.email === data.email)) {
      return {
        success: false,
        message: 'Cet email est déjà utilisé'
      };
    }

    // Validate password confirmation
    if (data.password !== data.confirmPassword) {
      return {
        success: false,
        message: 'Les mots de passe ne correspondent pas'
      };
    }

    // Create new user with password stored
    const newUser: any = {
      id: allUsers.length + 1,
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      password: data.password, // Store password for login
      role: 'STUDENT',
      classYearId: data.classYearId,
      dateJoined: new Date().toISOString().split('T')[0],
      avatarUrl: `https://ui-avatars.com/api/?name=${data.firstName}+${data.lastName}`
    };

    // Get existing registered users from localStorage
    const registeredUsersStr = localStorage.getItem('tunedu_registered_users');
    const registeredUsers = registeredUsersStr ? JSON.parse(registeredUsersStr) : [];
    
    // Add new user to registered users
    registeredUsers.push(newUser);
    
    // Save back to localStorage
    localStorage.setItem('tunedu_registered_users', JSON.stringify(registeredUsers));
    
    console.log('New user registered:', newUser);

    return {
      success: true,
      message: 'Inscription réussie! Vous pouvez maintenant vous connecter.'
    };
  }

  logout(): void {
    localStorage.removeItem('tunedu_token');
    localStorage.removeItem('tunedu_user');
    this.currentUser.set(null);
    this.loginAttempts.set(0);
    this.router.navigate(['/auth/login']);
  }

  updateProfile(updates: Partial<User>): void {
    const user = this.currentUser();
    if (user) {
      const updatedUser = { ...user, ...updates };
      this.currentUser.set(updatedUser);
      localStorage.setItem('tunedu_user', JSON.stringify(updatedUser));
    }
  }

  resetLoginAttempts(): void {
    this.loginAttempts.set(0);
  }

  private generateToken(user: User): string {
    // Simulate JWT token
    return btoa(JSON.stringify({ id: user.id, email: user.email, timestamp: Date.now() }));
  }

  // User management methods (admin only)
  getAllUsersForManagement(): any[] {
    return this.getAllUsers();
  }

  getRegisteredUsers(): any[] {
    const registeredUsersStr = localStorage.getItem('tunedu_registered_users');
    return registeredUsersStr ? JSON.parse(registeredUsersStr) : [];
  }

  updateUser(userId: number, updates: Partial<User>): boolean {
    const registeredUsers = this.getRegisteredUsers();
    const userIndex = registeredUsers.findIndex(u => u.id === userId);
    
    if (userIndex !== -1) {
      registeredUsers[userIndex] = { ...registeredUsers[userIndex], ...updates };
      localStorage.setItem('tunedu_registered_users', JSON.stringify(registeredUsers));
      
      // Update current user if it's the same user
      if (this.currentUser()?.id === userId) {
        this.currentUser.set(registeredUsers[userIndex]);
        localStorage.setItem('tunedu_user', JSON.stringify(registeredUsers[userIndex]));
      }
      
      return true;
    }
    
    return false;
  }

  deleteUser(userId: number): boolean {
    const registeredUsers = this.getRegisteredUsers();
    const filteredUsers = registeredUsers.filter(u => u.id !== userId);
    
    if (filteredUsers.length < registeredUsers.length) {
      localStorage.setItem('tunedu_registered_users', JSON.stringify(filteredUsers));
      
      // Logout if deleting current user
      if (this.currentUser()?.id === userId) {
        this.logout();
      }
      
      return true;
    }
    
    return false;
  }
}
