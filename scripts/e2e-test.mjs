// Prueba E2E local de El Oráculo: arranca el servidor en memoria
// (sin DATABASE_URL, sin Brevo: el código llega en devCode) y verifica
// portada, /health, pago, registro, tiradas, lectura, rituales,
// numerología, compra SPEI, panel del creador y barrido cron.
import { spawn } from "node:child_process";

const PORT = 3999;
const BASE = `http://127.0.0.1:${PORT}`;
let passed = 0, failed = 0;
function check(name, cond, extra = "") {
  if (cond) { passed++; console.log(`  ✓ ${name}`); }
  else { failed++; console.log(`  ✗ ${name} ${extra}`); }
}
async function req(path, opts = {}, cookie = "") {
  const r = await fetch(BASE + path, {
    headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}) },
    ...opts,
  });
  const text = await r.text();
  let data; try { data = JSON.parse(text); } catch { data = { raw: text }; }
  return { status: r.status, data, setCookie: r.headers.get("set-cookie") ?? "" };
}
const post = (path, body, cookie) =>
  req(path, { method: "POST", body: JSON.stringify(body) }, cookie);

const env = {
  ...process.env, PORT: String(PORT), NODE_ENV: "development",
  CLABE_CUENTA: "646180157000000000", CLABE_TITULAR: "Titular de Prueba",
  CRON_SECRET: "secreto-prueba",
};
delete env.DATABASE_URL; delete env.BREVO_API_KEY; delete env.BREVO_SENDER;
delete env.STRIPE_LINK_MEMBRESIA; delete env.STRIPE_LINK_LECTURA;
const server = spawn("node", ["server/index.js"], { env, stdio: ["ignore", "pipe", "pipe"] });
let log = "";
server.stdout.on("data", (d) => { log += d; });
server.stderr.on("data", (d) => { log += d; });

try {
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(BASE + "/health"); if (r.ok) break; } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  console.log("El Oráculo E2E:");

  const health = await req("/health");
  check("/health ok (memory)", health.data.ok === true && health.data.store === "memory");

  const home = await fetch(BASE + "/").then((r) => r.text());
  check("portada con título y membresía $99",
    home.includes("El Oráculo") && home.includes("$99") && home.includes("Copiar CLABE"));
  const img = await fetch(BASE + "/img.js").then((r) => r.text());
  check("imágenes data URI servidas", img.startsWith("window.IMG=") && img.length > 1000000);

  const state = await req("/api/state");
  check("estado: CLABE, titular, concepto oraculo, precios 99/49",
    state.data.payment.clabe === "646180157000000000" &&
    state.data.payment.titular === "Titular de Prueba" &&
    state.data.payment.concepto === "oraculo" &&
    state.data.payment.priceMember === 99 && state.data.payment.priceReading === 49 &&
    state.data.payment.monthlyQuestionLimit === 15 && state.data.payment.extraQuestions === 10);
  check("enlaces Stripe propios de El Oráculo",
    state.data.payment.stripeMembresia === "https://buy.stripe.com/5kQ8wO1ATg4zfYe7OPfQI00" &&
    state.data.payment.stripeLectura === "https://buy.stripe.com/cNidR82EX5pV3bs6KLfQI01");
  check("PIN sin crear al inicio", state.data.pinSet === false);

  const today = await req("/api/today");
  check("carta del día + luna + 12 horóscopos",
    Boolean(today.data.dailyCard?.name) && Boolean(today.data.moon?.name) &&
    today.data.horoscopes.length === 12);

  check("horóscopos día/semana/mes: 12 signos con amor, dinero y energía",
    ["dia", "semana", "mes"].every((p) =>
      today.data.horoscopePeriods?.[p]?.horoscopes?.length === 12 &&
      today.data.horoscopePeriods[p].horoscopes.every((h) => h.amor && h.dinero && h.energia)));
  const home2 = home;
  check("esfera mágica y pestañas de horóscopo en portada",
    home2.includes("esfera-magica") && home2.includes("verHoroscopo('semana')") && home2.includes("15 preguntas"));

  const ritualsAnon = await req("/api/rituals");
  check("rituales: 30, algunos gratis y otros con candado sin sesión",
    ritualsAnon.data.rituals.length >= 30 &&
    ritualsAnon.data.rituals.filter((r) => !r.locked).every((r) => r.video === true) &&
    ritualsAnon.data.rituals.filter((r) => r.locked).every((r) => r.video === null) &&
    ritualsAnon.data.rituals.some((r) => !r.locked && r.steps.length > 0) &&
    ritualsAnon.data.rituals.some((r) => r.locked && r.steps.length === 0));

  // Registro correo + código + prueba 24 h
  const rc = await post("/api/auth/request-code", { email: "prueba@ejemplo.com" });
  check("código de registro generado (devCode local)", Boolean(rc.data.devCode));
  const vc = await post("/api/auth/verify-code", {
    email: "prueba@ejemplo.com", code: rc.data.devCode,
    name: "Prueba", birthDate: "1990-08-15",
  });
  check("registro ok, signo leo, prueba 24h activa, cookie HttpOnly",
    vc.data.profile?.sign === "leo" && vc.data.profile?.isMember === true &&
    Boolean(vc.data.profile?.trialUntil) && vc.setCookie.includes("HttpOnly"));
  const cookie = vc.setCookie.split(";")[0];

  const me = await req("/api/me", {}, cookie);
  check("sesión por cookie reconocida", me.data.profile?.email === "prueba@ejemplo.com");

  const tres = await post("/api/spread", { type: "tres" }, cookie);
  check("tirada de 3 cartas", tres.data.reading?.cards.length === 3);
  const celta = await post("/api/spread", { type: "celta" }, cookie);
  check("Cruz Celta 10 cartas", celta.data.reading?.cards.length === 10);

  const lect = await post("/api/personal-reading",
    { question: "¿Qué viene para mi trabajo?" }, cookie);
  check("lectura personal incluida lista", lect.data.status === "lista");
  const lect2 = await post("/api/personal-reading",
    { question: "¿Y en el amor?" }, cookie);
  check("segunda lectura incluida: ya usada", lect2.data.status === "ya_usada");

  const num = await req("/api/numerology", {}, cookie);
  check("numerología calculada", num.data.locked === false && num.data.numero >= 1);

  // Compra membresía por SPEI (pendiente) y tarjeta sin configurar
  const compra = await post("/api/checkout", { kind: "membresia", method: "spei" }, cookie);
  check("checkout SPEI: folio, CLABE, concepto oraculo, $99",
    compra.status === 201 && compra.data.clabe === "646180157000000000" &&
    compra.data.concepto === "oraculo" && compra.data.amount === 99);
  const extra = await post("/api/checkout", { kind: "lectura", method: "spei" }, cookie);
  check("checkout 10 preguntas extra $49 sin pregunta previa",
    extra.status === 201 && extra.data.amount === 49 && extra.data.note.includes("10 preguntas"));
  const tarjeta = await post("/api/checkout", { kind: "membresia", method: "stripe" }, cookie);
  check("tarjeta con enlace Stripe propio", tarjeta.status === 201 && tarjeta.data.stripeLink.includes("buy.stripe.com"));
  const estadoPago = await req(`/api/payments/${compra.data.folio}/status`, {}, cookie);
  check("estado del pago pendiente", estadoPago.data.status === "pending");

  // Panel del creador: PIN con código de fundador
  const malPin = await post("/api/creator/set-pin",
    { setupCode: "FUNDADOR-XXXXXX", pin: "1234", email: "fundador@ejemplo.com" });
  check("código de fundador incorrecto rechazado", malPin.status === 403);
  const setupCode = process.env.E2E_FOUNDER_CODE;
  if (setupCode) {
    const setPin = await post("/api/creator/set-pin",
      { setupCode, pin: "1234", email: "fundador@ejemplo.com" });
    check("PIN creado y fundador gratis de por vida",
      setPin.data.ok === true && setPin.data.profile?.isFounder === true);
    const data = await post("/api/creator/data", { pin: "1234" });
    check("panel: usuarios y pago pendiente visible",
      data.data.totalUsers >= 2 && data.data.pending.length === 2);
    const decide = await post("/api/creator/decide-payment",
      { pin: "1234", paymentId: data.data.pending[0].id, approve: true });
    check("confirmar pago a mano", decide.data.ok === true);
    const estado2 = await req(`/api/payments/${compra.data.folio}/status`, {}, cookie);
    check("membresía activada tras confirmar",
      estado2.data.status === "confirmed" && Boolean(estado2.data.profile?.memberUntil));
  } else {
    console.log("  (sin E2E_FOUNDER_CODE: se omiten pruebas del panel)");
  }

  const sweepMal = await post("/api/cron/sweep", { secret: "malo" });
  check("barrido cron sin secreto rechazado", sweepMal.status === 403);
  const sweep = await post("/api/cron/sweep", { secret: "secreto-prueba" });
  check("barrido cron ok (sin Gmail: 0 avisos)",
    sweep.data.ok === true && sweep.data.noticesFound === 0);

  const mine = await req("/api/my-stuff", {}, cookie);
  check("historial: lecturas y pagos guardados",
    mine.data.readings.length >= 3 && mine.data.payments.length >= 1);
} finally {
  server.kill();
}
console.log(`\nResultado: ${passed} pasaron, ${failed} fallaron`);
if (failed) { console.log(log.slice(-2000)); process.exit(1); }
