import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonContent, IonSpinner, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  person,
  lockClosed,
  eye,
  eyeOff,
  logIn,
  alertCircle,
  bed
} from 'ionicons/icons';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonContent, IonSpinner, IonIcon]
})
export class LoginPage implements OnInit {
  usuario = '';
  clave = '';
  recordarme = false;
  verClave = false;
  cargando = false;
  huboError = false;
  errorUsuario = '';
  errorClave = '';

  private readonly STORAGE_KEY = 'motel_user';
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  constructor() {
    addIcons({ person, lockClosed, eye, eyeOff, logIn, alertCircle, bed });
  }

  ngOnInit() {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/home']);
      return;
    }

    const guardado = localStorage.getItem(this.STORAGE_KEY);
    if (guardado) {
      this.usuario = guardado;
      this.recordarme = true;
    }
  }

  verPass() {
    this.verClave = !this.verClave;
  }

  limpiar(campo?: string) {
    if (campo === 'user') this.errorUsuario = '';
    else if (campo === 'pass') this.errorClave = '';
    else {
      this.errorUsuario = '';
      this.errorClave = '';
    }
    if (!this.errorUsuario && !this.errorClave) {
      this.huboError = false;
    }
    this.cdr.markForCheck();
  }

  ingresar() {
    this.errorUsuario = '';
    this.errorClave = '';
    this.huboError = false;

    const u = this.usuario.trim();
    const p = this.clave.trim();

    if (!u || !p) {
      this.huboError = true;
      if (!u) this.errorUsuario = 'Ingresa tu usuario.';
      if (!p) this.errorClave = 'Ingresa tu contraseña.';
      this.cdr.markForCheck();
      return;
    }

    this.cargando = true;
    this.cdr.markForCheck();

    setTimeout(() => {
      const res = this.authService.login(u, p);

      if (res.success) {
        if (this.recordarme) {
          localStorage.setItem(this.STORAGE_KEY, u);
        } else {
          localStorage.removeItem(this.STORAGE_KEY);
        }
        this.cargando = false;
        this.router.navigate(['/home']);
      } else {
        this.cargando = false;
        this.huboError = true;

        if (res.field === 'user') {
          this.errorUsuario = res.message || 'Usuario incorrecto.';
        } else if (res.field === 'password') {
          this.errorClave = res.message || 'Contraseña incorrecta.';
        } else {
          this.errorUsuario = 'Usuario incorrecto.';
          this.errorClave = 'Contraseña incorrecta.';
        }

        this.cdr.markForCheck();
      }
    }, 350);
  }
}
