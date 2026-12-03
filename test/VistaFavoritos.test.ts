import { describe, it, expect } from "vitest";
import { ServidorCorreo } from "../src/ServidorCorreo.js";
import { Contacto } from "../src/Contacto.js";
import { Correo } from "../src/Correo.js";
import { Entrada } from "../src/Entrada.js";
import { VistaFavoritos } from "../src/VistaFavoritos.js";
import type { IConsultarCorreos } from "../src/IConsultarCorreos.js";
import { Filtro } from "../src/Filtro.js";
import { asuntoContiene } from "../src/Predicados.js";

describe("RF-09: Vista de favoritos", () => {
    const gabriel = new Contacto("Gabriel", "gabriel@ucp.edu.ar");
    const guille = new Contacto("Guille", "guille@ucp.edu.ar");

    // Guille le manda un correo a Gabriel y Gabriel le manda uno a Guille:
    // Gabriel queda con uno en Entrada y otro en Enviados.
    const prepararCuentaGabriel = () => {
        const servidor = new ServidorCorreo();
        servidor.registrar(gabriel);
        servidor.registrar(guille);
        servidor.enviar(new Correo(guille, [gabriel], "Recibido", "Hola"));
        servidor.enviar(new Correo(gabriel, [guille], "Enviado", "Chau"));
        const cuenta = servidor.usuarioDe("gabriel@ucp.edu.ar");
        const recibido = cuenta.getEntrada().getCorreos()[0]!;
        const enviado = cuenta.getEnviados().getCorreos()[0]!;
        return { servidor, cuenta, recibido, enviado };
    };

    it("Reúne los favoritos de todas las bandejas del usuario", () => {
        const { cuenta, recibido, enviado } = prepararCuentaGabriel();
        recibido.marcarComoFavorito();
        enviado.marcarComoFavorito();

        expect(cuenta.getFavoritos().getCorreos()).toEqual([recibido, enviado]);
    });

    it("Marcar como favorito no saca el correo de su bandeja", () => {
        const { cuenta, recibido } = prepararCuentaGabriel();

        recibido.marcarComoFavorito();

        expect(cuenta.getEntrada().getCorreos()).toEqual([recibido]);
    });

    it("Se actualiza sola: al desmarcar, deja de aparecer", () => {
        const { cuenta, recibido } = prepararCuentaGabriel();
        recibido.marcarComoFavorito();

        recibido.desmarcarComoFavorito();

        expect(cuenta.getFavoritos().getCorreos()).toEqual([]);
    });

    it("Un eliminado no aparece hasta que se restaura, y conserva su estrella", () => {
        const { cuenta, recibido } = prepararCuentaGabriel();
        recibido.marcarComoFavorito();

        cuenta.eliminar(recibido);
        expect(cuenta.getFavoritos().getCorreos()).toEqual([]);

        cuenta.restaurar(recibido);
        expect(recibido.esFavorito()).toBe(true);
        expect(cuenta.getFavoritos().getCorreos()).toEqual([recibido]);
    });

    it("Cada usuario ve solo sus propios favoritos", () => {
        const { servidor, recibido } = prepararCuentaGabriel();
        recibido.marcarComoFavorito();   // es la copia de Gabriel

        expect(servidor.usuarioDe("guille@ucp.edu.ar").getFavoritos().getCorreos()).toEqual([]);
    });

    it("Bandeja y VistaFavoritos cumplen la misma interface IConsultarCorreos", () => {
        const { cuenta, recibido } = prepararCuentaGabriel();
        recibido.marcarComoFavorito();
        // Polimorfismo por interface: la función no sabe si recibe una bandeja o la vista de favoritos
        const cantidad = (coleccion: IConsultarCorreos): number => coleccion.getCorreos().length;

        expect(cantidad(cuenta.getEntrada())).toBe(1);
        expect(cantidad(cuenta.getFavoritos())).toBe(1);
        expect(new VistaFavoritos([new Entrada()]).getCorreos()).toEqual([]);
    });

        it("A los favoritos se les puede aplicar un filtro", () => {
        const { cuenta, recibido, enviado } = prepararCuentaGabriel();
        recibido.marcarComoFavorito();
        enviado.marcarComoFavorito();
        const filtro = new Filtro("Recibidos", asuntoContiene("recibido"));

        expect(filtro.aplicarFiltro(cuenta.getFavoritos().getCorreos())).toEqual([recibido]);
    });
});