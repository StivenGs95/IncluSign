/** Avance del estudiante y datos compartidos con práctica y favoritas (HU-03, HU-05 y HU-12). */
class Progreso {
	#store; #sesion; #cursos; #lecciones;
	constructor(store, sesion, cursos) {
		this.#store = store; this.#sesion = sesion; this.#cursos = cursos;
		this.#lecciones = cursos.flatMap((curso) => curso.lecciones);
	}
	leer() {
		const usuario = this.#sesion.actual();
		return usuario ? this.#store.get("datos." + usuario.correo, { progreso: [], favoritas: [], intentos: [] }) : { progreso: [], favoritas: [], intentos: [] };
	}
	guardar(datos) { const usuario = this.#sesion.actual(); if (usuario) this.#store.set("datos." + usuario.correo, datos); }
	completadas() { return this.leer().progreso.map((entrada) => entrada.id); }
	completar(id, valor) {
		if (!this.#lecciones.some((leccion) => leccion.id === id)) throw new Error("La lección no existe.");
		const datos = this.leer();
		datos.progreso = datos.progreso.filter((entrada) => entrada.id !== id);
		if (valor) datos.progreso.push({ id, fecha: new Date().toISOString() });
		this.guardar(datos);
	}
	esFavorita(id) { return this.leer().favoritas.includes(id); }
	alternarFavorita(id) {
		const datos = this.leer();
		datos.favoritas = datos.favoritas.includes(id) ? datos.favoritas.filter((valor) => valor !== id) : [...datos.favoritas, id];
		this.guardar(datos);
		return datos.favoritas.includes(id);
	}
	registrarIntento(alcance, aciertos, total) { const datos = this.leer(); datos.intentos.push({ alcance, aciertos, total, fecha: new Date().toISOString() }); this.guardar(datos); }
	estadisticas() {
		const datos = this.leer();
		const hechas = datos.progreso.map((entrada) => entrada.id);
		const lecciones = this.#lecciones.filter((leccion) => hechas.includes(leccion.id));
		const aciertos = datos.intentos.reduce((total, intento) => total + intento.aciertos, 0);
		const total = datos.intentos.reduce((suma, intento) => suma + intento.total, 0);
		const porcentaje = (valor, base) => base ? Math.round(valor * 100 / base) : 0;
		return { completadas: hechas.length, total: this.#lecciones.length, porcentaje: porcentaje(hechas.length, this.#lecciones.length), senas: new Set(lecciones.flatMap((leccion) => leccion.senas)).size, minutos: lecciones.reduce((suma, leccion) => suma + leccion.minutos, 0), intentos: datos.intentos.length, precision: porcentaje(aciertos, total), favoritas: datos.favoritas.length };
	}
	siguiente() { const hechas = this.completadas(); return this.#lecciones.find((leccion) => !hechas.includes(leccion.id)) ?? null; }
	cursos() {
		const hechas = this.completadas();
		return this.#cursos.map((curso) => {
			const cantidad = curso.lecciones.filter((leccion) => hechas.includes(leccion.id)).length;
			return { ...curso.toJSON(), hechas: cantidad, porcentaje: curso.lecciones.length ? Math.round(cantidad * 100 / curso.lecciones.length) : 0, minutos: curso.lecciones.reduce((suma, leccion) => suma + leccion.minutos, 0) };
		});
	}
}
