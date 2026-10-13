import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonButton,
  IonIcon
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { eyeOutline, calendarOutline, locationOutline, informationCircleOutline } from 'ionicons/icons';
import { Motel } from '../../interface/motel.interface';

@Component({
  selector: 'app-motel-card',
  standalone: true,
  imports: [
    CommonModule,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonButton,
    IonIcon
  ],
  templateUrl: './motel-card.component.html',
  styleUrls: ['./motel-card.component.scss']
})
export class MotelCardComponent {
  @Input({ required: true }) motel!: Motel;
  @Output() verDetalle = new EventEmitter<Motel>();
  @Output() reservar = new EventEmitter<Motel>();

  constructor() {
    addIcons({locationOutline,informationCircleOutline,eyeOutline,calendarOutline});
  }

  alVerDetalle() {
    this.verDetalle.emit(this.motel);
  }

  alReservar() {
    this.reservar.emit(this.motel);
  }
}