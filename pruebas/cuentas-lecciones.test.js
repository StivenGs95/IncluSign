/* Pruebas de cuentas y lecciones con los archivos reales del navegador. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

for (const archivo of ["datos.js", "clases/Usuario.js", "clases/Estudiante.js", "clases/GestorSesion.js", "clases/Leccion.js", "clases/Curso.js", "clases/Progreso.js"]) {
	vm.runInThisContext(fs.readFileSync(path.join(__dirname, "..", "assets", "js", archivo), "utf8"), { filename: archivo });
}
function entorno() {
	const memoria = new Map();
	const store = { get: (clave, alternativa) => memoria.has(clave) ? JSON.parse(memoria.get(clave)) : alternativa, set: (clave, valor) => memoria.set(clave, JSON.stringify(valor)), del: (clave) => memoria.delete(clave) };
	const sesion = new GestorSesion(store);
	const cursos = CURSOS.map((curso) => new Curso(curso));
	return { store, sesion, cursos, progreso: new Progreso(store, sesion, cursos) };
}
test("Registro valida datos, crea un Estudiante y rechaza correos duplicados", () => {
	const { sesion } = entorno();
	assert.throws(() => sesion.registrar("Ana", "ana@ejemplo.com", "corta"), /contraseña/);
	const estudiante = sesion.registrar("Ana Pérez", "ANA@ejemplo.com", "Clave123");
	assert.ok(estudiante instanceof Usuario && estudiante instanceof Estudiante);
	assert.equal(sesion.actual().correo, "ana@ejemplo.com");
	assert.throws(() => sesion.registrar("Ana Pérez", "ana@ejemplo.com", "Clave123"), /existe/);
});
test("Inicio y cierre de sesión funcionan con cuentas del formato anterior", () => {
	const { store, sesion } = entorno();
	store.set("usuarios", [{ nombre: "Laura Martínez", correo: "estudiante@inclusign.co", clave: "Estudiante2026*", creado: "2026-01-01" }]);
	assert.equal(sesion.entrar("estudiante@inclusign.co", "incorrecta"), null);
	assert.ok(sesion.entrar("ESTUDIANTE@inclusign.co", "Estudiante2026*"));
	sesion.actualizar({ nombre: "Laura Pérez", clave: "Nueva123" });
	sesion.salir();
	assert.equal(sesion.actual(), null);
	assert.equal(sesion.entrar("estudiante@inclusign.co", "Nueva123").nombre, "Laura Pérez");
});
test("Cursos y lecciones encapsulan sus colecciones", () => {
	const { cursos } = entorno();
	assert.ok(cursos[0] instanceof Curso && cursos[0].lecciones[0] instanceof Leccion);
	const lecciones = cursos[0].lecciones;
	lecciones.pop();
	assert.equal(cursos[0].lecciones.length, 2);
	const senas = cursos[0].lecciones[0].senas;
	senas.pop();
	assert.equal(cursos[0].lecciones[0].senas.length, 4);
});
test("El progreso persiste por cuenta, calcula avance y conserva favoritas e intentos", () => {
	const { sesion, progreso } = entorno();
	sesion.registrar("Ana Pérez", "ana@ejemplo.com", "Clave123");
	progreso.alternarFavorita("hola");
	progreso.registrarIntento("General", 4, 5);
	progreso.completar(1, true);
	assert.equal(progreso.siguiente().id, 2);
	assert.equal(progreso.estadisticas().senas, 4);
	assert.equal(progreso.cursos()[0].porcentaje, 50);
	assert.deepEqual(progreso.leer().favoritas, ["hola"]);
	assert.equal(progreso.estadisticas().precision, 80);
	sesion.salir();
	sesion.registrar("Juan Pérez", "juan@ejemplo.com", "Clave123");
	assert.equal(progreso.estadisticas().completadas, 0);
	sesion.salir();
	sesion.entrar("ana@ejemplo.com", "Clave123");
	assert.equal(progreso.estadisticas().completadas, 1);
	progreso.completar(1, false);
	assert.equal(progreso.siguiente().id, 1);
});
