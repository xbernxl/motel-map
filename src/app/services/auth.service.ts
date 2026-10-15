import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

export interface UserSession {
  username: string;
  name: string;
  role: string;
  loginTime: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_KEY = 'motel_map_session';
  private readonly USERS_KEY = 'motel_registered_users';
  private router = inject(Router);

  private getRegisteredUsers(): Array<{ username: string; password: string; name: string; role: string; createdAt: string }> {
    const data = localStorage.getItem(this.USERS_KEY);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  }

  register(name: string, username: string, password: string): { success: boolean; message: string; field?: 'name' | 'user' | 'password' } {
    const trimmedName = name.trim();
    const trimmedUser = username.trim().toLowerCase();
    const trimmedPass = password.trim();

    if (!trimmedName) {
      return { success: false, message: 'Por favor ingresa tu nombre completo.', field: 'name' };
    }
    if (!trimmedUser) {
      return { success: false, message: 'Por favor ingresa un nombre de usuario.', field: 'user' };
    }
    if (trimmedUser.length < 3) {
      return { success: false, message: 'El usuario debe tener al menos 3 caracteres.', field: 'user' };
    }
    if (!trimmedPass) {
      return { success: false, message: 'Por favor ingresa una contraseña.', field: 'password' };
    }
    if (trimmedPass.length < 6) {
      return { success: false, message: 'La contraseña debe tener al menos 6 caracteres.', field: 'password' };
    }

    if (trimmedUser === 'admin') {
      return { success: false, message: 'El usuario "admin" ya está reservado.', field: 'user' };
    }

    const users = this.getRegisteredUsers();
    const exists = users.some(u => u.username.toLowerCase() === trimmedUser);
    if (exists) {
      return { success: false, message: 'Este nombre de usuario ya está registrado.', field: 'user' };
    }

    users.push({
      name: trimmedName,
      username: trimmedUser,
      password: trimmedPass,
      role: 'cliente',
      createdAt: new Date().toISOString()
    });

    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    return { success: true, message: '¡Cuenta creada con éxito! Ahora puedes iniciar sesión.' };
  }

  login(username: string, password: string): { success: boolean; message?: string; field?: 'user' | 'password' | 'both' } {
    const trimmedUser = username.trim().toLowerCase();
    const trimmedPass = password.trim();

    if (!trimmedUser && !trimmedPass) {
      return { success: false, message: 'Por favor ingresa usuario y contraseña.', field: 'both' };
    }
    if (!trimmedUser) {
      return { success: false, message: 'Por favor ingresa tu usuario.', field: 'user' };
    }
    if (!trimmedPass) {
      return { success: false, message: 'Por favor ingresa tu contraseña.', field: 'password' };
    }

    if (trimmedUser === 'admin' && trimmedPass === '123456') {
      const session: UserSession = {
        username: 'admin',
        name: 'Administrador',
        role: 'Super Admin',
        loginTime: new Date().toISOString()
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(session));
      return { success: true };
    }

    const users = this.getRegisteredUsers();
    const found = users.find(u => u.username.toLowerCase() === trimmedUser);

    if (found) {
      if (found.password === trimmedPass) {
        const session: UserSession = {
          username: found.username,
          name: found.name,
          role: found.role,
          loginTime: new Date().toISOString()
        };
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(session));
        return { success: true };
      } else {
        return { success: false, message: 'Contraseña incorrecta.', field: 'password' };
      }
    }

    if (trimmedUser === 'admin') {
      return { success: false, message: 'Contraseña incorrecta.', field: 'password' };
    }

    return { 
      success: false, 
      message: 'El usuario no está registrado.', 
      field: 'user' 
    };
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.STORAGE_KEY);
  }

  getCurrentUser(): UserSession | null {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (!data) return null;
    try {
      return JSON.parse(data) as UserSession;
    } catch {
      return null;
    }
  }
}
