# ResuelveRD

Aplicación móvil para conectar a clientes con profesionales de servicios locales en San Cristóbal, República Dominicana. Permite explorar categorías, buscar profesionales y gestionar cuentas desde una interfaz construida con Ionic y Angular.

## Funcionalidades

- Inicio con categorías y accesos al directorio de profesionales.
- Búsqueda y exploración de profesionales.
- Registro, inicio de sesión y recuperación de contraseña con Supabase.
- Perfil de usuario y menú de navegación.
- Gestos táctiles en el directorio, como swipe, pull-to-refresh, zoom y pulsación prolongada.

## Tecnologías

- Angular
- Ionic
- Capacitor
- Supabase

## Requisitos

- Node.js y npm

## Instalación y ejecución

```bash
npm install
npm start
```

Abre `http://localhost:4200` en el navegador.

## Configuración de Supabase

La aplicación obtiene su URL y clave pública de Supabase desde:

- `src/environments/environment.ts`
- `src/environments/environment.prod.ts`

Configura `supabaseUrl` y `supabaseKey` con los datos de tu proyecto. Usa únicamente una clave pública (`publishable` o `anon`) en el cliente; nunca incluyas claves `service_role` o secretas en el código del frontend.

## Comandos

```bash
npm run build       # Compilación de producción
npm run test:unit   # Pruebas unitarias
npm run test:e2e    # Pruebas end-to-end con Playwright
```

> **Nota:** La compilación de producción puede detenerse si los estilos de componentes exceden el presupuesto configurado en `angular.json` (`anyComponentStyle`).
