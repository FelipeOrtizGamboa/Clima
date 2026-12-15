// =============================================
// CONFIGURACIÓN
// =============================================

const GEO_URL =
  "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast";

const CACHE_TTL =
  60 * 60 * 1000;

// =============================================
// CÓDIGOS WMO
// =============================================

const WEATHER_CODES = {
  0:"Cielo despejado",
  1:"Mayormente despejado",
  2:"Parcialmente nublado",
  3:"Nublado",
  45:"Niebla",
  48:"Niebla con escarcha",
  51:"Llovizna ligera",
  53:"Llovizna moderada",
  55:"Llovizna intensa",
  61:"Lluvia ligera",
  63:"Lluvia moderada",
  65:"Lluvia fuerte",
  71:"Nevada ligera",
  73:"Nevada moderada",
  75:"Nevada fuerte",
  80:"Chubascos ligeros",
  81:"Chubascos moderados",
  82:"Chubascos fuertes",
  95:"Tormenta eléctrica"
};

// =============================================
// DOM
// =============================================

const formulario =
  document.getElementById("formulario");

const inputCiudad =
  document.getElementById("ciudad");

const resultado =
  document.getElementById("resultado");

// =============================================
// CACHE
// =============================================

function guardarCache(clave, datos){

  localStorage.setItem(
    clave,
    JSON.stringify({
      timestamp: Date.now(),
      datos
    })
  );

}

function obtenerCache(clave){

  const cache =
    localStorage.getItem(clave);

  if(!cache) return null;

  const item =
    JSON.parse(cache);

  const valido =
    Date.now() - item.timestamp < CACHE_TTL;

  if(!valido){
    localStorage.removeItem(clave);
    return null;
  }

  return item.datos;
}

function obtenerCacheOffline(clave){

  const cache =
    localStorage.getItem(clave);

  if(!cache) return null;

  return JSON.parse(cache).datos;
}

// =============================================
// UTILIDADES
// =============================================

async function obtenerJSON(url){

  const response =
    await fetch(url);

  if(!response.ok){
    throw new Error(
      `Error HTTP ${response.status}`
    );
  }

  return response.json();
}

function validarEntrada(texto){

  const ciudades =
    texto
      .split(",")
      .map(c => c.trim())
      .filter(Boolean);

  if(!ciudades.length){
    throw new Error(
      "Ingresa al menos una ciudad."
    );
  }

  return ciudades;
}

function mostrarCargando(){

  resultado.innerHTML =
    '<div class="loading">Consultando clima...</div>';

}

function mostrarError(mensaje){

  resultado.innerHTML =
    `<div class="error">${mensaje}</div>`;

}

// =============================================
// OBTENER COORDENADAS
// =============================================

async function obtenerCoordenadas(ciudad){

  const url =
  `${GEO_URL}?name=${encodeURIComponent(ciudad)}&count=1&language=es&format=json`;

  const data =
    await obtenerJSON(url);

  if(!data.results?.length){
    throw new Error(
      `No se encontró "${ciudad}".`
    );
  }

  const lugar =
    data.results[0];

  return {
    ciudad:lugar.name,
    pais:lugar.country,
    latitud:lugar.latitude,
    longitud:lugar.longitude
  };
}

// =============================================
// CLIMA ACTUAL
// =============================================

async function obtenerClimaActual(lat, lon){

  const url =
    `${WEATHER_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code`;

  const data =
    await obtenerJSON(url);

  return {
    temperatura:data.current.temperature_2m,
    humedad:data.current.relative_humidity_2m,
    precipitacion:data.current.precipitation,
    viento:data.current.wind_speed_10m,
    estado:
      WEATHER_CODES[
        data.current.weather_code
      ] || "No disponible"
  };
}

// =============================================
// PRONÓSTICO
// =============================================

async function obtenerPronostico5Dias(lat, lon){

  const url =
    `${WEATHER_URL}?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&forecast_days=5`;

  const data =
    await obtenerJSON(url);

  return {
    fechas:data.daily.time,
    tempMax:data.daily.temperature_2m_max,
    tempMin:data.daily.temperature_2m_min,
    precipitacion:data.daily.precipitation_sum,
    weatherCode:data.daily.weather_code
  };
}

// =============================================
// DATOS POR CIUDAD
// =============================================

async function obtenerDatosCiudad(ciudad){

  const cacheKey =
    `clima_${ciudad.toLowerCase()}`;

  const cache =
    obtenerCache(cacheKey);

  if(cache){
    return {
      ...cache,
      cache:true
    };
  }

  try{

    const lugar =
      await obtenerCoordenadas(ciudad);

    const clima =
      await obtenerClimaActual(
        lugar.latitud,
        lugar.longitud
      );

    const pronostico =
      await obtenerPronostico5Dias(
        lugar.latitud,
        lugar.longitud
      );

    const datos = {
      lugar,
      clima,
      pronostico
    };

    guardarCache(
      cacheKey,
      datos
    );

    return datos;

  }catch(error){

    const offline =
      obtenerCacheOffline(cacheKey);

    if(offline){

      return {
        ...offline,
        cache:true
      };

    }

    throw error;
  }
}

// =============================================
// TARJETAS
// =============================================

function crearTarjeta(datos){

  const {
    lugar,
    clima,
    pronostico,
    cache
  } = datos;

  let diasHTML = "";

  for(let i=0;i<pronostico.fechas.length;i++){

    diasHTML+=`
      <div class="dia">

        <strong>
          ${pronostico.fechas[i]}
        </strong>

        <p class="estado-dia">
          ${
            WEATHER_CODES[
              pronostico.weatherCode[i]
            ] || "Sin información"
          }
        </p>

        <p>
          ↑ ${pronostico.tempMax[i]}°C
        </p>

        <p>
          ↓ ${pronostico.tempMin[i]}°C
        </p>

        <p>
          🌧️ ${pronostico.precipitacion[i]} mm
        </p>

      </div>
    `;
  }

  return `
    <article class="tarjeta">

      <h2>${lugar.ciudad}</h2>

      <p class="pais">
        ${lugar.pais}
      </p>

      <div class="temperatura">
        ${clima.temperatura}°C
      </div>

      <div class="metricas">

        <div class="metrica">
          💧 Humedad
          <strong>${clima.humedad}%</strong>
        </div>

        <div class="metrica">
          💨 Viento
          <strong>${clima.viento} km/h</strong>
        </div>

        <div class="metrica">
          🌧️ Precipitación
          <strong>${clima.precipitacion} mm</strong>
        </div>

        <div class="metrica">
          ☁️ Estado
          <strong>${clima.estado}</strong>
        </div>

      </div>

      ${
        cache
        ? '<p class="cache">Datos almacenados en caché</p>'
        : ''
      }

      <div class="pronostico">

        <h3>
          Pronóstico 5 días
        </h3>

        <div class="pronostico-grid">
          ${diasHTML}
        </div>

      </div>

    </article>
  `;
}

// =============================================
// BUSCADOR
// =============================================

async function buscarClima(evento){

  evento.preventDefault();

  try{

    const ciudades =
      validarEntrada(
        inputCiudad.value
      );

    mostrarCargando();

    const resultados =
      await Promise.allSettled(
        ciudades.map(
          obtenerDatosCiudad
        )
      );

    const tarjetas =
      resultados
        .filter(
          r => r.status === "fulfilled"
        )
        .map(
          r => crearTarjeta(r.value)
        )
        .join("");

    const errores =
      resultados
        .filter(
          r => r.status === "rejected"
        )
        .map(
          r => `<div class="error">${r.reason.message}</div>`
        )
        .join("");

    resultado.innerHTML =
      `
      <div class="grid-ciudades">
        ${tarjetas}
      </div>
      ${errores}
      `;

  }catch(error){

    mostrarError(
      error.message
    );

  }

}

// =============================================
// EVENTO
// =============================================

formulario.addEventListener(
  "submit",
  buscarClima
);