import type { Correo } from "./Correo.js";
import type { IBandeja } from "./IBandeja.js";
import type { Eliminados } from "./Eliminados.js";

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

    buscarCorreos(termino: string): Correo[] {
        const terminoMinuscula = termino.toLowerCase();
        return this.correos.filter(correo =>
            correo.getAsunto().toLowerCase().includes(terminoMinuscula) ||
            correo.getCuerpo().toLowerCase().includes(terminoMinuscula)
        );
    }

    obtenerFavoritos(): Correo[] {
        return this.correos.filter(correo => correo.esFavorito());
    }
}
