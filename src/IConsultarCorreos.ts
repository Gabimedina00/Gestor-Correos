import type { Correo } from "./Correo.js";

// solo mira correos, cumplen las bandejas y también la vista de favoritos.
export interface IConsultarCorreos {
    getCorreos(): Correo[];
}