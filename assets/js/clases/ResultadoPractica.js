/**
 * ResultadoPractica: puntaje, aciertos y fallos de una práctica terminada.
 * Historia de usuario: HU-11 · Criterios: CA-21, CA-22.
 * Pilar POO: encapsulamiento (el resultado no se puede modificar después de calcularlo).
 */
class ResultadoPractica {
	static UMBRAL_EXCELENTE = 80;
	static UMBRAL_BUENO = 50;

	#titulo;
	#preguntas;

	/**
	 * @param {string} titulo Qué se practicó (todas, una categoría, una lección o favoritas).
	 * @param {Pregunta[]} preguntas Preguntas ya respondidas.
	 */
	constructor(titulo, preguntas) {
		this.#titulo = titulo;
		this.#preguntas = [...preguntas];
	}

	get titulo() { return this.#titulo; }
	get total() { return this.#preguntas.length; }

	/** Polimorfismo: cada pregunta sabe calificarse con esCorrecta(). */
	get aciertos() { return this.#preguntas.filter((p) => p.esCorrecta()).length; }

	get porcentaje() {
		return this.total > 0 ? Math.round((this.aciertos * 100) / this.total) : 0;
	}

	/** Mensaje de ánimo según el puntaje. */
	get mensaje() {
		if (this.porcentaje >= ResultadoPractica.UMBRAL_EXCELENTE) return "¡Excelente trabajo!";
		if (this.porcentaje >= ResultadoPractica.UMBRAL_BUENO) return "¡Vas por buen camino!";
		return "Sigue practicando, lo lograrás";
	}

	/**
	 * Revisión pregunta por pregunta (CA-21: cuáles acerté, cuáles fallé y enlace para repasar).
	 * @returns {{sena: Sena, respuesta: string|null, correcta: boolean}[]}
	 */
	revision() {
		return this.#preguntas.map((p) => ({ sena: p.sena, respuesta: p.respuesta, correcta: p.esCorrecta() }));
	}
}
