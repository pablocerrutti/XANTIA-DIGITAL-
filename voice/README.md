# Perfiles de voz de XANTIA DIGITAL

Esta carpeta guarda la configuración local de las voces del asistente.

## Perfil actual

- Idioma preferido: español de Uruguay.
- Alternativas: español de Argentina, España y México.
- Voz buscada: masculina, grave y pausada, estilo asistente de a bordo.
- Velocidad: 0,88.
- Tono: 0,78.

## Cómo funciona

La PWA utiliza la API de síntesis de voz del dispositivo (`speechSynthesis`) y selecciona una voz española que ya esté instalada en Android o disponible en el navegador. El archivo `voices.json` permite ajustar idioma, velocidad, tono y nombres preferidos sin modificar el código principal.

**Importante:** esta carpeta contiene perfiles de selección, no pesos de un modelo neuronal. No se incorpora un modelo de voz pesado de decenas de megabytes: en este proyecto se prioriza que la aplicación siga siendo liviana y funcione en el teléfono. Para disponer de una voz neuronal autónoma sería necesario integrar y descargar un modelo compatible, lo que aumentaría considerablemente el almacenamiento y el consumo de memoria.

La voz se activa mediante el botón **ACTIVAR VOZ** de la secuencia inicial, debido a las restricciones de reproducción automática de audio de los navegadores móviles.
