import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';
import { Motel } from '../interface/motel.interface';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class MotelService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/moteles`;

  private motelesDefault: Motel[] = [
    {
      id: 1,
      nombre: 'Motel Las Palmas',
      direccion: 'Av. Principal #123, Sector Norte',
      descripcion: 'Ambiente privado con jacuzzi, luces tenues y servicio a la habitación 24 horas.',
      precio: '$45.000 / noche',
      imagen: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
      estrellas: '4.8',
      lat: 4.6750,
      lon: -74.0550,
      activo: true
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
      lon: -74.0580,
      activo: true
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
      lon: -74.0620,
      activo: true
    }
  ];

  getMoteles(): Observable<Motel[]> {
    return this.http.get<{ success: boolean; data: Motel[] }>(this.apiUrl).pipe(
      map(res => res?.data || this.motelesDefault),
      catchError(() => of(this.motelesDefault))
    );
  }

  getMotelesLocales(): Motel[] {
    return this.motelesDefault;
  }

  getMotelById(id: number | string): Observable<Motel | undefined> {
    return this.getMoteles().pipe(
      map(lista => lista.find(m => String(m.id) === String(id)))
    );
  }

  crearMotel(motel: Partial<Motel>): Observable<{ success: boolean; message: string; data: Motel }> {
    return this.http.post<{ success: boolean; message: string; data: Motel }>(this.apiUrl, motel);
  }

  toggleActivo(id: number | string): Observable<{ success: boolean; message: string; data: Motel }> {
    return this.http.put<{ success: boolean; message: string; data: Motel }>(`${this.apiUrl}/${id}/toggle`, {});
  }

  actualizarMotel(id: number | string, data: Partial<Motel>): Observable<{ success: boolean; message: string; data: Motel }> {
    return this.http.put<{ success: boolean; message: string; data: Motel }>(`${this.apiUrl}/${id}`, data);
  }

  eliminarMotel(id: number | string): Observable<{ success: boolean; message: string; data: Motel }> {
    return this.http.delete<{ success: boolean; message: string; data: Motel }>(`${this.apiUrl}/${id}`);
  }
}
