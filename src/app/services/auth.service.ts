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
  private router = inject(Router);

  login(username: string, password: string): { success: boolean; message?: string; field?: 'user' | 'password' | 'both' } {
    const trimmedUser = username.trim();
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

    if (trimmedUser !== 'admin' && trimmedPass !== '123456') {
      return { 
        success: false, 
        message: 'Usuario y contraseña incorrectos.', 
        field: 'both' 
      };
    }

    if (trimmedUser !== 'admin') {
      return { 
        success: false, 
        message: 'Usuario incorrecto.', 
        field: 'user' 
      };
    }

    return { 
      success: false, 
      message: 'Contraseña incorrecta.', 
      field: 'password' 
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
