import { Injectable, signal } from '@angular/core';

export interface PrimaryPalette {
  id: string;
  label: string;
  hex: string;
  contrast: string;
  soft: string;
  border: string;
}

export interface SurfacePalette {
  id: string;
  label: string;
  swatch: string;
  isLight: boolean;
  bg: string;
  surface: string;
  elevated: string;
  inputBg: string;
  toolbarBg: string;
  sidebarBg: string;
  ink: string;
  muted: string;
  subtle: string;
  border: string;
  rowHover: string;
  ctaBg: string;
  ctaInk: string;
}

export const PRIMARY_PALETTES: PrimaryPalette[] = [
  { id: 'champagne', label: 'Champán', hex: '#d6b78d', contrast: '#0d0b0e', soft: 'rgba(214, 183, 141, 0.14)', border: 'rgba(214, 183, 141, 0.36)' },
  { id: 'emerald',   label: 'Esmeralda', hex: '#10b981', contrast: '#04140e', soft: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.38)' },
  { id: 'green',     label: 'Verde', hex: '#22c55e', contrast: '#05170b', soft: 'rgba(34, 197, 94, 0.15)', border: 'rgba(34, 197, 94, 0.38)' },
  { id: 'lime',      label: 'Lima', hex: '#84cc16', contrast: '#0f1703', soft: 'rgba(132, 204, 22, 0.15)', border: 'rgba(132, 204, 22, 0.38)' },
  { id: 'orange',    label: 'Naranja', hex: '#f97316', contrast: '#1a0a02', soft: 'rgba(249, 115, 22, 0.15)', border: 'rgba(249, 115, 22, 0.38)' },
  { id: 'amber',     label: 'Ámbar', hex: '#f59e0b', contrast: '#180f02', soft: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.38)' },
  { id: 'teal',      label: 'Turquesa', hex: '#14b8a6', contrast: '#041412', soft: 'rgba(20, 184, 166, 0.15)', border: 'rgba(20, 184, 166, 0.38)' },
  { id: 'cyan',      label: 'Cian', hex: '#06b6d4', contrast: '#031317', soft: 'rgba(6, 182, 212, 0.15)', border: 'rgba(6, 182, 212, 0.38)' },
  { id: 'blue',      label: 'Azul', hex: '#3b82f6', contrast: '#ffffff', soft: 'rgba(59, 130, 246, 0.16)', border: 'rgba(59, 130, 246, 0.4)' },
  { id: 'indigo',    label: 'Índigo', hex: '#6366f1', contrast: '#ffffff', soft: 'rgba(99, 102, 241, 0.16)', border: 'rgba(99, 102, 241, 0.4)' },
  { id: 'violet',    label: 'Violeta', hex: '#8b5cf6', contrast: '#ffffff', soft: 'rgba(139, 92, 246, 0.16)', border: 'rgba(139, 92, 246, 0.4)' },
  { id: 'purple',    label: 'Púrpura', hex: '#a855f7', contrast: '#ffffff', soft: 'rgba(168, 85, 247, 0.16)', border: 'rgba(168, 85, 247, 0.4)' },
  { id: 'pink',      label: 'Rosa', hex: '#ec4899', contrast: '#ffffff', soft: 'rgba(236, 72, 153, 0.16)', border: 'rgba(236, 72, 153, 0.4)' },
  { id: 'rose',      label: 'Rubí', hex: '#e11d48', contrast: '#ffffff', soft: 'rgba(225, 29, 72, 0.16)', border: 'rgba(225, 29, 72, 0.4)' }
];

export const SURFACE_PALETTES: SurfacePalette[] = [
  {
    id: 'obsidian',
    label: 'Obsidiana',
    swatch: '#18141c',
    isLight: false,
    bg: '#0d0b0e',
    surface: '#151218',
    elevated: '#1e1923',
    inputBg: '#0f0d12',
    toolbarBg: 'rgba(13, 11, 14, 0.88)',
    sidebarBg: '#110e14',
    ink: '#f4efe6',
    muted: '#9e95a3',
    subtle: '#6e6575',
    border: 'rgba(244, 239, 230, 0.09)',
    rowHover: 'rgba(244, 239, 230, 0.035)',
    ctaBg: '#f4efe6',
    ctaInk: '#0d0b0e'
  },
  {
    id: 'slate',
    label: 'Pizarra',
    swatch: '#334155',
    isLight: false,
    bg: '#0b1120',
    surface: '#111827',
    elevated: '#1e293b',
    inputBg: '#0f172a',
    toolbarBg: 'rgba(11, 17, 32, 0.9)',
    sidebarBg: '#0f172a',
    ink: '#f1f5f9',
    muted: '#94a3b8',
    subtle: '#64748b',
    border: 'rgba(241, 245, 249, 0.09)',
    rowHover: 'rgba(241, 245, 249, 0.035)',
    ctaBg: '#f1f5f9',
    ctaInk: '#0b1120'
  },
  {
    id: 'zinc',
    label: 'Grafito',
    swatch: '#3f3f46',
    isLight: false,
    bg: '#09090b',
    surface: '#141417',
    elevated: '#1f1f24',
    inputBg: '#0d0d10',
    toolbarBg: 'rgba(9, 9, 11, 0.9)',
    sidebarBg: '#111114',
    ink: '#fafafa',
    muted: '#a1a1aa',
    subtle: '#71717a',
    border: 'rgba(250, 250, 250, 0.09)',
    rowHover: 'rgba(250, 250, 250, 0.035)',
    ctaBg: '#fafafa',
    ctaInk: '#09090b'
  },
  {
    id: 'stone',
    label: 'Piedra cálida',
    swatch: '#44403c',
    isLight: false,
    bg: '#100e0d',
    surface: '#191614',
    elevated: '#24201d',
    inputBg: '#12100f',
    toolbarBg: 'rgba(16, 14, 13, 0.9)',
    sidebarBg: '#151311',
    ink: '#f5f5f4',
    muted: '#a8a29e',
    subtle: '#78716c',
    border: 'rgba(245, 245, 244, 0.09)',
    rowHover: 'rgba(245, 245, 244, 0.035)',
    ctaBg: '#f5f5f4',
    ctaInk: '#100e0d'
  },
  {
    id: 'midnight',
    label: 'Azul noche',
    swatch: '#1e3a5f',
    isLight: false,
    bg: '#071321',
    surface: '#0d1d31',
    elevated: '#142a44',
    inputBg: '#091727',
    toolbarBg: 'rgba(7, 19, 33, 0.9)',
    sidebarBg: '#0a1829',
    ink: '#eef6ff',
    muted: '#93adc9',
    subtle: '#5f7c9b',
    border: 'rgba(238, 246, 255, 0.1)',
    rowHover: 'rgba(238, 246, 255, 0.04)',
    ctaBg: '#eef6ff',
    ctaInk: '#071321'
  },
  {
    id: 'velvet',
    label: 'Ciruela',
    swatch: '#4a2545',
    isLight: false,
    bg: '#130914',
    surface: '#1d1020',
    elevated: '#29182e',
    inputBg: '#160b18',
    toolbarBg: 'rgba(19, 9, 20, 0.9)',
    sidebarBg: '#180c1a',
    ink: '#f8eff7',
    muted: '#b79eb8',
    subtle: '#7c647e',
    border: 'rgba(248, 239, 247, 0.1)',
    rowHover: 'rgba(248, 239, 247, 0.04)',
    ctaBg: '#f8eff7',
    ctaInk: '#130914'
  },
  {
    id: 'forest',
    label: 'Bosque',
    swatch: '#1f4037',
    isLight: false,
    bg: '#07120e',
    surface: '#0e1d17',
    elevated: '#162b22',
    inputBg: '#0a1611',
    toolbarBg: 'rgba(7, 18, 14, 0.9)',
    sidebarBg: '#0b1813',
    ink: '#edf7f2',
    muted: '#8eb2a1',
    subtle: '#5a7e6e',
    border: 'rgba(237, 247, 242, 0.09)',
    rowHover: 'rgba(237, 247, 242, 0.04)',
    ctaBg: '#edf7f2',
    ctaInk: '#07120e'
  },
  {
    id: 'ivory',
    label: 'Marfil claro',
    swatch: '#e8e2d5',
    isLight: true,
    bg: '#f5f1e8',
    surface: '#ffffff',
    elevated: '#ebe5d8',
    inputBg: '#faf8f3',
    toolbarBg: 'rgba(255, 255, 255, 0.92)',
    sidebarBg: '#ffffff',
    ink: '#18141c',
    muted: '#5d5563',
    subtle: '#8b8292',
    border: 'rgba(24, 20, 28, 0.11)',
    rowHover: 'rgba(24, 20, 28, 0.035)',
    ctaBg: '#18141c',
    ctaInk: '#f5f1e8'
  },
  {
    id: 'snow',
    label: 'Blanco limpio',
    swatch: '#f1f5f9',
    isLight: true,
    bg: '#f4f6fa',
    surface: '#ffffff',
    elevated: '#e9eef5',
    inputBg: '#f8fafc',
    toolbarBg: 'rgba(255, 255, 255, 0.92)',
    sidebarBg: '#ffffff',
    ink: '#0f172a',
    muted: '#475569',
    subtle: '#64748b',
    border: 'rgba(15, 23, 42, 0.1)',
    rowHover: 'rgba(15, 23, 42, 0.035)',
    ctaBg: '#0f172a',
    ctaInk: '#ffffff'
  }
];

interface SavedTheme {
  primaryId: string;
  surfaceId: string;
}

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly STORAGE_KEY = 'motel_map_theme_v1';

  readonly primaries = PRIMARY_PALETTES;
  readonly surfaces = SURFACE_PALETTES;

  readonly currentPrimaryId = signal<string>('champagne');
  readonly currentSurfaceId = signal<string>('obsidian');

  init(): void {
    try {
      const raw = localStorage.getItem(this.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedTheme>;
        if (parsed.primaryId && this.primaries.some(p => p.id === parsed.primaryId)) {
          this.currentPrimaryId.set(parsed.primaryId);
        }
        if (parsed.surfaceId && this.surfaces.some(s => s.id === parsed.surfaceId)) {
          this.currentSurfaceId.set(parsed.surfaceId);
        }
      }
    } catch {
      // Ignore storage errors
    }
    this.applyTheme();
  }

  setPrimary(id: string): void {
    if (!this.primaries.some(p => p.id === id)) return;
    this.currentPrimaryId.set(id);
    this.save();
    this.applyTheme();
  }

  setSurface(id: string): void {
    if (!this.surfaces.some(s => s.id === id)) return;
    this.currentSurfaceId.set(id);
    this.save();
    this.applyTheme();
  }

  reset(): void {
    this.currentPrimaryId.set('champagne');
    this.currentSurfaceId.set('obsidian');
    this.save();
    this.applyTheme();
  }

  private save(): void {
    try {
      const payload: SavedTheme = {
        primaryId: this.currentPrimaryId(),
        surfaceId: this.currentSurfaceId()
      };
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }

  private applyTheme(): void {
    const primary = this.primaries.find(p => p.id === this.currentPrimaryId()) || this.primaries[0];
    const surface = this.surfaces.find(s => s.id === this.currentSurfaceId()) || this.surfaces[0];
    const root = document.documentElement;

    root.style.setProperty('--mm-bg', surface.bg);
    root.style.setProperty('--mm-surface', surface.surface);
    root.style.setProperty('--mm-surface-elevated', surface.elevated);
    root.style.setProperty('--mm-input-bg', surface.inputBg);
    root.style.setProperty('--mm-toolbar-bg', surface.toolbarBg);
    root.style.setProperty('--mm-sidebar-bg', surface.sidebarBg);
    root.style.setProperty('--mm-ink', surface.ink);
    root.style.setProperty('--mm-muted', surface.muted);
    root.style.setProperty('--mm-subtle', surface.subtle);
    root.style.setProperty('--mm-border', surface.border);
    root.style.setProperty('--mm-row-hover', surface.rowHover);
    root.style.setProperty('--mm-cta-bg', primary.id === 'champagne' ? surface.ctaBg : primary.hex);
    root.style.setProperty('--mm-cta-ink', primary.id === 'champagne' ? surface.ctaInk : primary.contrast);
    root.style.setProperty('--mm-cta-hover', primary.id === 'champagne' ? primary.hex : primary.hex);

    root.style.setProperty('--mm-accent', primary.hex);
    root.style.setProperty('--mm-accent-contrast', primary.contrast);
    root.style.setProperty('--mm-accent-soft', primary.soft);
    root.style.setProperty('--mm-border-strong', primary.border);

    // Mantener compatibilidad con variables legacy
    root.style.setProperty('--luxury-bg', surface.bg);
    root.style.setProperty('--luxury-surface', surface.surface);
    root.style.setProperty('--luxury-card', surface.elevated);
    root.style.setProperty('--luxury-border', surface.border);
    root.style.setProperty('--luxury-gold', primary.hex);
    root.style.setProperty('--luxury-gold-bright', primary.hex);
    root.style.setProperty('--luxury-text', surface.ink);
    root.style.setProperty('--luxury-muted', surface.muted);

    document.body.classList.toggle('mm-light-mode', surface.isLight);
  }
}
