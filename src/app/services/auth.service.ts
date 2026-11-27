import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UserSession {
  id?: number;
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
  private readonly TOKEN_KEY = 'motel_map_token';
  private router = inject(Router);
  private http = inject(HttpClient);

  async register(name: string, username: string, password: string): Promise<{ success: boolean; message: string; field?: 'name' | 'user' | 'password' }> {
    const trimmedName = name.trim();
    const trimmedUser = username.trim().toLowerCase();
    const trimmedPass = password.trim();

    try {
      const res = await firstValueFrom(
        this.http.post<{ success: boolean; message: string; field?: 'name' | 'user' | 'password' }>(
          `${environment.apiUrl}/auth/register`,
          { name: trimmedName, username: trimmedUser, password: trimmedPass }
        )
      );
      return res;
    } catch (err: any) {
      if (err.error && err.error.message) {
        return {
          success: false,
          message: err.error.message,
          field: err.error.field
        };
      }
      return {
        success: false,
        message: 'No se pudo conectar con el servidor de base de datos.'
      };
    }
  }

  async login(username: string, password: string): Promise<{ success: boolean; message?: string; field?: 'user' | 'password' | 'both' }> {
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

    try {
      const res = await firstValueFrom(
        this.http.post<{ success: boolean; message?: string; token?: string; user?: UserSession; field?: 'user' | 'password' | 'both' }>(
          `${environment.apiUrl}/auth/login`,
          { username: trimmedUser, password: trimmedPass }
        )
      );

      if (res.success && res.user && res.token) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(res.user));
        localStorage.setItem(this.TOKEN_KEY, res.token);
        return { success: true };
      }

      return {
        success: false,
        message: res.message || 'Error al iniciar sesión.',
        field: res.field
      };
    } catch (err: any) {
      if (err.error && err.error.message) {
        return {
          success: false,
          message: err.error.message,
          field: err.error.field
        };
      }
      return {
        success: false,
        message: 'No se pudo conectar con el servidor de base de datos.'
      };
    }
  }

  async changePassword(userId: number, newPassword: string): Promise<{ success: boolean; message: string }> {
    try {
      const res = await firstValueFrom(
        this.http.post<{ success: boolean; message: string }>(
          `${environment.apiUrl}/auth/change-password`,
          { userId, newPassword: newPassword.trim() }
        )
      );
      return res;
    } catch (err: any) {
      if (err.error && err.error.message) {
        return {
          success: false,
          message: err.error.message
        };
      }
      return {
        success: false,
        message: 'No se pudo actualizar la contraseña. Revisa tu conexión.'
      };
    }
  }

  logout(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem(this.TOKEN_KEY);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.STORAGE_KEY) && !!localStorage.getItem(this.TOKEN_KEY);
  }

  isAdmin(): boolean {
    return this.getCurrentUser()?.role === 'admin';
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
