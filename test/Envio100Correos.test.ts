import { describe, it, expect } from "vitest";
import { ServidorCorreo } from "../src/ServidorCorreo.js";
import { Contacto } from "../src/Contacto.js";
import { Correo } from "../src/Correo.js";
import { Filtro } from "../src/Filtro.js";
import { remitenteDelDominio, asuntoContiene, y, o, no } from "../src/Predicados.js";

describe("Envío de 100 correos con búsqueda y filtros compuestos", () => {
    const gabriel = new Contacto("Gabriel", "gabriel@ucp.edu.ar");
    const eva = new Contacto("Eva", "eva@gmail.com");
    const guille = new Contacto("Guille", "guille@ucp.edu.ar");

    // Se envían 100 correos a Guille con el MISMO mecanismo de envío (servidor.enviar):
    // los pares los manda Gabriel (UCP) y los impares Eva (externa);
    // los múltiplos de 5 tienen "Examen" en el asunto.
    const enviar100Correos = () => {
        const servidor = new ServidorCorreo();
        [gabriel, eva, guille].forEach(c => servidor.registrar(c));
        for (let i = 1; i <= 100; i++) {
            const remitente = i % 2 === 0 ? gabriel : eva;
            const asunto = i % 5 === 0 ? "Examen " + i : "Aviso " + i;
            servidor.enviar(new Correo(remitente, [guille], asunto, "Texto"));
        }
        return servidor.usuarioDe("guille@ucp.edu.ar").getEntrada();
    };

    it("Los 100 correos llegan a la Entrada del destinatario", () => {
        expect(enviar100Correos().getCorreos()).toHaveLength(100);
    });

    it("La búsqueda por asunto encuentra exactamente los 20 de examen", () => {
        expect(enviar100Correos().buscarCorreos("examen")).toHaveLength(20);
    });

    it("Los filtros compuestos devuelven la cantidad exacta y no modifican la bandeja", () => {
        const entrada = enviar100Correos();
        const deUcp = remitenteDelDominio("@ucp.edu.ar");
        const deExamen = asuntoContiene("Examen");

        expect(new Filtro("UCP y examen", y(deUcp, deExamen)).aplicarFiltro(entrada.getCorreos())).toHaveLength(10);
        expect(new Filtro("UCP o examen", o(deUcp, deExamen)).aplicarFiltro(entrada.getCorreos())).toHaveLength(60);
        expect(new Filtro("Externos", no(deUcp)).aplicarFiltro(entrada.getCorreos())).toHaveLength(50);
        expect(entrada.getCorreos()).toHaveLength(100);
    });
});