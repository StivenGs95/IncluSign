/**
 * Diccionario: reúne todas las señas y categorías, y permite buscarlas y filtrarlas.
 * Historias de usuario: HU-06 (CA-13, CA-14) y HU-07 (CA-15).
 * Pilar POO: encapsulamiento; usa composición (contiene objetos Sena y Categoria).
 */
class Diccionario {
	static URL_INSOR = "https://educativo.insor.gov.co/diccionario/";

	#senas = [];
	#categorias = new Map();

	/**
	 * @param {object[]} datosSenas Arreglo SENAS de datos.js.
	 * @param {object[]} datosCategorias Arreglo CATEGORIAS de datos.js.
	 */
	constructor(datosSenas, datosCategorias) {
		datosCategorias.forEach((datos) => this.#categorias.set(datos.id, new Categoria(datos)));
		datosSenas.forEach((datos) => this.agregarSena(new Sena(datos)));
	}

	/**
	 * Quita tildes, pasa a minúsculas y elimina espacios sobrantes (CA-13).
	 * @param {string} texto
	 * @returns {string}
	 */
	static normalizar(texto) {
		return String(texto ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
	}

	/**
	 * @param {Sena} sena
	 * @throws {Error} Si la categoría no existe o el id está repetido.
	 */
	agregarSena(sena) {
		const categoria = this.#categorias.get(sena.categoria);
		if (!categoria) throw new Error(`La categoría "${sena.categoria}" de la seña "${sena.palabra}" no existe.`);
		if (this.obtenerSena(sena.id)) throw new Error(`Ya existe una seña con el id "${sena.id}".`);
		this.#senas.push(sena);
		categoria.agregarSena(sena);
	}

	/** @returns {Sena[]} */
	get senas() { return [...this.#senas]; }

	/** @returns {Categoria[]} */
	get categorias() { return [...this.#categorias.values()]; }

	get total() { return this.#senas.length; }

	/**
	 * @param {string} id
	 * @returns {Sena|null}
	 */
	obtenerSena(id) {
		return this.#senas.find((s) => s.id === id) ?? null;
	}

	/**
	 * @param {string} id
	 * @returns {Categoria|null}
	 */
	obtenerCategoria(id) {
		return this.#categorias.get(id) ?? null;
	}

	/**
	 * Busca señas por texto, categoría y favoritas a la vez (CA-13, CA-15).
	 * Primero muestra las palabras que empiezan por el texto; luego, en orden alfabético.
	 * Si no hay resultados, la interfaz muestra la sugerencia de CA-14.
	 * @param {object} [filtros]
	 * @param {string} [filtros.texto] Palabra escrita por la persona (con o sin tildes).
	 * @param {string} [filtros.categoria] Id de la categoría; vacío = todas.
	 * @param {string[]|null} [filtros.soloIds] Ids permitidos (por ejemplo, las favoritas); null = todas.
	 * @returns {Sena[]}
	 */
	buscar({ texto = "", categoria = "", soloIds = null } = {}) {
		const consulta = Diccionario.normalizar(texto);
		return this.#senas
			.filter((s) => (!categoria || s.categoria === categoria)
				&& (!soloIds || soloIds.includes(s.id))
				&& s.coincideCon(consulta))
			.sort((a, b) => (b.empiezaCon(consulta) - a.empiezaCon(consulta)) || a.palabra.localeCompare(b.palabra, "es"));
	}

	/**
	 * Señas de la misma categoría, sin incluir la seña dada (ficha de la seña).
	 * @param {Sena} sena
	 * @returns {Sena[]}
	 */
	relacionadas(sena) {
		return this.obtenerCategoria(sena.categoria).senas.filter((s) => s.id !== sena.id);
	}
}
