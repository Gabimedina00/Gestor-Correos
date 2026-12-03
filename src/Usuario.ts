import type { Contacto } from "./Contacto.js";
import type { Correo } from "./Correo.js";
import type { Bandeja } from "./Bandeja.js";
import { Entrada } from "./Entrada.js";
import { Enviados } from "./Enviados.js";
import { Borradores } from "./Borradores.js";
import { Eliminados } from "./Eliminados.js";
import { VistaFavoritos } from "./VistaFavoritos.js";

// Un usuario es un contacto con SUS PROPIAS bandejas.
// Composición: el usuario crea sus bandejas y no las comparte con nadie.
export class Usuario {
    private readonly contacto: Contacto;
    private readonly entrada = new Entrada();
    private readonly enviados = new Enviados();
    private readonly borradores = new Borradores();
    private readonly eliminados = new Eliminados();
    // Para cada correo eliminado, de qué bandeja vino (para poder restaurarlo ahí).
    private readonly origenes = new Map<Correo, Bandeja>();

    constructor(contacto: Contacto) {
        this.contacto = contacto;
    }

    getContacto(): Contacto { return this.contacto; }
    getEntrada(): Entrada { return this.entrada; }
    getEnviados(): Enviados { return this.enviados; }
    getBorradores(): Borradores { return this.borradores; }
    getEliminados(): Eliminados { return this.eliminados; }
    // RF-09: favoritos de todas sus bandejas menos Eliminados (un eliminado vuelve a aparecer al restaurarlo).
    getFavoritos(): VistaFavoritos {
        return new VistaFavoritos([this.entrada, this.enviados, this.borradores]);
    }

    // RF-07: guarda un borrador (puede estar incompleto).
    guardarBorrador(correo: Correo): void {
        this.borradores.agregarCorreo(correo);
    }

    // RF-02: registra un envío propio. Si venía de Borradores, lo mueve de ahí a Enviados.
    registrarEnvio(correo: Correo): void {
        if (this.enviados.getCorreos().includes(correo)) {
            throw new Error("El correo ya fue enviado");
        }
        if (this.borradores.getCorreos().includes(correo)) {
            this.borradores.moverCorreo(correo, this.enviados);
        } else {
            this.enviados.agregarCorreo(correo);
        }
    }
    
    // RF-06: elimina el correo de la bandeja donde esté y recuerda de dónde vino.
    eliminar(correo: Correo): void {
        const origen = this.bandejaDe(correo);
        if (!origen) {
            throw new Error("El correo no está en ninguna bandeja de este usuario");
        }
        origen.eliminarCorreo(correo, this.eliminados);
        this.origenes.set(correo, origen);
    }

    // RF-06: lo devuelve a su bandeja de origen.
    restaurar(correo: Correo): void {
        const origen = this.origenes.get(correo);
        if (!origen) {
            throw new Error("El correo no está en Eliminados");
        }
        this.eliminados.restaurarCorreo(correo, origen);
        this.origenes.delete(correo);
    }

    // Busca en qué bandeja (no eliminada) está el correo.
    private bandejaDe(correo: Correo): Bandeja | undefined {
        const bandejas: Bandeja[] = [this.entrada, this.enviados, this.borradores];
        return bandejas.find(bandeja => bandeja.getCorreos().includes(correo));
    }
}