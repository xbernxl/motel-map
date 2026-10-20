import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonIcon,
  IonModal,
  IonToast,
  IonPopover,
  IonSpinner,
  AlertController,
  ToastController
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  menu,
  close,
  home,
  navigate,
  calendar,
  person,
  logOut,
  checkmark,
  location,
  star,
  time,
  checkmarkCircle,
  lockClosed,
  eye,
  eyeOff,
  alertCircle
} from 'ionicons/icons';
import { MotelCardComponent } from '../../components/motel-card/motel-card.component';
import { Motel } from '../../interface/motel.interface';
import { MotelService } from '../../services/motel.service';
import { AuthService, UserSession } from '../../services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonIcon,
    IonModal,
    IonToast,
    IonPopover,
    IonSpinner,
    MotelCardComponent
  ]
})
export class HomePage implements OnInit {
  menuAbierto = false;
  seccionActual = 'moteles';

  usuario: UserSession | null = null;
  moteles: Motel[] = [];
  motel: Motel | null = null;
  listaReservas: any[] = [];
  cargandoReservas = false;
  guardandoReserva = false;

  fecha = '';
  horaValor = '08:00';
  periodo = 'PM';

  modal = false;
  toast = false;
  mensaje = '';

  // Variables para cambio de contraseña en Perfil
  nuevaClave = '';
  confirmarClave = '';
  verNuevaClave = false;
  cambiandoClave = false;
  errorClavePerfil = '';
  exitoClavePerfil = '';

  private motelService = inject(MotelService);
  private authService = inject(AuthService);
  private http = inject(HttpClient);
  private alertCtrl = inject(AlertController);
  private toastCtrl = inject(ToastController);
  private cdr = inject(ChangeDetectorRef);

  constructor() {
    addIcons({
      menu,
      close,
      home,
      navigate,
      calendar,
      person,
      logOut,
      checkmark,
      location,
      star,
      time,
      checkmarkCircle,
      lockClosed,
      eye,
      eyeOff,
      alertCircle
    });
  }

  ngOnInit() {
    this.usuario = this.authService.getCurrentUser();
    this.moteles = this.motelService.getMoteles();
    this.cargarReservas();
  }

  async cargarReservas() {
    this.cargandoReservas = true;
    try {
      const usuarioId = this.usuario?.id || 1;
      const res = await firstValueFrom(
        this.http.get<{ success: boolean; data: any[] }>(`${environment.apiUrl}/reservas/${usuarioId}`)
      );
      if (res && res.data) {
        this.listaReservas = res.data;
      }
    } catch {
      this.listaReservas = [];
    }
    this.cargandoReservas = false;
    this.cdr.markForCheck();
  }

  toggleMenu() {
    this.menuAbierto = !this.menuAbierto;
  }

  cerrarMenu() {
    this.menuAbierto = false;
  }

  cambiarSeccion(seccion: string) {
    this.seccionActual = seccion;
    this.cerrarMenu();
    if (seccion === 'reservas') {
      this.cargarReservas();
    }
    this.cdr.markForCheck();
  }

  ver(m: Motel) {
    this.motel = m;
    this.fecha = new Date().toISOString().split('T')[0];
    this.horaValor = '08:00';
    this.periodo = 'PM';
    this.modal = true;
    this.cdr.markForCheck();
  }

  cerrarModal() {
    this.modal = false;
    this.cdr.markForCheck();
  }

  async confirmar() {
    if (!this.motel || this.guardandoReserva) return;

    const motelSeleccionado = this.motel;
    const horaFinal = this.horaValor.trim() ? `${this.horaValor.trim()} ${this.periodo}` : `08:00 ${this.periodo}`;
    const usuarioId = this.usuario?.id || 1;
    const fechaReserva = this.fecha;

    this.guardandoReserva = true;
    this.cdr.markForCheck();

    try {
      await firstValueFrom(
        this.http.post(`${environment.apiUrl}/reservas`, {
          motel_id: motelSeleccionado.id,
          usuario_id: usuarioId,
          fecha: fechaReserva,
          hora: horaFinal
        })
      );

      // 1. Cerrar modal de reserva
      this.modal = false;
      this.guardandoReserva = false;
      this.cdr.markForCheck();

      // 2. Actualizar lista de reservas
      this.cargarReservas();

      // 3. Mostrar alerta nativa de confirmación
      const alerta = await this.alertCtrl.create({
        header: '¡Reserva Confirmada!',
        subHeader: motelSeleccionado.nombre,
        message: `Tu reserva para el día ${fechaReserva} a las ${horaFinal} ha sido guardada exitosamente en la base de datos.`,
        backdropDismiss: false,
        buttons: [
          {
            text: 'Ver Mis Reservas',
            handler: () => {
              this.cambiarSeccion('reservas');
            }
          },
          {
            text: 'Aceptar',
            role: 'confirm'
          }
        ]
      });
      await alerta.present();

    } catch (error: any) {
      console.error('[CONFIRMAR RESERVA ERROR]', error);
      this.guardandoReserva = false;
      this.cdr.markForCheck();

      const alertaError = await this.alertCtrl.create({
        header: 'Error al Reservar',
        message: 'No se pudo guardar la reserva en la base de datos. Por favor verifica e intenta nuevamente.',
        buttons: ['Aceptar']
      });
      await alertaError.present();
    }
  }

  toggleVerNuevaClave() {
    this.verNuevaClave = !this.verNuevaClave;
  }

  limpiarErrorPerfil() {
    this.errorClavePerfil = '';
    this.exitoClavePerfil = '';
  }

  async actualizarContrasena() {
    this.errorClavePerfil = '';
    this.exitoClavePerfil = '';

    const pass = this.nuevaClave.trim();
    const conf = this.confirmarClave.trim();

    if (!pass) {
      this.errorClavePerfil = 'Por favor ingresa la nueva contraseña.';
      this.cdr.markForCheck();
      return;
    }
    if (pass.length < 4) {
      this.errorClavePerfil = 'La contraseña debe tener al menos 4 caracteres.';
      this.cdr.markForCheck();
      return;
    }
    if (pass !== conf) {
      this.errorClavePerfil = 'Las contraseñas no coinciden.';
      this.cdr.markForCheck();
      return;
    }

    const userId = this.usuario?.id;
    if (!userId) {
      this.errorClavePerfil = 'No se encontró la sesión del usuario.';
      this.cdr.markForCheck();
      return;
    }

    this.cambiandoClave = true;
    this.cdr.markForCheck();

    try {
      const res = await this.authService.changePassword(userId, pass);
      this.cambiandoClave = false;

      if (res.success) {
        this.nuevaClave = '';
        this.confirmarClave = '';
        this.exitoClavePerfil = res.message;
        this.cdr.markForCheck();

        const alerta = await this.alertCtrl.create({
          header: '¡Contraseña Actualizada!',
          message: 'Tu contraseña ha sido guardada exitosamente en la base de datos.',
          buttons: ['Aceptar']
        });
        await alerta.present();
      } else {
        this.errorClavePerfil = res.message;
        this.cdr.markForCheck();
      }
    } catch {
      this.cambiandoClave = false;
      this.errorClavePerfil = 'Error de conexión al actualizar la contraseña.';
      this.cdr.markForCheck();
    }
  }

  salir() {
    this.authService.logout();
  }
}
