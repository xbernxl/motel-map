import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonSpinner,
  IonIcon
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  personOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  logInOutline,
  alertCircleOutline,
  checkmarkCircleOutline,
  sparklesOutline,
  shieldCheckmarkOutline,
  bedOutline
} from 'ionicons/icons';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonSpinner,
    IonIcon
  ]
})
export class LoginPage implements OnInit {
  usuario: string = '';
  clave: string = '';
  recordarme: boolean = true;
  mostrarClave: boolean = false;
  cargando: boolean = false;
  errorMensaje: string = '';
  exitoMensaje: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {
    addIcons({
      personOutline,
      lockClosedOutline,
      eyeOutline,
      eyeOffOutline,
      logInOutline,
      alertCircleOutline,
      checkmarkCircleOutline,
      sparklesOutline,
      shieldCheckmarkOutline,
      bedOutline
    });
  }

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/home']);
    }
  }

  alternarVerClave(): void {
    this.mostrarClave = !this.mostrarClave;
  }

  autollenarDemo(): void {
    this.usuario = 'admin';
    this.clave = '123456';
    this.errorMensaje = '';
  }

  iniciarSesion(): void {
    this.errorMensaje = '';
    this.exitoMensaje = '';

    if (!this.usuario.trim() || !this.clave.trim()) {
      this.errorMensaje = 'Por favor ingresa tu usuario y contraseña.';
      return;
    }

    this.cargando = true;

    // Pequeño retardo para dar sensación táctil y natural de autenticación segura
    setTimeout(() => {
      const res = this.authService.login(this.usuario, this.clave);

      if (res.success) {
        this.exitoMensaje = '¡Acceso concedido! Redirigiendo al panel...';
        setTimeout(() => {
          this.cargando = false;
          this.router.navigate(['/home']);
        }, 650);
      } else {
        this.cargando = false;
        this.errorMensaje = res.message || 'Usuario o contraseña incorrectos.';
      }
    }, 700);
  }
}
