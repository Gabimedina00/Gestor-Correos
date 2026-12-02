import type { Correo } from "./Correo.js";

export interface IBandeja {
    //nombre de la bandeja
    getNombre(): string; 
    //qué correo tiene (una copia)
    getCorreos(): Correo[];
    agregarCorreo(correo: Correo): void;
    moverCorreo(correo: Correo, destino: IBandeja): void;
    buscarCorreos(termino: string): Correo[];
    obtenerFavoritos(): Correo[];
}