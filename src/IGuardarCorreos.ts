import type { Correo } from "./Correo.js";

// Interface chica: lo único que necesita quien GUARDA correos.
// La cumplen las bandejas; la vista de favoritos no, porque ahí no se guarda nada.
export interface IGuardarCorreos {
    agregarCorreo(correo: Correo): void;
}