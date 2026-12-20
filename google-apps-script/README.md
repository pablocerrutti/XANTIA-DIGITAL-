# Sincronización de kilometraje y combustible · XANTIA DIGITAL

## 1. Crear la hoja y generar la clave

1. Abrí [Google Apps Script](https://script.google.com/) con la cuenta Google que quieras usar.
2. Creá un proyecto nuevo.
3. Abrí el archivo `Code.gs` de este repositorio y copiá todo su contenido al editor de Apps Script, reemplazando el ejemplo inicial.
4. Guardá el proyecto.
5. En el selector de funciones elegí `setup` y presioná **Ejecutar**.
6. Aceptá los permisos solicitados por Google. La función crea la hoja **XANTIA DIGITAL · Odómetro**, con pestañas `Odometro`, `Historial`, `Viajes`, `Configuracion`, `Combustible` e `Historial combustible`.
7. En el registro de ejecución copiá la URL de la hoja y la **CLAVE API**. Guardá esa clave en un lugar privado.

## 2. Publicar la API

1. En Apps Script: **Implementar → Nueva implementación**.
2. Tipo: **Aplicación web**.
3. Ejecutar como: **Yo**.
4. Quién tiene acceso: **Cualquier persona** (es necesario para que la PWA pueda consultar la API sin iniciar sesión en Google).
5. Presioná **Implementar** y autorizá si Google lo solicita.
6. Copiá la URL que termina en `/exec`. No uses la URL de prueba `/dev`.

## 3. Conectar cada dispositivo

1. Abrí XANTIA DIGITAL y entrá en **DATOS**.
2. En **Odómetro en la nube**, pegá la URL `/exec`.
3. Pegá la clave API generada por `setup()`.
4. Presioná **GUARDAR CONEXIÓN** y esperá el estado **NUBE CONECTADA**.
5. Repetí la configuración en cada teléfono o dispositivo que quieras sincronizar.

La URL y la clave se guardan en el almacenamiento local de cada dispositivo; no se agregan al repositorio público.

## Cómo se combinan los kilómetros

- La API conserva el kilometraje total más alto recibido; nunca lo reduce.
- Al conectar un equipo nuevo, si la nube tiene más kilómetros que el dispositivo, la copia local se actualiza.
- Si el dispositivo tiene más kilómetros, los envía a la nube.
- La aplicación conserva el almacenamiento local cuando no hay Internet.

## Funcionamiento sin conexión

- La PWA guarda la aplicación y sus recursos principales en el dispositivo para poder abrir el tablero sin Internet después de haberlo cargado al menos una vez.
- El GPS, el odómetro auxiliar y la estimación de combustible trabajan localmente con las posiciones y velocidades recibidas por el dispositivo; los datos se guardan en el almacenamiento local mientras no hay conexión.
- La última posición GPS válida también se conserva para recuperar la continuidad entre actualizaciones cercanas.
- Al recuperar Internet o volver a abrir la aplicación, se intenta sincronizar el kilometraje, el nivel estimado de combustible y los viajes pendientes con Google Sheets.
- La biblioteca estática de Mapbox GL JS/CSS se almacena en caché cuando puede descargarse. **La cartografía, teselas, búsqueda de direcciones y cálculo de rutas de Mapbox no quedan garantizados sin conexión**; el GPS y los registros del vehículo sí pueden seguir funcionando aunque el mapa no se dibuje.
- En iOS y Android, el sistema operativo puede suspender una PWA en segundo plano. Para registrar un recorrido, mantener XANTIA DIGITAL abierta y el GPS activo; no se garantiza seguimiento continuo con la pantalla apagada o la aplicación cerrada.

## Sincronización de combustible

- Se comparte el nivel actual del tanque (65 L), los kilómetros estimados en ciudad, carretera y crucero eficiente, y la autonomía calculada.
- El régimen de crucero eficiente se activa tras mantener entre 110 y 120 km/h durante 30 segundos; estima 11,5 km/L. La distancia de crucero también forma parte de los kilómetros de ruta, pero se calcula por separado para no duplicar distancias en el promedio.
- Cada cambio manual de nivel y cada recarga queda registrado en `Historial combustible`, con fecha, litros y nivel anterior/posterior.
- Los consumos estimados por GPS actualizan el nivel compartido. La última actualización válida prevalece para el nivel actual.
- Los registros se identifican de forma única para evitar duplicados cuando un dispositivo reintenta el envío.
- La sincronización se realiza automáticamente al abrir la app y después de cambios; también se puede forzar con **SINCRONIZAR AHORA**.
- El envío automático se programa cuando el odómetro local supera el valor sincronizado en al menos 1 km; también podés usar **SINCRONIZAR AHORA**.

## Importante sobre seguridad y uso

La clave compartida evita escrituras casuales, pero una aplicación web pública no puede ocultar una clave que el navegador necesita enviar. No uses esta API para datos sensibles ni compartas la clave públicamente. Si necesitás control individual de usuarios, habrá que migrar a autenticación real.

El odómetro es auxiliar y estimado por GPS; no sustituye el odómetro oficial del vehículo. El sistema usa el máximo acumulado para proteger el historial, por lo que una corrección legítima hacia abajo requiere modificar la hoja manualmente y revisar los dispositivos antes de volver a sincronizar.

Si cambiás el código de Apps Script después de implementarlo, creá una nueva versión desde **Implementar → Administrar implementaciones → Editar → Nueva versión**.


## Actualizar la API para combustible

Si ya tenías una implementación publicada, copiar el nuevo `Code.gs` desde este repositorio al proyecto existente de Apps Script, guardar y luego ir a **Implementar → Administrar implementaciones → Editar → Nueva versión → Implementar**. No ejecutes `setup()` otra vez si la hoja y la clave ya existen: el código nuevo crea las pestañas faltantes automáticamente al recibir la primera sincronización. La URL `/exec` y la clave actual se mantienen.
