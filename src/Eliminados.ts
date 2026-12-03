import type { Correo } from "./Correo.js";
import type { IBandeja } from "./IBandeja.js";
import { Bandeja } from "./Bandeja.js";

export class Eliminados extends Bandeja {
    getNombre(): string { return "Eliminados"; }

    // Solo Eliminados sabe restaurar: el método existe únicamente en esta clase.
    restaurarCorreo(correo: Correo, destino: IBandeja): void {
        this.moverCorreo(correo, destino);
    }
}
