/** Agrupa las lecciones de un curso (HU-03 y HU-04). */
class Curso {
	#datos; #lecciones;
	constructor(datos) {
		if (!datos.id || !datos.titulo || !Array.isArray(datos.lecciones)) throw new Error("El curso está incompleto.");
		this.#datos = { ...datos };
		this.#lecciones = datos.lecciones.map((leccion) => new Leccion(leccion, this));
	}
	get id() { return this.#datos.id; }
	get titulo() { return this.#datos.titulo; }
	get nivel() { return this.#datos.nivel; }
	get etiqueta() { return this.#datos.etiqueta; }
	get icono() { return this.#datos.icono; }
	get descripcion() { return this.#datos.descripcion; }
	get lecciones() { return [...this.#lecciones]; }
	toJSON() { return { ...this.#datos, lecciones: this.lecciones }; }
}
