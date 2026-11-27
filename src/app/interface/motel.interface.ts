export interface Motel {
  id: number | string;
  nombre: string;
  direccion: string;
  descripcion: string;
  precio: string;
  imagen: string;
  estrellas?: string;
  lat?: number;
  lon?: number;
  activo?: boolean;
  distanciaKm?: number;
  amenidades?: string[];
}