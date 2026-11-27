
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, OnDestroy, ViewChild, inject, type OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GestureController, IonContent, IonRefresher, IonRefresherContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItemSliding, IonItemOptions, IonItemOption, IonItem, IonLabel, IonMenuButton } from '@ionic/angular';

import { SupabaseService } from '../core/services/supabase';

interface Profesional {
  id: string;
  nombre_completo: string | null;
  telefono: string | null;
  tipo_usuario: string;
  especialidad?: string | null;
  municipio?: string | null;
  experiencia?: string | null;
  foto_url?: string | null;
  verificado?: boolean | null;
}

@Component({
  selector: 'app-tab2',
  templateUrl: './tab2.page.html',
  styleUrls: ['./tab2.page.scss'],
  imports: [FormsModule, IonContent, IonRefresher, IonRefresherContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItemSliding, IonItemOptions, IonItemOption, IonItem, IonLabel, IonMenuButton]
})
export class Tab2Page implements OnInit, AfterViewInit, OnDestroy {

  private readonly supabase = inject(SupabaseService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly gestureCtrl = inject(GestureController);

  @ViewChild('pressTarget') pressTarget?: ElementRef<HTMLElement>;
  @ViewChild('zoomImage') zoomImage?: ElementRef<HTMLImageElement>;
  private pressGesture?: ReturnType<GestureController['create']>;
  private pressTimer?: ReturnType<typeof setTimeout>;
  private pinchStartDistance = 0;
  zoomScale = 1;
  solicitudDemo = true;

  profesionales: Profesional[] = [];

  busqueda = '';
  especialidadSeleccionada = '';
  municipioSeleccionado = '';

  cargando = false;
  error = '';

  ngOnInit(): void {
    void this.cargarProfesionales();
  }

  ngAfterViewInit(): void {
    if (!this.pressTarget) return;
    this.pressGesture = this.gestureCtrl.create({
      el: this.pressTarget.nativeElement,
      threshold: 0,
      gestureName: 'resuelverd-long-press',
      onStart: () => {
        this.pressTimer = setTimeout(() => {
          window.alert('Opciones del profesional: Ver perfil · Contactar · Guardar favorito');
        }, 800);
      },
      onEnd: () => {
        if (this.pressTimer) clearTimeout(this.pressTimer);
      }
    });
    this.pressGesture.enable(true);
  }

  ngOnDestroy(): void {
    if (this.pressTimer) clearTimeout(this.pressTimer);
    this.pressGesture?.destroy();
  }

  async refrescar(event: CustomEvent): Promise<void> {
    await this.cargarProfesionales();
    (event.target as HTMLIonRefresherElement).complete();
  }

  eliminarSolicitudDemo(): void {
    this.solicitudDemo = false;
  }

  iniciarPinch(event: TouchEvent): void {
    if (event.touches.length === 2) {
      this.pinchStartDistance = this.distancia(event.touches[0], event.touches[1]);
    }
  }

  moverPinch(event: TouchEvent): void {
    if (event.touches.length !== 2 || !this.pinchStartDistance) return;
    event.preventDefault();
    const actual = this.distancia(event.touches[0], event.touches[1]);
    this.zoomScale = Math.max(1, Math.min(3, actual / this.pinchStartDistance));
  }

  finalizarPinch(): void {
    this.pinchStartDistance = 0;
  }

  private distancia(a: Touch, b: Touch): number {
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }

  // =====================================
  // CARGAR PROFESIONALES
  // =====================================

  async cargarProfesionales(): Promise<void> {

    this.cargando = true;
    this.error = '';

    this.cdr.detectChanges();

    try {

      const { data, error } = await this.supabase.client
        .from('perfiles')
        .select('*')
        .eq('tipo_usuario', 'profesional')
        .order('nombre_completo', { ascending: true });

      if (error) {
        this.error = `No se pudieron cargar los profesionales: ${error.message}`;
        return;
      }

      this.profesionales = (data ?? []) as unknown as Profesional[];

    } catch (error: unknown) {

      this.error = error instanceof Error
        ? error.message
        : 'Ocurrió un error al consultar los profesionales.';

    } finally {

      this.cargando = false;
      this.cdr.detectChanges();

    }
  }

  // =====================================
  // FILTRAR PROFESIONALES
  // =====================================

  get profesionalesFiltrados(): Profesional[] {

    const texto = this.busqueda.trim().toLowerCase();

    return this.profesionales.filter((profesional) => {

      const coincideBusqueda =
        !texto ||
        [
          profesional.nombre_completo,
          profesional.especialidad,
          profesional.municipio
        ].some(valor =>
          (valor ?? '').toLowerCase().includes(texto)
        );

      const coincideEspecialidad =
        !this.especialidadSeleccionada ||
        profesional.especialidad === this.especialidadSeleccionada;

      const coincideMunicipio =
        !this.municipioSeleccionado ||
        profesional.municipio === this.municipioSeleccionado;

      return coincideBusqueda &&
        coincideEspecialidad &&
        coincideMunicipio;

    });
  }

  // =====================================
  // ESPECIALIDADES
  // =====================================

  get especialidadesDisponibles(): string[] {

    return Array.from(
      new Set(
        this.profesionales
          .map(p => p.especialidad?.trim())
          .filter((valor): valor is string => !!valor)
      )
    ).sort((a, b) => a.localeCompare(b, 'es'));

  }

  // =====================================
  // MUNICIPIOS
  // =====================================

  get municipiosDisponibles(): string[] {

    return Array.from(
      new Set(
        this.profesionales
          .map(p => p.municipio?.trim())
          .filter((valor): valor is string => !!valor)
      )
    ).sort((a, b) => a.localeCompare(b, 'es'));

  }

  // =====================================
  // INICIALES
  // =====================================

  iniciales(nombre: string | null): string {

    const partes = (nombre ?? 'Profesional')
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    return partes
      .slice(0, 2)
      .map(parte => parte.charAt(0).toUpperCase())
      .join('') || 'PR';

  }

  // =====================================
  // GENERAR ENLACE DE WHATSAPP
  // =====================================

  enlaceWhatsApp(telefono: string | null): string {

    if (!telefono) {
      return '';
    }

    let numero = telefono.replace(/\D/g, '');

    // República Dominicana: código de país 1
    if (numero.length === 10) {
      numero = '1' + numero;
    }

    // Validar número internacional de RD
    if (numero.length !== 11 || !numero.startsWith('1')) {
      return '';
    }

    const mensaje = encodeURIComponent(
      'Hola, vi tu perfil en ResuelveRD y me interesa conocer más sobre tus servicios.'
    );

    return `https://wa.me/${numero}?text=${mensaje}`;
  }


  // =====================================
  // LIMPIAR FILTROS
  // =====================================

  limpiarFiltros(): void {

    this.busqueda = '';
    this.especialidadSeleccionada = '';
    this.municipioSeleccionado = '';

  }

}
