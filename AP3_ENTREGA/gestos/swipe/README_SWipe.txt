GESTO SWIPE PARA ELIMINAR — RESUELVERD

Componente Ionic usado: ion-item-sliding + ion-item-options + ion-item-option.

Prueba en Android:
1. Abrir Buscar profesionales y bajar a “Prueba los gestos”.
2. Colocar el dedo sobre “Solicitud de mantenimiento”.
3. Deslizar la fila hacia la izquierda.
4. Debe revelarse una acción roja “Eliminar”.
5. Tocar Eliminar para quitar la fila; usar “Restaurar solicitud de prueba” para repetir.

El ion-item-sliding administra el panel de opciones. Los eventos Pointer de respaldo
permiten abrir el lado end cuando el navegador no entrega el gesto nativo.
La solicitud es de demostración y no elimina registros reales de Supabase.
