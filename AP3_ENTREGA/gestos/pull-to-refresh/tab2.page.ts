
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
  private pressGesture?: ReturnType<GestureController['create']>;
  private pressTimer?: ReturnType<typeof setTimeout>;
  private readonly activePointers = new Map<number, { x: number; y: number }>();
  private pressOrigin?: { x: number; y: number };
  private pinchStartDistance = 0;
  private pinchStartScale = 1;
  zoomScale = 1;
  mostrarMenuContextual = false;
  mensajeContextual = '';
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
    const element = this.pressTarget?.nativeElement;
    if (!element) return;

    // GestureController: long-press real en dispositivos táctiles.
    this.pressGesture = this.gestureCtrl.create({
      el: element,
      threshold: 0,
      gestureName: 'resuelverd-long-press',
      onStart: () => this.programarMenuContextual(),
      onMove: (event) => {
        if (Math.hypot(event.deltaX, event.deltaY) > 10) {
          this.cancelarMenuContextual();
        }
      },
      onEnd: () => this.cancelarMenuContextual()
    });
    this.pressGesture.enable(true);
  }

  ngOnDestroy(): void {
    this.cancelarMenuContextual();
    this.pressGesture?.destroy();
  }

  private programarMenuContextual(): void {
    this.cancelarMenuContextual();
    this.pressTimer = setTimeout(() => {
      this.mostrarMenuContextual = true;
      this.mensajeContextual = '';
      this.cdr.detectChanges();
    }, 750);
  }

  private cancelarMenuContextual(): void {
    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = undefined;
    }
  }

  // Eventos Pointer: permiten probar con ratón y con pantallas táctiles.
  registrarPuntero(event: PointerEvent): void {
    this.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    try {
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    } catch {
      // El navegador puede no permitir capturar el puntero en todos los entornos.
    }

    if (this.activePointers.size === 1) {
      this.pressOrigin = { x: event.clientX, y: event.clientY };
      // Respaldo para escritorio: el GestureController está orientado al tacto.
      if (event.pointerType === 'mouse') this.programarMenuContextual();
    } else if (this.activePointers.size === 2) {
      this.cancelarMenuContextual();
      const [a, b] = Array.from(this.activePointers.values());
      this.pinchStartDistance = this.distanciaPuntos(a, b);
      this.pinchStartScale = this.zoomScale;
    }
  }

  moverPuntero(event: PointerEvent): void {
    if (!this.activePointers.has(event.pointerId)) return;
    this.activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (this.activePointers.size >= 2) {
      this.cancelarMenuContextual();
      const [a, b] = Array.from(this.activePointers.values());
      const currentDistance = this.distanciaPuntos(a, b);
      if (this.pinchStartDistance > 0) {
        this.zoomScale = Math.max(1, Math.min(3, this.pinchStartScale * currentDistance / this.pinchStartDistance));
      }
      return;
    }

    if (this.pressOrigin && event.pointerType === 'mouse') {
      const moved = Math.hypot(event.clientX - this.pressOrigin.x, event.clientY - this.pressOrigin.y);
      if (moved > 10) this.cancelarMenuContextual();
    }
  }

  liberarPuntero(event: PointerEvent): void {
    this.activePointers.delete(event.pointerId);
    if (event.pointerType === 'mouse') this.cancelarMenuContextual();
    if (this.activePointers.size < 2) {
      this.pinchStartDistance = 0;
      this.pinchStartScale = this.zoomScale;
    }
    if (this.activePointers.size === 0) this.pressOrigin = undefined;
  }

  salirPuntero(event: PointerEvent): void {
    // No cancelar durante un pinch: ambos dedos pueden salir del borde de la imagen.
    if (event.pointerType === 'mouse') this.cancelarMenuContextual();
  }

  private distanciaPuntos(a: { x: number; y: number }, b: { x: number; y: number }): number {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  zoomConRueda(event: WheelEvent): void {
    // Ctrl + rueda permite probar el zoom en escritorio; la rueda normal sigue desplazando la página.
    if (!event.ctrlKey) return;
    event.preventDefault();
    this.zoomScale = Math.max(1, Math.min(3, this.zoomScale + (event.deltaY < 0 ? 0.1 : -0.1)));
  }

  aumentarZoom(): void {
    this.zoomScale = Math.min(3, Number((this.zoomScale + 0.25).toFixed(2)));
  }

  reducirZoom(): void {
    this.zoomScale = Math.max(1, Number((this.zoomScale - 0.25).toFixed(2)));
  }

  restablecerZoom(): void {
    this.zoomScale = 1;
  }

  seleccionarOpcionContextual(opcion: string): void {
    this.mensajeContextual = `${opcion}: acción de demostración seleccionada.`;
  }

  cerrarMenuContextual(): void {
    this.mostrarMenuContextual = false;
    this.mensajeContextual = '';
  }

  async refrescar(event: CustomEvent): Promise<void> {
    try {
      await this.cargarProfesionales();
    } finally {
      await (event.target as HTMLIonRefresherElement).complete();
    }
  }

  eliminarSolicitudDemo(): void {
    this.solicitudDemo = false;
  }

  restaurarSolicitudDemo(): void {
    this.solicitudDemo = true;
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
