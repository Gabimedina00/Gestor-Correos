import { describe, it, expect } from "vitest";
import { ServidorCorreo } from "../src/ServidorCorreo.js";
import { Contacto } from "../src/Contacto.js";
import { Correo } from "../src/Correo.js";

describe("Usuarios con bandejas independientes", () => {
    const gabriel = new Contacto("Gabriel", "gabriel@ucp.edu.ar");
    const guille = new Contacto("Guille", "guille@ucp.edu.ar");
    const eva = new Contacto("Eva", "eva@ucp.edu.ar");
    const lucas = new Contacto("Lucas", "lucas@ucp.edu.ar");

    // Arma un servidor con los 4 registrados y Gabriel le manda un correo a los otros tres.
    const prepararEnvio = (): ServidorCorreo => {
        const servidor = new ServidorCorreo();
        [gabriel, guille, eva, lucas].forEach(c => servidor.registrar(c));
        servidor.enviar(new Correo(gabriel, [guille, eva, lucas], "Reunión", "Mañana a las 10"));
        return servidor;
    };

    it("Si un destinatario elimina el correo, pasa a SU Eliminados y los demás no se enteran", () => {
        const servidor = prepararEnvio();
        const cuentaGuille = servidor.usuarioDe("guille@ucp.edu.ar");
        const copiaGuille = cuentaGuille.getEntrada().getCorreos()[0]!;   // la copia que le llegó a Guille

        cuentaGuille.eliminar(copiaGuille);

        // a Guille se le fue a Eliminados
        expect(cuentaGuille.getEntrada().getCorreos()).toHaveLength(0);
        expect(cuentaGuille.getEliminados().getCorreos()).toEqual([copiaGuille]);
        // los demás no cambiaron
        expect(servidor.usuarioDe("eva@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(1);
        expect(servidor.usuarioDe("lucas@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(1);
        expect(servidor.usuarioDe("gabriel@ucp.edu.ar").getEnviados().getCorreos()).toHaveLength(1);
    });

    it("Restaurar devuelve el correo a la bandeja de donde vino", () => {
        const servidor = prepararEnvio();
        const cuentaGuille = servidor.usuarioDe("guille@ucp.edu.ar");
        const copiaGuille = cuentaGuille.getEntrada().getCorreos()[0]!;
        cuentaGuille.eliminar(copiaGuille);

        cuentaGuille.restaurar(copiaGuille);

        expect(cuentaGuille.getEliminados().getCorreos()).toHaveLength(0);
        expect(cuentaGuille.getEntrada().getCorreos()).toEqual([copiaGuille]);
    });

    it("Cada destinatario recibe su propia copia: si Guille lo lee, para Eva sigue sin leer", () => {
        const servidor = prepararEnvio();
        const copiaGuille = servidor.usuarioDe("guille@ucp.edu.ar").getEntrada().getCorreos()[0]!;
        const copiaEva = servidor.usuarioDe("eva@ucp.edu.ar").getEntrada().getCorreos()[0]!;

        copiaGuille.marcarComoLeido();

        expect(copiaGuille).not.toBe(copiaEva);   // son objetos distintos
        expect(copiaEva.esLeido()).toBe(false);
    });

        it("Un borrador, al enviarse, sale de Borradores, pasa a Enviados y le llega al destinatario", () => {
        const servidor = new ServidorCorreo();
        [gabriel, guille].forEach(c => servidor.registrar(c));
        const cuentaGabriel = servidor.usuarioDe("gabriel@ucp.edu.ar");
        const borrador = new Correo(gabriel, [guille], "Entrega", "Va el informe");
        cuentaGabriel.guardarBorrador(borrador);

        servidor.enviar(borrador);

        expect(cuentaGabriel.getBorradores().getCorreos()).toHaveLength(0);
        expect(cuentaGabriel.getEnviados().getCorreos()).toEqual([borrador]);
        expect(servidor.usuarioDe("guille@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(1);
    });

        it("Si el remitente elimina su enviado, los destinatarios lo conservan", () => {
        const servidor = prepararEnvio();
        const cuentaGabriel = servidor.usuarioDe("gabriel@ucp.edu.ar");
        const enviado = cuentaGabriel.getEnviados().getCorreos()[0]!;

        cuentaGabriel.eliminar(enviado);

        expect(cuentaGabriel.getEliminados().getCorreos()).toEqual([enviado]);
        expect(servidor.usuarioDe("guille@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(1);
        expect(servidor.usuarioDe("eva@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(1);
    });

    it("No se puede eliminar un correo que no está en sus bandejas ni restaurar uno que no está en Eliminados", () => {
        const servidor = prepararEnvio();
        const cuentaGuille = servidor.usuarioDe("guille@ucp.edu.ar");
        const ajeno = new Correo(eva, [lucas], "Otro", "No es de Guille");
        const copiaGuille = cuentaGuille.getEntrada().getCorreos()[0]!;

        expect(() => cuentaGuille.eliminar(ajeno)).toThrow("El correo no está en ninguna bandeja de este usuario");
        expect(() => cuentaGuille.restaurar(copiaGuille)).toThrow("El correo no está en Eliminados");
    });
});