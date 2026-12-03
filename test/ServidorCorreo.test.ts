import { describe, it, expect } from "vitest";
import { ServidorCorreo } from "../src/ServidorCorreo.js";
import { Contacto } from "../src/Contacto.js";
import { Correo } from "../src/Correo.js";
import { ValidadorCorreo } from "../src/ValidadorCorreo.js";

// Un validador de prueba que rechaza todo, para ver que el servidor usa el que le pasan.
class ValidadorQueRechazaTodo extends ValidadorCorreo {
    esValidoParaEnviar(): boolean {
        return false;
    }
}

describe("ServidorCorreo", () => {
    const gabriel = new Contacto("Gabriel", "gabriel@ucp.edu.ar");
    const guille = new Contacto("Guille", "guille@ucp.edu.ar");
    const eva = new Contacto("Eva", "eva@ucp.edu.ar");
    const lucas = new Contacto("Lucas", "lucas@ucp.edu.ar");
    const desconocido = new Contacto("Desconocido", "nadie@ucp.edu.ar");   // nunca se registra

    // Arma un servidor nuevo con los cuatro usuarios registrados.
    const crearServidor = (): ServidorCorreo => {
        const servidor = new ServidorCorreo();
        [gabriel, guille, eva, lucas].forEach(c => servidor.registrar(c));
        return servidor;
    };

    it("Un correo a tres destinatarios llega a la Entrada de cada uno y a Enviados del remitente", () => {
        const servidor = crearServidor();
        const correo = new Correo(gabriel, [guille, eva, lucas], "Reunión", "Mañana a las 10");

        servidor.enviar(correo);   // el servidor reparte: el test NO reparte nada

        expect(servidor.usuarioDe("gabriel@ucp.edu.ar").getEnviados().getCorreos()).toHaveLength(1);
        expect(servidor.usuarioDe("guille@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(1);
        expect(servidor.usuarioDe("eva@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(1);
        expect(servidor.usuarioDe("lucas@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(1);
    });

    it("Si un destinatario no está registrado, no se envía nada a nadie", () => {
        const servidor = crearServidor();
        const correo = new Correo(gabriel, [guille, desconocido], "Hola", "Texto");

        expect(() => servidor.enviar(correo)).toThrow("El usuario no está registrado");

        expect(servidor.usuarioDe("gabriel@ucp.edu.ar").getEnviados().getCorreos()).toHaveLength(0);
        expect(servidor.usuarioDe("guille@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(0);
    });

    it("Un correo sin asunto no le llega a nadie", () => {
        const servidor = crearServidor();
        const correo = new Correo(gabriel, [guille], "   ", "Texto");

        expect(() => servidor.enviar(correo)).toThrow("El correo no es válido para enviar");

        expect(servidor.usuarioDe("gabriel@ucp.edu.ar").getEnviados().getCorreos()).toHaveLength(0);
        expect(servidor.usuarioDe("guille@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(0);
    });

    it("El mismo envío no se registra dos veces", () => {
        const servidor = crearServidor();
        const correo = new Correo(gabriel, [guille], "Hola", "Texto");
        servidor.enviar(correo);

        expect(() => servidor.enviar(correo)).toThrow("El correo ya fue enviado");

        expect(servidor.usuarioDe("gabriel@ucp.edu.ar").getEnviados().getCorreos()).toHaveLength(1);
        expect(servidor.usuarioDe("guille@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(1);
    });

        it("No se puede registrar dos veces el mismo usuario", () => {
        const servidor = crearServidor();

        expect(() => servidor.registrar(gabriel)).toThrow("El usuario ya está registrado");
    });

    it("Encuentra al usuario aunque el email esté en mayúsculas", () => {
        const servidor = crearServidor();

        expect(servidor.usuarioDe("GABRIEL@UCP.EDU.AR").getContacto()).toBe(gabriel);
    });

    it("Si el remitente no está registrado, no se envía nada a nadie", () => {
        const servidor = crearServidor();
        const correo = new Correo(desconocido, [guille], "Hola", "Texto");

        expect(() => servidor.enviar(correo)).toThrow("El usuario no está registrado");
        expect(servidor.usuarioDe("guille@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(0);
    });

    // Inyección de dependencias, el servidor usa el validador que le pasan de afuera.
    it("Usa el validador que recibe por el constructor", () => {
        const servidor = new ServidorCorreo(new ValidadorQueRechazaTodo());
        servidor.registrar(gabriel);
        servidor.registrar(guille);
        const correo = new Correo(gabriel, [guille], "Hola", "Texto");

        expect(() => servidor.enviar(correo)).toThrow("El correo no es válido para enviar");
        expect(servidor.usuarioDe("guille@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(0);
    });
});