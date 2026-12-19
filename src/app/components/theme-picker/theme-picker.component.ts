import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonIcon, IonPopover } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { colorPaletteOutline, refreshOutline } from 'ionicons/icons';
import { ThemeService } from '../../services/theme.service';

@Component({
  selector: 'app-theme-picker',
  standalone: true,
  imports: [CommonModule, IonIcon, IonPopover],
  template: `
    <button
      type="button"
      class="btn-palette-trigger"
      [class.abierto]="abierto()"
      (click)="abrir($event)"
      title="Personalizar colores"
      aria-label="Personalizar colores de la aplicación">
      <ion-icon name="color-palette-outline"></ion-icon>
    </button>

    <ion-popover
      class="mm-theme-popover"
      [isOpen]="abierto()"
      [event]="popoverEvent()"
      [dismissOnSelect]="false"
      side="bottom"
      alignment="end"
      (didDismiss)="cerrar()">
      <ng-template>
        <div class="theme-panel">
          <div class="panel-section">
            <div class="panel-header-row">
              <span class="panel-label">Color principal</span>
              <button type="button" class="btn-reset-theme" (click)="theme.reset()" title="Restablecer tema">
                <ion-icon name="refresh-outline"></ion-icon>
                <span>Original</span>
              </button>
            </div>
            <div class="swatches-grid">
              @for (p of theme.primaries; track p.id) {
                <button
                  type="button"
                  class="swatch-btn"
                  [class.activo]="theme.currentPrimaryId() === p.id"
                  [style.background]="p.hex"
                  [title]="p.label"
                  [attr.aria-label]="'Color principal ' + p.label"
                  (click)="theme.setPrimary(p.id)">
                </button>
              }
            </div>
          </div>

          <div class="panel-divider"></div>

          <div class="panel-section">
            <span class="panel-label">Fondo y superficie</span>
            <div class="swatches-grid">
              @for (s of theme.surfaces; track s.id) {
                <button
                  type="button"
                  class="swatch-btn swatch-surface"
                  [class.activo]="theme.currentSurfaceId() === s.id"
                  [class.swatch-light]="s.isLight"
                  [style.background]="s.swatch"
                  [title]="s.label"
                  [attr.aria-label]="'Fondo ' + s.label"
                  (click)="theme.setSurface(s.id)">
                </button>
              }
            </div>
          </div>
        </div>
      </ng-template>
    </ion-popover>
  `,
  styles: [`
    :host {
      display: inline-flex;
      align-items: center;
    }

    .btn-palette-trigger {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      border: 1px solid var(--mm-border);
      background: var(--mm-surface);
      color: var(--mm-ink);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: border-color 0.18s ease, background-color 0.18s ease, color 0.18s ease;

      ion-icon {
        font-size: 1.18rem;
      }

      &:hover,
      &.abierto {
        border-color: var(--mm-accent);
        color: var(--mm-accent);
        background: var(--mm-surface-elevated);
      }
    }

    .theme-panel {
      width: 268px;
      background: var(--mm-surface);
      color: var(--mm-ink);
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      box-sizing: border-box;
    }

    .panel-section {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .panel-header-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .panel-label {
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--mm-muted);
      letter-spacing: 0.2px;
    }

    .btn-reset-theme {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 8px;
      border-radius: 999px;
      border: 1px solid var(--mm-border);
      background: transparent;
      color: var(--mm-muted);
      font-size: 0.72rem;
      font-weight: 600;
      cursor: pointer;
      transition: color 0.15s ease, border-color 0.15s ease;

      ion-icon {
        font-size: 0.85rem;
      }

      &:hover {
        color: var(--mm-ink);
        border-color: var(--mm-accent);
      }
    }

    .panel-divider {
      height: 1px;
      background: var(--mm-border);
    }

    .swatches-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 9px;
    }

    .swatch-btn {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 1.5px solid rgba(255, 255, 255, 0.2);
      padding: 0;
      cursor: pointer;
      transition: transform 0.15s ease, box-shadow 0.15s ease;

      &:hover {
        transform: scale(1.14);
      }

      &.swatch-light {
        border-color: rgba(15, 23, 42, 0.25);
      }

      &.activo {
        transform: scale(1.08);
        box-shadow: 0 0 0 2px var(--mm-surface), 0 0 0 4px var(--mm-accent);
      }
    }
  `]
})
export class ThemePickerComponent {
  readonly theme = inject(ThemeService);
  readonly abierto = signal(false);
  readonly popoverEvent = signal<Event | undefined>(undefined);

  constructor() {
    addIcons({ colorPaletteOutline, refreshOutline });
  }

  abrir(event: Event): void {
    this.popoverEvent.set(event);
    this.abierto.set(true);
  }

  cerrar(): void {
    this.abierto.set(false);
    this.popoverEvent.set(undefined);
  }
}
