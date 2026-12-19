import { Component, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { LoadingComponent } from './components/loading/loading.component';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  standalone: true,
  imports: [IonApp, IonRouterOutlet, LoadingComponent],
})
export class AppComponent {
  private themeService = inject(ThemeService);

  constructor() {
    this.themeService.init();
  }
}
