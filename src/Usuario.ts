import type { Contacto } from "./Contacto.js";
import { Entrada } from "./Entrada.js";
import { Enviados } from "./Enviados.js";
import { Borradores } from "./Borradores.js";
import { Eliminados } from "./Eliminados.js";

// Un usuario es un contacto con SUS PROPIAS bandejas.
// Composición: el usuario crea sus bandejas y no las comparte con nadie.
export class Usuario {
    private readonly contacto: Contacto;
    private readonly entrada = new Entrada();
    private readonly enviados = new Enviados();
    private readonly borradores = new Borradores();
    private readonly eliminados = new Eliminados();

    constructor(contacto: Contacto) {
        this.contacto = contacto;
    }

    getContacto(): Contacto { return this.contacto; }
    getEntrada(): Entrada { return this.entrada; }
    getEnviados(): Enviados { return this.enviados; }
    getBorradores(): Borradores { return this.borradores; }
    getEliminados(): Eliminados { return this.eliminados; }
}