
import { Component, inject } from '@angular/core';
import type { OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IonContent } from '@ionic/angular';

import { SupabaseService } from '../../core/services/supabase';


@Component({
  selector: 'app-acceso',
  templateUrl: './acceso.page.html',
  styleUrls: ['./acceso.page.scss'],
  imports: [FormsModule, IonContent]
})
export class AccesoPage implements OnInit, OnDestroy {

  // =====================================
  // SERVICIOS
  // =====================================

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly supabase = inject(SupabaseService);

  private authSubscription: { unsubscribe: () => void } | null = null;

  // =====================================
  // TIPO DE USUARIO
  // =====================================

  tipoUsuario: 'cliente' | 'profesional' =
    this.route.snapshot.queryParamMap.get('tipo') === 'profesional'
      ? 'profesional'
      : 'cliente';

  // =====================================
  // MODOS DE LA PANTALLA
  // =====================================

  modo: 'login' | 'registro' | 'recuperar' | 'nueva-contrasena' = 'login';

  // =====================================
  // DATOS GENERALES
  // =====================================

  nombre = '';
  correo = '';
  telefono = '';
  contrasena = '';

  // =====================================
  // RECUPERACIÓN DE CONTRASEÑA
  // =====================================

  nuevaContrasena = '';
  confirmarContrasena = '';

  // =====================================
  // DATOS DEL PROFESIONAL
  // =====================================

  especialidad = '';
  municipio = '';
  experiencia = '';

  // =====================================
  // ESTADO DE LA PANTALLA
  // =====================================

  mostrarContrasena = false;
  mensaje = '';
  procesando = false;
  puedeReenviarConfirmacion = false;

  // =====================================
  // DETECTAR RECUPERACIÓN DE SUPABASE
  // =====================================

  ngOnInit(): void {

    const { data } = this.supabase.client.auth.onAuthStateChange(
      (event) => {

        if (event === 'PASSWORD_RECOVERY') {

          this.modo = 'nueva-contrasena';

          this.mensaje =
            'Escribe tu nueva contraseña y confírmala.';

          this.nuevaContrasena = '';
          this.confirmarContrasena = '';

          this.puedeReenviarConfirmacion = false;
        }

      }
    );

    this.authSubscription = data.subscription;
  }

  ngOnDestroy(): void {
    this.authSubscription?.unsubscribe();
  }

  // =====================================
  // DIRECCIÓN DE RETORNO
  // =====================================

  private obtenerUrlRetorno(): string {

    return `${window.location.origin}/acceso?tipo=${this.tipoUsuario}`;

  }

  // =====================================
  // CAMBIAR ENTRE LOGIN Y REGISTRO
  // =====================================

  cambiarModo(): void {

    this.modo = this.modo === 'login'
      ? 'registro'
      : 'login';

    this.mensaje = '';
    this.puedeReenviarConfirmacion = false;

  }

  // =====================================
  // ABRIR RECUPERACIÓN DE CONTRASEÑA
  // =====================================

  olvidarContrasena(): void {

    this.modo = 'recuperar';
    this.mensaje = '';
    this.puedeReenviarConfirmacion = false;

  }

  // =====================================
  // REGRESAR AL INICIO DE SESIÓN
  // =====================================

  volverAlLogin(): void {

    this.modo = 'login';
    this.mensaje = '';

    this.nuevaContrasena = '';
    this.confirmarContrasena = '';

    this.puedeReenviarConfirmacion = false;

  }

  // =====================================
  // VOLVER A BIENVENIDA
  // =====================================

  volver(): void {

    void this.router.navigate(['/bienvenida']);

  }

  // =====================================
  // PROCESAR FORMULARIO
  // =====================================

  async submit(form: NgForm): Promise<void> {

    if (this.procesando) {
      return;
    }

    if (form.invalid) {

      form.control.markAllAsTouched();

      this.mensaje =
        'Por favor, completa correctamente los campos.';

      return;
    }

    // RECUPERAR CONTRASEÑA

    if (this.modo === 'recuperar') {

      await this.solicitarRecuperacion();

      return;
    }

    // GUARDAR NUEVA CONTRASEÑA

    if (this.modo === 'nueva-contrasena') {

      await this.guardarNuevaContrasena();

      return;
    }

    // =====================================
    // VALIDAR REGISTRO
    // =====================================

    if (this.modo === 'registro') {

      if (!this.nombre.trim() || !this.telefono.trim()) {

        this.mensaje =
          'Completa tu nombre y número de teléfono.';

        return;
      }

      if (this.contrasena.length < 6) {

        this.mensaje =
          'La contraseña debe tener al menos 6 caracteres.';

        return;
      }

      if (
        this.tipoUsuario === 'profesional' &&
        (
          !this.especialidad.trim() ||
          !this.municipio.trim() ||
          !this.experiencia.trim()
        )
      ) {

        this.mensaje =
          'Completa todos los datos profesionales.';

        return;
      }

    }

    this.procesando = true;
    this.mensaje = '';
    this.puedeReenviarConfirmacion = false;

    try {

      // =====================================
      // INICIAR SESIÓN
      // =====================================

      if (this.modo === 'login') {

        const { error } = await this.supabase.signIn(
          this.correo.trim(),
          this.contrasena
        );

        if (error) {

          this.mensaje = this.traducirError(error.message);

          if (
            error.message.toLowerCase().includes('email not confirmed')
          ) {

            this.puedeReenviarConfirmacion = true;

          }

          return;
        }

        this.mensaje = '';

await this.router.navigate(['/tabs/tab1'], {
  replaceUrl: true
});

return;
      }

      // =====================================
      // REGISTRAR CLIENTE O PROFESIONAL
      // =====================================

      const datosUsuario: Record<string, string> = {

        nombre: this.nombre.trim(),

        telefono: this.telefono.trim(),

        tipo_usuario: this.tipoUsuario,

        especialidad: this.tipoUsuario === 'profesional'
          ? this.especialidad.trim()
          : '',

        municipio: this.tipoUsuario === 'profesional'
          ? this.municipio.trim()
          : '',

        experiencia: this.tipoUsuario === 'profesional'
          ? this.experiencia.trim()
          : ''

      };

      const { data, error } = await this.supabase.signUp(
        this.correo.trim(),
        this.contrasena,
        datosUsuario,
        this.obtenerUrlRetorno()
      );

      if (error) {

        this.mensaje = this.traducirError(error.message);

        if (
          error.message.toLowerCase().includes('already registered')
        ) {

          this.puedeReenviarConfirmacion = true;

        }

        return;
      }

      if (data.session) {

        this.mensaje =
          '¡Tu cuenta se creó correctamente! Ya puedes acceder a ResuelveRD.';

      } else {

        this.mensaje =
          'Registro realizado. Revisa tu correo electrónico para confirmar tu cuenta.';

        this.puedeReenviarConfirmacion = true;

      }

    } catch (error: unknown) {

      this.mensaje = this.traducirError(
        error instanceof Error ? error.message : ''
      );

    } finally {

      this.procesando = false;

    }

  }

  // =====================================
  // SOLICITAR RECUPERACIÓN
  // =====================================

  async solicitarRecuperacion(): Promise<void> {

    if (this.procesando) {
      return;
    }

    if (!this.correo.trim()) {

      this.mensaje =
        'Introduce tu correo electrónico.';

      return;
    }

    this.procesando = true;
    this.mensaje = '';

    try {

      const { error } =
        await this.supabase.resetPasswordForEmail(
          this.correo.trim(),
          this.obtenerUrlRetorno()
        );

      if (error) {

        this.mensaje = this.traducirError(error.message);

        return;
      }

      this.mensaje =
        'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña. Revisa también Spam.';

    } catch (error: unknown) {

      this.mensaje = this.traducirError(
        error instanceof Error ? error.message : ''
      );

    } finally {

      this.procesando = false;

    }

  }

  // =====================================
  // GUARDAR NUEVA CONTRASEÑA
  // =====================================

  async guardarNuevaContrasena(): Promise<void> {

    if (this.procesando) {
      return;
    }

    if (this.nuevaContrasena.length < 6) {

      this.mensaje =
        'La nueva contraseña debe tener al menos 6 caracteres.';

      return;
    }

    if (this.nuevaContrasena !== this.confirmarContrasena) {

      this.mensaje =
        'Las contraseñas no coinciden.';

      return;
    }

    this.procesando = true;
    this.mensaje = '';

    try {

      const { error } = await this.supabase.updatePassword(
        this.nuevaContrasena
      );

      if (error) {

        this.mensaje = this.traducirError(error.message);

        return;
      }

      // Cerrar la sesión temporal de recuperación

      await this.supabase.signOut();

      // Volver a iniciar sesión

      this.modo = 'login';

      this.contrasena = '';
      this.nuevaContrasena = '';
      this.confirmarContrasena = '';

      this.mensaje =
        '¡Contraseña actualizada correctamente! Ahora puedes iniciar sesión con tu nueva contraseña.';

    } catch (error: unknown) {

      this.mensaje = this.traducirError(
        error instanceof Error ? error.message : ''
      );

    } finally {

      this.procesando = false;

    }

  }

  // =====================================
  // REENVIAR CONFIRMACIÓN DE CORREO
  // =====================================

  async reenviarConfirmacion(): Promise<void> {

    if (this.procesando) {
      return;
    }

    if (!this.correo.trim()) {

      this.mensaje =
        'Introduce tu correo electrónico.';

      return;
    }

    this.procesando = true;
    this.mensaje = '';

    try {

      const { error } = await this.supabase.resendSignup(
        this.correo.trim(),
        this.obtenerUrlRetorno()
      );

      if (error) {

        this.mensaje = this.traducirError(error.message);

        return;
      }

      this.mensaje =
        'Hemos enviado un nuevo correo de confirmación. Revisa Gmail y Spam.';

    } catch (error: unknown) {

      this.mensaje = this.traducirError(
        error instanceof Error ? error.message : ''
      );

    } finally {

      this.procesando = false;

    }

  }

  // =====================================
  // TRADUCIR ERRORES
  // =====================================

  private traducirError(error: string): string {

    const texto = error.toLowerCase();

    if (texto.includes('invalid login credentials')) {

      return 'El correo o la contraseña son incorrectos. Puedes recuperar tu contraseña.';

    }

    if (texto.includes('email not confirmed')) {

      return 'Debes confirmar tu correo electrónico antes de iniciar sesión.';

    }

    if (texto.includes('already registered')) {

      return 'Esta cuenta ya existe. Puedes iniciar sesión o recuperar tu contraseña.';

    }

    if (texto.includes('rate limit')) {

      return 'Has realizado demasiados intentos. Espera un momento.';

    }

    if (texto.includes('invalid api key')) {

      return 'La clave de conexión con Supabase no es válida.';

    }

    if (
      texto.includes('expired') ||
      texto.includes('invalid token') ||
      texto.includes('otp')
    ) {

      return 'El enlace ha caducado o no es válido. Solicita uno nuevo.';

    }

    if (texto.includes('failed to fetch')) {

      return 'No se pudo conectar con Supabase. Comprueba Internet.';

    }

    return error
      ? `No se pudo completar la operación: ${error}`
      : 'Ocurrió un error inesperado. Inténtalo nuevamente.';

  }

}
