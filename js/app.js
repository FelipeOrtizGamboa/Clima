// ======================================================
// CONFIGURACIÓN
// ======================================================

const URL_GEOCODING =
  "https://geocoding-api.open-meteo.com/v1/search";

const URL_PRONOSTICO =
  "https://api.open-meteo.com/v1/forecast";

// 10 minutos
const CACHE_TTL = 10 * 60 * 1000;

// ======================================================
// CÓDIGOS CLIMÁTICOS
// ======================================================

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
  61: "Lluvia ligera",
  63: "Lluvia moderada",
  65: "Lluvia fuerte",
  71: "Nevada ligera",
  73: "Nevada moderada",
  75: "Nevada fuerte",
  80: "Chubascos ligeros",
  81: "Chubascos moderados",
  82: "Chubascos violentos",
  95: "Tormenta eléctrica"
};

// ======================================================
// ELEMENTOS DEL DOM
// ======================================================

const formulario = document.getElementById("formulario");
const inputCiudad = document.getElementById("ciudad");
const boton = document.getElementById("boton");
const contenedor = document.getElementById("resultado");

// ======================================================
// CACHE
// ======================================================

function guardarCache(clave, datos) {

  const objetoCache = {
    timestamp: Date.now(),
    datos
  };

  localStorage.setItem(
    clave,
    JSON.stringify(objetoCache)
  );
}

function obtenerCache(clave) {

  const cache = localStorage.getItem(clave);

  if (!cache) return null;

  const datosGuardados = JSON.parse(cache);

  const expirado =
    Date.now() - datosGuardados.timestamp > CACHE_TTL;

  if (expirado) {
    localStorage.removeItem(clave);
    return null;
  }

  return datosGuardados.datos;
}

function obtenerCacheSinValidar(clave) {

  const cache = localStorage.getItem(clave);

  if (!cache) return null;

  return JSON.parse(cache).datos;
}

// ======================================================
// VALIDACIÓN
// ======================================================

function validarCiudad(ciudad) {

  const texto = ciudad.trim();

  if (!texto) {
    throw new Error(
      "Debes escribir una ciudad."
    );
  }

  return texto;
}

// ======================================================
// FUNCIÓN FETCH CENTRALIZADA
// ======================================================

async function pedirJSON(url) {

  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error(
      `Error HTTP: ${respuesta.status}`
    );
  }

  return respuesta.json();
}

// ======================================================
// GEOCODIFICACIÓN
// ======================================================

async function obtenerCoordenadas(ciudad) {

  const url =
    `${URL_GEOCODING}?name=${encodeURIComponent(ciudad)}&count=1&language=es&format=json`;

  const datos = await pedirJSON(url);

  if (!datos.results?.length) {
    throw new Error(
      `No se encontró la ciudad "${ciudad}".`
    );
  }

  const lugar = datos.results[0];

  return {
    nombre: lugar.name,
    pais: lugar.country,
    latitud: lugar.latitude,
    longitud: lugar.longitude
  };
}

// ======================================================
// CLIMA ACTUAL
// CONSULTA OPTIMIZADA
// ======================================================

async function obtenerClima(latitud, longitud) {

  const url =
    `${URL_PRONOSTICO}?latitude=${latitud}&longitude=${longitud}&current=temperature_2m,wind_speed_10m,weather_code`;

  const datos = await pedirJSON(url);

  if (!datos.current) {
    throw new Error(
      "Datos meteorológicos inválidos."
    );
  }

  return {
    temperatura: datos.current.temperature_2m,
    viento: datos.current.wind_speed_10m,
    estado:
      DESCRIPCION_CLIMA[
        datos.current.weather_code
      ] || "No disponible"
  };
}

// ======================================================
// INTERFAZ
// ======================================================

function mostrarCargando() {

  contenedor.innerHTML = `
    <p class="mensaje">
      Consultando clima...
    </p>
  `;
}

function mostrarError(mensaje) {

  contenedor.innerHTML = `
    <p class="mensaje error">
      ${mensaje}
    </p>
  `;
}

function mostrarResultados(
  lugar,
  clima,
  desdeCache = false
) {

  contenedor.innerHTML = `
    <h2>${lugar.nombre}</h2>
    <p>${lugar.pais}</p>

    <p class="temperatura">
      ${clima.temperatura} °C
    </p>

    <div class="detalles">
      <p>
        <strong>Estado:</strong>
        ${clima.estado}
      </p>

      <p>
        <strong>Viento:</strong>
        ${clima.viento} km/h
      </p>

      ${
        desdeCache
          ? `<p class="cache">
                Mostrando datos almacenados
             </p>`
          : ""
      }
    </div>
  `;
}

function bloquearBoton(estado) {
  boton.disabled = estado;
}

// ======================================================
// FLUJO PRINCIPAL
// ======================================================

async function buscarClima(evento) {

  evento.preventDefault();

  bloquearBoton(true);

  try {

    const ciudad =
      validarCiudad(inputCiudad.value);

    const cacheKey =
      `clima_${ciudad.toLowerCase()}`;

    const datosCache =
      obtenerCache(cacheKey);

    // CACHE VÁLIDA

    if (datosCache) {

      mostrarResultados(
        datosCache.lugar,
        datosCache.clima,
        true
      );

      return;
    }

    mostrarCargando();

    const lugar =
      await obtenerCoordenadas(ciudad);

    const clima =
      await obtenerClima(
        lugar.latitud,
        lugar.longitud
      );

    guardarCache(
      cacheKey,
      {
        lugar,
        clima
      }
    );

    mostrarResultados(
      lugar,
      clima
    );

  } catch (error) {

    const ciudad =
      inputCiudad.value.trim().toLowerCase();

    const cacheOffline =
      obtenerCacheSinValidar(
        `clima_${ciudad}`
      );

    if (cacheOffline) {

      mostrarResultados(
        cacheOffline.lugar,
        cacheOffline.clima,
        true
      );

      return;
    }

    if (error instanceof TypeError) {

      mostrarError(
        "No hay conexión a internet."
      );

    } else {

      mostrarError(
        error.message
      );
    }

    console.error(error);

  } finally {

    bloquearBoton(false);

  }
}

// ======================================================
// EVENTOS
// ======================================================

formulario.addEventListener(
  "submit",
  buscarClima
);