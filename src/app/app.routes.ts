
import type { Routes } from '@angular/router';

export const routes: Routes = [
  // Pantalla de bienvenida
  {
    path: '',
    redirectTo: 'bienvenida',
    pathMatch: 'full'
  },

  {
    path: 'bienvenida',
    loadComponent: () =>
      import('./pages/bienvenida/bienvenida.page')
        .then((m) => m.BienvenidaPage)
  },

  // Inicio de sesión y registro
  {
    path: 'acceso',
    loadComponent: () =>
      import('./pages/acceso/acceso.page')
        .then((m) => m.AccesoPage)
  },

  // Panel principal de Ionic
  {
    path: '',
    loadChildren: () =>
      import('./tabs/tabs.routes')
        .then((m) => m.routes)
  },

  // Rutas no encontradas
  {
    path: '**',
    redirectTo: 'bienvenida'
  }
];
