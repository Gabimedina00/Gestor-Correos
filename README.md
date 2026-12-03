# Gestor de Correos Electrónicos con Filtros Dinámicos

Biblioteca en TypeScript que modela un gestor de correos: contactos y agenda, redacción y envío, bandejas, borradores, favoritos, búsqueda, filtros dinámicos combinables y estadísticas. El dominio se modela con **Programación Orientada a Objetos** y los filtros y el procesamiento de colecciones con **Programación Funcional**. Desarrollado con **TDD** e integración continua en GitHub Actions.

AE4 · Paradigmas y Lenguajes de Programación II · Universidad de la Cuenca del Plata · 2026

**Autor del recuperatorio:** Gabriel Medina.

## Tecnologías

- TypeScript en modo estricto (strict, verbatimModuleSyntax)
- Vitest para los tests y @vitest/coverage-v8 para la cobertura
- Node.js 22 (la versión que usa el CI)
- GitHub Actions: typecheck, tests y cobertura en cada pull request y en cada push a main

## Instalación y uso

```bash
git clone https://github.com/Gabimedina00/Gestor-Correos.git
cd Gestor-Correos
npm ci
```

| Comando | Qué hace |
|---|---|
| `npm test` | Corre todos los tests |
| `npm run test:coverage` | Corre los tests y muestra la cobertura |
| `npm run typecheck` | Revisa los tipos sin generar archivos |

No tiene interfaz gráfica: el funcionamiento se verifica con los tests.

## Requerimientos

| RF | Qué resuelve | Dónde está |
|---|---|---|
| RF-01 | Creación de correos | Correo, ValidadorCorreo |
| RF-02 | Envío a cada destinatario, sin duplicados y sin enviar si falta un usuario | ServidorCorreo.enviar, Usuario.registrarEnvio |
| RF-03 | Contactos y agenda | Email, Contacto, Agenda |
| RF-04 | Búsqueda por asunto, cuerpo, remitente y destinatarios | Bandeja.buscarCorreos, coincideCon en Predicados |
| RF-05 | Filtros dinámicos combinables (máximo 5) | Predicados, Filtro, GestorFiltro |
| RF-06 | Bandejas por usuario, mover, eliminar y restaurar a su origen | IBandeja, Bandeja y sus hijas, Usuario |
| RF-07 | Borradores | RedactorCorreos, Usuario.guardarBorrador |
| RF-08 | Leído, no leído y no leídos de una bandeja | Correo, Bandeja.obtenerNoLeidos |
| RF-09 | Vista de favoritos del usuario, sin Eliminados | VistaFavoritos, Usuario.getFavoritos |
| RF-10 | Procesamiento y estadísticas con map, filter y reduce | ProcesamientoCorreos, Estadisticas |

## Estructura

```
src/
  Email.ts                  valida y normaliza el email
  Contacto.ts               nombre + Email (composición)
  Agenda.ts                 alta, consulta, modificación y baja de contactos
  Correo.ts                 datos del correo, id único, leído, favorito y copia
  ValidadorCorreo.ts        decide si un correo se puede enviar
  RedactorCorreos.ts        crea y edita borradores
  IConsultarCorreos.ts      interface chica para mirar correos
  IGuardarCorreos.ts        interface chica para guardar correos
  IBandeja.ts               contrato completo de una bandeja (extiende las dos anteriores)
  Bandeja.ts                clase abstracta con lo común a todas las bandejas
  Entrada.ts, Enviados.ts, Borradores.ts, Eliminados.ts   bandejas hijas (herencia)
  Usuario.ts                un contacto con sus propias bandejas
  ServidorCorreo.ts         registra usuarios y reparte los envíos
  VistaFavoritos.ts         junta los favoritos de varias bandejas
  Predicados.ts             tipo Predicado, fábricas de reglas y combinadores y, o, no
  Filtro.ts                 nombre + predicado, aplica la regla a una lista
  GestorFiltro.ts           registra hasta 5 filtros
  ProcesamientoCorreos.ts   map y filter sobre colecciones de correos
  Estadisticas.ts           resúmenes con reduce
test/                       un archivo de tests por clase o tema
.github/workflows/ci.yml    integración continua
```

## Ejemplo

```ts
const gabriel = new Contacto("Gabriel Medina", "gabmedina@ucp.edu.ar");
const tiago = new Contacto("Tiago Meo Nielsen", "tiagomn@ucp.edu.ar");

// RF-07: el redactor crea el correo y el validador decide si se puede enviar
const redactor = new RedactorCorreos(new ValidadorCorreo());
const correo = redactor.iniciarBorrador(gabriel);
redactor.escribirAsunto(correo, "Examen final");
redactor.agregarDestinatario(correo, tiago);
redactor.puedeEnviarse(correo); // true

// RF-05: un filtro que combina dos predicados
const academicos = new Filtro(
    "Académicos importantes",
    y(remitenteDelDominio("@ucp.edu.ar"), asuntoContiene("Examen"))
);
academicos.aplicarFiltro([correo]); // [correo]

// RF-10: map y reduce sobre una colección
asuntosDe([correo]);            // ["Examen final"]
cantidadPorRemitente([correo]); // { "gabmedina@ucp.edu.ar": 1 }
```

## Diseño

- **POO:** encapsulamiento (atributos private y readonly, copias de las listas), composición (Contacto crea su Email, Usuario crea sus bandejas), agregación (Agenda, GestorFiltro y VistaFavoritos reciben objetos ya creados).
- **Interfaces:** IConsultarCorreos e IGuardarCorreos son chicas a propósito. IBandeja extiende las dos y VistaFavoritos solo cumple la de consultar.
- **Clase abstracta y herencia:** Bandeja tiene lo común y no se puede instanciar. Entrada, Enviados, Borradores y Eliminados heredan de ella, y solo Eliminados sabe restaurar, así no hacen falta if por nombre.
- **Polimorfismo:** de subtipos en las bandejas (getNombre), por interface (Bandeja y VistaFavoritos se consultan igual) y por contrato en los filtros (Predicado).
- **Bandejas por usuario:** ServidorCorreo guarda un Map de email a Usuario. Al enviar, valida todo primero, deja el original en Enviados del remitente y una copia en la Entrada de cada destinatario, así cada uno maneja su leído y su favorito.
- **SOLID:** responsabilidad única (Correo, ValidadorCorreo, Usuario y ServidorCorreo hacen una cosa cada uno), abierto/cerrado (un criterio nuevo es un predicado nuevo), Liskov (cualquier bandeja hija sirve donde se espera una Bandeja), segregación de interfaces y inversión de dependencias (el validador se recibe por constructor, y un test lo prueba pasándole un validador de prueba).
- **Funcional:** funciones de orden superior, lambdas, y, o y no, y map, filter, flatMap, some, find y reduce sin modificar la lista original.

## Metodología

- **TDD:** cada criterio de aceptación empezó con un test en rojo, después el código mínimo para verde y, cuando hizo falta, un refactor. Cada paso es un commit.
- **Ramas:** una por tarea, con el formato sprint-tarea-rf-descripcion (por ejemplo s2-01-rf05-filtros). Cada rama entra a main con un pull request y un merge commit.
- **Planificación:** tres sprints de una semana, con tablero en Trello y bitácora diaria.

## Pruebas pedidas en la devolución

1. **Envío a tres destinatarios:** llega a la Entrada de cada uno y a Enviados del remitente (ServidorCorreo.test.ts).
2. **Eliminación por usuario:** uno lo elimina, pasa a su Eliminados y los demás no se enteran (UsuariosIndependientes.test.ts).
3. **Cien correos:** se envían con servidor.enviar y se comprueban la búsqueda por asunto y los filtros compuestos (Envio100Correos.test.ts).

## Estado (recuperatorio, 3/12/2026)

71 tests en 18 archivos, todos en verde, typecheck sin errores y 96 % de cobertura de líneas.
