import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonModal,
  IonButtons,
  IonIcon,
  IonToast,
  IonPopover
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  close,
  checkmark,
  location,
  logOut,
  person,
  calendar,
  time,
  star
} from 'ionicons/icons';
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
    IonIcon,
    IonToast,
    IonPopover,
    MotelCardComponent
  ]
})
export class HomePage implements OnInit {
  moteles: Motel[] = [];
  motel: Motel | null = null;
  fecha = '';
  hora = 'Ahora';
  horas = [
    'Ahora',
    'En 1 hora',
    '08:00 PM',
    '09:00 PM',
    '10:00 PM',
    '11:00 PM',
    '12:00 AM',
    '01:00 AM',
    '02:00 AM'
  ];
  usuario: UserSession | null = null;
  modal = false;
  toast = false;
  mensaje = '';

  private motelService = inject(MotelService);
  private authService = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  constructor() {
    addIcons({ close, checkmark, location, logOut, person, calendar, time, star });
  }

  ngOnInit() {
    this.usuario = this.authService.getCurrentUser();
    this.moteles = this.motelService.getMoteles();
  }

  salir() {
    this.authService.logout();
  }

  ver(m: Motel) {
    this.motel = m;
    this.fecha = new Date().toISOString().split('T')[0];
    this.hora = 'Ahora';
    this.modal = true;
    this.cdr.markForCheck();
  }

  cerrar() {
    this.modal = false;
    this.cdr.markForCheck();
  }

  confirmar() {
    if (this.motel) {
      this.mensaje = `Reserva confirmada en ${this.motel.nombre} (${this.hora})`;
      this.toast = true;
      this.modal = false;
      this.cdr.markForCheck();
    }
  }
}
