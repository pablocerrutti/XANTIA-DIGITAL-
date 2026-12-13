# XANTIA DIGITAL

Tablero multimedia web para Citroën Xantia. Proyecto PWA gratuito, pensado para una pantalla Android antigua en orientación horizontal.

## Estado
Primera base de interfaz: pantalla de bienvenida, tablero horizontal, velocímetro GPS, odómetro auxiliar persistente y accesos externos a navegación y música.

## Ejecutar
Abrir `index.html` mediante un servidor HTTPS (por ejemplo GitHub Pages). La geolocalización requiere un contexto seguro y permiso del usuario.

## Publicar en GitHub Pages
En el repositorio: Settings → Pages → Deploy from a branch → Branch `main` → folder `/ (root)` → Save.

## Funciones y límites
- Velocidad GPS orientativa, filtrada por precisión y saltos anómalos.
- Odómetro auxiliar local: requiere fijar manualmente el kilometraje inicial. Los datos se guardan en el navegador del dispositivo y no sustituyen al odómetro oficial.
- Accesos a Waze y YouTube Music abren servicios externos; el navegador no controla esas aplicaciones.
- La orientación horizontal se recomienda y se optimiza visualmente; el bloqueo real depende del navegador o de una futura APK nativa.

## Publicación y comprobaciones
- El contenido estático se publica desde la raíz del repositorio mediante GitHub Pages.
- No se necesita Node.js, npm, compilación local ni dependencias externas para generar el sitio.
- La animación de bienvenida se carga desde `Animación.mp4.MP4` en la raíz.

## Próximas etapas
1. Ajustar el diseño al modelo y resolución exactos del dispositivo Android.
2. Mejorar la animación de apertura con capas/recortes de la fotografía.
3. Añadir controles de viaje, ajustes y exportación/restauración del odómetro.
4. Implementar PWA completa y probar rendimiento real.
