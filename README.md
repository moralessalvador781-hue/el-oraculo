# El Oráculo — versión pública

Tarot, horóscopo, numerología y biblioteca de rituales. Carta del día,
tirada de 3 cartas, Cruz Celta (10), lectura personalizada incluida cada
mes, membresía **$99 MXN/mes con 15 preguntas** y **$49 MXN por 10 preguntas más** dentro del mismo mes.

## Cómo corre

- Node ≥ 20, Express + `pg` (únicas dependencias). Sin paso de build:
  `npm install && npm start`.
- Base Postgres por `DATABASE_URL` (Neon); la migración corre sola al
  arrancar. Sin `DATABASE_URL` usa memoria (solo desarrollo/pruebas).
- Registro con correo + código de 6 dígitos por Brevo
  (`BREVO_API_KEY`, `BREVO_SENDER`), cookie de sesión HttpOnly 90 días,
  prueba gratuita de 24 horas al registrarse.
- Pago con tarjeta: enlaces Stripe por entorno
  (`STRIPE_LINK_MEMBRESIA`, `STRIPE_LINK_LECTURA`); si faltan, la pantalla
  lo dice y ofrece transferencia.
- Transferencia: CLABE visible en la misma pantalla con botón
  «Copiar CLABE», titular (`CLABE_CUENTA`, `CLABE_TITULAR`) y concepto
  **«oraculo»**. Detección automática SPEI leyendo Gmail
  (`GMAIL_CLIENT_ID`, `GMAIL_CLIENT_SECRET`, `GMAIL_REFRESH_TOKEN`),
  igual que Ejercicio y Nutrición y el Curso de IA. Barrido en
  `POST /api/cron/sweep` con `x-cron-secret` (`CRON_SECRET`).
- Fundador: acceso total gratis de por vida. La primera vez crea su PIN
  con su código de fundador en «Panel del creador» (enlace al pie de la
  página); el PIN queda recordado en su aparato y su correo queda
  marcado gratis de por vida con sesión larga.
- `/health` para UptimeRobot.

## Despliegue

Render Blueprint con `render.yaml` (servicio gratis `el-oraculo`) +
base Neon nueva. Variables en el dashboard de Render, nunca en el repo.
Tras cada push a GitHub: Manual Deploy → Deploy latest commit.

## Pruebas

`npm run test:e2e` arranca el servidor en memoria (puerto 3999) y prueba
portada, /health, estado/pago, registro con código, tiradas, lectura,
rituales, numerología, compra SPEI, panel del creador y barrido.
