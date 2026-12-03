import { Correo } from "./Correo.js";
import type { Contacto } from "./Contacto.js";

//Funcion que recibe correo y devuelve un valor booleano
export type Predicado = (correo: Correo) => boolean;

//Funcion de orden superior, recibe un dominio y devuelve un predicado
export function remitenteDelDominio(dominio: string): Predicado {
    //endWith pregunta si termina con el dominio.
    return (correo: Correo) => correo.getRemitente().getEmail().endsWith(dominio.toLowerCase());
}

//Fabrica un predicado: ¿el asunto del correo incluye texto?
export function asuntoContiene(texto: string): Predicado {
    //lee el asunto del correo y se fija si contiene el texto buscado.toLower en ambos para que no importe como este escrito el asunto ni lo que se busca
    return (correo: Correo) => correo.getAsunto().toLowerCase().includes(texto.toLowerCase());
}

//fabrica el predicado: ¿el cuerpo tiene alguna de estas palabras? (sin importar mayusculas)
export function cuerpoContieneAlguna(palabras: string[]): Predicado {
    // some recorre las palabras y da true apenas una aparece en el cuerpo.
    // toLowerCase en los dos lados: "examen", "Examen" y "EXAMEN" cuentan igual.
    return (correo: Correo) => palabras.some(palabra => correo.getCuerpo().toLowerCase().includes(palabra.toLowerCase()));
}

//combinador and: recibe dos predicados y devuelve uno nuevo que exige que se cumplan los dos
export function y(a: Predicado, b: Predicado): Predicado {
    return (correo: Correo) => a(correo) && b(correo);
}

//combinador or: si es cualquiera verdadera o ambas, devuelve valida (tienen que fallar ambas para que devuelva false)
export function o(a: Predicado, b: Predicado): Predicado {
    return (correo: Correo) => a(correo) || b(correo);
}

//devuelve valor contrario al que se le pasa
export function no(a: Predicado): Predicado {
    return (correo: Correo) => !a(correo);
}


// RF-04: predicados para la búsqueda (reutilizan la misma idea: fabricar predicados)

// ¿el cuerpo incluye el texto? 
export function cuerpoContiene(texto: string): Predicado {
    return (correo: Correo) => correo.getCuerpo().toLowerCase().includes(texto.toLowerCase());
}

// ¿el nombre o el email del contacto incluyen el texto?
function contactoContiene(contacto: Contacto, texto: string): boolean {
    return contacto.getNombre().toLowerCase().includes(texto.toLowerCase()) ||
        contacto.getEmail().includes(texto.toLowerCase());
}

// ¿el nombre o el email del remitente incluyen el texto?
export function remitenteContiene(texto: string): Predicado {
    return (correo: Correo) => contactoContiene(correo.getRemitente(), texto);
}

// ¿el nombre o el email de ALGÚN destinatario incluyen el texto? (some: alcanza con uno)
export function algunDestinatarioContiene(texto: string): Predicado {
    return (correo: Correo) => correo.getDestinatarios().some(destinatario => contactoContiene(destinatario, texto));
}

// Búsqueda de texto libre: combina los cuatro con el combinador "o" que ya teníamos.
export function coincideCon(texto: string): Predicado {
    return o(o(asuntoContiene(texto), cuerpoContiene(texto)),
        o(remitenteContiene(texto), algunDestinatarioContiene(texto)));
}