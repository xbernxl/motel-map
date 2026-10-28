import { Injectable } from '@angular/core';
import { Motel } from '../interface/motel.interface';

@Injectable({
  providedIn: 'root'
})
export class MotelService {
  private moteles: Motel[] = [
    {
      id: 1,
      nombre: 'Motel Las Palmas',
      direccion: 'Av. Principal #123, Sector Norte',
      descripcion: 'Ambiente privado con jacuzzi, luces tenues y servicio a la habitación 24 horas.',
      precio: '$45.000 / noche',
      imagen: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
      estrellas: '4.8',
      lat: 4.6750,
      lon: -74.0550
    },
    {
      id: 2,
      nombre: 'Motel El Paraíso',
      direccion: 'Calle 45 #78-20, Zona Rosa',
      descripcion: 'Suites temáticas de lujo con sauna, hidromasaje y máxima discreción.',
      precio: '$55.000 / noche',
      imagen: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
      estrellas: '4.9',
      lat: 4.6620,
      lon: -74.0580
    },
    {
      id: 3,
      nombre: 'Motel Suite Real',
      direccion: 'Km 5 Vía al Mar, Sector Campestre',
      descripcion: 'Espacios modernos y confortables con estacionamiento privado cubierto.',
      precio: '$40.000 / noche',
      imagen: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
      estrellas: '4.7',
      lat: 4.6480,
      lon: -74.0620
    }
  ];

  constructor() {}

  getMoteles(): Motel[] {
    return this.moteles;
  }

  getMotelById(id: number | string): Motel | undefined {
    return this.moteles.find(motel => motel.id === id);
  }
}
