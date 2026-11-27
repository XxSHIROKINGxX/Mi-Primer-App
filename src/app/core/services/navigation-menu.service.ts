import { Injectable, inject, signal } from '@angular/core';
import { MenuController } from '@ionic/angular';

/**
 * Controla el comportamiento adaptable del menú principal de ResuelveRD.
 * En escritorio pliega/despliega el ion-split-pane; en móvil abre/cierra
 * el menú como panel superpuesto.
 */
@Injectable({ providedIn: 'root' })
export class NavigationMenuService {
  private readonly menuController = inject(MenuController);

  /** Estado de la barra lateral para escritorio. */
  readonly sidebarExpanded = signal(true);

  toggle(): void {
    const isDesktop =
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 992px)').matches;

    if (isDesktop) {
      this.sidebarExpanded.update((expanded) => !expanded);
      return;
    }

    void this.menuController.toggle('resuelve-menu');
  }
}
