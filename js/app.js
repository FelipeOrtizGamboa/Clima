// =====================================================
// 1. CONSTANTES
// =====================================================

// URLs base de las dos APIs de Open-Meteo (no requieren API key)
const URL_GEOCODING = "https://geocoding-api.open-meteo.com/v1/search";
const URL_PRONOSTICO = "https://api.open-meteo.com/v1/forecast";

// Open-Meteo devuelve el estado del clima como un código numérico (WMO).
// Este objeto lo traduce a un texto en español.
const DESCRIPCION_CLIMA = {
  0: "Cielo despejado",
  1: "Mayormente despejado",
  2: "Parcialmente nublado",
  3: "Nublado",
  45: "Niebla",
  48: "Niebla con escarcha",
  51: "Llovizna ligera",
  53: "Llovizna moderada",
  55: "Llovizna intensa",
  56: "Llovizna helada ligera",
  57: "Llovizna helada intensa",
  61: "Lluvia ligera",
  63: "Lluvia moderada",
  65: "Lluvia fuerte",
  66: "Lluvia helada ligera",
  67: "Lluvia helada fuerte",
  71: "Nevada ligera",
  73: "Nevada moderada",
  75: "Nevada fuerte",
  77: "Granizo fino",
  80: "Chubascos ligeros",
  81: "Chubascos moderados",
  82: "Chubascos violentos",
  85: "Chubascos de nieve ligeros",
  86: "Chubascos de nieve fuertes",
  95: "Tormenta eléctrica",
  96: "Tormenta con granizo ligero",
  99: "Tormenta con granizo fuerte"
};

// =====================================================
// 2. REFERENCIAS AL DOM
// =====================================================

const formulario = document.getElementById("formulario");
const inputCiudad = document.getElementById("ciudad");
const boton = document.getElementById("boton");
const contenedor = document.getElementById("resultado");

// =====================================================
// 3. FUNCIONES DE VALIDACIÓN
// =====================================================

/**
 * Valida que el texto no esté vacío ni tenga solo espacios.
 * Devuelve el texto limpio (sin espacios al inicio ni al final).
 * Lanza un Error si no es válido.
 */
function validarCiudad(texto) {
  const ciudad = texto.trim();

  if (ciudad === "") {
    throw new Error("Escribe el nombre de una ciudad antes de buscar.");
  }

  return ciudad;
}

// =====================================================
// 4. FUNCIONES DE ACCESO A LAS APIs
// =====================================================

/**
 * Función auxiliar: hace un fetch y devuelve el JSON.
 * Centraliza la revisión del estado HTTP para no repetirla.
 */
async function pedirJSON(url) {
  const respuesta = await fetch(url);

  // response.ok es false si el estado HTTP es 4xx o 5xx
  if (!respuesta.ok) {
    throw new Error(`El servicio respondió con un error (código ${respuesta.status}).`);
  }

  return respuesta.json();
}

/**
 * PASO 1: Geocodificación.
 * Convierte el nombre de una ciudad en coordenadas.
 * Devuelve { nombre, pais, latitud, longitud }.
 */
async function obtenerCoordenadas(ciudad) {
  // encodeURIComponent protege caracteres especiales (tildes, espacios, etc.)
  const url = `${URL_GEOCODING}?name=${encodeURIComponent(ciudad)}&count=1&language=es&format=json`;

  const datos = await pedirJSON(url);

  // Si no hay coincidencias, la API omite la propiedad "results"
  if (!Array.isArray(datos.results) || datos.results.length === 0) {
    throw new Error(`No se encontró la ciudad "${ciudad}". Revisa que esté bien escrita.`);
  }

  // Tomamos solo el primer resultado (count=1)
  const lugar = datos.results[0];

  return {
    nombre: lugar.name,
    pais: lugar.country ?? "País desconocido", // "??" da un valor por defecto si falta
    latitud: lugar.latitude,
    longitud: lugar.longitude
  };
}

/**
 * PASO 2: Pronóstico.
 * Usa las coordenadas para pedir el clima actual.
 * Devuelve { temperatura, viento, estado }.
 */
/**
 * Obtiene las condiciones climáticas actuales de una ubicación utilizando
 * las coordenadas geográficas proporcionadas.
 *
 * Esta función consulta la API Forecast de Open-Meteo y recupera la
 * información meteorológica actual. Además, traduce el código meteorológico
 * (WMO Weather Code) a una descripción legible en español mediante el objeto
 * DESCRIPCION_CLIMA.
 *
 * @async
 * @function obtenerClima
 *
 * @param {number} latitud - Latitud de la ubicación a consultar.
 * @param {number} longitud - Longitud de la ubicación a consultar.
 *
 * @returns {Promise<Object>} Promesa que resuelve con los datos meteorológicos actuales.
 * @returns {number} returns.temperatura - Temperatura actual en grados Celsius (°C).
 * @returns {number} returns.viento - Velocidad actual del viento en kilómetros por hora (km/h).
 * @returns {string} returns.estado - Descripción textual del estado del clima.
 *
 * @throws {Error}
 * Se lanza cuando:
 * - La solicitud a la API falla.
 * - La respuesta HTTP contiene un error.
 * - La propiedad `current_weather` no existe en la respuesta.
 * - La API devuelve una estructura inesperada.
 *
 * @example
 * // Obtener el clima actual de Bogotá
 * const clima = await obtenerClima(4.7110, -74.0721);
 *
 * console.log(clima);
 * // Resultado esperado:
 * // {
 * //   temperatura: 18,
 * //   viento: 12,
 * //   estado: "Parcialmente nublado"
 * // }
 *
 * @see https://open-meteo.com/
 */
async function obtenerClima(latitud, longitud) {
  const url =
    `${URL_PRONOSTICO}?latitude=${latitud}&longitude=${longitud}&current_weather=true`;

  const datos = await pedirJSON(url);

  const actual = datos.current_weather;

  if (!actual) {
    throw new Error(
      "La respuesta del pronóstico no tiene los datos esperados."
    );
  }

  return {
    temperatura: actual.temperature,
    viento: actual.windspeed,
    estado: DESCRIPCION_CLIMA[actual.weathercode] ?? "Estado no disponible"
  };
}
// =====================================================
// 5. FUNCIONES DE INTERFAZ
// =====================================================

/** Muestra un mensaje de carga mientras se esperan las APIs. */
function mostrarCargando() {
  contenedor.innerHTML = '<p class="mensaje">Buscando el clima…</p>';
}

/** Muestra un mensaje de error en el contenedor. */
function mostrarError(mensaje) {
  contenedor.innerHTML = "";

  const parrafo = document.createElement("p");
  parrafo.className = "mensaje error";
  parrafo.textContent = mensaje; // textContent evita insertar HTML no deseado
  contenedor.appendChild(parrafo);
}

/** Muestra los datos del lugar y del clima de forma estructurada. */
function mostrarResultados(lugar, clima) {
  contenedor.innerHTML = `
    <h2 class="ciudad">${escaparHTML(lugar.nombre)}</h2>
    <p class="pais">${escaparHTML(lugar.pais)}</p>
    <p class="temperatura">${clima.temperatura} °C</p>
    <dl class="detalles">
      <div><dt>Estado</dt><dd>${clima.estado}</dd></div>
      <div><dt>Viento</dt><dd>${clima.viento} km/h</dd></div>
    </dl>
  `;
}

/** Escapa caracteres especiales antes de insertar texto de la API en el HTML. */
function escaparHTML(texto) {
  const div = document.createElement("div");
  div.textContent = texto;
  return div.innerHTML;
}

/** Activa o desactiva el botón para evitar peticiones duplicadas. */
function bloquearBoton(bloqueado) {
  boton.disabled = bloqueado;
}

// =====================================================
// 6. FLUJO PRINCIPAL
// =====================================================

/**
 * Coordina todo el proceso:
 * validar -> geocodificar -> pedir clima -> mostrar.
 * Cualquier error lanzado arriba llega al catch de esta función.
 */
async function buscarClima(evento) {
  evento.preventDefault(); // Evita que el formulario recargue la página

  try {
    const ciudad = validarCiudad(inputCiudad.value);

    bloquearBoton(true);
    mostrarCargando();

    const lugar = await obtenerCoordenadas(ciudad);
    const clima = await obtenerClima(lugar.latitud, lugar.longitud);

    mostrarResultados(lugar, clima);
  } catch (error) {
    // Un fallo de red en fetch lanza un TypeError: lo traducimos a un mensaje claro
    if (error instanceof TypeError) {
      mostrarError("No se pudo conectar. Revisa tu conexión a internet e inténtalo de nuevo.");
    } else {
      mostrarError(error.message);
    }
    console.error("Detalle técnico del error:", error);
  } finally {
    // "finally" se ejecuta siempre, haya o no error
    bloquearBoton(false);
  }
}

// =====================================================
// 7. EVENTOS
// =====================================================

formulario.addEventListener("submit", buscarClima);
