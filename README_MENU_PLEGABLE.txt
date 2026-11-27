MENU LATERAL PLEGABLE - RESUELVERD

En computadora (pantalla de 992 px o más):
- Pulsa el botón de tres líneas (☰) que aparece en el encabezado de cada pestaña.
- La primera pulsación oculta el menú lateral y deja que el contenido ocupe todo el ancho.
- La siguiente pulsación vuelve a mostrar el menú lateral.

En móvil o pantallas menores de 992 px:
- El mismo botón abre y cierra el menú lateral superpuesto.

Implementación:
- src/app/core/services/navigation-menu.service.ts controla el estado.
- src/app/shared/sidebar-toggle.component.ts contiene el botón reutilizable.
- app.component.html conecta el estado al ion-split-pane.
- El botón está disponible en Inicio, Buscar profesionales y Mi perfil.

Para ejecutar el proyecto:
  npm.cmd install
  npm.cmd start
