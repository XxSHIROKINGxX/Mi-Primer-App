
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { IonContent } from '@ionic/angular';

@Component({
  selector: 'app-bienvenida',
  templateUrl: './bienvenida.page.html',
  styleUrls: ['./bienvenida.page.scss'],
  imports: [IonContent]
})
export class BienvenidaPage {

  private readonly router = inject(Router);

  selectedRole: 'cliente' | 'profesional' | null = null;

  selectRole(role: 'cliente' | 'profesional'): void {
    this.selectedRole = role;
  }

  continue(): void {
    if (!this.selectedRole) {
      return;
    }

    void this.router.navigate(['/acceso'], {
      queryParams: {
        tipo: this.selectedRole
      }
    });
  }
}
