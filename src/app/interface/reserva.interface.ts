export interface Reserva {
  id: number;
  motel_id?: number;
  usuario_id?: number;
  motel_nombre: string;
  direccion: string;
  fecha: string;
  hora: string;
  precio: string;
  imagen?: string;
  creado_en?: string;
}
