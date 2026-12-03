import { describe, it, expect } from "vitest";
import { Entrada } from "../src/Entrada.js";
import { Correo } from "../src/Correo.js";
import { Contacto } from "../src/Contacto.js";

describe("RF-04: Búsqueda de correos", () => {
    const gabriel = new Contacto("Gabriel Medina", "gabriel@ucp.edu.ar");
    const guille = new Contacto("Guille Carrio", "guille@ucp.edu.ar");
    const eva = new Contacto("Eva Lopez", "eva@gmail.com");

    // Entrada con dos correos: uno de Gabriel para Guille y otro de Eva para Guille y Gabriel.
    const crearEntrada = () => {
        const entrada = new Entrada();
        const reunion = new Correo(gabriel, [guille], "Reunión", "Mañana a las 10");
        const factura = new Correo(eva, [guille, gabriel], "Factura", "Vence el viernes");
        entrada.agregarCorreo(reunion);
        entrada.agregarCorreo(factura);
        return { entrada, reunion, factura };
    };

    it("Encuentra por el nombre del remitente, sin importar mayúsculas y aunque sea parcial", () => {
        const { entrada, factura } = crearEntrada();
        expect(entrada.buscarCorreos("LOPEZ")).toEqual([factura]);
    });

    it("Encuentra por el email del remitente", () => {
        const { entrada, factura } = crearEntrada();
        expect(entrada.buscarCorreos("gmail")).toEqual([factura]);
    });

    it("Encuentra por un destinatario aunque no sea el primero", () => {
        const { entrada, reunion, factura } = crearEntrada();
        // Gabriel es remitente de "Reunión" y segundo destinatario de "Factura": aparecen los dos
        expect(entrada.buscarCorreos("medina")).toEqual([reunion, factura]);
    });

    it("Un correo aparece una sola vez aunque coincida en varios campos", () => {
        const { entrada, reunion } = crearEntrada();
        expect(entrada.buscarCorreos("reunión")).toEqual([reunion]);
        expect(entrada.buscarCorreos("guille")).toHaveLength(2);
    });

    it("Devuelve una lista vacía si no hay coincidencias o la bandeja está vacía", () => {
        const { entrada } = crearEntrada();
        expect(entrada.buscarCorreos("xyz")).toEqual([]);
        expect(new Entrada().buscarCorreos("hola")).toEqual([]);
    });

    it("Buscar no modifica la bandeja", () => {
        const { entrada } = crearEntrada();
        entrada.buscarCorreos("reunión");
        expect(entrada.getCorreos()).toHaveLength(2);
    });
});