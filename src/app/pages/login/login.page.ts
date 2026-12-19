import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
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
import { ThemePickerComponent } from '../../components/theme-picker/theme-picker.component';
import { environment } from '../../../environments/environment';

function passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
  const clave = control.get('clave')?.value;
  const confirmar = control.get('confirmarClave')?.value;
  if (clave && confirmar && clave !== confirmar) {
    return { passwordsMismatch: true };
  }
  return null;
}

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, IonContent, IonSpinner, IonIcon, ThemePickerComponent]
})
export class LoginPage implements OnInit {
  appVersion = environment.appVersion;
  modo: 'login' | 'registro' = 'login';

  verClave = false;
  regVerClave = false;

  errorUsuario = '';
  errorClave = '';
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
  private fb = inject(FormBuilder);

  loginForm: FormGroup = this.fb.group({
    usuario: ['', [Validators.required]],
    clave: ['', [Validators.required]],
    recordarme: [false]
  });

  registroForm: FormGroup = this.fb.group({
    nombre: ['', [Validators.required]],
    usuario: ['', [Validators.required, Validators.minLength(3)]],
    clave: ['', [Validators.required, Validators.minLength(6)]],
    confirmarClave: ['', [Validators.required]]
  }, { validators: passwordsMatchValidator });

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
      this.loginForm.patchValue({
        usuario: guardado,
        recordarme: true
      });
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

    const userCtrl = this.loginForm.get('usuario');
    const passCtrl = this.loginForm.get('clave');

    const u = (userCtrl?.value || '').trim();
    const p = (passCtrl?.value || '').trim();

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
        const recordarme = this.loginForm.get('recordarme')?.value;
        if (recordarme) {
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

    const nombreCtrl = this.registroForm.get('nombre');
    const userCtrl = this.registroForm.get('usuario');
    const passCtrl = this.registroForm.get('clave');
    const confCtrl = this.registroForm.get('confirmarClave');

    const nombre = (nombreCtrl?.value || '').trim();
    const usuario = (userCtrl?.value || '').trim();
    const clave = (passCtrl?.value || '').trim();
    const confirmar = (confCtrl?.value || '').trim();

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
      this.registroForm.markAllAsTouched();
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
        this.loginForm.patchValue({ usuario, clave: '' });
        this.registroForm.reset();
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
