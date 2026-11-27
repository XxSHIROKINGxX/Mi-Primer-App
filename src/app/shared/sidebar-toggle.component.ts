import { Component, inject } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { NavigationMenuService } from '../core/services/navigation-menu.service';

@Component({
  selector: 'app-sidebar-toggle',
  standalone: true,
  imports: [IonButton, IonIcon],
  template: `
    <ion-button
      type="button"
      fill="clear"
      class="sidebar-toggle-button"
      aria-label="Ocultar o mostrar el menú lateral"
      title="Ocultar o mostrar el menú lateral"
      (click)="toggleMenu()">
      <ion-icon name="menu-outline" slot="icon-only"></ion-icon>
    </ion-button>
  `,
  styles: [`
    :host {
      display: inline-flex;
      flex: 0 0 auto;
      align-items: center;
    }

    .sidebar-toggle-button {
      --color: #1c477f;
      --padding-start: 8px;
      --padding-end: 8px;
      --border-radius: 10px;
      min-width: 42px;
      min-height: 42px;
      margin: 0 8px 0 0;
      font-size: 23px;
    }
  `]
})
export class SidebarToggleComponent {
  private readonly navigationMenu = inject(NavigationMenuService);

  toggleMenu(): void {
    this.navigationMenu.toggle();
  }
}
