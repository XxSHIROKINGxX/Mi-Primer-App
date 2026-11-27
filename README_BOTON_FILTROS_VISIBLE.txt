RESUELVERD — CORRECCIÓN DEL ICONO DE FILTROS

Se sustituyó el ion-icon options-outline del botón de filtros por un SVG local
con tres controles deslizantes. Esto evita depender de la carga del glifo de
Ionicons y hace que el icono permanezca visible en escritorio y móvil.

El botón conserva su evento alternarFiltros(), aria-expanded y la apertura
del panel rápido existente. No se añadió fondo gris ni recuadro azul.

Archivos modificados:
- src/app/tab1/tab1.page.html
- src/app/tab1/tab1.page.scss

Para ejecutar:
  npm.cmd install
  npm.cmd start
