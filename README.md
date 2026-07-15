# Geo PWA — proyecto de prueba

## Estructura

```text
app/               Rutas y estilos de Next.js (App Router)
components/        Componentes de interfaz (mapa Leaflet)
lib/               Clientes y utilidades compartidas
public/            Manifest y service worker de la PWA
supabase/schema.sql Esquema PostgreSQL/PostGIS y Realtime
```

## Arranque en VS Code

1. Abre esta carpeta con `code .`.
2. Instala dependencias: `npm install`.
3. Copia `.env.example` como `.env.local` y añade las claves de Supabase y Geoapify.
4. En Supabase, abre **SQL Editor** y ejecuta `supabase/schema.sql`. En Database > Replication, comprueba que `places` esté habilitada para Realtime.
5. Ejecuta `npm run dev` y abre http://localhost:3000.

## Android con Capacitor

```bash
npx cap add android
npm run android
```

`npm run cap:sync` crea la exportación estática de Next.js en `out/` y la copia al proyecto nativo. Abre Android Studio, conecta un dispositivo o emulador y pulsa Run.

## Ubicacion del dispositivo

Al iniciar, el mapa solicita permiso y muestra un marcador azul en la ubicacion actual. Despues de actualizar el proyecto, ejecuta `npm install` para descargar el plugin de geolocalizacion y `npm run cap:sync` para aplicarlo a Android. En el telefono, acepta el permiso de ubicacion precisa.

## Notificacion de prueba

El boton de la pantalla inicia una cuenta regresiva de cinco segundos y muestra una notificacion local con el texto "Notificacion exitosa". Tras instalar dependencias, ejecuta `npm run cap:sync` para aplicar el plugin y permiso de notificaciones a Android. En Android 13 o posterior, acepta el permiso de notificaciones al pulsar el boton por primera vez.

## Notas de seguridad

La política de inserción está abierta para mantener el ejemplo simple. Antes de producción, implementa Supabase Auth y políticas RLS por usuario. La clave `NEXT_PUBLIC_GEOAPIFY_API_KEY` será visible en el cliente; restríngela por dominio/app en el panel de Geoapify.
