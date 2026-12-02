import { describe, it, expect } from "vitest";
import { Entrada } from "../src/Entrada.js";
import { Enviados } from "../src/Enviados.js";
import { Eliminados } from "../src/Eliminados.js";
import { Correo } from "../src/Correo.js";
import { Contacto } from "../src/Contacto.js";

const gabriel = new Contacto("Gabriel", "gabriel@ucp.edu.ar");
const guille = new Contacto("Guille", "guille@ucp.edu.ar");

// Atajo para crear correos reales (sin mocks "as any")
const nuevoCorreo = (asunto: string, cuerpo = "Texto") => new Correo(gabriel, [guille], asunto, cuerpo);

describe("RF-06: Bandejas y clasificación", () => {

  it("Está vacía al crearse", () => {
    expect(new Entrada().getCorreos()).toEqual([]);
  });

  it("Agrega un correo y lo devuelve al consultar", () => {
    const entrada = new Entrada();
    const correo = nuevoCorreo("Hola");

    entrada.agregarCorreo(correo);

    expect(entrada.getCorreos()).toEqual([correo]);
  });

  it("getCorreos devuelve una copia: modificarla no cambia la bandeja", () => {
    const entrada = new Entrada();
    entrada.agregarCorreo(nuevoCorreo("Original"));

    entrada.getCorreos().push(nuevoCorreo("Intruso"));

    expect(entrada.getCorreos()).toHaveLength(1);
  });

  it("No guarda dos veces el mismo correo", () => {
    const entrada = new Entrada();
    const correo = nuevoCorreo("Duplicado");

    entrada.agregarCorreo(correo);
    entrada.agregarCorreo(correo);

    expect(entrada.getCorreos()).toHaveLength(1);
  });

  it("RF-09: devuelve solo los correos marcados como favoritos", () => {
    const entrada = new Entrada();
    const importante = nuevoCorreo("Importante");
    const comun = nuevoCorreo("Comun");
    importante.marcarComoFavorito();
    entrada.agregarCorreo(importante);
    entrada.agregarCorreo(comun);

    expect(entrada.obtenerFavoritos()).toEqual([importante]);
  });

  it("Eliminar mueve el correo a Eliminados", () => {
    const entrada = new Entrada();
    const eliminados = new Eliminados();
    const correo = nuevoCorreo("Promo");
    entrada.agregarCorreo(correo);

    entrada.eliminarCorreo(correo, eliminados);

    expect(entrada.getCorreos()).toEqual([]);
    expect(eliminados.getCorreos()).toEqual([correo]);
  });

  it("Restaurar devuelve el correo desde Eliminados a la bandeja indicada", () => {
    const eliminados = new Eliminados();
    const enviados = new Enviados();
    const correo = nuevoCorreo("Factura");
    eliminados.agregarCorreo(correo);

    eliminados.restaurarCorreo(correo, enviados);

    expect(eliminados.getCorreos()).toEqual([]);
    expect(enviados.getCorreos()).toEqual([correo]);
  });

  it("RF-04: busca por texto en el asunto o en el cuerpo", () => {
    const entrada = new Entrada();
    const reunion = nuevoCorreo("Reunión de proyecto", "Nos vemos a las 10");
    const factura = nuevoCorreo("Factura de luz", "Vence el viernes");
    const notas = nuevoCorreo("Notas TDD", "Avanzar con el proyecto final");
    [reunion, factura, notas].forEach(c => entrada.agregarCorreo(c));

    expect(entrada.buscarCorreos("proyecto")).toEqual([reunion, notas]);
  });
});
