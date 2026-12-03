import type { Contacto } from "./Contacto.js";
import type { Correo } from "./Correo.js";
import { Usuario } from "./Usuario.js";
import { ValidadorCorreo } from "./ValidadorCorreo.js";

// El servidor registra a los usuarios y reparte los correos.
// La lógica del envío está acá, en un objeto del negocio, no en los tests.
export class ServidorCorreo {
    // Map: para cada email, su usuario (con sus propias bandejas).
    private readonly usuarios = new Map<string, Usuario>();
    private readonly validador: ValidadorCorreo;

    // Inyección de dependencias (la D de SOLID): el validador se recibe; si no se pasa, se usa uno nuevo.
    constructor(validador: ValidadorCorreo = new ValidadorCorreo()) {
        this.validador = validador;
    }

    registrar(contacto: Contacto): void {
        if (this.usuarios.has(contacto.getEmail())) {
            throw new Error("El usuario ya está registrado");
        }
        this.usuarios.set(contacto.getEmail(), new Usuario(contacto));
    }

    usuarioDe(email: string): Usuario {
        const usuario = this.usuarios.get(email.toLowerCase());
        if (!usuario) {
            throw new Error("El usuario no está registrado");
        }
        return usuario;
    }

    // Enviar: primero revisa TODO (que sea válido y que existan todos los usuarios);
    // recién después guarda el original en Enviados del remitente y una copia en la Entrada de cada destinatario.
    enviar(correo: Correo): void {
        if (!this.validador.esValidoParaEnviar(correo)) {
            throw new Error("El correo no es válido para enviar");
        }
        const remitente = this.usuarioDe(correo.getRemitente().getEmail());
        // map: de contactos a usuarios. Si alguno no está registrado, usuarioDe tira error y no se envía nada.
        const destinatarios = correo.getDestinatarios().map(contacto => this.usuarioDe(contacto.getEmail()));

        remitente.registrarEnvio(correo);
        destinatarios.forEach(usuario => usuario.getEntrada().agregarCorreo(correo.copiar()));
    }
}