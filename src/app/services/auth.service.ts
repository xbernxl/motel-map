import { Injectable } from '@angular/core';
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

  constructor(private router: Router) {}

  login(username: string, password: string): { success: boolean; message?: string } {
    const trimmedUser = username.trim();
    const trimmedPass = password.trim();

    if (!trimmedUser || !trimmedPass) {
      return { success: false, message: 'Por favor ingresa usuario y contraseña.' };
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

    return { 
      success: false, 
      message: 'Usuario o contraseña incorrectos. Revisa los datos e intenta nuevamente.' 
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
