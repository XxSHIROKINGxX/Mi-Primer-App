import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { SidebarToggleComponent } from '../../../src/app/shared/sidebar-toggle.component';
import {
  IonHeader,
  IonToolbar,
  IonContent,
  IonCard,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  IonFab,
  IonFabButton
} from '@ionic/angular';

interface CategoriaServicio {
  nombre: string;
  icono: string;
  color: string;
}

@Component({
  selector: 'app-tab1',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
  imports: [
    FormsModule,
    RouterLink,
    NgClass,
    SidebarToggleComponent,
    IonHeader,
    IonToolbar,
    IonContent,
    IonCard,
    IonList,
    IonItem,
    IonLabel,
    IonIcon,
    IonFab,
    IonFabButton
  ]
})
export class Tab1Page {
  private readonly router = inject(Router);

  busquedaInicio = '';

  readonly categorias: CategoriaServicio[] = [
    { nombre: 'Plomería', icono: '🔧', color: 'plumbing' },
    { nombre: 'Electricidad', icono: '⚡', color: 'electricity' },
    { nombre: 'Limpieza', icono: '🧹', color: 'cleaning' },
    { nombre: 'Refrigeración', icono: '❄️', color: 'cooling' },
    { nombre: 'Pintura', icono: '🎨', color: 'painting' },
    { nombre: 'Informática', icono: '💻', color: 'technology' },
    { nombre: 'Mecánica', icono: '🔩', color: 'mechanics' },
    { nombre: 'Jardinería', icono: '🌱', color: 'gardening' }
  ];

  ejecutarBusqueda(): void {
    const termino = this.busquedaInicio.trim();
    void this.router.navigate(['/tabs/tab2'], {
      queryParams: termino ? { busqueda: termino } : {}
    });
  }

  buscarCategoria(categoria: string): void {
    this.busquedaInicio = categoria;
    void this.router.navigate(['/tabs/tab2'], {
      queryParams: { busqueda: categoria }
    });
  }

  abrirDirectorio(): void {
    void this.router.navigate(['/tabs/tab2'], {
      queryParams: { focus: 'directorio' }
    });
  }

  abrirContacto(): void {
    void this.router.navigate(['/tabs/tab2'], {
      queryParams: { focus: 'contacto' }
    });
  }

  registrarComoProfesional(): void {
    void this.router.navigate(['/acceso'], {
      queryParams: { tipo: 'profesional' }
    });
  }
}
