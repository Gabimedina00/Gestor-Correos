import { Bandeja } from "./Bandeja.js";

// Herencia: Entrada "es una" Bandeja.
export class Entrada extends Bandeja {
    getNombre(): string { return "Entrada"; }
}
