import type { Correo } from "./Correo.js";
import type { IConsultarCorreos } from "./IConsultarCorreos.js";
import type { IGuardarCorreos } from "./IGuardarCorreos.js";

// Contrato completo de una bandeja: se puede consultar, se puede guardar y además
// sabe mover, buscar y dar sus favoritos. Extiende las dos interfaces chicas (I de SOLID).
export interface IBandeja extends IConsultarCorreos, IGuardarCorreos {
    getNombre(): string;
    moverCorreo(correo: Correo, destino: IBandeja): void;
    buscarCorreos(termino: string): Correo[];
    obtenerFavoritos(): Correo[];
}