
import { ChangeDetectorRef, Component, ViewChild, inject } from '@angular/core';
import type { ElementRef, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { IonContent, IonRefresher, IonRefresherContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItemSliding, IonItemOptions, IonItemOption, IonItem, IonLabel } from '@ionic/angular';
import type { Subscription } from 'rxjs';

import { SupabaseService } from '../core/services/supabase';
import { SidebarToggleComponent } from '../shared/sidebar-toggle.component';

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
  imports: [FormsModule, IonContent, IonRefresher, IonRefresherContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonList, IonItemSliding, IonItemOptions, IonItemOption, IonItem, IonLabel, SidebarToggleComponent]
})
export class Tab2Page implements OnInit, OnDestroy {

  private readonly supabase = inject(SupabaseService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly route = inject(ActivatedRoute);
  private queryParamsSubscription?: Subscription;
  modoContacto = false;

  @ViewChild(IonContent) private pageContent?: IonContent;
  @ViewChild('solicitudSliding') solicitudSliding?: IonItemSliding;
  private swipeStart?: { x: number; y: number; pointerId: number };
  private longPressPointerId?: number;
  private pressTimer?: ReturnType<typeof setTimeout>;
  @ViewChild('imageFrame') imageFrame?: ElementRef<HTMLDivElement>;
  private readonly activePointers = new Map<number, { x: number; y: number; onImage: boolean }>();
  private pressOrigin?: { x: number; y: number };
  private pinchStartDistance = 0;
  private pinchStartScale = 1;
  private panPointerId?: number;
  private panStartPoint?: { x: number; y: number };
  private panStartOffset = { x: 0, y: 0 };
  zoomScale = 1;
  panX = 0;
  panY = 0;
  mostrarMenuContextual = false;
  mensajeContextual = '';
  solicitudDemo = true;
  mensajeRefresher = '';
  pullRefreshDragDistance = 0;
  pullRefreshManualActive = false;
  private pullRefreshStart?: { pointerId: number; startY: number };
  private refreshInProgress = false;

  profesionales: Profesional[] = [];

  busqueda = '';
  especialidadSeleccionada = '';
  municipioSeleccionado = '';

  cargando = false;
  error = '';

  ngOnInit(): void {
    this.queryParamsSubscription = this.route.queryParamMap.subscribe((params) => {
      this.busqueda = params.get('busqueda') ?? '';
      this.especialidadSeleccionada = params.get('especialidad') ?? '';
      this.municipioSeleccionado = params.get('municipio') ?? '';
      this.modoContacto = params.get('focus') === 'contacto';
    });
    void this.cargarProfesionales();
  }

  ngOnDestroy(): void {
    this.queryParamsSubscription?.unsubscribe();
    this.cancelarMenuContextual();
  }

  private programarMenuContextual(pointerId: number): void {
    this.cancelarMenuContextual();
    this.longPressPointerId = pointerId;
    this.pressTimer = setTimeout(() => {
      // El menú solo se abre si el mismo dedo sigue apoyado y casi inmóvil.
      if (this.longPressPointerId !== pointerId) return;
      this.mostrarMenuContextual = true;
      this.mensajeContextual = '';
      this.pressTimer = undefined;
      this.cdr.detectChanges();
    }, 600);
  }

  private cancelarMenuContextual(): void {
    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = undefined;
    }
  }

  // Eventos Pointer: permiten pellizcar para ampliar y arrastrar la imagen ampliada.
  registrarPuntero(event: PointerEvent): void {
    const target = event.target as HTMLElement | null;
    const onImage = !!target?.closest('.gesture-image-frame');
    this.activePointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
      onImage
    });

    try {
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    } catch {
      // El navegador puede no permitir capturar el puntero en todos los entornos.
    }

    if (this.activePointers.size === 1) {
      this.pressOrigin = { x: event.clientX, y: event.clientY };
      if (onImage && this.zoomScale > 1) {
        this.iniciarDesplazamiento(event.pointerId, event.clientX, event.clientY);
      } else {
        this.panPointerId = undefined;
        this.panStartPoint = undefined;
      }

      // Long-press por Pointer Events: funciona en Chrome Android y escritorio.
      // No se activa sobre botones ni controles interactivos de la tarjeta.
      const interactiveTarget = !!target?.closest('button, a, input, select, textarea, ion-button');
      if (!interactiveTarget && event.isPrimary) {
        this.programarMenuContextual(event.pointerId);
      }
    } else if (this.activePointers.size === 2) {
      this.cancelarMenuContextual();
      this.longPressPointerId = undefined;
      this.panPointerId = undefined;
      this.panStartPoint = undefined;
      const [a, b] = Array.from(this.activePointers.values());
      this.pinchStartDistance = this.distanciaPuntos(a, b);
      this.pinchStartScale = this.zoomScale;
    }
  }

  moverPuntero(event: PointerEvent): void {
    if (!this.activePointers.has(event.pointerId)) return;

    const pointer = this.activePointers.get(event.pointerId)!;
    this.activePointers.set(event.pointerId, {
      ...pointer,
      x: event.clientX,
      y: event.clientY
    });

    // Tolerar pequeños movimientos naturales del dedo; cancelar si ya es un desplazamiento real.
    if (this.longPressPointerId === event.pointerId && this.pressOrigin) {
      const moved = Math.hypot(event.clientX - this.pressOrigin.x, event.clientY - this.pressOrigin.y);
      if (moved > 24) {
        this.cancelarMenuContextual();
        this.longPressPointerId = undefined;
      }
    }

    if (this.activePointers.size >= 2) {
      this.cancelarMenuContextual();
      const [a, b] = Array.from(this.activePointers.values());
      const currentDistance = this.distanciaPuntos(a, b);
      if (this.pinchStartDistance > 0) {
        this.zoomScale = Math.max(1, Math.min(3, this.pinchStartScale * currentDistance / this.pinchStartDistance));
        this.limitarDesplazamiento();
      }
      return;
    }

    // Con la imagen ampliada, un dedo/ratón permite desplazarla dentro del marco.
    if (this.panPointerId === event.pointerId && this.panStartPoint) {
      const deltaX = event.clientX - this.panStartPoint.x;
      const deltaY = event.clientY - this.panStartPoint.y;
      this.panX = this.panStartOffset.x + deltaX;
      this.panY = this.panStartOffset.y + deltaY;
      this.limitarDesplazamiento();
      if (Math.hypot(deltaX, deltaY) > 10) this.cancelarMenuContextual();
      return;
    }

  }

  liberarPuntero(event: PointerEvent): void {
    this.activePointers.delete(event.pointerId);
    if (this.longPressPointerId === event.pointerId) {
      this.cancelarMenuContextual();
      this.longPressPointerId = undefined;
    }

    if (this.activePointers.size < 2) {
      this.pinchStartDistance = 0;
      this.pinchStartScale = this.zoomScale;
    }

    // Tras terminar el pellizco, el dedo que queda puede seguir arrastrando la imagen.
    if (this.activePointers.size === 1 && this.zoomScale > 1) {
      const [remainingId, remainingPointer] = Array.from(this.activePointers.entries())[0];
      if (remainingPointer.onImage) {
        this.iniciarDesplazamiento(remainingId, remainingPointer.x, remainingPointer.y);
      }
    } else if (this.activePointers.size === 0) {
      if (this.longPressPointerId !== undefined) {
        this.cancelarMenuContextual();
        this.longPressPointerId = undefined;
      }
      this.panPointerId = undefined;
      this.panStartPoint = undefined;
      this.pressOrigin = undefined;
    }
  }

  salirPuntero(event: PointerEvent): void {
    // No cancelar durante un pellizco: ambos dedos pueden salir del borde de la imagen.
    if (event.pointerType === 'mouse' && this.activePointers.size === 0) {
      this.cancelarMenuContextual();
    }
  }

  private iniciarDesplazamiento(pointerId: number, x: number, y: number): void {
    this.panPointerId = pointerId;
    this.panStartPoint = { x, y };
    this.panStartOffset = { x: this.panX, y: this.panY };
  }

  private limitarDesplazamiento(): void {
    if (this.zoomScale <= 1) {
      this.panX = 0;
      this.panY = 0;
      return;
    }

    const frame = this.imageFrame?.nativeElement;
    if (!frame) return;

    const maxX = (frame.clientWidth * (this.zoomScale - 1)) / 2;
    const maxY = (frame.clientHeight * (this.zoomScale - 1)) / 2;
    this.panX = Math.max(-maxX, Math.min(maxX, this.panX));
    this.panY = Math.max(-maxY, Math.min(maxY, this.panY));
  }

  private distanciaPuntos(a: { x: number; y: number }, b: { x: number; y: number }): number {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  zoomConRueda(event: WheelEvent): void {
    // Ctrl + rueda permite probar el zoom en escritorio; la rueda normal desplaza la página.
    if (!event.ctrlKey) return;
    event.preventDefault();
    this.zoomScale = Math.max(1, Math.min(3, this.zoomScale + (event.deltaY < 0 ? 0.1 : -0.1)));
    this.limitarDesplazamiento();
  }

  aumentarZoom(): void {
    this.zoomScale = Math.min(3, Number((this.zoomScale + 0.25).toFixed(2)));
    this.limitarDesplazamiento();
  }

  reducirZoom(): void {
    this.zoomScale = Math.max(1, Number((this.zoomScale - 0.25).toFixed(2)));
    this.limitarDesplazamiento();
  }

  restablecerZoom(): void {
    this.zoomScale = 1;
    this.panX = 0;
    this.panY = 0;
  }

  seleccionarOpcionContextual(opcion: string): void {
    this.mensajeContextual = `${opcion}: acción de demostración seleccionada.`;
  }

  cerrarMenuContextual(): void {
    this.mostrarMenuContextual = false;
    this.mensajeContextual = '';
  }

  /** Gestor nativo de Ionic: se activa cuando ion-refresher detecta el arrastre. */
  async refrescar(event: CustomEvent): Promise<void> {
    const refresher = event.target as HTMLIonRefresherElement | null;

    if (this.refreshInProgress) {
      await refresher?.complete();
      return;
    }

    await this.actualizarDirectorio(false, refresher ?? undefined);
  }

  /** Respaldo táctil: mantiene el refresher funcional en navegadores que no
   * entregan correctamente el gesto nativo de ion-refresher. */
  async iniciarPullRefresh(event: PointerEvent): Promise<void> {
    if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
    if (!event.isPrimary || this.refreshInProgress || !this.pageContent) return;

    const scrollElement = await this.pageContent.getScrollElement();
    const host = event.currentTarget as HTMLElement;
    const localY = event.clientY - host.getBoundingClientRect().top;

    // Solo iniciar desde el borde superior cuando ion-content está al principio.
    if (scrollElement.scrollTop > 2 || localY > 150) {
      this.pullRefreshStart = undefined;
      this.pullRefreshDragDistance = 0;
      return;
    }

    this.pullRefreshStart = { pointerId: event.pointerId, startY: event.clientY };
    this.pullRefreshDragDistance = 0;
  }

  moverPullRefresh(event: PointerEvent): void {
    const start = this.pullRefreshStart;
    if (!start || start.pointerId !== event.pointerId) return;

    const distance = event.clientY - start.startY;
    this.pullRefreshDragDistance = distance > 0 ? Math.min(distance, 90) : 0;
  }

  async finalizarPullRefresh(event: PointerEvent): Promise<void> {
    const start = this.pullRefreshStart;
    this.pullRefreshStart = undefined;
    if (!start || start.pointerId !== event.pointerId) return;

    const distance = event.clientY - start.startY;
    this.pullRefreshDragDistance = 0;
    if (distance < 55 || !this.pageContent) return;

    const scrollElement = await this.pageContent.getScrollElement();
    if (scrollElement.scrollTop > 2) return;

    await this.actualizarDirectorio(true);
  }

  cancelarPullRefresh(): void {
    this.pullRefreshStart = undefined;
    this.pullRefreshDragDistance = 0;
  }

  private async actualizarDirectorio(
    mostrarIndicadorManual: boolean,
    refresher?: HTMLIonRefresherElement
  ): Promise<void> {
    if (this.refreshInProgress) {
      await refresher?.complete();
      return;
    }

    this.refreshInProgress = true;
    this.pullRefreshManualActive = mostrarIndicadorManual;
    this.mensajeRefresher = '';
    const inicio = Date.now();
    this.cdr.detectChanges();

    try {
      await this.cargarProfesionales();
    } finally {
      // Mantener una señal perceptible incluso cuando Supabase responde rápido.
      const tiempoRestante = 850 - (Date.now() - inicio);
      if (tiempoRestante > 0) {
        await new Promise<void>(resolve => setTimeout(resolve, tiempoRestante));
      }

      const hora = new Date().toLocaleTimeString('es-DO', {
        hour: '2-digit',
        minute: '2-digit'
      });
      this.mensajeRefresher = this.error
        ? `Se intentó actualizar el directorio a las ${hora}, pero no fue posible completar la consulta.`
        : `Directorio actualizado a las ${hora}.`;

      this.pullRefreshManualActive = false;
      this.refreshInProgress = false;
      this.cdr.detectChanges();
      await refresher?.complete();
    }
  }

  // Respaldo Pointer Events: abre la acción Ionic también cuando el navegador
  // no entrega correctamente el gesto nativo del ion-item-sliding.
  iniciarSwipeSolicitud(event: PointerEvent): void {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    this.swipeStart = {
      x: event.clientX,
      y: event.clientY,
      pointerId: event.pointerId
    };
  }

  async finalizarSwipeSolicitud(event: PointerEvent): Promise<void> {
    const start = this.swipeStart;
    this.swipeStart = undefined;
    if (!start || start.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    const isHorizontalSwipe = deltaX < -48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25;

    if (isHorizontalSwipe) {
      await this.abrirAccionEliminar();
    } else if (deltaX > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
      await this.solicitudSliding?.close();
    }
  }

  cancelarSwipeSolicitud(): void {
    this.swipeStart = undefined;
  }

  async abrirAccionEliminar(): Promise<void> {
    // ion-item-sliding sigue siendo el componente que revela la acción.
    await this.solicitudSliding?.open('end');
  }

  async eliminarSolicitudDemo(): Promise<void> {
    await this.solicitudSliding?.close();
    this.solicitudDemo = false;
    this.cdr.detectChanges();
  }

  restaurarSolicitudDemo(): void {
    this.solicitudDemo = true;
    this.cdr.detectChanges();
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

    const texto = this.normalizarTexto(this.busqueda);

    return this.profesionales.filter((profesional) => {

      const coincideBusqueda =
        !texto ||
        [
          profesional.nombre_completo,
          profesional.especialidad,
          profesional.municipio
        ].some(valor => this.normalizarTexto(valor).includes(texto));

      const coincideEspecialidad =
        !this.especialidadSeleccionada ||
        this.normalizarTexto(profesional.especialidad) === this.normalizarTexto(this.especialidadSeleccionada);

      const coincideMunicipio =
        !this.municipioSeleccionado ||
        this.normalizarTexto(profesional.municipio) === this.normalizarTexto(this.municipioSeleccionado);

      return coincideBusqueda &&
        coincideEspecialidad &&
        coincideMunicipio;

    });
  }

  private normalizarTexto(valor: string | null | undefined): string {
    return (valor ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim()
      .toLocaleLowerCase('es');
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
