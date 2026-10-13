import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonModal,
  IonButtons,
  IonButton,
  IonDatetime,
  IonIcon,
  IonToast
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeOutline, checkmarkCircleOutline, calendarOutline, locationOutline, eyeOutline, logOutOutline, personCircleOutline } from 'ionicons/icons';
import { MotelCardComponent } from '../../components/motel-card/motel-card.component';
import { Motel } from '../../interface/motel.interface';
import { MotelService } from '../../services/motel.service';
import { AuthService, UserSession } from '../../services/auth.service';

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
    IonModal,
    IonButtons,
    IonButton,
    IonDatetime,
    IonIcon,
    IonToast,
    MotelCardComponent
  ]
})
export class HomePage implements OnInit {
  moteles: Motel[] = [];

  modalDetalleAbierto: boolean = false;
  modalReservaAbierto: boolean = false;
  motelSeleccionado: Motel | null = null;
  fechaSeleccionada: string = new Date().toISOString();

  mostrarNotificacion: boolean = false;
  mensajeNotificacion: string = '';
  usuarioActual: UserSession | null = null;

  constructor(
    private motelService: MotelService,
    private authService: AuthService
  ) {
    addIcons({
      closeOutline,
      checkmarkCircleOutline,
      calendarOutline,
      locationOutline,
      eyeOutline,
      logOutOutline,
      personCircleOutline
    });
  }

  ngOnInit() {
    this.usuarioActual = this.authService.getCurrentUser();
    this.cargarMoteles();
  }

  cerrarSesion() {
    this.authService.logout();
  }

  cargarMoteles() {
    this.moteles = this.motelService.getMoteles();
  }

  abrirModalDetalle(motel: Motel) {
    this.motelSeleccionado = motel;
    this.modalDetalleAbierto = true;
  }

  abrirModalReserva(motel: Motel | null) {
    if (!motel) return;
    this.motelSeleccionado = motel;
    this.fechaSeleccionada = new Date().toISOString();
    this.modalDetalleAbierto = false;
    this.modalReservaAbierto = true;
  }

  cerrarModalDetalle() {
    this.modalDetalleAbierto = false;
  }

  cerrarModalReserva() {
    this.modalReservaAbierto = false;
  }

  confirmarReserva() {
    if (this.motelSeleccionado) {
      this.mensajeNotificacion = `Reserva confirmada en ${this.motelSeleccionado.nombre}`;
      this.mostrarNotificacion = true;
      this.modalReservaAbierto = false;
    }
  }
}
