RESUELVERD — CORRECCIÓN DEL GESTO SWIPE

Se corrigió la sección de demostración en src/app/tab2/tab2.page.html, .ts y .scss.
La lista ya no usa overflow:hidden, que podía recortar la acción lateral.
Se conserva ion-item-sliding y se añade una apertura de respaldo con Pointer Events.

Para probar: abrir /tabs/tab2 en Android, deslizar “Solicitud de mantenimiento” hacia la izquierda
y confirmar que aparece el botón rojo Eliminar. La fila es una demo; no toca Supabase.
