/**
 * Pregunta: clase ABSTRACTA para cualquier pregunta de práctica.
 * Define qué tiene toda pregunta (enunciado, opciones, respuesta) sin decir cómo se califica.
 * Historia de usuario: HU-10 · Criterio: CA-20.
 * Pilares POO: abstracción (no se puede instanciar) y polimorfismo (esCorrecta lo define cada subclase).
 */
class Pregunta {
	#enunciado;
	#opciones;
	#respuesta = null;

	/**
	 * @param {string} enunciado
	 * @param {string[]} opciones
	 * @throws {Error} Si se intenta crear una Pregunta directamente.
	 */
	constructor(enunciado, opciones) {
		if (new.target === Pregunta) {
			throw new Error("Pregunta es una clase abstracta: use una subclase como PreguntaVideo.");
		}
		this.#enunciado = enunciado;
		this.#opciones = [...opciones];
	}

	get enunciado() { return this.#enunciado; }
	get opciones() { return [...this.#opciones]; }
	get respuesta() { return this.#respuesta; }

	/** CA-20: permite saber si ya se eligió una opción. */
	estaRespondida() {
		return this.#respuesta !== null;
	}

	/**
	 * @param {string} opcion
	 * @throws {Error} Si la opción no está entre las de la pregunta.
	 */
	responder(opcion) {
		if (!this.#opciones.includes(opcion)) throw new Error(`"${opcion}" no es una opción de esta pregunta.`);
		this.#respuesta = opcion;
	}

	/**
	 * Cada tipo de pregunta decide cómo se califica.
	 * @abstract
	 * @returns {boolean}
	 */
	esCorrecta() {
		throw new Error(`${this.constructor.name} debe implementar esCorrecta().`);
	}
}
