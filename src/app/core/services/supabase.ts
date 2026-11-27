
import { Injectable } from '@angular/core';
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {

  // Cliente central de Supabase
  readonly client: SupabaseClient = createClient(
    environment.supabaseUrl,
    environment.supabaseKey
  );

  // =====================================
  // REGISTRO DE USUARIO
  // =====================================

  signUp(
    email: string,
    password: string,
    metadata: Record<string, string> = {},
    redirectTo?: string
  ): ReturnType<SupabaseClient['auth']['signUp']> {

    return this.client.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
        emailRedirectTo: redirectTo
      }
    });
  }

  // =====================================
  // INICIAR SESIÓN
  // =====================================

  signIn(
    email: string,
    password: string
  ): ReturnType<SupabaseClient['auth']['signInWithPassword']> {

    return this.client.auth.signInWithPassword({
      email,
      password
    });
  }

  // =====================================
  // CERRAR SESIÓN
  // =====================================

  signOut(): ReturnType<SupabaseClient['auth']['signOut']> {

    return this.client.auth.signOut({
      scope: 'local'
    });
  }

  // =====================================
  // CONSULTAR SESIÓN
  // =====================================

  getSession(): ReturnType<SupabaseClient['auth']['getSession']> {

    return this.client.auth.getSession();
  }

  // =====================================
  // OBTENER USUARIO ACTUAL
  // =====================================

  getCurrentUser(): ReturnType<SupabaseClient['auth']['getUser']> {

    return this.client.auth.getUser();
  }

  // =====================================
  // REENVIAR CORREO DE CONFIRMACIÓN
  // =====================================

  resendSignup(
    email: string,
    redirectTo: string
  ): ReturnType<SupabaseClient['auth']['resend']> {

    return this.client.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: redirectTo
      }
    });
  }

  // =====================================
  // RECUPERAR CONTRASEÑA
  // =====================================

  resetPasswordForEmail(
    email: string,
    redirectTo: string
  ): ReturnType<SupabaseClient['auth']['resetPasswordForEmail']> {

    return this.client.auth.resetPasswordForEmail(email, {
      redirectTo
    });
  }

  // =====================================
  // ACTUALIZAR CONTRASEÑA
  // =====================================

  updatePassword(
    newPassword: string
  ): ReturnType<SupabaseClient['auth']['updateUser']> {

    return this.client.auth.updateUser({
      password: newPassword
    });
  }

}
