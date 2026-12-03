import { describe, it, expect } from "vitest";
import { Entrada } from "../src/Entrada.js";
import { Correo } from "../src/Correo.js";
import { Contacto } from "../src/Contacto.js";

describe("RF-08: Leídos y no leídos", () => {
    const gabriel = new Contacto("Gabriel", "gabriel@ucp.edu.ar");
    const guille = new Contacto("Guille", "guille@ucp.edu.ar");

    it("Un correo se puede marcar como leído y volver a no leído", () => {
        const correo = new Correo(gabriel, [guille], "Hola", "Texto");

        correo.marcarComoLeido();
        expect(correo.esLeido()).toBe(true);

        correo.marcarComoNoLeido();
        expect(correo.esLeido()).toBe(false);
    });

    it("Obtiene solo los correos no leídos de una bandeja", () => {
        const entrada = new Entrada();
        const leido = new Correo(gabriel, [guille], "Leído", "Texto");
        const pendiente = new Correo(gabriel, [guille], "Pendiente", "Texto");
        leido.marcarComoLeido();
        entrada.agregarCorreo(leido);
        entrada.agregarCorreo(pendiente);

        expect(entrada.obtenerNoLeidos()).toEqual([pendiente]);
    });

    it("El cambio de estado se refleja en la consulta: al leerlo, deja de estar entre los no leídos", () => {
        const entrada = new Entrada();
        const correo = new Correo(gabriel, [guille], "Hola", "Texto");
        entrada.agregarCorreo(correo);
        expect(entrada.obtenerNoLeidos()).toEqual([correo]);

        correo.marcarComoLeido();

        expect(entrada.obtenerNoLeidos()).toEqual([]);
        expect(entrada.getCorreos()).toEqual([correo]);   // sigue en la bandeja, solo cambió su estado
    });
});