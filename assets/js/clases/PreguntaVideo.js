/**
 * PreguntaVideo: muestra el video de una seña, sin la palabra escrita, y cuatro palabras para elegir.
 * Historia de usuario: HU-10 · Criterio: CA-19 · Requisito: RQ-10.
 * Pilares POO: herencia (extends Pregunta) y polimorfismo (implementa esCorrecta a su manera).
 */
class PreguntaVideo extends Pregunta {
	static CANTIDAD_OPCIONES = 4;

	#sena;

	/**
	 * @param {Sena} sena Seña que se muestra en el video (la respuesta correcta).
	 * @param {string[]} opciones Cuatro palabras; una de ellas es la correcta.
	 * @throws {Error} Si no hay cuatro opciones o falta la correcta.
	 */
	constructor(sena, opciones) {
		super("¿Qué palabra corresponde a esta seña?", opciones);
		if (opciones.length !== PreguntaVideo.CANTIDAD_OPCIONES) {
			throw new Error(`Una pregunta de video necesita ${PreguntaVideo.CANTIDAD_OPCIONES} opciones.`);
		}
		if (!opciones.includes(sena.palabra)) {
			throw new Error("Las opciones deben incluir la palabra correcta.");
		}
		this.#sena = sena;
	}

	get sena() { return this.#sena; }

	/** @override */
	esCorrecta() {
		return this.respuesta === this.#sena.palabra;
	}
}
