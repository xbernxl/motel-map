import { Component, OnInit, inject } from '@angular/core';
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
  IonPopover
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
  time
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

  fecha = '';
  horaValor = '08:00';
  periodo = 'PM';

  modal = false;
  toast = false;
  mensaje = '';

  private motelService = inject(MotelService);
  private authService = inject(AuthService);
  private http = inject(HttpClient);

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
      time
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
  }

  ver(m: Motel) {
    this.motel = m;
    this.fecha = new Date().toISOString().split('T')[0];
    this.horaValor = '08:00';
    this.periodo = 'PM';
    this.modal = true;
  }

  cerrarModal() {
    this.modal = false;
  }

  async confirmar() {
    if (!this.motel) return;

    const horaFinal = this.horaValor.trim() ? `${this.horaValor.trim()} ${this.periodo}` : `08:00 ${this.periodo}`;
    const usuarioId = this.usuario?.id || 1;

    try {
      await firstValueFrom(
        this.http.post(`${environment.apiUrl}/reservas`, {
          motel_id: this.motel.id,
          usuario_id: usuarioId,
          fecha: this.fecha,
          hora: horaFinal
        })
      );
      this.mensaje = `¡Reserva guardada con éxito en ${this.motel.nombre}!`;
      this.toast = true;
      this.modal = false;
      this.cargarReservas();
    } catch {
      this.mensaje = `Error al guardar la reserva en la base de datos.`;
      this.toast = true;
    }
  }

  salir() {
    this.authService.logout();
  }
}
