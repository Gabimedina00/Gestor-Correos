import { describe, it, expect } from "vitest";
import { ServidorCorreo } from "../src/ServidorCorreo.js";
import { Contacto } from "../src/Contacto.js";
import { Correo } from "../src/Correo.js";

describe("Envío entre usuarios", () => {

    it("Un correo a tres destinatarios llega a la Entrada de cada uno y a Enviados del remitente", () => {
        // 1. El servidor: registra usuarios y reparte los correos
        const servidor = new ServidorCorreo();

        // 2. Registro 4 usuarios: cada uno recibe sus propias bandejas
        const gabriel = new Contacto("Gabriel", "gabriel@ucp.edu.ar");
        const guille = new Contacto("Guille", "guille@ucp.edu.ar");
        const eva = new Contacto("Eva", "eva@ucp.edu.ar");
        const lucas = new Contacto("Lucas", "lucas@ucp.edu.ar");
        [gabriel, guille, eva, lucas].forEach(c => servidor.registrar(c));

        // 3. Un correo de Gabriel para los tres
        const correo = new Correo(gabriel, [guille, eva, lucas], "Reunión", "Mañana a las 10");

        // 4. El servidor lo envía: el test NO reparte nada
        servidor.enviar(correo);

        // 5. Enviados de Gabriel tiene 1
        expect(servidor.usuarioDe("gabriel@ucp.edu.ar").getEnviados().getCorreos()).toHaveLength(1);
        // 6, 7 y 8. La Entrada de cada destinatario tiene 1
        expect(servidor.usuarioDe("guille@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(1);
        expect(servidor.usuarioDe("eva@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(1);
        expect(servidor.usuarioDe("lucas@ucp.edu.ar").getEntrada().getCorreos()).toHaveLength(1);
    });
});