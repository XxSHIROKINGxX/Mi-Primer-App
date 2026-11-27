import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonApp, IonRouterOutlet, IonMenu, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonIcon, IonLabel, IonSplitPane, IonMenuToggle } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { homeOutline, searchOutline, personCircleOutline, listOutline, settingsOutline, closeCircleOutline } from 'ionicons/icons';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet, IonMenu, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonIcon, IonLabel, IonSplitPane, IonMenuToggle, RouterLink],
})
export class AppComponent {
  constructor() {
    addIcons({
      'home-outline': homeOutline,
      'search-outline': searchOutline,
      'person-circle-outline': personCircleOutline,
      'list-outline': listOutline,
      'settings-outline': settingsOutline,
      'close-circle-outline': closeCircleOutline
    });
  }
}
