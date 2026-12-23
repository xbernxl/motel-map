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
  syncOutline,
  locationOutline,
  timeOutline,
  compass,
  water,
  flame,
  carSport,
  bulb,
  musicalNotes,
  sparkles,
  wifi,
  qrCode,
  copyOutline,
  search,
  camera,
  heart,
  heartOutline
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
import { ThemePickerComponent } from '../../components/theme-picker/theme-picker.component';
import { Motel } from '../../interface/motel.interface';
import { Reserva } from '../../interface/reserva.interface';
import { MotelService } from '../../services/motel.service';
import { AuthService, UserSession } from '../../services/auth.service';
import { LoadingService } from '../../services/loading.service';
import { environment } from '../../../environments/environment';
import { AMENIDADES_CATALOGO, AmenidadItem, getAmenidadMeta } from '../../constants/amenidades';
import { generateQrSvgDataUrl } from '../../utils/qr.util';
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
    MotelCardComponent,
    ThemePickerComponent
  ]
})
export class HomePage implements OnInit {
  appVersion = environment.appVersion;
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
  private radiusCircle: L.Circle | null = null;
  private motelMarkers = new Map<string | number, L.Marker>();
  ubicacionUsuario: { lat: number; lon: number } | null = null;
  radioKm = 0;
  motelSeleccionadoMapa: Motel | null = null;
  buscandoUbicacion = false;
  guardandoReserva = false;

  // Amenidades y Filtros Inicio
  amenidadesCatalogo = AMENIDADES_CATALOGO;
  amenidadFiltro = '';
  busquedaInicio = '';
  amenidadesSeleccionadas: string[] = ['parqueadero', '24h'];

  // Ticket / Pase QR
  modalQr = false;
  reservaQrActiva: Reserva | null = null;
  qrSvgUrl = '';
  codigoCopiado = false;
  codigoValidarQr = '';
  validandoQr = false;
  modalEscanerQr = false;
  escanerError = '';
  escanerSoportaDetector = true;
  private qrStream: MediaStream | null = null;
  private qrScanTimer: ReturnType<typeof setInterval> | null = null;

  // Mini-mapa Admin
  private mapaPickerAdmin: L.Map | null = null;
  private pickerMarkerAdmin: L.Marker | null = null;

  // Favoritos y Plan de Estadía
  favoritosIds: string[] = [];
  soloFavoritos = false;
  planSeleccionado: '3h' | '6h' | 'noche' = 'noche';

  // Reseñas Verificadas
  resenasMotelActual: { id: number; estrellas: number; comentario: string; creado_en: string }[] = [];
  modalResena = false;
  reservaResenaActiva: Reserva | null = null;
  resenaEstrellas = 5;
  resenaComentario = '';
  enviandoResena = false;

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
    nuevaClave: ['', [Validators.required, Validators.minLength(6)]],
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
      syncOutline,
      locationOutline,
      timeOutline,
      compass,
      water,
      flame,
      carSport,
      bulb,
      musicalNotes,
      sparkles,
      wifi,
      qrCode,
      copyOutline,
      search,
      camera,
      heart,
      heartOutline
    });
  }

  private get favoritosStorageKey(): string {
    return `motel_map_favs_${this.usuario?.id || 'guest'}`;
  }

  cargarFavoritos() {
    try {
      const raw = localStorage.getItem(this.favoritosStorageKey);
      this.favoritosIds = raw ? JSON.parse(raw) : [];
    } catch {
      this.favoritosIds = [];
    }
  }

  esFavorito(m: Motel): boolean {
    return this.favoritosIds.includes(String(m.id));
  }

  toggleFavorito(m: Motel) {
    const id = String(m.id);
    if (this.favoritosIds.includes(id)) {
      this.favoritosIds = this.favoritosIds.filter((x) => x !== id);
    } else {
      this.favoritosIds = [...this.favoritosIds, id];
    }
    try {
      localStorage.setItem(this.favoritosStorageKey, JSON.stringify(this.favoritosIds));
    } catch {}
    this.cdr.markForCheck();
  }

  get planesDisponibles(): { id: '3h' | '6h' | 'noche'; label: string; precio: string }[] {
    const baseStr = this.motel?.precio || '$45.000 / noche';
    const baseNum = parseInt(baseStr.replace(/\D/g, ''), 10);
    if (!baseNum) {
      return [
        { id: '3h', label: '3 Horas', precio: baseStr },
        { id: '6h', label: '6 Horas', precio: baseStr },
        { id: 'noche', label: 'Amanecida', precio: baseStr }
      ];
    }
    const formatCOP = (n: number) => `$${(Math.round(n / 1000) * 1000).toLocaleString('es-CO')}`;
    return [
      { id: '3h', label: '3 Horas', precio: `${formatCOP(baseNum * 0.6)} / 3h` },
      { id: '6h', label: '6 Horas', precio: `${formatCOP(baseNum * 0.8)} / 6h` },
      { id: 'noche', label: 'Amanecida', precio: baseStr }
    ];
  }

  get precioPlanActual(): string {
    return this.planesDisponibles.find((p) => p.id === this.planSeleccionado)?.precio || this.motel?.precio || '';
  }

  get reservasConfirmadasCount(): number {
    return this.listaReservas.filter((r) => !r.estado || r.estado === 'Confirmada').length;
  }

  get reservasCheckinCount(): number {
    return this.listaReservas.filter((r) => r.estado === 'Check-in').length;
  }

  get reservasCanceladasCount(): number {
    return this.listaReservas.filter((r) => r.estado === 'Cancelada').length;
  }

  get motelesInicioFiltrados(): Motel[] {
    const q = this.busquedaInicio.trim().toLowerCase();
    return this.moteles.filter((m) => {
      const coincideTexto =
        !q ||
        m.nombre.toLowerCase().includes(q) ||
        m.direccion.toLowerCase().includes(q) ||
        m.descripcion.toLowerCase().includes(q);
      const coincideAmenidad =
        !this.amenidadFiltro || (m.amenidades || []).includes(this.amenidadFiltro);
      const coincideFav = !this.soloFavoritos || this.esFavorito(m);
      return coincideTexto && coincideAmenidad && coincideFav;
    });
  }

  getAmenidad(id: string): AmenidadItem {
    return getAmenidadMeta(id);
  }

  seleccionarFiltroAmenidad(id: string) {
    this.amenidadFiltro = this.amenidadFiltro === id ? '' : id;
    this.cdr.markForCheck();
  }

  toggleAmenidadForm(id: string) {
    if (this.amenidadesSeleccionadas.includes(id)) {
      this.amenidadesSeleccionadas = this.amenidadesSeleccionadas.filter((x) => x !== id);
    } else {
      this.amenidadesSeleccionadas = [...this.amenidadesSeleccionadas, id];
    }
    this.cdr.markForCheck();
  }

  setLlegadaRapida(minutos: number) {
    const target = new Date(Date.now() + minutos * 60000);
    const fecha = this.formatearFechaLocalISO(target);
    const hh = String(target.getHours()).padStart(2, '0');
    const mm = String(target.getMinutes()).padStart(2, '0');
    this.reservaForm.patchValue({ fecha, hora: `${hh}:${mm}` });
    this.cdr.markForCheck();
  }

  private formatearFechaLocalISO(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  get tiraDiasReserva(): { iso: string; etiqueta: string; numero: number }[] {
    const diasSemana = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
    const base = new Date();
    base.setHours(12, 0, 0, 0);
    const items: { iso: string; etiqueta: string; numero: number }[] = [];

    for (let i = 0; i < 14; i++) {
      const f = new Date(base);
      f.setDate(base.getDate() + i);
      const etiqueta = i === 0 ? 'HOY' : i === 1 ? 'MAÑ' : diasSemana[f.getDay()];
      items.push({
        iso: this.formatearFechaLocalISO(f),
        etiqueta,
        numero: f.getDate()
      });
    }
    return items;
  }

  seleccionarDiaReserva(iso: string) {
    this.reservaForm.patchValue({ fecha: iso });
    this.cdr.markForCheck();
  }

  get fechaReservaFormateada(): string {
    const valor = this.reservaForm.get('fecha')?.value;
    if (!valor) return 'Selecciona un día';
    const [y, m, d] = String(valor).split('-').map(Number);
    if (!y || !m || !d) return valor;
    const dt = new Date(y, m - 1, d);
    const texto = dt.toLocaleDateString('es-CO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  abrirPaseQr(reserva: Reserva) {
    this.reservaQrActiva = reserva;
    const codigo = reserva.codigo_qr || `MM-${String(reserva.id).padStart(6, '0')}`;
    this.qrSvgUrl = generateQrSvgDataUrl(codigo);
    this.codigoCopiado = false;
    this.modalQr = true;
    this.cdr.markForCheck();
  }

  cerrarModalQr() {
    this.modalQr = false;
    this.cdr.markForCheck();
  }

  async copiarCodigoQr() {
    const codigo = this.reservaQrActiva?.codigo_qr;
    if (!codigo) return;
    try {
      await navigator.clipboard.writeText(codigo);
      this.codigoCopiado = true;
      this.cdr.markForCheck();
      setTimeout(() => {
        this.codigoCopiado = false;
        this.cdr.markForCheck();
      }, 2000);
    } catch {}
  }

  async validarPaseQr() {
    const codigo = this.codigoValidarQr.trim().toUpperCase();
    if (!codigo || this.validandoQr) return;
    this.validandoQr = true;
    this.cdr.markForCheck();
    try {
      const res = await firstValueFrom(
        this.http.post<{ success: boolean; message: string; data?: Reserva }>(
          `${environment.apiUrl}/reservas/validar`,
          { codigo }
        )
      );
      this.validandoQr = false;
      this.codigoValidarQr = '';
      await this.cargarReservas();
      this.cdr.markForCheck();
      await this.mostrarAlerta({
        tipo: 'success',
        titulo: res.data?.estado === 'Check-out' ? 'Check-out Confirmado' : 'Check-in Confirmado',
        subtitulo: res.data?.motel_nombre || codigo,
        mensaje: `${res.message} (${res.data?.fecha || ''} ${res.data?.hora || ''})`,
        textoBoton: 'Excelente'
      });
    } catch (err: any) {
      this.validandoQr = false;
      this.cdr.markForCheck();
      await this.mostrarAlerta({
        tipo: 'error',
        titulo: 'Pase Inválido',
        subtitulo: codigo,
        mensaje: err?.error?.message || 'No se pudo validar el código QR.',
        textoBoton: 'Entendido'
      });
    }
  }

  async abrirEscanerQr() {
    this.escanerError = '';
    this.escanerSoportaDetector = 'BarcodeDetector' in window;
    this.modalEscanerQr = true;
    this.cdr.markForCheck();

    if (!navigator.mediaDevices?.getUserMedia) {
      this.escanerError = 'Tu navegador o contexto actual no permite acceder a la cámara (requiere HTTPS o localhost).';
      this.cdr.markForCheck();
      return;
    }

    try {
      this.qrStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });

      setTimeout(() => {
        const video = document.getElementById('qr-video-preview') as HTMLVideoElement | null;
        if (video && this.qrStream) {
          video.srcObject = this.qrStream;
          video.play().catch(() => {});
          if (this.escanerSoportaDetector) {
            this.iniciarDeteccionQr(video);
          }
        }
      }, 150);
    } catch {
      this.escanerError = 'No se pudo abrir la cámara. Verifica los permisos del navegador.';
      this.cdr.markForCheck();
    }
  }

  private iniciarDeteccionQr(video: HTMLVideoElement) {
    this.detenerLoopQr();
    const DetectorCtor = (window as any).BarcodeDetector;
    if (!DetectorCtor) return;
    const detector = new DetectorCtor({ formats: ['qr_code'] });

    this.qrScanTimer = setInterval(async () => {
      if (!this.modalEscanerQr || video.readyState < 2) return;
      try {
        const barcodes = await detector.detect(video);
        if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
          const valor = String(barcodes[0].rawValue).trim().toUpperCase();
          this.cerrarEscanerQr();
          this.codigoValidarQr = valor;
          this.cdr.markForCheck();
          await this.validarPaseQr();
        }
      } catch {}
    }, 300);
  }

  private detenerLoopQr() {
    if (this.qrScanTimer) {
      clearInterval(this.qrScanTimer);
      this.qrScanTimer = null;
    }
  }

  cerrarEscanerQr() {
    this.detenerLoopQr();
    if (this.qrStream) {
      this.qrStream.getTracks().forEach((t) => t.stop());
      this.qrStream = null;
    }
    this.modalEscanerQr = false;
    this.cdr.markForCheck();
  }

  get esAdmin(): boolean {
    return this.usuario?.role === 'admin';
  }

  ngOnInit() {
    this.usuario = this.authService.getCurrentUser();
    this.cargarFavoritos();
    this.cargarMoteles();
    this.cargarReservas();
    this.obtenerUbicacionInicial();
  }

  obtenerUbicacionInicial() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.ubicacionUsuario = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude
        };
        this.actualizarDistanciasMoteles();
        this.cdr.markForCheck();
      },
      () => {},
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  }

  calcularDistanciaKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  actualizarDistanciasMoteles() {
    if (!this.ubicacionUsuario) return;
    const { lat, lon } = this.ubicacionUsuario;
    this.todosLosMoteles = this.todosLosMoteles.map((m) => ({
      ...m,
      distanciaKm:
        m.lat && m.lon ? this.calcularDistanciaKm(lat, lon, m.lat, m.lon) : undefined
    }));
    this.moteles = this.todosLosMoteles
      .filter((m) => m.activo !== false)
      .sort((a, b) => (a.distanciaKm ?? 9999) - (b.distanciaKm ?? 9999));
  }

  formatearDistancia(km?: number): string {
    if (km === undefined || km === null || isNaN(km)) return '';
    const mins = Math.max(2, Math.round((km / 25) * 60));
    if (km < 1) {
      return `${Math.round(km * 1000)} m · ~${mins} min`;
    }
    return `${km.toFixed(1)} km · ~${mins} min`;
  }

  formatearPrecioCorto(precio?: string): string {
    if (!precio) return '$--';
    const num = parseInt(precio.replace(/\D/g, ''), 10);
    if (!num) return precio.split('/')[0].trim();
    if (num >= 1000) {
      return `$${Math.round(num / 1000)}k`;
    }
    return `$${num}`;
  }

  get motelesCercanos(): Motel[] {
    let lista = [...this.moteles];
    if (this.radioKm > 0 && this.ubicacionUsuario) {
      lista = lista.filter(
        (m) => m.distanciaKm !== undefined && m.distanciaKm <= this.radioKm
      );
    }
    return lista.sort((a, b) => (a.distanciaKm ?? 9999) - (b.distanciaKm ?? 9999));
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
        this.actualizarDistanciasMoteles();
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

    if (this.filtroEstado === 'activos') {
      lista = lista.filter(m => m.activo !== false);
    } else if (this.filtroEstado === 'inactivos') {
      lista = lista.filter(m => m.activo === false);
    }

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
      const url = this.esAdmin
        ? `${environment.apiUrl}/reservas`
        : `${environment.apiUrl}/reservas/${usuarioId}`;
      const res = await firstValueFrom(
        this.http.get<{ success: boolean; data: Reserva[] }>(url)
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
    if (seccion === 'maestras' && !this.esAdmin) {
      seccion = 'moteles';
    }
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
    this.radiusCircle = null;
    this.motelMarkers.clear();
    const container = document.getElementById('mapa-osm');
    if (!container) return;

    const centroInicial: [number, number] = this.ubicacionUsuario
      ? [this.ubicacionUsuario.lat, this.ubicacionUsuario.lon]
      : [4.662, -74.058];

    this.mapaOsm = L.map('mapa-osm', { zoomControl: false }).setView(centroInicial, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19
    }).addTo(this.mapaOsm);

    if (this.ubicacionUsuario) {
      this.establecerUbicacionUsuario(
        this.ubicacionUsuario.lat,
        this.ubicacionUsuario.lon,
        40,
        false
      );
    } else {
      this.buscarMiUbicacion(false);
    }

    this.renderizarPinesMapa();

    // Permitir tocar en el mapa para fijar la ubicación manualmente
    this.mapaOsm.on('click', (e: any) => {
      if (e?.latlng) {
        this.establecerUbicacionUsuario(e.latlng.lat, e.latlng.lng, 35, false);
      }
    });

    setTimeout(() => this.mapaOsm?.invalidateSize(), 200);
  }

  renderizarPinesMapa() {
    if (!this.mapaOsm) return;

    this.motelMarkers.forEach((marker) => this.mapaOsm?.removeLayer(marker));
    this.motelMarkers.clear();

    const lista = this.motelesCercanos;
    if (!this.motelSeleccionadoMapa && lista.length > 0) {
      this.motelSeleccionadoMapa = lista[0];
    }

    lista.forEach((m) => {
      if (m.lat && m.lon) {
        const esActivo = this.motelSeleccionadoMapa?.id === m.id;
        const pinEl = document.createElement('div');
        pinEl.className = `motel-price-pin motel-gmap-pin${esActivo ? ' pin-activo' : ''}`;
        pinEl.title = `${m.nombre} · ${m.precio}`;
        pinEl.innerHTML =
          '<svg viewBox="0 0 24 32" width="30" height="40" aria-hidden="true"><path d="M12 1C5.925 1 1 5.925 1 12c0 7.5 11 19 11 19s11-11.5 11-19c0-6.075-4.925-11-11-11z" fill="currentColor" stroke="var(--mm-surface)" stroke-width="1.8"/><circle cx="12" cy="12" r="4.2" fill="var(--mm-surface)"/></svg>';

        const priceIcon = L.divIcon({
          className: 'motel-price-pin-wrapper',
          html: pinEl.outerHTML,
          iconSize: [30, 40],
          iconAnchor: [15, 39]
        });

        const marker = L.marker([m.lat, m.lon], { icon: priceIcon })
          .addTo(this.mapaOsm!)
          .on('click', () => {
            this.motelSeleccionadoMapa = m;
            this.renderizarPinesMapa();
            this.ver(m);
          });

        this.motelMarkers.set(m.id, marker);
      }
    });

    this.actualizarCirculoRadio();
  }

  seleccionarMotelEnMapa(m: Motel) {
    this.motelSeleccionadoMapa = m;
    if (this.mapaOsm && m.lat && m.lon) {
      this.mapaOsm.flyTo([m.lat, m.lon], 15, { duration: 0.6 });
    }
    this.renderizarPinesMapa();
    this.cdr.markForCheck();
  }

  cambiarRadioKm(km: number) {
    this.radioKm = km;
    if (this.motelSeleccionadoMapa && !this.motelesCercanos.some(m => m.id === this.motelSeleccionadoMapa?.id)) {
      this.motelSeleccionadoMapa = this.motelesCercanos[0] || null;
    }
    this.renderizarPinesMapa();
    this.cdr.markForCheck();
  }

  actualizarCirculoRadio() {
    if (!this.mapaOsm) return;
    if (this.radiusCircle) {
      this.mapaOsm.removeLayer(this.radiusCircle);
      this.radiusCircle = null;
    }
    if (this.radioKm > 0 && this.ubicacionUsuario) {
      this.radiusCircle = L.circle([this.ubicacionUsuario.lat, this.ubicacionUsuario.lon], {
        radius: this.radioKm * 1000,
        color: '#d4af37',
        fillColor: '#d4af37',
        fillOpacity: 0.06,
        weight: 1.5,
        dashArray: '6, 6'
      }).addTo(this.mapaOsm);
    }
  }

  abrirComoLlegar(m: Motel, event?: Event) {
    event?.stopPropagation();
    if (!m.lat || !m.lon) return;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lon}`, '_blank', 'noopener');
  }

  establecerUbicacionUsuario(lat: number, lon: number, precision = 40, centrar = true) {
    this.ubicacionUsuario = { lat, lon };
    this.actualizarDistanciasMoteles();

    if (!this.mapaOsm) return;

    if (centrar) {
      this.mapaOsm.setView([lat, lon], 14);
    }

    if (this.userMarker) {
      this.mapaOsm.removeLayer(this.userMarker);
    }
    if (this.userCircle) {
      this.mapaOsm.removeLayer(this.userCircle);
    }

    this.userCircle = L.circle([lat, lon], {
      radius: precision,
      color: '#38bdf8',
      fillColor: '#38bdf8',
      fillOpacity: 0.14,
      weight: 1.5
    }).addTo(this.mapaOsm);

    const userIcon = L.divIcon({
      className: 'marcador-usuario-pin',
      html: `
        <div class="user-location-pulse"></div>
        <div class="user-location-dot"></div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    this.userMarker = L.marker([lat, lon], { icon: userIcon, zIndexOffset: 1000 })
      .addTo(this.mapaOsm);

    this.renderizarPinesMapa();
    this.cdr.markForCheck();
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

    if (this.ubicacionUsuario && this.mapaOsm) {
      this.mapaOsm.flyTo([this.ubicacionUsuario.lat, this.ubicacionUsuario.lon], 14, { duration: 0.4 });
    }

    this.buscandoUbicacion = true;
    this.cdr.markForCheck();

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.buscandoUbicacion = false;
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const precision = Math.max(pos.coords.accuracy || 50, 40);

        this.establecerUbicacionUsuario(lat, lon, precision, true);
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
        timeout: 5000,
        maximumAge: 120000
      }
    );
  }

  ver(m: Motel) {
    this.motel = m;
    this.planSeleccionado = 'noche';
    this.resenasMotelActual = [];
    this.reservaForm.patchValue({
      fecha: new Date().toISOString().split('T')[0],
      hora: '20:00'
    });
    this.modal = true;
    this.cargarResenasMotel(m.id);
    this.cdr.markForCheck();
  }

  async cargarResenasMotel(motelId: number | string) {
    try {
      const res = await firstValueFrom(
        this.http.get<{ success: boolean; data: { id: number; estrellas: number; comentario: string; creado_en: string }[] }>(
          `${environment.apiUrl}/moteles/${motelId}/resenas`
        )
      );
      this.resenasMotelActual = res?.data || [];
      this.cdr.markForCheck();
    } catch {
      this.resenasMotelActual = [];
    }
  }

  abrirModalResena(r: Reserva) {
    this.reservaResenaActiva = r;
    this.resenaEstrellas = 5;
    this.resenaComentario = '';
    this.modalResena = true;
    this.cdr.markForCheck();
  }

  cerrarModalResena() {
    this.modalResena = false;
    this.reservaResenaActiva = null;
    this.cdr.markForCheck();
  }

  async enviarResena() {
    if (!this.reservaResenaActiva || this.enviandoResena) return;
    this.enviandoResena = true;
    this.cdr.markForCheck();

    try {
      const res = await firstValueFrom(
        this.http.post<{ success: boolean; message: string }>(
          `${environment.apiUrl}/reservas/${this.reservaResenaActiva.id}/resena`,
          { estrellas: this.resenaEstrellas, comentario: this.resenaComentario }
        )
      );
      this.enviandoResena = false;
      this.modalResena = false;
      this.reservaResenaActiva = null;
      await Promise.all([this.cargarReservas(), Promise.resolve(this.cargarMoteles(false))]);
      this.cdr.markForCheck();

      await this.mostrarAlerta({
        tipo: 'success',
        titulo: '¡Reseña Publicada!',
        mensaje: res?.message || 'Tu calificación anónima ha sido guardada.',
        textoBoton: 'Aceptar'
      });
    } catch (err: any) {
      this.enviandoResena = false;
      this.cdr.markForCheck();
      await this.mostrarAlerta({
        tipo: 'error',
        titulo: 'No se pudo enviar',
        mensaje: err?.error?.message || 'Ocurrió un error al guardar tu reseña.',
        textoBoton: 'Entendido'
      });
    }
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
    const planElegido = this.planSeleccionado;
    const precioElegido = this.precioPlanActual;

    this.guardandoReserva = true;
    this.loadingService.show('Guardando tu reserva en la base de datos...');
    this.cdr.markForCheck();

    try {
      const res = await firstValueFrom(
        this.http.post<{ success: boolean; reservaId?: number; codigo_qr?: string; data?: Reserva }>(`${environment.apiUrl}/reservas`, {
          motel_id: motelSeleccionado.id,
          usuario_id: usuarioId,
          fecha: fechaReserva,
          hora: horaFinal,
          plan: planElegido,
          precio: precioElegido
        })
      );

      this.modal = false;
      this.guardandoReserva = false;
      this.loadingService.hide();
      this.cdr.markForCheck();

      this.cargarReservas();

      const reservaCreada: Reserva = res.data || {
        id: res.reservaId || Date.now(),
        motel_id: Number(motelSeleccionado.id),
        motel_nombre: motelSeleccionado.nombre,
        direccion: motelSeleccionado.direccion,
        fecha: fechaReserva,
        hora: horaFinal,
        precio: motelSeleccionado.precio,
        estado: 'Confirmada',
        codigo_qr: res.codigo_qr
      };

      this.abrirPaseQr(reservaCreada);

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
    if (!this.esAdmin) return;
    this.motelEditandoId = null;
    this.previewFoto = '';
    this.estrellasSeleccionadas = 5;
    this.estrellasHover = 0;
    this.amenidadesSeleccionadas = ['parqueadero', '24h'];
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
    setTimeout(() => this.iniciarMapaPickerAdmin(), 250);
  }

  abrirModalEditarMotel(motel: Motel) {
    if (!this.esAdmin) return;
    this.motelEditandoId = motel.id;
    this.previewFoto = motel.imagen || '';
    const numEstrellas = Math.round(parseFloat(motel.estrellas || '5')) || 5;
    this.estrellasSeleccionadas = Math.min(Math.max(numEstrellas, 1), 5);
    this.estrellasHover = 0;
    this.amenidadesSeleccionadas = [...(motel.amenidades || ['parqueadero', '24h'])];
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
    setTimeout(() => this.iniciarMapaPickerAdmin(), 250);
  }

  iniciarMapaPickerAdmin() {
    this.mapaPickerAdmin?.remove();
    this.mapaPickerAdmin = null;
    this.pickerMarkerAdmin = null;

    const container = document.getElementById('mapa-picker-admin');
    if (!container) return;

    const lat = Number(this.nuevoMotelForm.get('lat')?.value) || 4.675;
    const lon = Number(this.nuevoMotelForm.get('lon')?.value) || -74.055;

    this.mapaPickerAdmin = L.map('mapa-picker-admin', { zoomControl: true }).setView([lat, lon], 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(this.mapaPickerAdmin);

    this.pickerMarkerAdmin = L.marker([lat, lon]).addTo(this.mapaPickerAdmin);

    this.mapaPickerAdmin.on('click', (e: any) => {
      if (e?.latlng) {
        const newLat = Number(e.latlng.lat.toFixed(4));
        const newLon = Number(e.latlng.lng.toFixed(4));
        this.nuevoMotelForm.patchValue({ lat: newLat, lon: newLon });
        this.pickerMarkerAdmin?.setLatLng([newLat, newLon]);
        this.cdr.markForCheck();
      }
    });

    setTimeout(() => this.mapaPickerAdmin?.invalidateSize(), 200);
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
    this.mapaPickerAdmin?.remove();
    this.mapaPickerAdmin = null;
    this.pickerMarkerAdmin = null;
    this.modalNuevoMotel = false;
    this.motelEditandoId = null;
    this.previewFoto = '';
    this.cdr.markForCheck();
  }

  async onFotoSeleccionada(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    try {
      const webpDataUrl = await this.comprimirImagenAWebP(file, 1280, 0.8);
      this.previewFoto = webpDataUrl;
      this.nuevoMotelForm.patchValue({ imagen: webpDataUrl });
      this.cdr.markForCheck();
    } catch {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        this.previewFoto = base64;
        this.nuevoMotelForm.patchValue({ imagen: base64 });
        this.cdr.markForCheck();
      };
      reader.readAsDataURL(file);
    } finally {
      input.value = '';
    }
  }

  private comprimirImagenAWebP(file: File, maxDimension = 1280, quality = 0.8): Promise<string> {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();

      img.onload = () => {
        try {
          URL.revokeObjectURL(objectUrl);
          let { width, height } = img;
          const maxSide = Math.max(width, height);
          if (maxSide > maxDimension) {
            const scale = maxDimension / maxSide;
            width = Math.round(width * scale);
            height = Math.round(height * scale);
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('No se pudo inicializar el canvas'));
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);
          const webp = canvas.toDataURL('image/webp', quality);
          if (!webp.startsWith('data:image/webp')) {
            resolve(canvas.toDataURL('image/jpeg', quality));
            return;
          }
          resolve(webp);
        } catch (err) {
          reject(err);
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('No se pudo leer la imagen'));
      };

      img.src = objectUrl;
    });
  }

  removerFoto() {
    this.previewFoto = '';
    this.nuevoMotelForm.patchValue({ imagen: '' });
    this.cdr.markForCheck();
  }

  usarMiUbicacionParaMotel() {
    navigator.geolocation?.getCurrentPosition(
      pos => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        this.nuevoMotelForm.patchValue({ lat, lon });
        this.pickerMarkerAdmin?.setLatLng([lat, lon]);
        this.mapaPickerAdmin?.setView([lat, lon], 15);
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
      amenidades: this.amenidadesSeleccionadas,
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
    if (pass.length < 6) {
      this.errorClavePerfil = 'La contraseña debe tener al menos 6 caracteres.';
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
