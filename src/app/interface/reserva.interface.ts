export interface Reserva {
  id: number;
  motel_id?: number;
  usuario_id?: number;
  motel_nombre: string;
  direccion: string;
  fecha: string;
  hora: string;
  precio: string;
  plan?: string;
  estado?: 'Confirmada' | 'Cancelada' | 'Check-in' | string;
  codigo_qr?: string;
  resena_enviada?: boolean;
  imagen?: string;
  creado_en?: string;
}
