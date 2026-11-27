import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { SidebarToggleComponent } from '../shared/sidebar-toggle.component';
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
  templateUrl: './tab1.page.html',
  styleUrls: ['./tab1.page.scss'],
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
  mostrarFiltros = false;
  especialidadFiltro = '';
  municipioFiltro = '';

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
    this.aplicarFiltrosInicio();
  }

  alternarFiltros(): void {
    this.mostrarFiltros = !this.mostrarFiltros;
  }

  limpiarFiltrosInicio(): void {
    this.busquedaInicio = '';
    this.especialidadFiltro = '';
    this.municipioFiltro = '';
  }

  aplicarFiltrosInicio(): void {
    const termino = this.busquedaInicio.trim();
    const especialidad = this.especialidadFiltro.trim();
    const municipio = this.municipioFiltro.trim();

    void this.router.navigate(['/tabs/tab2'], {
      queryParams: {
        ...(termino ? { busqueda: termino } : {}),
        ...(especialidad ? { especialidad } : {}),
        ...(municipio ? { municipio } : {})
      }
    });
    this.mostrarFiltros = false;
  }

  buscarCategoria(categoria: string): void {
    this.busquedaInicio = categoria;
    this.especialidadFiltro = categoria;
    void this.router.navigate(['/tabs/tab2'], {
      queryParams: { busqueda: categoria, especialidad: categoria }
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
