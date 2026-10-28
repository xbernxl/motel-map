import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonIcon, IonModal, IonToast, IonPopover, IonSpinner, AlertController} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { menu, close, home, navigate, calendar, person, logOut, checkmark, location, star, time, checkmarkCircle, lockClosed, eye, eyeOff, alertCircle } from 'ionicons/icons';
import { MotelCardComponent } from '../../components/motel-card/motel-card.component';
import { Motel } from '../../interface/motel.interface';
import { Reserva } from '../../interface/reserva.interface';
import { MotelService } from '../../services/motel.service';
import { AuthService, UserSession } from '../../services/auth.service';
import { environment } from '../../../environments/environment';
import * as L from 'leaflet';

const defaultMarkerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = defaultMarkerIcon;

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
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
  listaReservas: Reserva[] = [];
  cargandoReservas = false;
  private mapaOsm: L.Map | null = null;
  guardandoReserva = false;

  modal = false;
  toast = false;
  mensaje = '';

  verNuevaClave = false;
  cambiandoClave = false;
  errorClavePerfil = '';
  exitoClavePerfil = '';

  private motelService = inject(MotelService);
  private authService = inject(AuthService);
  private http = inject(HttpClient);
  private alertCtrl = inject(AlertController);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);

  reservaForm: FormGroup = this.fb.group({
    fecha: ['', [Validators.required]],
    hora: ['08:00', [Validators.required]],
    periodo: ['PM', [Validators.required]]
  });

  cambioClaveForm: FormGroup = this.fb.group({
    nuevaClave: ['', [Validators.required, Validators.minLength(4)]],
    confirmarClave: ['', [Validators.required]]
  }, {
    validators: (control: AbstractControl): ValidationErrors | null => {
      const p1 = control.get('nuevaClave')?.value;
      const p2 = control.get('confirmarClave')?.value;
      if (p1 && p2 && p1 !== p2) {
        return { passwordsMismatch: true };
      }
      return null;
    }
  });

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
        this.http.get<{ success: boolean; data: Reserva[] }>(`${environment.apiUrl}/reservas/${usuarioId}`)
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
    } else if (seccion === 'cerca') {
      setTimeout(() => this.iniciarMapaCerca(), 150);
    }
    this.cdr.markForCheck();
  }

  iniciarMapaCerca() {
    this.mapaOsm?.remove();
    const container = document.getElementById('mapa-osm');
    if (!container) return;

    this.mapaOsm = L.map('mapa-osm').setView([4.662, -74.058], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(this.mapaOsm);

    this.moteles.forEach(m => {
      if (m.lat && m.lon) {
        L.marker([m.lat, m.lon])
          .addTo(this.mapaOsm!)
          .bindPopup(`<b>${m.nombre}</b><br>${m.precio}`)
          .on('click', () => this.ver(m));
      }
    });

    navigator.geolocation?.getCurrentPosition(pos => {
      this.mapaOsm?.setView([pos.coords.latitude, pos.coords.longitude], 14);
    });

    setTimeout(() => this.mapaOsm?.invalidateSize(), 200);
  }

  ver(m: Motel) {
    this.motel = m;
    this.reservaForm.patchValue({
      fecha: new Date().toISOString().split('T')[0],
      hora: '08:00',
      periodo: 'PM'
    });
    this.modal = true;
    this.cdr.markForCheck();
  }

  cerrarModal() {
    this.modal = false;
    this.cdr.markForCheck();
  }

  async confirmar() {
    if (!this.motel || this.guardandoReserva) return;

    if (this.reservaForm.invalid) {
      this.reservaForm.markAllAsTouched();
      return;
    }

    const { fecha, hora, periodo } = this.reservaForm.getRawValue();
    const motelSeleccionado = this.motel;
    const horaTexto = (hora || '08:00').trim();
    const horaFinal = `${horaTexto} ${periodo || 'PM'}`;
    const usuarioId = this.usuario?.id || 1;
    const fechaReserva = fecha;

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

      this.modal = false;
      this.guardandoReserva = false;
      this.cdr.markForCheck();

      this.cargarReservas();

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

    const passCtrl = this.cambioClaveForm.get('nuevaClave');
    const confCtrl = this.cambioClaveForm.get('confirmarClave');

    const pass = (passCtrl?.value || '').trim();
    const conf = (confCtrl?.value || '').trim();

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
        this.cambioClaveForm.reset();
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
