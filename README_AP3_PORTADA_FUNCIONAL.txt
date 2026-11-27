RESUELVERD — ACTUALIZACIÓN DE PORTADA (AP3)

Se actualizaron los archivos:
- src/app/tab1/tab1.page.html / .ts / .scss
- src/app/tab2/tab2.page.html / .ts / .scss (lectura de parámetros y guía de contacto)
- AP3_ENTREGA/interfaces/inicio/ (copia de la interfaz de Inicio para el entregable)

Comportamiento:
1. El buscador de Inicio permite escribir un término y buscar con Enter o el botón de flecha.
2. Las ocho tarjetas de categorías navegan al directorio con el término precargado.
3. “Profesionales de tu comunidad” abre el directorio completo.
4. “Contacto directo” abre el directorio y explica cómo contactar por WhatsApp. Los botones de WhatsApp solo están disponibles para perfiles con teléfono válido.
5. “Quiero ofrecer mis servicios” abre /acceso?tipo=profesional.
6. El filtro del directorio normaliza acentos para que Plomería y Plomeria coincidan.
7. El bloque ion-list de Inicio define fondo y color de texto explícitos para mantener la paleta azul/blanco.

Validación ejecutada en este entorno:
- TypeScript (tsc --noEmit): correcto.
- Compilación Angular de plantillas (ngc --rootDir src): correcta, con una advertencia preexistente de IonTitle no utilizado en AppComponent.
- No se ejecutó el build de producción: Angular CLI requiere Node 22.22.3 o 24.15.0 o 26.0.0; este entorno de validación usa Node 22.16.0. El Node 26.13.1 indicado previamente para el equipo del usuario cumple el mínimo.

No agregar capturas ficticias. Guardar las capturas reales del navegador/dispositivo en las rutas indicadas en AP3_ENTREGA/README_AP3.txt.


ACTUALIZACION VISUAL DEL BUSCADOR
- Se conserva la barra blanca compacta, con lupa a la izquierda y filtros a la derecha.
- Se armonizan bordes, sombras, tipografia y colores con la identidad azul/blanca de ResuelveRD.
- El boton de filtros mantiene su accion y abre/cierra el panel de filtros rapidos.
- El campo de texto conserva la busqueda al presionar Enter.
