/** Datos y validaciones comunes de una cuenta (HU-01, HU-02 y HU-12). */
class Usuario {
	#nombre; #correo; #clave; #creado;
	constructor({ nombre, correo, clave, creado = new Date().toISOString() }) {
		this.actualizarNombre(nombre);
		this.#correo = Usuario.normalizarCorreo(correo);
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.#correo)) throw new Error("Escribe un correo electrónico válido.");
		this.cambiarClave(clave);
		this.#creado = creado;
	}
	static normalizarCorreo(correo) { return String(correo ?? "").trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
	static claveValida(clave) { return typeof clave === "string" && clave.length >= 8 && /[A-Za-z]/.test(clave) && /\d/.test(clave); }
	get nombre() { return this.#nombre; }
	get correo() { return this.#correo; }
	get creado() { return this.#creado; }
	actualizarNombre(nombre) {
		const valor = String(nombre ?? "").trim();
		if (valor.length < 3 || valor.length > 80) throw new Error("El nombre debe tener entre 3 y 80 caracteres.");
		this.#nombre = valor;
	}
	cambiarClave(clave) {
		if (!Usuario.claveValida(clave)) throw new Error("La contraseña debe tener al menos 8 caracteres, con letras y números.");
		this.#clave = clave;
	}
	verificarClave(clave) { return this.#clave === clave; }
	/** Formato compatible con las cuentas ya guardadas por el prototipo. */
	toJSON() { return { nombre: this.#nombre, correo: this.#correo, clave: this.#clave, creado: this.#creado }; }
}
