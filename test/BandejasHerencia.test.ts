import { describe, it, expect } from "vitest";
import { Bandeja } from "../src/Bandeja.js";
import { Entrada } from "../src/Entrada.js";
import { Enviados } from "../src/Enviados.js";
import { Borradores } from "../src/Borradores.js";
import { Eliminados } from "../src/Eliminados.js";
import { Correo } from "../src/Correo.js";
import { Contacto } from "../src/Contacto.js";

describe("Bandejas con herencia", () => {
    const gabi = new Contacto("Gabi", "gabi@ucp.edu.ar");
    const guille = new Contacto("Guille", "guille@ucp.edu.ar");

    it("Las cuatro bandejas son Bandeja y cada una sabe su nombre", () => {
        const bandejas: Bandeja[] = [new Entrada(), new Enviados(), new Borradores(), new Eliminados()];

        // Polimorfismo: el mismo mensaje getNombre(), cada hija responde lo suyo
        expect(bandejas.map(b => b.getNombre())).toEqual(["Entrada", "Enviados", "Borradores", "Eliminados"]);
        bandejas.forEach(b => expect(b).toBeInstanceOf(Bandeja));
    });

    it("Eliminar pasa el correo a Eliminados y restaurar lo devuelve a la bandeja indicada", () => {
        const entrada = new Entrada();
        const eliminados = new Eliminados();
        const correo = new Correo(gabi, [guille], "Hola", "Cuerpo");
        entrada.agregarCorreo(correo);

        entrada.eliminarCorreo(correo, eliminados);
        expect(entrada.getCorreos()).not.toContain(correo);
        expect(eliminados.getCorreos()).toContain(correo);

        eliminados.restaurarCorreo(correo, entrada);
        expect(eliminados.getCorreos()).not.toContain(correo);
        expect(entrada.getCorreos()).toContain(correo);
    });
});
