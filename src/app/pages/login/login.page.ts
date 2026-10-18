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
  bed,
  personAdd,
  checkmarkCircle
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
  modo: 'login' | 'registro' = 'login';

  usuario = '';
  clave = '';
  recordarme = false;
  verClave = false;
  errorUsuario = '';
  errorClave = '';

  regNombre = '';
  regUsuario = '';
  regClave = '';
  regConfirmarClave = '';
  regVerClave = false;
  errorRegNombre = '';
  errorRegUsuario = '';
  errorRegClave = '';
  errorRegConfirmar = '';

  cargando = false;
  huboError = false;
  mensajeExito = '';

  private readonly STORAGE_KEY = 'motel_user';
  private authService = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  constructor() {
    addIcons({
      person,
      lockClosed,
      eye,
      eyeOff,
      logIn,
      alertCircle,
      bed,
      personAdd,
      checkmarkCircle
    });
  }

  ngOnInit() {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/home']);
      return;
    }

    if (this.router.url.includes('registro')) {
      this.modo = 'registro';
    }

    const guardado = localStorage.getItem(this.STORAGE_KEY);
    if (guardado) {
      this.usuario = guardado;
      this.recordarme = true;
    }
  }

  cambiarModo(nuevoModo: 'login' | 'registro') {
    this.modo = nuevoModo;
    this.huboError = false;
    this.mensajeExito = '';
    this.limpiarErrores();
    try {
      window.history.replaceState(null, '', nuevoModo === 'registro' ? '/registro' : '/login');
    } catch {
    }
    this.cdr.markForCheck();
  }

  verPass() {
    this.verClave = !this.verClave;
  }

  verPassReg() {
    this.regVerClave = !this.regVerClave;
  }

  limpiarErrores() {
    this.errorUsuario = '';
    this.errorClave = '';
    this.errorRegNombre = '';
    this.errorRegUsuario = '';
    this.errorRegClave = '';
    this.errorRegConfirmar = '';
    this.huboError = false;
  }

  limpiar(campo?: string) {
    if (campo === 'user') this.errorUsuario = '';
    else if (campo === 'pass') this.errorClave = '';
    else if (campo === 'regNombre') this.errorRegNombre = '';
    else if (campo === 'regUser') this.errorRegUsuario = '';
    else if (campo === 'regPass') this.errorRegClave = '';
    else if (campo === 'regConfirm') this.errorRegConfirmar = '';
    else {
      this.limpiarErrores();
    }
    this.huboError = false;
    this.cdr.markForCheck();
  }

  async ingresar() {
    this.limpiarErrores();
    this.mensajeExito = '';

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

    try {
      const res = await this.authService.login(u, p);
      this.cargando = false;

      if (res.success) {
        if (this.recordarme) {
          localStorage.setItem(this.STORAGE_KEY, u);
        } else {
          localStorage.removeItem(this.STORAGE_KEY);
        }
        this.router.navigate(['/home']);
      } else {
        this.huboError = true;

        if (res.field === 'user') {
          this.errorUsuario = res.message || 'Usuario incorrecto.';
        } else if (res.field === 'password') {
          this.errorClave = res.message || 'Contraseña incorrecta.';
        } else {
          this.errorUsuario = res.message || 'Usuario incorrecto.';
          this.errorClave = res.message ? '' : 'Contraseña incorrecta.';
        }
      }
    } catch {
      this.cargando = false;
      this.huboError = true;
      this.errorUsuario = 'Error al comunicarse con el servidor.';
    }

    this.cdr.markForCheck();
  }

  async registrarse() {
    this.limpiarErrores();
    this.mensajeExito = '';

    const nombre = this.regNombre.trim();
    const usuario = this.regUsuario.trim();
    const clave = this.regClave.trim();
    const confirmar = this.regConfirmarClave.trim();

    let fallas = false;

    if (!nombre) {
      this.errorRegNombre = 'Ingresa tu nombre completo.';
      fallas = true;
    }
    if (!usuario) {
      this.errorRegUsuario = 'Ingresa un nombre de usuario.';
      fallas = true;
    } else if (usuario.length < 3) {
      this.errorRegUsuario = 'El usuario debe tener al menos 3 caracteres.';
      fallas = true;
    }

    if (!clave) {
      this.errorRegClave = 'Ingresa una contraseña.';
      fallas = true;
    } else if (clave.length < 6) {
      this.errorRegClave = 'La contraseña debe tener al menos 6 caracteres.';
      fallas = true;
    }

    if (!confirmar) {
      this.errorRegConfirmar = 'Confirma tu contraseña.';
      fallas = true;
    } else if (clave && confirmar && clave !== confirmar) {
      this.errorRegConfirmar = 'Las contraseñas no coinciden.';
      fallas = true;
    }

    if (fallas) {
      this.huboError = true;
      this.cdr.markForCheck();
      return;
    }

    this.cargando = true;
    this.cdr.markForCheck();

    try {
      const res = await this.authService.register(nombre, usuario, clave);
      this.cargando = false;

      if (res.success) {
        this.mensajeExito = res.message;
        this.usuario = usuario;
        this.clave = '';
        this.regNombre = '';
        this.regUsuario = '';
        this.regClave = '';
        this.regConfirmarClave = '';
        this.cambiarModo('login');
      } else {
        this.huboError = true;
        if (res.field === 'name') this.errorRegNombre = res.message;
        else if (res.field === 'user') this.errorRegUsuario = res.message;
        else if (res.field === 'password') this.errorRegClave = res.message;
        else this.errorRegUsuario = res.message;
      }
    } catch {
      this.cargando = false;
      this.huboError = true;
      this.errorRegUsuario = 'Error al comunicarse con el servidor.';
    }

    this.cdr.markForCheck();
  }
}
