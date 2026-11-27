export interface AmenidadItem {
  id: string;
  label: string;
  icon: string;
}

export const AMENIDADES_CATALOGO: AmenidadItem[] = [
  { id: 'jacuzzi', label: 'Jacuzzi', icon: 'water' },
  { id: 'sauna', label: 'Sauna', icon: 'flame' },
  { id: 'parqueadero', label: 'Parqueadero', icon: 'car-sport' },
  { id: '24h', label: '24 Horas', icon: 'time' },
  { id: 'luces', label: 'Luces LED', icon: 'bulb' },
  { id: 'sonido', label: 'Sonido HD', icon: 'musical-notes' },
  { id: 'tematica', label: 'Suite Temática', icon: 'sparkles' },
  { id: 'wifi', label: 'Wi-Fi Privado', icon: 'wifi' }
];

export function getAmenidadMeta(id: string): AmenidadItem {
  return (
    AMENIDADES_CATALOGO.find((a) => a.id === id) || {
      id,
      label: id,
      icon: 'checkmark-circle'
    }
  );
}

