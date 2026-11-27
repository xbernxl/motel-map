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
import { location, eye, star, navigate, water, flame, carSport, time, bulb, musicalNotes, sparkles, wifi, checkmarkCircle, heart, heartOutline } from 'ionicons/icons';
import { Motel } from '../../interface/motel.interface';
import { getAmenidadMeta, AmenidadItem } from '../../constants/amenidades';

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
  @Input() esFavorito = false;
  @Output() verDetalle = new EventEmitter<Motel>();
  @Output() toggleFavorito = new EventEmitter<Motel>();

  constructor() {
    addIcons({ location, eye, star, navigate, water, flame, carSport, time, bulb, musicalNotes, sparkles, wifi, checkmarkCircle, heart, heartOutline });
  }

  onToggleFavorito(event: Event) {
    event.stopPropagation();
    this.toggleFavorito.emit(this.motel);
  }

  get amenidadesVisibles(): AmenidadItem[] {
    return (this.motel?.amenidades || []).slice(0, 4).map((id) => getAmenidadMeta(id));
  }

  get distanciaTexto(): string {
    const km = this.motel?.distanciaKm;
    if (km === undefined || km === null || isNaN(km)) return '';
    const mins = Math.max(2, Math.round((km / 25) * 60));
    if (km < 1) {
      return `${Math.round(km * 1000)} m · ~${mins} min`;
    }
    return `${km.toFixed(1)} km · ~${mins} min`;
  }

  ver() {
    this.verDetalle.emit(this.motel);
  }
}