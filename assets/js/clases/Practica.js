/**
 * Practica: arma un cuestionario de señas, controla el avance entre preguntas y lo califica.
 * Historias de usuario: HU-09 (CA-18), HU-10 (CA-19, CA-20), HU-11 (CA-21).
 * Pilares POO: encapsulamiento (#indice solo cambia con los métodos) y composición (contiene objetos PreguntaVideo).
 */
class Practica {
	static CANTIDADES = [5, 10, 15];
	static MINIMO_SENAS = 2;

	#titulo;
	#tipo;
	#idSeleccion;
	#cantidad;
	#preguntas;
	#indice = 0;

	/**
	 * @param {object} config
	 * @param {string} config.titulo Texto que describe la práctica.
	 * @param {string} config.tipo "todas", "categoria", "leccion" o "favoritas".
	 * @param {string} [config.idSeleccion] Id de la categoría o lección elegida.
	 * @param {number} config.cantidad 5, 10 o 15 preguntas (CA-18).
	 * @param {Sena[]} config.senas Señas que entran en la práctica.
	 * @param {Sena[]} config.todas Todas las señas, para completar las opciones incorrectas.
	 * @throws {Error} Si la cantidad no es válida o no hay suficientes señas.
	 */
	constructor({ titulo, tipo, idSeleccion = "", cantidad, senas, todas }) {
		if (!Practica.CANTIDADES.includes(cantidad)) {
			throw new Error(`La práctica debe tener ${Practica.CANTIDADES.join(", ")} preguntas.`);
		}
		if (senas.length < Practica.MINIMO_SENAS) {
			throw new Error(tipo === "favoritas"
				? "Agrega al menos 2 señas a tus favoritas para practicarlas."
				: "No hay suficientes señas en esa selección.");
		}
		this.#titulo = titulo;
		this.#tipo = tipo;
		this.#idSeleccion = idSeleccion;
		this.#cantidad = cantidad;
		this.#preguntas = Practica.barajar(senas).slice(0, cantidad).map((s) => Practica.#crearPregunta(s, senas, todas));
	}

	/**
	 * Mezcla una copia del arreglo (algoritmo de Fisher-Yates).
	 * @template T
	 * @param {T[]} lista
	 * @returns {T[]}
	 */
	static barajar(lista) {
		const copia = [...lista];
		for (let i = copia.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[copia[i], copia[j]] = [copia[j], copia[i]];
		}
		return copia;
	}

	/**
	 * Crea una pregunta con la palabra correcta y tres distractores.
	 * Los distractores salen primero de la misma selección y, si no alcanzan, del resto del diccionario.
	 */
	static #crearPregunta(sena, seleccion, todas) {
		const mismaSeleccion = Practica.barajar(seleccion.filter((s) => s.id !== sena.id));
		const resto = Practica.barajar(todas.filter((s) => s.id !== sena.id && !seleccion.includes(s)));
		const distractores = [...new Set([...mismaSeleccion, ...resto].map((s) => s.palabra))]
			.filter((p) => p !== sena.palabra)
			.slice(0, PreguntaVideo.CANTIDAD_OPCIONES - 1);
		return new PreguntaVideo(sena, Practica.barajar([sena.palabra, ...distractores]));
	}

	get titulo() { return this.#titulo; }
	get tipo() { return this.#tipo; }
	get idSeleccion() { return this.#idSeleccion; }
	get cantidad() { return this.#cantidad; }
	get total() { return this.#preguntas.length; }
	get numero() { return this.#indice + 1; }
	get preguntaActual() { return this.#preguntas[this.#indice]; }
	get respondidas() { return this.#preguntas.filter((p) => p.estaRespondida()).length; }
	get esPrimera() { return this.#indice === 0; }
	get esUltima() { return this.#indice === this.#preguntas.length - 1; }

	/** @param {string} opcion */
	responder(opcion) {
		this.preguntaActual.responder(opcion);
	}

	/**
	 * CA-20: no se puede avanzar sin elegir una opción.
	 * @throws {Error} Si la pregunta actual no tiene respuesta o ya es la última.
	 */
	siguiente() {
		if (!this.preguntaActual.estaRespondida()) throw new Error("Elige una opción antes de continuar.");
		if (this.esUltima) throw new Error("Ya estás en la última pregunta.");
		this.#indice++;
	}

	anterior() {
		if (!this.esPrimera) this.#indice--;
	}

	/**
	 * CA-21: califica la práctica.
	 * @returns {ResultadoPractica}
	 * @throws {Error} Si quedan preguntas sin responder.
	 */
	calificar() {
		if (this.respondidas < this.total) throw new Error("Responde todas las preguntas antes de calificar.");
		return new ResultadoPractica(this.#titulo, this.#preguntas);
	}
}
