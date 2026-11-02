import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private _visible = signal<boolean>(false);
  private _mensaje = signal<string>('Cargando...');

  readonly visible = this._visible.asReadonly();
  readonly mensaje = this._mensaje.asReadonly();

    show(mensaje: string = 'Cargando...') {
    this._mensaje.set(mensaje);
    this._visible.set(true);
  }

    hide() {
    this._visible.set(false);
  }

    async wrap<T>(promise: Promise<T>, mensaje: string = 'Cargando...'): Promise<T> {
    this.show(mensaje);
    try {
      return await promise;
    } finally {
      this.hide();
    }
  }
}
