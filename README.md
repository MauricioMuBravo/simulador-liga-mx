 ⚽ Simulador de la Liguilla · Apertura 2026 · Liga MX

¿Quién va a ser campeón del Apertura 2026? Ya están los 8 clasificados. Escribe tus marcadores de cada serie o deja que el modelo los juegue: la Liguilla se simula **10,000 veces en un segundo** y las probabilidades se recalculan con cada resultado.

🔗 **Pruébalo aquí:** https://mauriciomubravo.github.io/simulador-liga-mx/

---

## ✨ Qué puedes hacer

- **Modo manual:** escribe los goles de la ida y la vuelta de cada serie. El global y quién avanza se calculan solos, y las semifinales se arman con reacomodo.
- **Modo automático:** 🎲 **Simular lo que falta** llena todas las series vacías; el 🎲 de cada serie simula solo esa. Puedes mezclar: tus marcadores se respetan y el resto se simula.
- **Final empatada:** si el global de la final queda igual, eliges quién gana en prórroga o penales (o lo decide la simulación).
- **Ver quién será campeón:** probabilidad de cada equipo de llegar a semis, a la final y de ser **campeón**, respetando lo que ya pusiste.
- **Ver la tabla final:** los 8 clasificados, la tabla completa y los resultados de la Jornada 17.
- **Ajustar el modelo:** un control define qué tanto pesa la fuerza de cada equipo (en 0, cada partido es un volado).
- **Usarlo en cualquier pantalla:** diseño responsive para celular, tablet y escritorio.

## 🛠️ Tecnologías

- **HTML5**
- **CSS3**: diseño responsive con Grid y Flexbox, sin frameworks
- **JavaScript puro**: sin librerías
- **GitHub Pages**: publicación

## 🧠 Cómo funciona

El simulador usa una **simulación Monte Carlo**:

1. **Fuerza de cada equipo:** su diferencia de goles por partido en la fase regular.
2. **Goles de cada partido:** se generan al azar con una **distribución de Poisson**, la que mejor describe los goles en el fútbol. El local tiene ventaja: 1.45 goles esperados contra 1.10 del visitante, ajustados por la fuerza de cada uno.
3. **Repetición:** juega la Liguilla **10,000 veces**, respetando los marcadores que escribiste, y cuenta hasta dónde llega cada equipo.

### Reglas de la Liguilla 2026

- Sin Play-In: los **8 primeros** entran directo.
- Cuartos de final: **1 vs 8, 2 vs 7, 3 vs 6 y 4 vs 5**.
- Semifinales **con reacomodo**: el mejor posicionado que queda contra el peor.
- Series a **ida y vuelta**; el mejor posicionado cierra en casa.
- **No cuenta el gol de visitante.**
- Cuartos y semis: si el global queda empatado, **avanza el mejor posicionado**.
- Final: si el global queda empatado, hay **prórroga** de 30 minutos y, si sigue igual, **penales**.

> Es un modelo sencillo: no toma en cuenta lesiones, rachas, rotaciones ni el nivel del rival en cada fecha. Los porcentajes son estimaciones, no certezas.

## 🔄 Cómo actualizarlo durante la Liguilla

Agrega cada resultado real en `LIGUILLA_REAL`, al inicio de `app.js`. Esos partidos quedan fijos (en rojo) y ya no se pueden editar ni simular:

```js
// alto = mejor posicionado · bajo = peor posicionado (local en la ida)
// ida = [goles bajo, goles alto] · vuelta = [goles alto, goles bajo]
const LIGUILLA_REAL = [
  { alto: "Chivas", bajo: "Pachuca", ida: [1, 1], vuelta: null },
  // En la final, si el global empata: gana: "Equipo"
];
```

## 📁 Estructura

```
├── index.html            # Estructura de la página
├── styles.css            # Estilos y diseño responsive
├── app.js                # Datos, simulación y lógica de la interfaz
├── logo-ligamx.png       # Logo del encabezado
├── favicon.ico           # Ícono de la pestaña
├── favicon-32.png
├── favicon-512.png
├── apple-touch-icon.png  # Ícono al guardar en la pantalla de inicio del iPhone
└── america.png, chivas.png, cruz-azul.png…   # Escudos de los 18 equipos
```

Los escudos se buscan por nombre: `"Cruz Azul"` → `cruz-azul.png` (en minúsculas, sin acentos y con guiones). Si los mueves a una carpeta, cambia `RUTA_ESCUDOS` en `app.js`, por ejemplo a `"escudos/"`.

## 💻 Correrlo en tu computadora

No necesita instalación. Descarga el repositorio y abre `index.html` en tu navegador.

O, si prefieres un servidor local:

```bash
python3 -m http.server 8000
```

y entra a `http://localhost:8000`.

## 📊 Datos

Tabla final del Apertura 2026 tras la **Jornada 17** (22 de noviembre de 2026), tomada de lo publicado por medios deportivos (El Imparcial, Bolavip, La Lista y El Heraldo de México, entre otros).

## 👨‍💻 Autor

**Ing. Mauricio Muñoz Bravo**: ingeniero en TICs, programador y QA tester.

📲 Instagram: [@elmaurienlared](https://www.instagram.com/elmaurienlared/)

Otro proyecto: [Liga MX 1943–2026, infografía interactiva](https://mauriciomubravo.github.io/Historia-de-Liga-MX/)

---

<sub>Proyecto de aficionado, sin fines de lucro y sin relación oficial con la Liga MX ni con los clubes. Los logotipos y escudos pertenecen a sus respectivos dueños y se usan solo para identificar a los equipos.</sub>
