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

## Fotografía de referencia
Citroën Xantia 1.8i SX 1996, fotografía de RL GNZLZ, vía Wikimedia Commons. Licencia CC BY-SA 2.0. Fuente: https://commons.wikimedia.org/wiki/File:Citroen_Xantia_1.8i_SX_1996_(50102380616).jpg

Si se recorta, recolorea o anima la fotografía, indicar los cambios y conservar la atribución/licencia compatible.

## Próximas etapas
1. Ajustar el diseño al modelo y resolución exactos del dispositivo Android.
2. Mejorar la animación de apertura con capas/recortes de la fotografía.
3. Añadir controles de viaje, ajustes y exportación/restauración del odómetro.
4. Implementar PWA completa y probar rendimiento real.
