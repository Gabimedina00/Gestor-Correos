import type { Correo } from "./Correo.js";
import type { IBandeja } from "./IBandeja.js";
import type { Eliminados } from "./Eliminados.js";
import { coincideCon } from "./Predicados.js";

// Clase abstracta: tiene el código común a todas las bandejas y no se puede instanciar.
// Cada hija (Entrada, Enviados, Borradores, Eliminados) completa lo que falta.
export abstract class Bandeja implements IBandeja {
    // protected: lo usan esta clase y sus hijas, pero no los de afuera.
    protected correos: Correo[] = [];

    // Método abstracto: cada hija está obligada a decir su nombre.
    abstract getNombre(): string;

    getCorreos(): Correo[] {
        return [...this.correos];
    }

    agregarCorreo(correo: Correo): void {
        if (!this.correos.includes(correo)) {
            this.correos.push(correo);
        }
    }

    // Mueve el correo de esta bandeja a la de destino.
    moverCorreo(correo: Correo, destino: IBandeja): void {
        const index = this.correos.indexOf(correo);
        if (index !== -1) {
            this.correos.splice(index, 1);
            destino.agregarCorreo(correo);
        }
    }

    // El tipo del parámetro ya obliga a que el destino sea Eliminados: no hace falta un if por nombre.
    eliminarCorreo(correo: Correo, eliminados: Eliminados): void {
        this.moverCorreo(correo, eliminados);
    }

    // RF-04: busca por asunto, cuerpo, remitente o destinatarios reutilizando los predicados del RF-05.
    // filter devuelve una lista nueva: cada correo aparece una sola vez y la bandeja no cambia.
    buscarCorreos(termino: string): Correo[] {
        return this.correos.filter(coincideCon(termino));
    }

    obtenerFavoritos(): Correo[] {
        return this.correos.filter(correo => correo.esFavorito());
    }

    // RF-08: los que todavía no se leyeron. Se calcula en el momento, así refleja cualquier cambio de estado.
    obtenerNoLeidos(): Correo[] {
        return this.correos.filter(correo => !correo.esLeido());
    }
}
