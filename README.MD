# 🌤️ Clima Multiciudad

Aplicación web desarrollada con HTML5, CSS3 y JavaScript Vanilla que permite consultar el clima actual y el pronóstico meteorológico de los próximos 5 días para una o varias ciudades utilizando las APIs gratuitas de Open-Meteo.

---

## 📋 Descripción

Clima Multiciudad es una aplicación web que permite a los usuarios consultar información meteorológica actual y pronósticos extendidos ingresando una o varias ciudades al mismo tiempo.

La aplicación utiliza un flujo de consulta en dos etapas:

1. Geocodificación de la ciudad mediante la API Geocoding de Open-Meteo.
2. Consulta del clima actual y pronóstico mediante la API Forecast de Open-Meteo.

Además, incorpora almacenamiento en caché, soporte para funcionamiento sin conexión y una interfaz responsive optimizada para dispositivos móviles y de escritorio.

---

## ✨ Características

### 🌍 Consulta de ciudades

- ✅ Búsqueda de una o múltiples ciudades simultáneamente.
- ✅ Comparación meteorológica entre ciudades.
- ✅ Soporte para nombres de ciudades con espacios y caracteres especiales.

### 🌦️ Clima actual

- ✅ Temperatura actual.
- ✅ Estado del clima.
- ✅ Humedad relativa.
- ✅ Velocidad del viento.
- ✅ Precipitación actual.

### 📅 Pronóstico extendido

- ✅ Pronóstico meteorológico para los próximos 5 días.
- ✅ Temperatura máxima diaria.
- ✅ Temperatura mínima diaria.
- ✅ Precipitación estimada diaria.
- ✅ Descripción meteorológica traducida desde códigos WMO.

### ⚡ Rendimiento

- ✅ Caché local utilizando LocalStorage.
- ✅ Vigencia de caché de 1 hora.
- ✅ Reducción de llamadas innecesarias a la API.
- ✅ Solicitudes optimizadas para recuperar únicamente los datos requeridos.

### 📡 Soporte offline

- ✅ Recuperación automática de datos almacenados cuando no hay conexión.
- ✅ Visualización de información obtenida desde caché.
- ✅ Continuidad del servicio ante fallos de red.

### 🛡️ Calidad y robustez

- ✅ Validación de entrada.
- ✅ Manejo de errores HTTP.
- ✅ Manejo de errores de conectividad.
- ✅ Gestión de ciudades inexistentes.
- ✅ Prevención de errores por respuestas inesperadas.

### 📱 Diseño Responsive

- ✅ Compatible con dispositivos móviles.
- ✅ Compatible con tablets.
- ✅ Compatible con escritorio.
- ✅ Diseño mediante CSS Grid y Flexbox.
- ✅ Tarjetas informativas modernas.

---

## 🛠️ Tecnologías utilizadas

- HTML5
- CSS3
- JavaScript ES6+
- Fetch API
- Async / Await
- LocalStorage
- Open-Meteo Geocoding API
- Open-Meteo Forecast API

---

## 📂 Estructura del proyecto

```text
clima-multiciudad/
│
├── index.html
│
├── css/
│   └── styles.css
│
└── js/
    └── app.js
```

---

## 🚀 Instalación

### 1. Clonar repositorio

```bash
git clone https://github.com/FelipeOrtizGamboa/Clima.git
```

### 2. Ingresar al proyecto

```bash
cd Clima
```

### 3. Ejecutar

Puede abrir directamente:

```text
index.html
```

o utilizar un servidor local:

```bash
python -m http.server 8000
```

y abrir:

```text
http://localhost:8000
```

---

## 📖 Uso

### Búsqueda simple

Ingrese una ciudad:

```text
Bogotá
```

### Búsqueda múltiple

Ingrese varias ciudades separadas por comas:

```text
Bogotá, Medellín, Cali
```

La aplicación mostrará una tarjeta independiente por cada ciudad encontrada.

---

## 📸 Ejemplo de resultado

```text
Bogotá
Colombia

18°C

Estado: Parcialmente nublado
Humedad: 76%
Viento: 12 km/h
Precipitación: 0.5 mm
```

### Pronóstico

```text
Día 1
Máx: 22°C
Mín: 11°C
Precipitación: 0 mm

Día 2
Máx: 21°C
Mín: 10°C
Precipitación: 2 mm
```

---

## 🔄 Flujo de funcionamiento

```text
Usuario
    │
    ▼
Ingresa una o más ciudades
    │
    ▼
Validación de entrada
    │
    ▼
Verificación de caché
    │
    ├── Caché válida
    │       │
    │       ▼
    │ Mostrar resultado
    │
    ▼
Geocoding API
    │
    ▼
Obtención de coordenadas
    │
    ▼
Forecast API
    │
    ▼
Clima actual
    │
    ▼
Pronóstico de 5 días
    │
    ▼
Guardar en caché
    │
    ▼
Mostrar resultados
```

---

## 🧠 Sistema de Caché

La aplicación almacena automáticamente los resultados consultados para reducir llamadas repetidas a las APIs.

### Funcionamiento

- Se guarda la respuesta asociada a la ciudad.
- Se almacena junto con una marca temporal.
- Los datos expiran después de 1 hora.
- Si los datos siguen siendo válidos, se utilizan desde caché.
- Si no existe conexión, se intenta utilizar la última información almacenada.

---

## 🌐 APIs utilizadas

### Open-Meteo Geocoding API

Obtiene las coordenadas geográficas de una ciudad.

Documentación:

https://open-meteo.com/en/docs/geocoding-api

### Open-Meteo Forecast API

Obtiene condiciones meteorológicas actuales y pronóstico extendido.

Documentación:

https://open-meteo.com/en/docs

---

## ⚠️ Manejo de errores

La aplicación contempla:

- Campo vacío.
- Ciudad inexistente.
- Error HTTP.
- Error de conexión.
- Fallo en las APIs.
- Respuestas inesperadas.
- Recuperación desde caché cuando es posible.

---

## 🔮 Mejoras futuras

- 🌙 Modo oscuro.
- 🌎 Internacionalización (i18n).
- 📍 Geolocalización automática.
- 📊 Gráficas meteorológicas.
- 🗺️ Integración con mapas.
- ⭐ Ciudades favoritas.
- 🔔 Alertas meteorológicas.
- ☁️ Sincronización en la nube.
- 📈 Historial de consultas.

---

## 👨‍💻 Autor

**Felipe Ortiz Gamboa**

Estudiante de Análisis y Desarrollo de Software, apasionado por el desarrollo web, el desarrollo de software y la construcción de aplicaciones que mejoren la experiencia de los usuarios.

---

## 📄 Licencia

Este proyecto está distribuido bajo la licencia MIT.

Puede utilizarse, modificarse y distribuirse libremente respetando los términos de dicha licencia.

---

⭐ Si te gustó este proyecto, considera darle una estrella en GitHub.