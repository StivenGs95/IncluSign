/** Contenido de una lección y su curso (HU-04 y HU-05). */
class Leccion {
	#datos; #curso;
	constructor(datos, curso) {
		if (!datos.id || !datos.titulo || !Array.isArray(datos.senas)) throw new Error("La lección está incompleta.");
		this.#datos = { ...datos, senas: [...datos.senas], objetivos: [...(datos.objetivos || [])] };
		this.#curso = curso;
	}
	get id() { return this.#datos.id; }
	get titulo() { return this.#datos.titulo; }
	get minutos() { return this.#datos.minutos; }
	get senas() { return [...this.#datos.senas]; }
	get objetivos() { return [...this.#datos.objetivos]; }
	get resumen() { return this.#datos.resumen; }
	get contenido() { return this.#datos.contenido; }
	get curso() { return this.#curso; }
}
