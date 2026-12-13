/* Pruebas unitarias del módulo Señas y Práctica (HU-06 a HU-11).
 * Ejecutar desde la carpeta del proyecto: node --test pruebas/
 * Carga los mismos archivos que usa el navegador, con los datos reales de datos.js.
 */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const cargar = (archivo) => vm.runInThisContext(fs.readFileSync(path.join(__dirname, "..", "assets", "js", archivo), "utf8"), { filename: archivo });
["datos.js", "clases/Sena.js", "clases/Categoria.js", "clases/Diccionario.js", "clases/Pregunta.js",
	"clases/PreguntaVideo.js", "clases/ResultadoPractica.js", "clases/Practica.js"].forEach(cargar);

const diccionario = new Diccionario(SENAS, CATEGORIAS);
const nuevaPractica = (senas, cantidad = 5) => new Practica({ titulo: "Prueba", tipo: "todas", cantidad, senas, todas: diccionario.senas });

/* ---------- Sena (encapsulamiento) ---------- */
test("Sena: no se puede crear sin video", () => {
	assert.throws(() => new Sena({ id: "x", palabra: "X", categoria: "saludos" }), /incompleta/);
});

test("Sena: los atributos son privados y de solo lectura", () => {
	const s = diccionario.obtenerSena("gracias");
	s.palabra = "otra";
	assert.equal(s.palabra, "Gracias");
});

/* ---------- Diccionario ---------- */
test("Diccionario: carga las 27 señas en 4 categorías", () => {
	assert.equal(diccionario.total, 27);
	assert.equal(diccionario.categorias.length, 4);
});

test("CA-13: busca sin importar tildes ni mayúsculas", () => {
	assert.equal(diccionario.buscar({ texto: "SONRIE" })[0].palabra, "Sonríe");
	assert.equal(diccionario.buscar({ texto: "chévere" })[0].id, "chevere");
});

test("CA-13: primero las palabras que empiezan por el texto", () => {
	assert.equal(diccionario.buscar({ texto: "bu" })[0].palabra.startsWith("Bu"), true);
});

test("CA-14: una palabra que no existe no devuelve resultados", () => {
	assert.equal(diccionario.buscar({ texto: "xyzxyz" }).length, 0);
});

test("CA-15: filtra por categoría y cuenta sus señas", () => {
	const emociones = diccionario.obtenerCategoria("emociones");
	assert.equal(emociones.cantidad, 9);
	assert.ok(diccionario.buscar({ categoria: "emociones" }).every((s) => s.categoria === "emociones"));
});

test("Favoritas: filtra solo las señas indicadas", () => {
	const r = diccionario.buscar({ soloIds: ["hola", "feliz"] });
	assert.deepEqual(r.map((s) => s.id).sort(), ["feliz", "hola"]);
});

test("CA-16: la ficha tiene video, significado y fuente oficial", () => {
	const s = diccionario.obtenerSena("gracias");
	assert.ok(s.video && s.significado);
	assert.match(s.urlFuente, /insor\.gov\.co/);
});

test("Ficha: las señas relacionadas son de la misma categoría, sin repetir la actual", () => {
	const s = diccionario.obtenerSena("hola");
	const rel = diccionario.relacionadas(s);
	assert.ok(rel.every((x) => x.categoria === "saludos" && x.id !== "hola"));
});

test("Categoria: no acepta señas de otra categoría", () => {
	const cat = new Categoria({ id: "saludos", nombre: "Saludos" });
	assert.throws(() => cat.agregarSena(diccionario.obtenerSena("feliz")));
});

/* ---------- Pregunta (abstracción, herencia, polimorfismo) ---------- */
test("Abstracción: Pregunta no se puede instanciar", () => {
	assert.throws(() => new Pregunta("¿?", ["a", "b"]), /abstracta/);
});

test("Herencia y polimorfismo: PreguntaVideo es una Pregunta y se califica sola", () => {
	const s = diccionario.obtenerSena("hola");
	const p = new PreguntaVideo(s, ["Hola", "Gracias", "Feliz", "Ayuda"]);
	assert.ok(p instanceof Pregunta);
	p.responder("Hola");
	assert.equal(p.esCorrecta(), true);
	p.responder("Gracias");
	assert.equal(p.esCorrecta(), false);
});

/* ---------- Practica ---------- */
test("CA-18: solo acepta 5, 10 o 15 preguntas", () => {
	assert.throws(() => nuevaPractica(diccionario.senas, 7), /5, 10, 15/);
	for (const n of [5, 10, 15]) assert.equal(nuevaPractica(diccionario.senas, n).total, n);
});

test("CA-18: con menos de 2 señas no se puede practicar", () => {
	assert.throws(() => nuevaPractica([diccionario.obtenerSena("hola")]), /suficientes/);
});

test("CA-19: cada pregunta tiene 4 opciones distintas, una correcta", () => {
	const practica = nuevaPractica(diccionario.senas, 15);
	for (let i = 0; i < practica.total; i++) {
		const p = practica.preguntaActual;
		assert.equal(new Set(p.opciones).size, 4);
		assert.ok(p.opciones.includes(p.sena.palabra));
		practica.responder(p.opciones[0]);
		if (!practica.esUltima) practica.siguiente();
	}
});

test("CA-19: una lección con pocas señas igual tiene 4 opciones", () => {
	const tres = ["por-favor", "gracias", "invitacion"].map((id) => diccionario.obtenerSena(id));
	const practica = nuevaPractica(tres);
	assert.equal(practica.total, 3);
	assert.equal(practica.preguntaActual.opciones.length, 4);
});

test("CA-20: no se puede avanzar sin responder", () => {
	const practica = nuevaPractica(diccionario.senas);
	assert.throws(() => practica.siguiente(), /Elige una opción/);
});

test("CA-21: califica aciertos, fallos y porcentaje", () => {
	const practica = nuevaPractica(diccionario.senas);
	for (let i = 0; i < practica.total; i++) {
		const p = practica.preguntaActual;
		practica.responder(i === 0 ? p.opciones.find((o) => o !== p.sena.palabra) : p.sena.palabra);
		if (!practica.esUltima) practica.siguiente();
	}
	const r = practica.calificar();
	assert.equal(r.aciertos, 4);
	assert.equal(r.total, 5);
	assert.equal(r.porcentaje, 80);
	assert.equal(r.mensaje, "¡Excelente trabajo!");
	assert.equal(r.revision().filter((x) => !x.correcta).length, 1);
});

test("CA-21: no se califica con preguntas sin responder", () => {
	assert.throws(() => nuevaPractica(diccionario.senas).calificar(), /Responde todas/);
});
