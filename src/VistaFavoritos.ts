import type { Correo } from "./Correo.js";
import type { IConsultarCorreos } from "./IConsultarCorreos.js";

// RF-09: no es una bandeja, es una VISTA: no guarda correos, los calcula cada vez que se le piden.
// Cumple IConsultarCorreos, así que se puede usar igual que una bandeja para consultar.
export class VistaFavoritos implements IConsultarCorreos {
    private readonly bandejas: IConsultarCorreos[];

    // Agregación: recibe las bandejas que tiene que mirar, no las crea.
    constructor(bandejas: IConsultarCorreos[]) {
        this.bandejas = [...bandejas];
    }

    getCorreos(): Correo[] {
        const favoritos = this.bandejas
            .flatMap(bandeja => bandeja.getCorreos())   // junta los correos de todas las bandejas en una lista
            .filter(correo => correo.esFavorito());     // se queda con los marcados
        return [...new Set(favoritos)];                 // Set: cada correo una sola vez, sin duplicados
    }
}