import type { Correo } from "./Correo.js";

export interface IBandeja {
    //nombre de la bandeja
    getNombre(): string; 
    //qué correo tiene (una copia)
    getCorreo(): Correo[];
    agregarCorreo(correo: Correo): void;
    moverCorreo(correo: Correo, destino: IBandeja): void;
    buscarCorreo(termino: string): Correo[];
    obtenerFavoritos(): Correo[];
}