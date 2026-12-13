# IncluSign — Prototipo funcional

Herramienta web para el **aprendizaje y la consulta de la Lengua de Señas Colombiana (LSC)**, orientada a personas oyentes que quieren dar su primer paso para comunicarse con personas sordas.

Proyecto de Software · Facultad de Ingeniería · Corporación Universitaria Iberoamericana
Equipo: Jeison Stiven González Santana · Natalia Ramos Feo

## Cómo abrirlo

Es un prototipo solo de interfaz (HTML, CSS y JavaScript): no necesita base de datos ni PHP.

- Con XAMPP: inicia **Apache** y abre `http://localhost/IncluSign/` (redirige a `pages/login.html`).
- También funciona en cualquier hosting estático (por ejemplo, GitHub Pages).

Se necesita conexión a internet para cargar los videos y los estilos.

**Cuenta de prueba:** `estudiante@inclusign.co` / `Estudiante2026*` (también puedes crear una cuenta nueva).

## Funcionalidades

| Módulo | Qué permite |
|---|---|
| Cuentas | Registro, inicio y cierre de sesión (simulados en el navegador) |
| Mi aprendizaje | Siguiente lección sugerida, avance, señas aprendidas y precisión en la práctica |
| Lecciones | 5 cursos y 10 lecciones; las señas se ven una a una en video |
| Diccionario | 27 señas con video en 4 categorías, búsqueda sin distinguir tildes y favoritas |
| Práctica | Cuestionarios con el video de la seña (sin mostrar la palabra) y cuatro opciones |
| Perfil | Estadísticas, cursos, favoritas, cambio de nombre y contraseña |

## Videos de las señas

Todas las señas se muestran con los videos oficiales de la serie **#UnaSeñaParaTi** del Instituto Nacional para Sordos (INSOR), insertados desde su canal de YouTube y citados en cada página:
https://conecta.insor.gov.co/contenidos-accesibles/

Para agregar una seña, añade una entrada en `assets/js/datos.js` con el identificador del video de YouTube.

## Datos

No hay servidor ni base de datos. Las cuentas, el avance, las favoritas y los resultados se guardan en el `localStorage` del navegador; si se borran los datos del navegador, el prototipo vuelve a su estado inicial.

## Estructura

```
├── index.html                ← redirige a pages/login.html
├── pages/
│   ├── login.html            ← inicio de sesión
│   ├── register.html         ← crear cuenta
│   ├── main.html             ← Mi aprendizaje
│   ├── catalog.html          ← catálogo de cursos
│   ├── serviceDetails.html   ← lección con videos
│   ├── dictionary.html       ← diccionario
│   ├── signDetails.html      ← ficha de una seña
│   ├── practice.html         ← práctica
│   └── profile.html          ← perfil
├── assets/css/style.css
├── assets/js/datos.js    ← señas, videos, cursos y lecciones
├── assets/js/clases/     ← clases (programación orientada a objetos)
├── assets/js/app.js      ← pantallas: conecta las clases con el HTML
├── assets/img/
├── pruebas/              ← pruebas unitarias
└── docs/                 ← documento de entrega y pantallazos
```

## Programación orientada a objetos

La lógica está organizada en clases de JavaScript (ES2022) dentro de `assets/js/clases/`. Cada página las carga antes de `app.js`.

| Clase | Responsabilidad | Historias |
|---|---|---|
| `Sena` | Una seña con su video, significado y fuente oficial | HU-06, HU-08 |
| `Categoria` | Agrupa y cuenta las señas de un tema | HU-07 |
| `Diccionario` | Reúne las señas; búsqueda sin tildes y filtros | HU-06, HU-07 |
| `Pregunta` | Clase abstracta de una pregunta de práctica | HU-10 |
| `PreguntaVideo` | Hereda de `Pregunta`: video de la seña y cuatro opciones | HU-10 |
| `Practica` | Arma el cuestionario, controla el avance y califica | HU-09, HU-10, HU-11 |
| `ResultadoPractica` | Puntaje, aciertos, fallos y revisión | HU-11 |

Pilares aplicados: **encapsulamiento** (atributos privados `#` con getters), **abstracción** (`Pregunta` no se puede instanciar), **herencia** (`PreguntaVideo extends Pregunta`) y **polimorfismo** (`esCorrecta()` lo implementa cada tipo de pregunta y `ResultadoPractica` lo usa sin conocer el tipo).

## Pruebas unitarias

Requiere Node.js 18 o superior. Desde la carpeta del proyecto:

```
node --test pruebas/*.test.js
```

Las pruebas cargan las clases y los datos reales de `datos.js` y verifican los criterios de aceptación CA-13 a CA-21.

IncluSign es una herramienta de apoyo y no reemplaza la enseñanza formal de la LSC.
