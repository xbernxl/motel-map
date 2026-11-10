import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent, 
  IonButtons, 
  IonIcon, 
  IonModal, 
  IonPopover, 
  IonSpinner, 
  AlertController 
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { 
  menu, 
  close, 
  home, 
  navigate, 
  calendar, 
  person, 
  logOut, 
  checkmark, 
  location, 
  star, 
  time, 
  checkmarkCircle, 
  lockClosed, 
  eye, 
  eyeOff, 
  alertCircle,
  business,
  add,
  trash,
  cloudUpload,
  image,
  checkmarkCircleOutline,
  closeCircleOutline,
  create,
  removeCircleOutline,
  mapOutline,
  starOutline,
  warning,
  informationCircle,
  closeCircle,
  funnel,
  swapVerticalOutline,
  arrowUp,
  arrowDown,
  locateOutline,
  locate,
  syncOutline
} from 'ionicons/icons';

export interface CustomAlertConfig {
  tipo: 'success' | 'error' | 'warning' | 'info';
  titulo: string;
  subtitulo?: string;
  mensaje: string;
  textoBoton?: string;
  mostrarCancelar?: boolean;
  textoCancelar?: string;
  resolve?: (value: boolean) => void;
}
import { MotelCardComponent } from '../../components/motel-card/motel-card.component';
import { Motel } from '../../interface/motel.interface';
import { Reserva } from '../../interface/reserva.interface';
import { MotelService } from '../../services/motel.service';
import { AuthService, UserSession } from '../../services/auth.service';
import { LoadingService } from '../../services/loading.service';
import { environment } from '../../../environments/environment';
import * as L from 'leaflet';

const defaultMarkerIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});
L.Marker.prototype.options.icon = defaultMarkerIcon;

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonIcon,
    IonModal,
    IonPopover,
    IonSpinner,
    MotelCardComponent
  ]
})
export class HomePage implements OnInit {
  menuAbierto = false;
  seccionActual = 'moteles';

  usuario: UserSession | null = null;
  moteles: Motel[] = [];
  todosLosMoteles: Motel[] = [];
  cargandoMoteles = false;
  filtroEstado: 'todos' | 'activos' | 'inactivos' = 'todos';
  columnaOrden: 'nombre' | 'precio' | 'estrellas' | 'activo' | '' = '';
  direccionOrden: 'asc' | 'desc' = 'asc';

  get filtroMaestras(): 'todos' | 'activos' | 'inactivos' {
    return this.filtroEstado;
  }
  set filtroMaestras(val: 'todos' | 'activos' | 'inactivos') {
    this.filtroEstado = val;
  }

  motel: Motel | null = null;
  listaReservas: Reserva[] = [];
  cargandoReservas = false;
  private mapaOsm: L.Map | null = null;
  private userMarker: L.Marker | null = null;
  private userCircle: L.Circle | null = null;
  buscandoUbicacion = false;
  guardandoReserva = false;

  modal = false;
  modalNuevoMotel = false;
  guardandoMotel = false;
  motelEditandoId: number | string | null = null;
  togglingMotelId: number | string | null = null;
  previewFoto: string = '';
  estrellasSeleccionadas: number = 5;
  estrellasHover: number = 0;

  alertaActiva: CustomAlertConfig | null = null;

  verNuevaClave = false;
  cambiandoClave = false;
  errorClavePerfil = '';
  exitoClavePerfil = '';

  private motelService = inject(MotelService);
  private authService = inject(AuthService);
  private http = inject(HttpClient);
  private alertCtrl = inject(AlertController);
  private cdr = inject(ChangeDetectorRef);
  private fb = inject(FormBuilder);
  public loadingService = inject(LoadingService);

  reservaForm: FormGroup = this.fb.group({
    fecha: ['', [Validators.required]],
    hora: ['20:00', [Validators.required]]
  });

  nuevoMotelForm: FormGroup = this.fb.group({
    nombre: ['', [Validators.required]],
    direccion: ['', [Validators.required]],
    descripcion: ['', [Validators.required]],
    precio: ['$45.000 / noche', [Validators.required]],
    estrellas: ['5.0', [Validators.required]],
    imagen: [''],
    lat: [4.6750, [Validators.required]],
    lon: [-74.0550, [Validators.required]],
    activo: [true]
  });

  cambioClaveForm: FormGroup = this.fb.group({
    nuevaClave: ['', [Validators.required, Validators.minLength(4)]],
    confirmarClave: ['', [Validators.required]]
  }, {
    validators: (control: AbstractControl): ValidationErrors | null => {
      const p1 = control.get('nuevaClave')?.value;
      const p2 = control.get('confirmarClave')?.value;
      if (p1 && p2 && p1 !== p2) {
        return { passwordsMismatch: true };
      }
      return null;
    }
  });

  constructor() {
    addIcons({
      menu,
      close,
      home,
      navigate,
      calendar,
      person,
      logOut,
      checkmark,
      location,
      star,
      time,
      checkmarkCircle,
      lockClosed,
      eye,
      eyeOff,
      alertCircle,
      business,
      add,
      trash,
      cloudUpload,
      image,
      checkmarkCircleOutline,
      closeCircleOutline,
      create,
      removeCircleOutline,
      mapOutline,
      starOutline,
      warning,
      informationCircle,
      closeCircle,
      funnel,
      swapVerticalOutline,
      arrowUp,
      arrowDown,
      locateOutline,
      locate,
      syncOutline
    });
  }

  ngOnInit() {
    this.usuario = this.authService.getCurrentUser();
    this.cargarMoteles();
    this.cargarReservas();
  }

  cargarMoteles(mostrarOverlay = true) {
    if (mostrarOverlay) {
      this.loadingService.show('Cargando moteles desde la base de datos...');
    }
    this.cargandoMoteles = true;
    this.motelService.getMoteles().subscribe({
      next: (lista) => {
        this.todosLosMoteles = lista || [];
        this.moteles = this.todosLosMoteles.filter(m => m.activo !== false);
        this.cargandoMoteles = false;
        this.loadingService.hide();
        if (this.seccionActual === 'cerca') {
          this.iniciarMapaCerca();
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.todosLosMoteles = this.motelService.getMotelesLocales();
        this.moteles = this.todosLosMoteles.filter(m => m.activo !== false);
        this.cargandoMoteles = false;
        this.loadingService.hide();
        this.cdr.markForCheck();
      }
    });
  }

  get motelesFiltrados(): Motel[] {
    let lista = [...this.todosLosMoteles];

    if (this.columnaOrden) {
      lista.sort((a, b) => {
        const valA: any = a[this.columnaOrden as keyof Motel];
        const valB: any = b[this.columnaOrden as keyof Motel];

        if (this.columnaOrden === 'nombre') {
          const sA = (valA || '').toString().toLowerCase();
          const sB = (valB || '').toString().toLowerCase();
          return this.direccionOrden === 'asc' ? sA.localeCompare(sB) : sB.localeCompare(sA);
        }

        if (this.columnaOrden === 'precio') {
          const numA = parseInt(String(valA || '').replace(/\D/g, ''), 10) || 0;
          const numB = parseInt(String(valB || '').replace(/\D/g, ''), 10) || 0;
          return this.direccionOrden === 'asc' ? numA - numB : numB - numA;
        }

        if (this.columnaOrden === 'estrellas') {
          const numA = parseFloat(String(valA || '0')) || 0;
          const numB = parseFloat(String(valB || '0')) || 0;
          return this.direccionOrden === 'asc' ? numA - numB : numB - numA;
        }

        if (this.columnaOrden === 'activo') {
          const stateA = a.activo !== false ? 1 : 0;
          const stateB = b.activo !== false ? 1 : 0;
          return this.direccionOrden === 'asc' ? stateB - stateA : stateA - stateB;
        }

        return 0;
      });
    }

    return lista;
  }

  ciclarFiltroEstado() {
    if (this.filtroEstado === 'todos') {
      this.filtroEstado = 'activos';
    } else if (this.filtroEstado === 'activos') {
      this.filtroEstado = 'inactivos';
    } else {
      this.filtroEstado = 'todos';
    }
    this.cdr.markForCheck();
  }

  cambiarOrden(columna: 'nombre' | 'precio' | 'estrellas' | 'activo') {
    if (this.columnaOrden === columna) {
      if (this.direccionOrden === 'asc') {
        this.direccionOrden = 'desc';
      } else {
        this.columnaOrden = '';
        this.direccionOrden = 'asc';
      }
    } else {
      this.columnaOrden = columna;
      this.direccionOrden = 'asc';
    }
    this.cdr.markForCheck();
  }

  getIconoOrden(columna: string): string {
    if (this.columnaOrden !== columna) {
      return 'swap-vertical-outline';
    }
    return this.direccionOrden === 'asc' ? 'arrow-up' : 'arrow-down';
  }

  get totalActivos(): number {
    return this.todosLosMoteles.filter(m => m.activo !== false).length;
  }

  get totalInactivos(): number {
    return this.todosLosMoteles.filter(m => m.activo === false).length;
  }

  async cargarReservas() {
    this.cargandoReservas = true;
    try {
      const usuarioId = this.usuario?.id || 1;
      const res = await firstValueFrom(
        this.http.get<{ success: boolean; data: Reserva[] }>(`${environment.apiUrl}/reservas/${usuarioId}`)
      );
      if (res && res.data) {
        this.listaReservas = res.data;
      }
    } catch {
      this.listaReservas = [];
    }
    this.cargandoReservas = false;
    this.cdr.markForCheck();
  }

  async cancelarReservaConfirm(reserva: Reserva) {
    if (reserva.estado === 'Cancelada') return;

    const confirmar = await this.mostrarAlerta({
      tipo: 'warning',
      titulo: '¿Cancelar Reserva?',
      subtitulo: reserva.motel_nombre,
      mensaje: `¿Estás seguro de que deseas cancelar tu reserva para el día ${reserva.fecha} a las ${reserva.hora}?`,
      textoBoton: 'Sí, Cancelar Reserva',
      mostrarCancelar: true,
      textoCancelar: 'Mantener'
    });

    if (confirmar) {
      this.mostrarLoading('Cancelando reserva...');
      try {
        await firstValueFrom(
          this.http.put(`${environment.apiUrl}/reservas/${reserva.id}/cancelar`, {})
        );
        this.ocultarLoading();
        await this.cargarReservas();

        await this.mostrarAlerta({
          tipo: 'info',
          titulo: 'Reserva Cancelada',
          subtitulo: reserva.motel_nombre,
          mensaje: 'Tu reserva ha sido cancelada exitosamente.',
          textoBoton: 'Entendido'
        });
      } catch {
        this.ocultarLoading();
        await this.mostrarAlerta({
          tipo: 'error',
          titulo: 'Error al Cancelar',
          mensaje: 'No se pudo cancelar la reserva en el servidor. Intenta nuevamente.',
          textoBoton: 'Aceptar'
        });
      }
    }
  }

  async eliminarReservaConfirm(reserva: Reserva) {
    const confirmar = await this.mostrarAlerta({
      tipo: 'warning',
      titulo: '¿Eliminar del Historial?',
      subtitulo: reserva.motel_nombre,
      mensaje: '¿Deseas eliminar permanentemente esta reserva de tu historial?',
      textoBoton: 'Sí, Eliminar',
      mostrarCancelar: true,
      textoCancelar: 'Cancelar'
    });

    if (confirmar) {
      this.mostrarLoading('Eliminando reserva...');
      try {
        await firstValueFrom(
          this.http.delete(`${environment.apiUrl}/reservas/${reserva.id}`)
        );
        this.ocultarLoading();
        await this.cargarReservas();
      } catch {
        this.ocultarLoading();
        await this.mostrarAlerta({
          tipo: 'error',
          titulo: 'Error al Eliminar',
          mensaje: 'No se pudo eliminar la reserva del historial.',
          textoBoton: 'Aceptar'
        });
      }
    }
  }

  toggleMenu() {
    this.menuAbierto = !this.menuAbierto;
  }

  cerrarMenu() {
    this.menuAbierto = false;
  }

  cambiarSeccion(seccion: string) {
    this.seccionActual = seccion;
    this.cerrarMenu();
    if (seccion === 'reservas') {
      this.cargarReservas();
    } else if (seccion === 'cerca') {
      setTimeout(() => this.iniciarMapaCerca(), 150);
    } else if (seccion === 'maestras' || seccion === 'moteles') {
      this.cargarMoteles();
    }
    this.cdr.markForCheck();
  }

  iniciarMapaCerca() {
    this.mapaOsm?.remove();
    this.userMarker = null;
    this.userCircle = null;
    const container = document.getElementById('mapa-osm');
    if (!container) return;

    this.mapaOsm = L.map('mapa-osm').setView([4.662, -74.058], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(this.mapaOsm);

    this.moteles.forEach(m => {
      if (m.lat && m.lon) {
        L.marker([m.lat, m.lon])
          .addTo(this.mapaOsm!)
          .bindPopup(`<b>${m.nombre}</b><br>${m.precio}`)
          .on('click', () => this.ver(m));
      }
    });

    // Permitir tocar en el mapa para fijar la ubicación manualmente (ideal si no hay GPS o falla el permiso)
    this.mapaOsm.on('click', (e: any) => {
      if (e?.latlng) {
        this.establecerUbicacionUsuario(e.latlng.lat, e.latlng.lng, 35, '📍 Ubicación seleccionada en el mapa', false);
      }
    });

    this.buscarMiUbicacion(false);

    setTimeout(() => this.mapaOsm?.invalidateSize(), 200);
  }

  establecerUbicacionUsuario(lat: number, lon: number, precision = 40, texto = '📍 Mi Ubicación', centrar = true) {
    if (!this.mapaOsm) return;

    if (centrar) {
      this.mapaOsm.setView([lat, lon], 15);
    }

    if (this.userMarker) {
      this.mapaOsm.removeLayer(this.userMarker);
    }
    if (this.userCircle) {
      this.mapaOsm.removeLayer(this.userCircle);
    }

    this.userCircle = L.circle([lat, lon], {
      radius: precision,
      color: '#2563eb',
      fillColor: '#3b82f6',
      fillOpacity: 0.15,
      weight: 1.5
    }).addTo(this.mapaOsm);

    const userIcon = L.divIcon({
      className: 'marcador-usuario-pin',
      html: `
        <div class="user-location-pulse"></div>
        <div class="user-location-dot"></div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    this.userMarker = L.marker([lat, lon], { icon: userIcon })
      .addTo(this.mapaOsm)
      .bindPopup(`<b>${texto}</b>`)
      .openPopup();
  }

  buscarMiUbicacion(mostrarAlertaSiFalla = true) {
    if (!navigator.geolocation) {
      if (mostrarAlertaSiFalla) {
        this.mostrarAlerta({
          tipo: 'warning',
          titulo: 'Geolocalización no disponible',
          mensaje: 'Tu dispositivo o navegador no soporta geolocalización. Puedes pulsar directamente en el mapa para marcar tu ubicación.',
          textoBoton: 'Entendido'
        });
      }
      return;
    }

    // Comprobar si el navegador bloquea el GPS por no ser HTTPS en redes móviles
    const esInseguroRemoto = typeof window !== 'undefined' &&
      !window.isSecureContext &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1';

    if (esInseguroRemoto) {
      if (mostrarAlertaSiFalla) {
        this.mostrarAlerta({
          tipo: 'warning',
          titulo: 'HTTPS requerido en móvil',
          subtitulo: 'Restricción de seguridad del navegador',
          mensaje: 'Los navegadores móviles bloquean el GPS en conexiones http:// sin SSL. Puedes tocar cualquier punto del mapa para ubicarte manualmente, o iniciar el servidor con HTTPS.',
          textoBoton: 'Entendido'
        });
      }
      return;
    }

    this.buscandoUbicacion = true;
    this.cdr.markForCheck();

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.buscandoUbicacion = false;
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const precision = Math.max(pos.coords.accuracy || 50, 40);

        this.establecerUbicacionUsuario(lat, lon, precision, '📍 Tu ubicación actual', true);
        this.cdr.markForCheck();
      },
      (error) => {
        this.buscandoUbicacion = false;
        this.cdr.markForCheck();
        if (!mostrarAlertaSiFalla) return;

        let mensaje = 'No fue posible obtener tu ubicación en este momento.';
        if (error.code === error.PERMISSION_DENIED) {
          mensaje = 'El navegador tiene la ubicación bloqueada para este sitio. Toca el ícono de candado/ajustes a la izquierda de la barra de direcciones (URL) y cambia el permiso de "Ubicación" a "Permitir". También puedes tocar directamente en el mapa para indicar tu posición.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          mensaje = 'La señal de GPS o red no está disponible actualmente. Puedes tocar en el mapa para marcar tu ubicación.';
        } else if (error.code === error.TIMEOUT) {
          mensaje = 'Tiempo de espera agotado al consultar tu ubicación. Puedes reintentar o tocar en el mapa.';
        }

        this.mostrarAlerta({
          tipo: 'error',
          titulo: 'Permiso de Ubicación',
          mensaje,
          textoBoton: 'Entendido'
        });
      },
      {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 30000
      }
    );
  }

  ver(m: Motel) {
    this.motel = m;
    this.reservaForm.patchValue({
      fecha: new Date().toISOString().split('T')[0],
      hora: '20:00'
    });
    this.modal = true;
    this.cdr.markForCheck();
  }

  cerrarModal() {
    this.modal = false;
    this.cdr.markForCheck();
  }

  abrirSelector(event: Event) {
    try {
      (event.target as HTMLInputElement)?.showPicker?.();
    } catch {
    }
  }

  formatearHora12h(hora: string): string {
    if (!hora) return '08:00 PM';
    if (hora.includes('AM') || hora.includes('PM')) return hora;
    const partes = hora.split(':');
    let h = parseInt(partes[0], 10);
    const m = partes[1] || '00';
    if (isNaN(h)) return hora;
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12;
    if (h === 0) h = 12;
    const hStr = h < 10 ? `0${h}` : `${h}`;
    return `${hStr}:${m} ${ampm}`;
  }

  async confirmar() {
    if (!this.motel || this.guardandoReserva) return;

    if (this.reservaForm.invalid) {
      this.reservaForm.markAllAsTouched();
      return;
    }

    const { fecha, hora } = this.reservaForm.getRawValue();
    const motelSeleccionado = this.motel;
    const horaFinal = this.formatearHora12h(hora || '20:00');
    const usuarioId = this.usuario?.id || 1;
    const fechaReserva = fecha;

    this.guardandoReserva = true;
    this.loadingService.show('Guardando tu reserva en la base de datos...');
    this.cdr.markForCheck();

    try {
      await firstValueFrom(
        this.http.post(`${environment.apiUrl}/reservas`, {
          motel_id: motelSeleccionado.id,
          usuario_id: usuarioId,
          fecha: fechaReserva,
          hora: horaFinal
        })
      );

      this.modal = false;
      this.guardandoReserva = false;
      this.loadingService.hide();
      this.cdr.markForCheck();

      this.cargarReservas();

      const verReservas = await this.mostrarAlerta({
        tipo: 'success',
        titulo: '¡Reserva Confirmada!',
        subtitulo: motelSeleccionado.nombre,
        mensaje: `Tu reserva para el día ${fechaReserva} a las ${horaFinal} ha sido guardada exitosamente en la base de datos.`,
        textoBoton: 'Ver Mis Reservas',
        mostrarCancelar: true,
        textoCancelar: 'Cerrar'
      });
      if (verReservas) {
        this.cambiarSeccion('reservas');
      }

    } catch (error: any) {
      console.error('[CONFIRMAR RESERVA ERROR]', error);
      this.guardandoReserva = false;
      this.loadingService.hide();
      this.cdr.markForCheck();

      await this.mostrarAlerta({
        tipo: 'error',
        titulo: 'Error al Reservar',
        mensaje: 'No se pudo guardar la reserva en la base de datos. Por favor verifica e intenta nuevamente.',
        textoBoton: 'Aceptar'
      });
    }
  }


  abrirModalNuevoMotel() {
    this.motelEditandoId = null;
    this.previewFoto = '';
    this.estrellasSeleccionadas = 5;
    this.estrellasHover = 0;
    this.nuevoMotelForm.reset({
      nombre: '',
      direccion: '',
      descripcion: '',
      precio: '$45.000 / noche',
      estrellas: '5.0',
      imagen: '',
      lat: 4.6750,
      lon: -74.0550,
      activo: true
    });
    this.modalNuevoMotel = true;
    this.cdr.markForCheck();
  }

  abrirModalEditarMotel(motel: Motel) {
    this.motelEditandoId = motel.id;
    this.previewFoto = motel.imagen || '';
    const numEstrellas = Math.round(parseFloat(motel.estrellas || '5')) || 5;
    this.estrellasSeleccionadas = Math.min(Math.max(numEstrellas, 1), 5);
    this.estrellasHover = 0;
    this.nuevoMotelForm.reset({
      nombre: motel.nombre || '',
      direccion: motel.direccion || '',
      descripcion: motel.descripcion || '',
      precio: motel.precio || '$45.000 / noche',
      estrellas: motel.estrellas || '5.0',
      imagen: motel.imagen || '',
      lat: motel.lat || 4.6750,
      lon: motel.lon || -74.0550,
      activo: motel.activo !== false
    });
    this.modalNuevoMotel = true;
    this.cdr.markForCheck();
  }

  seleccionarEstrellas(n: number) {
    this.estrellasSeleccionadas = n;
    this.nuevoMotelForm.patchValue({ estrellas: `${n}.0` });
    this.cdr.markForCheck();
  }

  getEtiquetaCalificacion(estrellas: number): string {
    switch (estrellas) {
      case 5: return 'Excelente';
      case 4: return 'Muy Bueno';
      case 3: return 'Bueno';
      case 2: return 'Regular';
      case 1: return 'Básico';
      default: return `${estrellas}.0`;
    }
  }

  cerrarModalNuevoMotel() {
    this.modalNuevoMotel = false;
    this.motelEditandoId = null;
    this.previewFoto = '';
    this.cdr.markForCheck();
  }

  onFotoSeleccionada(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        this.previewFoto = base64;
        this.nuevoMotelForm.patchValue({ imagen: base64 });
        this.cdr.markForCheck();
      };
      reader.readAsDataURL(file);
    }
  }

  removerFoto() {
    this.previewFoto = '';
    this.nuevoMotelForm.patchValue({ imagen: '' });
    this.cdr.markForCheck();
  }

  usarMiUbicacionParaMotel() {
    navigator.geolocation?.getCurrentPosition(
      pos => {
        this.nuevoMotelForm.patchValue({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lon: Number(pos.coords.longitude.toFixed(4))
        });
        this.cdr.markForCheck();
      },
      () => {
        this.nuevoMotelForm.patchValue({ lat: 4.6750, lon: -74.0550 });
      }
    );
  }

  async guardarNuevoMotel() {
    if (this.nuevoMotelForm.invalid) {
      this.nuevoMotelForm.markAllAsTouched();
      return;
    }

    this.guardandoMotel = true;
    this.cdr.markForCheck();

    const formVal = this.nuevoMotelForm.getRawValue();
    const payload = {
      ...formVal,
      imagen: formVal.imagen || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80'
    };

    if (this.motelEditandoId) {
      this.motelService.actualizarMotel(this.motelEditandoId, payload).subscribe({
        next: async (res) => {
          this.guardandoMotel = false;
          this.modalNuevoMotel = false;
          this.motelEditandoId = null;
          this.cargarMoteles(false);
          this.cdr.markForCheck();

          await this.mostrarAlerta({
            tipo: 'success',
            titulo: '¡Motel Actualizado!',
            subtitulo: payload.nombre,
            mensaje: `Los datos del motel "${payload.nombre}" han sido actualizados exitosamente en la base de datos.`,
            textoBoton: 'Entendido'
          });
        },
        error: async (err) => {
          this.guardandoMotel = false;
          this.cdr.markForCheck();
          await this.mostrarAlerta({
            tipo: 'error',
            titulo: 'Error al Actualizar',
            mensaje: err?.error?.message || 'No se pudo actualizar el motel en el servidor. Intenta nuevamente.',
            textoBoton: 'Aceptar'
          });
        }
      });
    } else {
      this.motelService.crearMotel(payload).subscribe({
        next: async (res) => {
          this.guardandoMotel = false;
          this.modalNuevoMotel = false;
          this.cargarMoteles(false);
          this.cdr.markForCheck();

          await this.mostrarAlerta({
            tipo: 'success',
            titulo: '¡Motel Registrado!',
            subtitulo: payload.nombre,
            mensaje: `El motel "${payload.nombre}" ha sido guardado exitosamente en el catálogo.`,
            textoBoton: 'Entendido'
          });
        },
        error: async (err) => {
          this.guardandoMotel = false;
          this.cdr.markForCheck();
          await this.mostrarAlerta({
            tipo: 'error',
            titulo: 'Error al Registrar',
            mensaje: err?.error?.message || 'No se pudo guardar el motel en el servidor. Intenta nuevamente.',
            textoBoton: 'Aceptar'
          });
        }
      });
    }
  }

  toggleEstadoMotel(motel: Motel, event?: Event) {
    const checkbox = event?.target as HTMLInputElement;
    this.togglingMotelId = motel.id;
    this.motelService.toggleActivo(motel.id).subscribe({
      next: async (res) => {
        this.togglingMotelId = null;
        if (res && res.data) {
          motel.activo = res.data.activo;
        } else {
          motel.activo = !motel.activo;
        }
        this.moteles = this.todosLosMoteles.filter(m => m.activo !== false);
        this.cdr.detectChanges();

        await this.mostrarAlerta({
          tipo: motel.activo ? 'success' : 'warning',
          titulo: motel.activo ? '¡Motel Activado!' : 'Motel Desactivado',
          subtitulo: motel.nombre,
          mensaje: `El motel "${motel.nombre}" ha sido ${motel.activo ? 'activado exitosamente y ahora es visible en Inicio.' : 'desactivado y ha quedado oculto en Inicio.'}`,
          textoBoton: 'Entendido'
        });
      },
      error: async (err) => {
        console.error('[TOGGLE ERROR]', err);
        this.togglingMotelId = null;
        if (checkbox) {
          checkbox.checked = motel.activo !== false;
        }
        this.cdr.detectChanges();

        await this.mostrarAlerta({
          tipo: 'error',
          titulo: 'Error al Cambiar Estado',
          mensaje: 'Error al cambiar estado del motel. Revisa la consola o la conexión con el servidor.',
          textoBoton: 'Aceptar'
        });
      }
    });
  }

  async eliminarMotelConfirm(motel: Motel) {
    const confirmarEliminar = await this.mostrarAlerta({
      tipo: 'warning',
      titulo: '¿Eliminar Motel?',
      subtitulo: motel.nombre,
      mensaje: '¿Estás seguro de que deseas eliminar este motel? Esta acción no se puede deshacer.',
      textoBoton: 'Sí, Eliminar',
      mostrarCancelar: true,
      textoCancelar: 'Cancelar'
    });

    if (confirmarEliminar) {
      this.motelService.eliminarMotel(motel.id).subscribe({
        next: () => {
          this.cargarMoteles();
        }
      });
    }
  }


  toggleVerNuevaClave() {
    this.verNuevaClave = !this.verNuevaClave;
  }

  limpiarErrorPerfil() {
    this.errorClavePerfil = '';
    this.exitoClavePerfil = '';
  }

  async actualizarContrasena() {
    this.errorClavePerfil = '';
    this.exitoClavePerfil = '';

    const passCtrl = this.cambioClaveForm.get('nuevaClave');
    const confCtrl = this.cambioClaveForm.get('confirmarClave');

    const pass = (passCtrl?.value || '').trim();
    const conf = (confCtrl?.value || '').trim();

    if (!pass) {
      this.errorClavePerfil = 'Por favor ingresa la nueva contraseña.';
      this.cdr.markForCheck();
      return;
    }
    if (pass.length < 4) {
      this.errorClavePerfil = 'La contraseña debe tener al menos 4 caracteres.';
      this.cdr.markForCheck();
      return;
    }
    if (pass !== conf) {
      this.errorClavePerfil = 'Las contraseñas no coinciden.';
      this.cdr.markForCheck();
      return;
    }

    const userId = this.usuario?.id;
    if (!userId) {
      this.errorClavePerfil = 'No se encontró la sesión del usuario.';
      this.cdr.markForCheck();
      return;
    }

    this.cambiandoClave = true;
    this.cdr.markForCheck();

    try {
      const res = await this.authService.changePassword(userId, pass);
      this.cambiandoClave = false;

      if (res.success) {
        this.cambioClaveForm.reset();
        this.exitoClavePerfil = res.message;
        this.cdr.markForCheck();

        await this.mostrarAlerta({
          tipo: 'success',
          titulo: '¡Contraseña Actualizada!',
          mensaje: 'Tu nueva clave ha sido guardada exitosamente en la base de datos.',
          textoBoton: 'Aceptar'
        });
      } else {
        this.errorClavePerfil = res.message;
        this.cdr.markForCheck();
      }
    } catch {
      this.cambiandoClave = false;
      this.errorClavePerfil = 'Error de conexión al actualizar la contraseña.';
      this.cdr.markForCheck();
    }
  }

  salir() {
    this.authService.logout();
  }

  mostrarAlerta(config: Omit<CustomAlertConfig, 'resolve'>): Promise<boolean> {
    return new Promise((resolve) => {
      this.alertaActiva = { ...config, resolve };
      this.cdr.markForCheck();
    });
  }

  confirmarAlertaCustom() {
    if (this.alertaActiva?.resolve) {
      this.alertaActiva.resolve(true);
    }
    this.alertaActiva = null;
    this.cdr.markForCheck();
  }

  cancelarAlertaCustom() {
    if (this.alertaActiva?.resolve) {
      this.alertaActiva.resolve(false);
    }
    this.alertaActiva = null;
    this.cdr.markForCheck();
  }

  cerrarAlertaCustom() {
    if (this.alertaActiva?.mostrarCancelar) {
      this.cancelarAlertaCustom();
    } else {
      this.confirmarAlertaCustom();
    }
  }

  getAlertaIcono(tipo?: string): string {
    switch (tipo) {
      case 'success': return 'checkmark-circle';
      case 'error': return 'close-circle';
      case 'warning': return 'warning';
      case 'info': return 'information-circle';
      default: return 'checkmark-circle';
    }
  }

  mostrarLoading(mensaje: string = 'Cargando...') {
    this.loadingService.show(mensaje);
  }

  ocultarLoading() {
    this.loadingService.hide();
  }
}
