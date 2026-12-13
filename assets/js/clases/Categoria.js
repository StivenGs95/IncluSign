/**
 * Categoria: agrupa las señas por tema (saludos, emociones, cualidades...).
 * Historia de usuario: HU-07 · Criterio: CA-15.
 * Pilar POO: encapsulamiento (la lista de señas solo cambia con agregarSena).
 */
class Categoria {
	#id;
	#nombre;
	#icono;
	#senas = [];

	/**
	 * @param {object} datos Entrada de CATEGORIAS en datos.js.
	 * @param {string} datos.id
	 * @param {string} datos.nombre
	 * @param {string} [datos.icono]
	 * @throws {Error} Si falta el id o el nombre.
	 */
	constructor({ id, nombre, icono = "" }) {
		if (!id || !nombre) throw new Error("Una categoría necesita id y nombre.");
		this.#id = id;
		this.#nombre = nombre;
		this.#icono = icono;
	}

	get id() { return this.#id; }
	get nombre() { return this.#nombre; }
	get icono() { return this.#icono; }

	/** Copia de las señas, para que nadie modifique la lista desde fuera. */
	get senas() { return [...this.#senas]; }

	/** Cantidad de señas de la categoría (CA-15). */
	get cantidad() { return this.#senas.length; }

	/**
	 * @param {Sena} sena
	 * @throws {Error} Si la seña es de otra categoría.
	 */
	agregarSena(sena) {
		if (sena.categoria !== this.#id) {
			throw new Error(`La seña "${sena.palabra}" no pertenece a la categoría "${this.#nombre}".`);
		}
		this.#senas.push(sena);
	}
}
