
import { ChangeDetectorRef, Component, inject, type OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonToolbar, IonTitle, IonCard, IonList, IonItem, IonLabel, IonFab, IonFabButton, IonIcon } from '@ionic/angular';

import { SupabaseService } from '../core/services/supabase';
import { SidebarToggleComponent } from '../shared/sidebar-toggle.component';

interface PerfilUsuario {
  id: string;
  nombre_completo: string | null;
  telefono: string | null;
  tipo_usuario: string;
  especialidad?: string | null;
  municipio?: string | null;
  experiencia?: string | null;
}

@Component({
  selector: 'app-tab3',
  templateUrl: './tab3.page.html',
  styleUrls: ['./tab3.page.scss'],
  imports: [FormsModule, IonContent, IonHeader, IonToolbar, IonTitle, SidebarToggleComponent, IonCard, IonList, IonItem, IonLabel, IonFab, IonFabButton, IonIcon, RouterLink]
})
export class Tab3Page implements OnInit {

  private readonly supabase = inject(SupabaseService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  // =====================================
  // DATOS DEL PERFIL
  // =====================================

  perfil: PerfilUsuario | null = null;

  // =====================================
  // ESTADOS
  // =====================================

  cargando = false;
  guardando = false;

  mensaje = '';
  error = '';

  // =====================================
  // INICIALIZAR COMPONENTE
  // =====================================

  ngOnInit(): void {
    void this.cargarPerfil();
  }

  // =====================================
  // CARGAR PERFIL DESDE SUPABASE
  // =====================================

  async cargarPerfil(): Promise<void> {

    this.cargando = true;
    this.error = '';
    this.mensaje = '';

    this.cdr.detectChanges();

    try {

      // 1. Recuperar sesión local
      const { data: sessionData, error: sessionError } =
        await this.supabase.client.auth.getSession();

      if (sessionError) {
        this.error =
          `Error al recuperar la sesión: ${sessionError.message}`;
        return;
      }

      // 2. Obtener ID del usuario
      const usuarioId = sessionData.session?.user.id;

      if (!usuarioId) {
        this.error =
          'No hay una sesión activa. Inicia sesión nuevamente.';
        return;
      }

      // 3. Consultar perfil
      const { data, error } = await this.supabase.client
        .from('perfiles')
        .select(`
          id,
          nombre_completo,
          telefono,
          tipo_usuario,
          especialidad,
          municipio,
          experiencia
        `)
        .eq('id', usuarioId)
        .maybeSingle();

      if (error) {
        this.error =
          `No se pudo cargar tu perfil: ${error.message}`;
        return;
      }

      // 4. Comprobar registro
      if (!data) {
        this.error =
          'No encontramos tu perfil en ResuelveRD.';
        return;
      }

      // 5. Asignar información
      this.perfil = data as unknown as PerfilUsuario;

    } catch (error: unknown) {

      this.error = error instanceof Error
        ? error.message
        : 'Ocurrió un error al consultar tu perfil.';

    } finally {

      this.cargando = false;
      this.cdr.detectChanges();

    }
  }

  // =====================================
  // GUARDAR CAMBIOS DEL PERFIL
  // =====================================

  async guardarCambios(): Promise<void> {

    if (!this.perfil || this.guardando) {
      return;
    }

    if (!this.perfil.nombre_completo?.trim()) {
      this.error = 'Introduce tu nombre completo.';
      return;
    }

    if (!this.perfil.telefono?.trim()) {
      this.error = 'Introduce tu número de teléfono.';
      return;
    }

    this.guardando = true;
    this.error = '';
    this.mensaje = '';

    try {

      const datosActualizados: Record<string, string> = {
        nombre_completo: this.perfil.nombre_completo.trim(),
        telefono: this.perfil.telefono.trim()
      };

      if (this.perfil.tipo_usuario === 'profesional') {

        datosActualizados['especialidad'] =
          this.perfil.especialidad?.trim() ?? '';

        datosActualizados['municipio'] =
          this.perfil.municipio?.trim() ?? '';

        datosActualizados['experiencia'] =
          this.perfil.experiencia?.trim() ?? '';

      }

      const { data, error } = await this.supabase.client
        .from('perfiles')
        .update(datosActualizados)
        .eq('id', this.perfil.id)
        .select(`
          id,
          nombre_completo,
          telefono,
          tipo_usuario,
          especialidad,
          municipio,
          experiencia
        `)
        .single();

      if (error) {
        this.error =
          `No se pudieron guardar los cambios: ${error.message}`;
        return;
      }

      this.perfil = data as unknown as PerfilUsuario;

      this.mensaje =
        '¡Tu perfil se actualizó correctamente!';

    } catch (error: unknown) {

      this.error = error instanceof Error
        ? error.message
        : 'Ocurrió un error al actualizar tu perfil.';

    } finally {

      this.guardando = false;
      this.cdr.detectChanges();

    }
  }

  // =====================================
  // OBTENER INICIALES
  // =====================================

  obtenerIniciales(): string {

    const nombre = this.perfil?.nombre_completo ?? 'Usuario';

    const partes = nombre
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    return partes
      .slice(0, 2)
      .map(parte => parte.charAt(0).toUpperCase())
      .join('') || 'US';
  }

  // =====================================
  // CERRAR SESIÓN
  // =====================================

  async cerrarSesion(): Promise<void> {

    if (this.guardando) {
      return;
    }

    this.guardando = true;
    this.error = '';

    try {

      const { error } = await this.supabase.signOut();

      if (error) {
        this.error =
          `No se pudo cerrar la sesión: ${error.message}`;
        return;
      }

      await this.router.navigate(['/bienvenida'], {
        replaceUrl: true
      });

    } catch (error: unknown) {

      this.error = error instanceof Error
        ? error.message
        : 'Ocurrió un error al cerrar sesión.';

    } finally {

      this.guardando = false;

    }
  }

}
