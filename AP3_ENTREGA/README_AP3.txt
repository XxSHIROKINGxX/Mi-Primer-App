AP3 — RESUELVERD (MODALIDAD INDIVIDUAL)

PROYECTO PRINCIPAL
- Inicio: src/app/tab1/
- Buscar profesionales y demostraciones táctiles: src/app/tab2/
- Perfil: src/app/tab3/
- Menú lateral y split-pane: src/app/app.component.html y app.component.ts

INTERFACES Y COMPONENTES IONIC
- Inicio: buscador funcional con ngModel, ion-card interactivos para las ocho categorías, ion-list con accesos al directorio/contacto, ion-fab y CTA de registro profesional. Las categorías precargan el término en el buscador del directorio.
- Buscar profesionales: ion-card, ion-refresher, ion-list e ion-item-sliding.
- Perfil: ion-card, ion-list y componentes de formulario.
- Menú: ion-menu, ion-menu-toggle, ion-menu-button e ion-split-pane.

GESTOS Y PROPÓSITO
1. Swipe para eliminar: permite retirar una solicitud de demostración deslizando la fila hacia la izquierda. Al completar la acción, la solicitud desaparece.
2. Pull-to-refresh: permite volver a consultar los profesionales arrastrando el contenido hacia abajo desde la parte superior.
3. Pinch/Zoom: permite ampliar o reducir la fotografía usando dos puntos táctiles simultáneos. Los controles y Ctrl + rueda sirven como apoyo de prueba en escritorio; no sustituyen la evidencia del pellizco táctil.
4. Long-press: mantiene presionada la tarjeta durante aproximadamente 750 ms y despliega un menú contextual con opciones.

PRUEBAS
- Swipe, pinch y pull-to-refresh deben probarse preferiblemente en un dispositivo Android con pantalla táctil o emulador táctil.
- En escritorio se incluyen controles auxiliares para probar el zoom y el long-press con ratón.
- La barra inferior de pestañas permanece fija; la página incorpora espacio inferior adicional para poder desplazar la solicitud de demostración hasta quedar completamente visible.

FUNCIONALIDAD DE LA PORTADA
- El buscador acepta texto y navega al directorio con el término escrito.
- Cada tarjeta de categoría abre Buscar profesionales con la categoría precargada. La búsqueda ignora diferencias de acentos (por ejemplo, Plomería/Plomeria).
- “Profesionales de tu comunidad” abre el directorio completo.
- “Contacto directo” abre el directorio con una guía para contactar por WhatsApp cuando el perfil tenga un teléfono válido.
- “Quiero ofrecer mis servicios” abre el acceso con tipo de cuenta profesional.
- Los textos del bloque de accesos rápidos tienen colores explícitos azul marino/azul grisáceo sobre fondo blanco para evitar el texto negro del tema nativo.

EVIDENCIAS REALES PENDIENTES DE AGREGAR
- interfaces/inicio/captura.png
- interfaces/buscar/captura.png
- interfaces/perfil/captura.png
- gestos/swipe/captura.png
- gestos/pull-to-refresh/captura.png
- gestos/pinch-zoom/captura.png
- gestos/long-press/captura.png
- menu/captura.png

IMPORTANTE
Las capturas y el video deben registrarse con la aplicación ejecutándose. Este paquete contiene el código; no incluye evidencias inventadas ni un video simulado.
