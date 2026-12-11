/*
 * Simulador de la Liguilla · Apertura 2026 · Liga MX
 * El Mauri en la Red ⚽💻
 *
 * Modelo: fuerza = diferencia de goles por partido en la fase regular; goles con
 * distribución de Poisson; ventaja de local. La Liguilla se juega 10,000 veces.
 *
 * Para actualizar durante la Liguilla: agrega cada resultado real en LIGUILLA_REAL.
 */

const DATOS_FECHA = "Tabla final tras la Jornada 17 · Liguilla actualizada al 11 de diciembre de 2026 (final de ida: Cruz Azul 2-1 Chivas)";

// Tabla final de la fase regular. pts = puntos, pj = partidos jugados, dg = diferencia de goles
const TABLA = [
  { equipo: "Chivas",    pts: 33, pj: 17, dg: 12 },
  { equipo: "Cruz Azul", pts: 32, pj: 17, dg: 10 },
  { equipo: "América",   pts: 30, pj: 17, dg: 14 },
  { equipo: "Atlas",     pts: 28, pj: 17, dg: -3 },
  { equipo: "Toluca",    pts: 27, pj: 17, dg: 12 },
  { equipo: "Monterrey", pts: 27, pj: 17, dg: 4 },
  { equipo: "León",      pts: 26, pj: 17, dg: 3 },
  { equipo: "Pachuca",   pts: 25, pj: 17, dg: 11 },
  { equipo: "Tijuana",   pts: 25, pj: 17, dg: 4 },
  { equipo: "Santos",    pts: 25, pj: 17, dg: 2 },
  { equipo: "Pumas",     pts: 21, pj: 17, dg: -4 },
  { equipo: "Puebla",    pts: 20, pj: 17, dg: -4 },
  { equipo: "San Luis",  pts: 20, pj: 17, dg: -5 },
  { equipo: "Querétaro", pts: 20, pj: 16, dg: -6 },
  { equipo: "Tigres",    pts: 18, pj: 17, dg: -7 },
  { equipo: "Atlante",   pts: 14, pj: 17, dg: -11 },
  { equipo: "Necaxa",    pts: 13, pj: 16, dg: -11 },
  { equipo: "Juárez",    pts: 12, pj: 17, dg: -21 },
];

// Resultados de la última jornada (solo se muestran)
// [jornada, local, visitante, goles local, goles visita]
const JUGADOS = [
  ["Jornada 17", "Puebla", "San Luis", 1, 1],
  ["Jornada 17", "Juárez", "Atlas", 3, 3],
  ["Jornada 17", "Tijuana", "Atlante", 1, 0],
  ["Jornada 17", "Santos", "León", 1, 2],
  ["Jornada 17", "Pachuca", "Toluca", 2, 0],
  ["Jornada 17", "Pumas", "Monterrey", 0, 2],
  ["Jornada 17", "Tigres", "América", 1, 0],
  ["Jornada 17", "Chivas", "Cruz Azul", 1, 0],
];

/*
 * Resultados reales de la Liguilla. Se agregan conforme se jueguen y quedan fijos.
 *   alto   = el mejor posicionado (cierra en casa)
 *   bajo   = el peor posicionado (es local en la ida)
 *   ida    = [goles bajo, goles alto]   · null si no se ha jugado
 *   vuelta = [goles alto, goles bajo]   · null si no se ha jugado
 *   gana   = solo en la final, si el global empata: quién ganó en prórroga o penales
 * Ejemplo:
 *   { alto: "Chivas", bajo: "Pachuca", ida: [1, 1], vuelta: null },
 */
const LIGUILLA_REAL = [
  // Cuartos de final
  { alto: "Chivas",    bajo: "Pachuca",   ida: [2, 1], vuelta: [4, 1] }, // Pachuca 2-1 y Chivas 4-1 Pachuca
  { alto: "Cruz Azul", bajo: "León",      ida: [0, 4], vuelta: [2, 2] }, // León 0-4 y Cruz Azul 2-2 León
  { alto: "América",   bajo: "Monterrey", ida: [0, 0], vuelta: [0, 2] }, // 0-0 y América 0-2 Monterrey
  { alto: "Atlas",     bajo: "Toluca",    ida: [2, 0], vuelta: [2, 2] }, // Toluca 2-0 y Atlas 2-2 Toluca
  // Semifinales
  { alto: "Chivas",    bajo: "Monterrey", ida: [0, 0], vuelta: [1, 1] }, // Monterrey 0-0 y Chivas 1-1 Monterrey
  { alto: "Cruz Azul", bajo: "Toluca",    ida: [2, 1], vuelta: [2, 0] }, // Toluca 2-1 y Cruz Azul 2-0 Toluca
  // Final: si el global empata, agrega gana: "Equipo"
  { alto: "Chivas",    bajo: "Cruz Azul", ida: [2, 1], vuelta: null },   // Cruz Azul 2-1 Chivas (Banorte, 10 dic)
];

// Colores de respaldo por si no carga el escudo
const COLORES = {
  "América": "#f5c518", "Chivas": "#d62828", "Cruz Azul": "#1e5bc6", "Atlas": "#b3121b",
  "Toluca": "#e63946", "Tijuana": "#c1121f", "León": "#2d8a4e", "Santos": "#3fa66b",
  "Monterrey": "#1d3f8f", "Pumas": "#c9a227", "Querétaro": "#8d99ae", "Pachuca": "#5aa9e6",
  "San Luis": "#e5484d", "Puebla": "#4a6fa5", "Tigres": "#f4a300", "Atlante": "#8e1b3a",
  "Necaxa": "#e5484d", "Juárez": "#36b37e",
};

const SIMULACIONES = 10000;
const LUGARES_LIGUILLA = 8;
const GOLES_LOCAL = 1.45;
const GOLES_VISITA = 1.10;
const PENAL_ACIERTO = 0.75; // probabilidad de anotar cada penal
let pesoFuerza = 0.30;

const base = Object.fromEntries(TABLA.map(t => [t.equipo, t]));
const fuerza = e => base[e].dg / base[e].pj;

const CLASIFICADOS = TABLA.slice(0, LUGARES_LIGUILLA).map(t => t.equipo);
const SEMBRADO = Object.fromEntries(CLASIFICADOS.map((e, i) => [e, i + 1]));
const porSiembra = lista => [...lista].sort((a, b) => SEMBRADO[a] - SEMBRADO[b]);
const claveSerie = (alto, bajo) => `${alto}|${bajo}`;

const REAL = new Map(LIGUILLA_REAL.map(r => [claveSerie(r.alto, r.bajo), r]));

// Lo que captura el usuario (o lo que llena la simulación), por serie:
// { ida: [bajo, alto], vuelta: [alto, bajo], simIda, simVuelta, gana, nota }
const capturas = new Map();

// ---------- Números aleatorios ----------
// Generador con semilla: el mismo resultado cada vez que se calcula (como random.seed en Python)
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function golesPoisson(promedio, rand) {
  const limite = Math.exp(-promedio);
  let k = 0, p = 1;
  while (true) {
    p *= rand();
    if (p <= limite) return k;
    k++;
  }
}

function golesEsperados(local, visita) {
  const diferencia = fuerza(local) - fuerza(visita);
  return [
    GOLES_LOCAL * Math.exp(pesoFuerza * diferencia),
    GOLES_VISITA * Math.exp(-pesoFuerza * diferencia),
  ];
}

// factor = 1 para 90 minutos; 1/3 para una prórroga de 30 minutos
function jugar(local, visita, rand, factor = 1) {
  const [el, ev] = golesEsperados(local, visita);
  return [golesPoisson(el * factor, rand), golesPoisson(ev * factor, rand)];
}

// Tanda de penales: 5 tiros cada uno y, si siguen empatados, muerte súbita
function tandaPenales(rand) {
  let a = 0, b = 0;
  for (let i = 0; i < 5; i++) {
    if (rand() < PENAL_ACIERTO) a++;
    if (rand() < PENAL_ACIERTO) b++;
  }
  while (a === b) {
    if (rand() < PENAL_ACIERTO) a++;
    if (rand() < PENAL_ACIERTO) b++;
  }
  return [a, b];
}

// Prórroga y, si sigue igual, penales. Devuelve { ganador, nota }
function desempateFinal(alto, bajo, rand) {
  const pr = jugar(alto, bajo, rand, 1 / 3);
  if (pr[0] !== pr[1]) {
    return { ganador: pr[0] > pr[1] ? alto : bajo, nota: `Prórroga: ${alto} ${pr[0]}-${pr[1]} ${bajo}` };
  }
  const pen = tandaPenales(rand);
  return { ganador: pen[0] > pen[1] ? alto : bajo, nota: `Penales: ${alto} ${pen[0]}-${pen[1]} ${bajo}` };
}

// ---------- Llave ----------
const completo = par => Array.isArray(par) && Number.isInteger(par[0]) && Number.isInteger(par[1]);

// Un partido conocido (real o capturado). "pierna" = "ida" | "vuelta"
function partidoConocido(clave, pierna) {
  const real = REAL.get(clave);
  if (real && completo(real[pierna])) return { goles: real[pierna], origen: "real" };
  const c = capturas.get(clave);
  if (c && completo(c[pierna])) {
    const sim = pierna === "ida" ? c.simIda : c.simVuelta;
    return { goles: c[pierna], origen: sim ? "sim" : "manual" };
  }
  return null;
}

/*
 * Resuelve una serie con lo que se sabe. Si "rand" existe, simula lo que falte;
 * si no, la deja pendiente.
 * Cuartos y semis: si el global empata, avanza el mejor posicionado (no hay gol de visitante).
 * Final: si el global empata, prórroga y, si sigue igual, penales.
 */
function resolverSerie(alto, bajo, esFinal, rand) {
  const clave = claveSerie(alto, bajo);
  let ida = partidoConocido(clave, "ida")?.goles || null;
  let vuelta = partidoConocido(clave, "vuelta")?.goles || null;
  if (rand) {
    if (!ida) ida = jugar(bajo, alto, rand);
    if (!vuelta) vuelta = jugar(alto, bajo, rand);
  }
  const s = { clave, alto, bajo, esFinal, ida, vuelta, global: null, ganador: null, nota: "", eligePenales: false };
  if (!ida || !vuelta) return s;

  s.global = [ida[1] + vuelta[0], ida[0] + vuelta[1]]; // [alto, bajo]
  if (s.global[0] !== s.global[1]) {
    s.ganador = s.global[0] > s.global[1] ? alto : bajo;
  } else if (!esFinal) {
    s.ganador = alto;
    s.nota = "Global empatado: avanza el mejor posicionado";
  } else {
    const elegido = REAL.get(clave)?.gana || capturas.get(clave)?.gana;
    if (elegido) {
      s.ganador = elegido;
      s.nota = capturas.get(clave)?.nota || `Global empatado: gana ${elegido} en prórroga o penales`;
    } else if (rand) {
      Object.assign(s, desempateFinal(alto, bajo, rand));
    } else {
      s.eligePenales = true;
    }
  }
  return s;
}

function resolverLlave(rand) {
  const t = CLASIFICADOS;
  // Cuartos: 1 vs 8, 2 vs 7, 3 vs 6, 4 vs 5
  const cuartos = [[0, 7], [1, 6], [2, 5], [3, 4]].map(([a, b]) => resolverSerie(t[a], t[b], false, rand));

  let semis = null, final = null, campeon = null;
  if (cuartos.every(c => c.ganador)) {
    // Semifinales con reacomodo: el mejor que queda contra el peor que queda
    const s = porSiembra(cuartos.map(c => c.ganador));
    semis = [[s[0], s[3]], [s[1], s[2]]].map(([a, b]) => resolverSerie(a, b, false, rand));
    if (semis.every(c => c.ganador)) {
      const f = porSiembra(semis.map(c => c.ganador));
      final = resolverSerie(f[0], f[1], true, rand);
      campeon = final.ganador;
    }
  }
  return { cuartos, semis, final, campeon };
}

// Borra lo capturado en series que ya no existen (por ejemplo, si cambió un resultado de cuartos)
function limpiarSeriesHuerfanas() {
  const L = resolverLlave(null);
  const vivas = new Set([...L.cuartos, ...(L.semis || []), ...(L.final ? [L.final] : [])].map(s => s.clave));
  for (const clave of capturas.keys()) if (!vivas.has(clave)) capturas.delete(clave);
}

// ---------- Simulación automática ----------
function captura(clave) {
  if (!capturas.has(clave)) capturas.set(clave, { ida: [null, null], vuelta: [null, null] });
  return capturas.get(clave);
}

// Llena con la simulación los partidos de una serie. "todo" = también vuelve a tirar lo ya capturado.
function simularSerie(s, rand, todo) {
  const real = REAL.get(s.clave);
  const c = captura(s.clave);
  if (!(real && completo(real.ida)) && (todo || !completo(c.ida))) {
    c.ida = jugar(s.bajo, s.alto, rand); c.simIda = true;
  }
  if (!(real && completo(real.vuelta)) && (todo || !completo(c.vuelta))) {
    c.vuelta = jugar(s.alto, s.bajo, rand); c.simVuelta = true;
  }
  if (todo) { delete c.gana; delete c.nota; }
  if (s.esFinal && !real?.gana && !c.gana) {
    const r = resolverSerie(s.alto, s.bajo, true, null);
    if (r.eligePenales) {
      const d = desempateFinal(s.alto, s.bajo, rand);
      c.gana = d.ganador; c.nota = d.nota;
    }
  }
}

// Completa todo lo que falta, ronda por ronda
function simularLoQueFalta() {
  for (let ronda = 0; ronda < 3; ronda++) {
    const L = resolverLlave(null);
    const series = [...L.cuartos, ...(L.semis || []), ...(L.final ? [L.final] : [])];
    series.filter(s => !s.ganador).forEach(s => simularSerie(s, Math.random, false));
  }
}

// ---------- Monte Carlo ----------
function calcularProbabilidades() {
  const rand = mulberry32(2026);
  const vacio = () => Object.fromEntries(CLASIFICADOS.map(e => [e, 0]));
  const conteo = { semis: vacio(), final: vacio(), campeon: vacio() };
  for (let i = 0; i < SIMULACIONES; i++) {
    const L = resolverLlave(rand);
    L.cuartos.forEach(c => conteo.semis[c.ganador]++);
    L.semis.forEach(c => conteo.final[c.ganador]++);
    conteo.campeon[L.campeon]++;
  }
  return conteo;
}

// ---------- Interfaz ----------
const $ = sel => document.querySelector(sel);

// Carpeta donde están los escudos. Vacía = en la raíz del repositorio, junto a index.html.
const RUTA_ESCUDOS = "";

// Archivo del escudo: "Cruz Azul" -> cruz-azul.png
const slug = nombre => nombre.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, "-");

function escudoHTML(nombre, clase = "") {
  const color = COLORES[nombre] || "#888";
  return `<span class="escudo ${clase}" style="--c:${color}"><img src="${RUTA_ESCUDOS}${slug(nombre)}.png" alt="" loading="lazy" onerror="this.parentNode.classList.add('sin-img');this.remove()"></span>`;
}
function equipoHTML(nombre, clase = "") {
  return `<span class="team ${clase}">${escudoHTML(nombre)}<span class="n">${nombre}</span></span>`;
}
function equipoVisitaHTML(nombre, clase = "") {
  return `<span class="team away ${clase}"><span class="n">${nombre}</span>${escudoHTML(nombre)}</span>`;
}

function textoProb(valor) {
  const pct = valor / SIMULACIONES * 100;
  if (pct === 0) return "0%";
  if (pct < 1) return "<1%";
  if (pct > 99 && pct < 100) return ">99%";
  return `${Math.round(pct)}%`;
}
function celdaProb(valor) {
  const pct = valor / SIMULACIONES * 100;
  const clase = pct === 0 ? "zero" : pct === 100 ? "full" : "";
  return `<span class="prob ${clase}"><span class="bar"><i style="width:${pct}%"></i></span><b>${textoProb(valor)}</b></span>`;
}

// ----- Clasificados, tabla completa y última jornada -----
function filaTabla(t, k) {
  const clases = [k === LUGARES_LIGUILLA - 1 ? "corte" : "", k >= LUGARES_LIGUILLA ? "fuera" : ""].join(" ");
  return `<tr class="${clases}">
    <td class="pos c">${k + 1}</td>
    <td class="eq">${equipoHTML(t.equipo)}</td>
    <td class="c hide-sm">${t.pj}</td>
    <td class="c pts">${t.pts}</td>
    <td class="c">${t.dg > 0 ? "+" + t.dg : t.dg}</td>
  </tr>`;
}

function pintarClasificados() {
  $("#clasificados tbody").innerHTML = TABLA.slice(0, LUGARES_LIGUILLA).map(filaTabla).join("");
  $("#tabla-completa tbody").innerHTML = TABLA.map(filaTabla).join("");

  let html = "";
  for (const [, local, visita, gl, gv] of JUGADOS) {
    const cl = gl > gv ? "win" : gl < gv ? "lose" : "";
    const cv = gv > gl ? "win" : gv < gl ? "lose" : "";
    html += `
      <div class="match jugado">
        ${equipoHTML(local, cl)}
        <div class="marcador" aria-label="${local} ${gl}, ${visita} ${gv}">${gl} - ${gv}</div>
        ${equipoVisitaHTML(visita, cv)}
      </div>`;
  }
  $("#jornada17").innerHTML = html;
}

// ----- Llave editable -----
function inputGol(s, pierna, pos, equipo) {
  const info = partidoConocido(s.clave, pierna);
  const c = capturas.get(s.clave);
  const valor = info ? info.goles[pos] : (c?.[pierna]?.[pos] ?? "");
  const origen = info ? info.origen : "";
  const nombrePierna = pierna === "ida" ? "la ida" : "la vuelta";
  return `<input class="gol ${origen}" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="2" autocomplete="off"
    value="${valor}" data-k="${s.clave}" data-p="${pierna}" data-pos="${pos}"
    aria-label="Goles de ${equipo} en ${nombrePierna}" ${origen === "real" ? "disabled" : ""}>`;
}

function serieHTML(s) {
  // Primero el que es local en la ida (el peor posicionado), como en la tele
  const filas = [
    { eq: s.bajo, sem: SEMBRADO[s.bajo], ida: 0, vta: 1, gl: s.global?.[1] },
    { eq: s.alto, sem: SEMBRADO[s.alto], ida: 1, vta: 0, gl: s.global?.[0] },
  ];
  const real = REAL.get(s.clave);
  const hayReal = Boolean(real && (completo(real.ida) || completo(real.vuelta)));
  const todoReal = Boolean(real && completo(real.ida) && completo(real.vuelta));
  const c = capturas.get(s.clave);
  const hayCaptura = Boolean(c && (c.ida.some(Number.isInteger) || c.vuelta.some(Number.isInteger) || c.gana));

  const penales = s.eligePenales ? `
    <div class="s-pen">
      <span>Global empatado. ¿Quién gana en prórroga o penales?</span>
      <div class="pen-btns">
        ${[s.bajo, s.alto].map(e => `<button type="button" class="btn mini" data-gana="${e}" data-k="${s.clave}">${e}</button>`).join("")}
      </div>
    </div>` : "";

  return `
    <div class="serie ${s.esFinal ? "es-final" : ""} ${s.ganador ? "definida" : ""}">
      <div class="s-head"><span></span><span></span><span>Ida</span><span>Vta</span><span>Glob</span></div>
      ${filas.map(f => `
        <div class="s-row ${s.ganador ? (f.eq === s.ganador ? "gana" : "pierde") : ""}">
          <span class="seed">${f.sem}</span>
          ${equipoHTML(f.eq)}
          ${inputGol(s, "ida", f.ida, f.eq)}
          ${inputGol(s, "vuelta", f.vta, f.eq)}
          <span class="g agg">${f.gl ?? "–"}</span>
        </div>`).join("")}
      ${s.nota ? `<div class="s-note">${s.nota}</div>` : ""}
      ${penales}
      <div class="s-foot">
        ${hayReal ? `<span class="badge-real">${todoReal ? "Resultado real" : "Ida real"}</span>` : "<span></span>"}
        ${todoReal ? "" : `<span class="s-acc">
          <button type="button" class="ico" data-dado="${s.clave}" title="Simular esta serie" aria-label="Simular ${s.bajo} contra ${s.alto}">🎲</button>
          ${hayCaptura ? `<button type="button" class="ico" data-borrar="${s.clave}" title="Borrar esta serie" aria-label="Borrar ${s.bajo} contra ${s.alto}">✕</button>` : ""}
        </span>`}
      </div>
    </div>`;
}

function pendienteHTML(texto) {
  return `<div class="serie pendiente"><p>${texto}</p></div>`;
}

function pintarLlave() {
  const L = resolverLlave(null);
  const semis = L.semis
    ? L.semis.map(serieHTML).join("")
    : pendienteHTML("Se arman al terminar los cuartos: el mejor posicionado que quede contra el peor.") +
      pendienteHTML("La otra semifinal, con los dos de en medio.");
  const final = L.final ? serieHTML(L.final) : pendienteHTML("Los dos ganadores de las semifinales.");
  const campeon = L.campeon
    ? `<div class="campeon">
         ${escudoHTML(L.campeon, "grande")}
         <div class="c-nombre">${L.campeon}</div>
         <div class="c-sub">Campeón del Apertura 2026 en tu Liguilla</div>
       </div>`
    : `<div class="campeon vacio-c"><div class="c-q">?</div><div class="c-sub">Llena o simula las series para ver al campeón</div></div>`;

  $("#llave").innerHTML = `
    <div class="ronda r-cuartos"><h3>Cuartos de final</h3><div class="series">${L.cuartos.map(serieHTML).join("")}</div></div>
    <div class="ronda r-semis"><h3>Semifinales</h3><div class="series">${semis}</div></div>
    <div class="ronda r-final"><h3>Final</h3><div class="series">${final}</div></div>
    <div class="ronda r-campeon"><h3>Campeón</h3>${campeon}</div>`;

  // Cuántos partidos hay capturados
  const series = [...L.cuartos, ...(L.semis || []), ...(L.final ? [L.final] : [])];
  let reales = 0, capturados = 0;
  for (const s of series) for (const p of ["ida", "vuelta"]) {
    const info = partidoConocido(s.clave, p);
    if (info) { capturados++; if (info.origen === "real") reales++; }
  }
  $("#meta").textContent = capturados
    ? `${capturados} de 14 partidos con resultado${reales ? ` (${reales} reales)` : ""}. Las probabilidades ya los toman en cuenta.`
    : "";
}

function pintarProbabilidades(prob) {
  const filas = [...CLASIFICADOS].sort((a, b) =>
    (prob.campeon[b] - prob.campeon[a]) || (prob.final[b] - prob.final[a]) || (prob.semis[b] - prob.semis[a]) || (SEMBRADO[a] - SEMBRADO[b]));
  $("#prob-liguilla tbody").innerHTML = filas.map(e => `
    <tr class="${prob.semis[e] === 0 ? "fuera" : ""}">
      <td class="eq">${equipoHTML(e)}</td>
      <td class="r hide-sm">${textoProb(prob.semis[e])}</td>
      <td class="r">${textoProb(prob.final[e])}</td>
      <td class="r">${celdaProb(prob.campeon[e])}</td>
    </tr>`).join("");
}

// Pinta la llave al instante y calcula las probabilidades justo después
let calculoPendiente = null;
function actualizar() {
  pintarLlave();
  document.body.classList.add("calculando");
  clearTimeout(calculoPendiente);
  calculoPendiente = setTimeout(() => {
    pintarProbabilidades(calcularProbabilidades());
    document.body.classList.remove("calculando");
  }, 16);
}

// Vuelve a pintar sin perder el cuadro donde estabas escribiendo
function actualizarConservandoFoco() {
  const a = document.activeElement;
  const id = a && a.matches("input.gol") ? [a.dataset.k, a.dataset.p, a.dataset.pos] : null;
  actualizar();
  if (id) {
    const nuevo = document.querySelector(`input.gol[data-k="${CSS.escape(id[0])}"][data-p="${id[1]}"][data-pos="${id[2]}"]`);
    if (nuevo) { nuevo.focus(); const n = nuevo.value.length; nuevo.setSelectionRange(n, n); }
  }
}

// ---------- Eventos ----------
$("#llave").addEventListener("input", ev => {
  const inp = ev.target.closest("input.gol");
  if (!inp) return;
  const limpio = inp.value.replace(/\D/g, "").slice(0, 2);
  if (limpio !== inp.value) inp.value = limpio;
  const c = captura(inp.dataset.k);
  const pierna = inp.dataset.p;
  c[pierna] = [...c[pierna]];
  c[pierna][Number(inp.dataset.pos)] = limpio === "" ? null : Number(limpio);
  if (pierna === "ida") c.simIda = false; else c.simVuelta = false;
  delete c.gana; delete c.nota;
  limpiarSeriesHuerfanas();
  actualizarConservandoFoco();
});

// Al entrar a un cuadro, selecciona su número para reescribirlo rápido
$("#llave").addEventListener("focusin", ev => {
  const inp = ev.target.closest("input.gol");
  if (inp) setTimeout(() => inp.select(), 0);
});

$("#llave").addEventListener("click", ev => {
  const dado = ev.target.closest("[data-dado]");
  const borrar = ev.target.closest("[data-borrar]");
  const gana = ev.target.closest("[data-gana]");
  const L = resolverLlave(null);
  const series = [...L.cuartos, ...(L.semis || []), ...(L.final ? [L.final] : [])];
  if (dado) {
    const s = series.find(x => x.clave === dado.dataset.dado);
    if (s) simularSerie(s, Math.random, true);
  } else if (borrar) {
    capturas.delete(borrar.dataset.borrar);
  } else if (gana) {
    const c = captura(gana.dataset.k);
    c.gana = gana.dataset.gana;
    c.nota = `Global empatado: gana ${c.gana} en prórroga o penales`;
  } else return;
  limpiarSeriesHuerfanas();
  actualizar();
});

$("#btn-simular").addEventListener("click", () => { simularLoQueFalta(); actualizar(); });

$("#btn-otra").addEventListener("click", () => {
  // Borra lo simulado (no lo que escribiste) y vuelve a tirar
  for (const [clave, c] of capturas) {
    if (c.simIda) c.ida = [null, null], c.simIda = false;
    if (c.simVuelta) c.vuelta = [null, null], c.simVuelta = false;
    delete c.gana; delete c.nota;
    if (!c.ida.some(Number.isInteger) && !c.vuelta.some(Number.isInteger)) capturas.delete(clave);
  }
  limpiarSeriesHuerfanas();
  simularLoQueFalta();
  actualizar();
});

$("#btn-reset").addEventListener("click", () => { capturas.clear(); actualizar(); });

$("#peso").addEventListener("input", ev => {
  pesoFuerza = Number(ev.target.value);
  $("#peso-val").textContent = pesoFuerza.toFixed(2);
  actualizar();
});

$("#datos-fecha").textContent = DATOS_FECHA;
pintarClasificados();
actualizar();
