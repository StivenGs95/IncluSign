/**
 * Sena: una seña de la Lengua de Señas Colombiana (LSC) con su video oficial del INSOR.
 * Historias de usuario: HU-06, HU-07, HU-08 · Criterio: CA-16 · Requisitos: RQ-04, RQ-09.
 * Pilar POO: encapsulamiento (atributos privados #, solo lectura mediante getters).
 */
class Sena {
	static URL_MINIATURA = "https://i.ytimg.com/vi/";
	static URL_INSOR = "https://conecta.insor.gov.co/contenido-accesible/una-sena-para-ti-";

	#id;
	#palabra;
	#categoria;
	#video;
	#insor;
	#significado;

	/**
	 * @param {object} datos Entrada de SENAS en datos.js.
	 * @param {string} datos.id Identificador único (por ejemplo "gracias").
	 * @param {string} datos.palabra Palabra o expresión en español.
	 * @param {string} datos.categoria Identificador de la categoría.
	 * @param {string} datos.video Identificador del video en YouTube.
	 * @param {string} datos.insor Página del video en INSOR Conecta.
	 * @param {string} datos.significado Significado de la seña.
	 * @throws {Error} Si falta un dato obligatorio.
	 */
	constructor({ id, palabra, categoria, video, insor, significado }) {
		if (!id || !palabra || !categoria || !video) {
			throw new Error(`La seña "${palabra ?? id}" está incompleta: necesita id, palabra, categoría y video.`);
		}
		this.#id = id;
		this.#palabra = palabra;
		this.#categoria = categoria;
		this.#video = video;
		this.#insor = insor ?? id;
		this.#significado = significado ?? "";
	}

	get id() { return this.#id; }
	get palabra() { return this.#palabra; }
	get categoria() { return this.#categoria; }
	get video() { return this.#video; }
	get insor() { return this.#insor; }
	get significado() { return this.#significado; }

	/** Imagen de vista previa del video. */
	get miniatura() { return `${Sena.URL_MINIATURA}${this.#video}/maxresdefault.jpg`; }

	/** Página oficial del video en INSOR (RQ-09: fuente reconocida). */
	get urlFuente() { return `${Sena.URL_INSOR}${this.#insor}/`; }

	/**
	 * Indica si la seña coincide con un texto ya normalizado (CA-13).
	 * Busca en la palabra y en el significado.
	 * @param {string} consulta Texto sin tildes y en minúsculas.
	 * @returns {boolean}
	 */
	coincideCon(consulta) {
		if (!consulta) return true;
		return Diccionario.normalizar(this.#palabra).includes(consulta)
			|| Diccionario.normalizar(this.#significado).includes(consulta);
	}

	/**
	 * Indica si la palabra empieza por el texto buscado (sirve para ordenar resultados).
	 * @param {string} consulta Texto normalizado.
	 * @returns {boolean}
	 */
	empiezaCon(consulta) {
		return Diccionario.normalizar(this.#palabra).startsWith(consulta);
	}
}
