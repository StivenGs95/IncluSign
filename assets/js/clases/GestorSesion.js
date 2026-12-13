/** Gestiona cuentas y sesión en el almacenamiento proporcionado (HU-01 y HU-02). */
class GestorSesion {
	#store;
	constructor(store) { this.#store = store; }
	usuarios() { return this.#store.get("usuarios", []); }
	actual() {
		const correo = this.#store.get("sesion", null);
		const datos = this.usuarios().find((usuario) => usuario.correo === correo);
		return datos ? new Estudiante(datos) : null;
	}
	entrar(correo, clave) {
		const datos = this.usuarios().find((usuario) => usuario.correo === Usuario.normalizarCorreo(correo));
		const estudiante = datos ? new Estudiante(datos) : null;
		if (!estudiante || !estudiante.verificarClave(clave)) return null;
		this.#store.set("sesion", estudiante.correo);
		return estudiante;
	}
	registrar(nombre, correo, clave) {
		const estudiante = new Estudiante({ nombre, correo, clave });
		const usuarios = this.usuarios();
		if (usuarios.some((usuario) => usuario.correo === estudiante.correo)) throw new Error("Ya existe una cuenta con este correo.");
		usuarios.push(estudiante.toJSON());
		this.#store.set("usuarios", usuarios);
		this.#store.set("sesion", estudiante.correo);
		return estudiante;
	}
	actualizar(cambios) {
		const estudiante = this.actual();
		if (!estudiante) throw new Error("Inicia sesión para actualizar tus datos.");
		if (Object.hasOwn(cambios, "nombre")) estudiante.actualizarNombre(cambios.nombre);
		if (Object.hasOwn(cambios, "clave")) estudiante.cambiarClave(cambios.clave);
		this.#store.set("usuarios", this.usuarios().map((usuario) => usuario.correo === estudiante.correo ? estudiante.toJSON() : usuario));
	}
	salir() { this.#store.del("sesion"); }
}
