// El Oráculo — servidor Express (versión pública para Render + Neon).
// Carta diaria, tirada de 3 cartas, Cruz Celta, biblioteca de rituales,
// numerología y horóscopo (contenido completo del espacio original).
// Membresía $99 MXN/mes con 15 preguntas; extra $49 suma 10 preguntas
// más dentro del mismo mes: tarjeta con enlaces Stripe
// por entorno (STRIPE_LINK_MEMBRESIA / STRIPE_LINK_LECTURA) y transferencia
// CLABE visible en la misma pantalla, concepto «oraculo», detección SPEI
// leyendo Gmail. Registro correo + código de 6 dígitos (Brevo), cookie de
// sesión HttpOnly 90 días, prueba gratuita 24 horas. Fundador: acceso
// total gratis de por vida, PIN creado con su código de fundador y
// recordado en su aparato; panel del creador privado solo con ese PIN.
import express from "express";
import { createHash, createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createStore } from "./store.js";
import { pollSpeiNotices } from "./gmail.js";
import {
  DECK, HOROSCOPE_TEXTS, LUCKY_COLORS, NUMEROS, RITUALS, SIGNS, SUIT_LABEL,
  lifePathNumber, moonPhase, pickFrom, seedHash,
} from "./content.js";

const WHATSAPP = "9981838125";
const PRICE_MEMBER = 99;
const PRICE_READING = 49;
const MONTHLY_QUESTION_LIMIT = 15;
const EXTRA_QUESTIONS = 10;
const CONCEPTO = "oraculo";
const SESSION_DAYS = 3650; // sesión permanente: no volver a pedir inicio
const FOUNDER_SESSION_DAYS = 3650;
const LOGIN_CODE_MINUTES = 30;
const LOGIN_CODE_MAX_ATTEMPTS = 5;

const app = express();
const store = createStore();
app.set("trust proxy", 1);

// ---------- Utilidades ----------
const wrap = (fn) => (req, res, next) => { fn(req, res).catch(next); };
function bad(res, status, message) {
  res.status(status).json({ ok: false, error: message });
}
const isValidEmail = (e) => typeof e === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());
const normEmail = (e) => e.trim().toLowerCase();
const daysFromNow = (d) => new Date(Date.now() + d * 86400000).toISOString();

function hashSecret(secret) {
  const salt = randomBytes(16).toString("hex");
  return `scrypt:${salt}:${scryptSync(secret, salt, 64).toString("hex")}`;
}
function verifySecret(secret, stored) {
  if (!stored) return false;
  const parts = String(stored).split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const hash = scryptSync(secret, parts[1], 64);
  const expected = Buffer.from(parts[2], "hex");
  return hash.length === expected.length && timingSafeEqual(hash, expected);
}
const hashToken = (t) => createHash("sha256").update(t).digest("hex");
const newFolio = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `OR-${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${randomInt(1000, 10000)}`;
};

// ---------- Correo por Brevo ----------
const brevoKey = process.env.BREVO_API_KEY ?? "";
const brevoSender = process.env.BREVO_SENDER ?? process.env.BREVO_SENDER_EMAIL ?? "";
const mailConfigured = () => brevoKey.length > 0 && brevoSender.length > 0;
async function sendEmail(to, subject, html, text) {
  if (!mailConfigured()) {
    console.warn("[mail] Sin BREVO_API_KEY/BREVO_SENDER: correo no enviado.");
    return false;
  }
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": brevoKey },
      body: JSON.stringify({
        sender: { email: brevoSender, name: "El Oráculo" },
        to: [{ email: to }],
        subject, htmlContent: html, textContent: text,
      }),
    });
    if (!res.ok) {
      console.error(`[mail] Brevo ${res.status}: ${(await res.text()).slice(0, 200)}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[mail] Error enviando correo:", err.message);
    return false;
  }
}
// Contactos en Brevo: persisten aunque el servidor se reinicie.
async function ensureBrevoAttributes() {
  if (!brevoKey) return;
  for (const name of ["USERNAME", "PASS_HASH", "Q_MONTH", "Q_COUNT", "Q_BONUS_MONTH", "Q_BONUS_COUNT", "Q_BONUS_PAYMENTS"]) {
    try {
      await fetch("https://api.brevo.com/v3/contacts/attributes/normal/" + name, {
        method: "POST",
        headers: { "Content-Type": "application/json", "api-key": brevoKey },
        body: JSON.stringify({ type: "text" }),
      });
    } catch {}
  }
}
ensureBrevoAttributes();
async function saveBrevoContact(email, name) {
  if (!brevoKey) return;
  try {
    await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": brevoKey },
      body: JSON.stringify({ email, attributes: { FIRSTNAME: name || "" }, updateEnabled: true }),
    });
  } catch {}
}
async function brevoContacts() {
  if (!brevoKey) return [];
  const out = [];
  for (let offset = 0; offset < 1000; offset += 100) {
    const r = await fetch(`https://api.brevo.com/v3/contacts?limit=100&offset=${offset}`, {
      headers: { "api-key": brevoKey },
    });
    if (!r.ok) break;
    const d = await r.json();
    const rows = d.contacts || [];
    out.push(...rows.map((c) => c.email).filter(Boolean));
    if (rows.length < 100) break;
  }
  return [...new Set(out)];
}
const sendLoginCodeEmail = (to, code) => sendEmail(
  to,
  `Tu código de acceso — El Oráculo (${code})`,
  `<p>Hola,</p><p>Tu código para entrar a El Oráculo es:</p><p style="font-size:28px;font-weight:bold;letter-spacing:4px">${code}</p><p>Vence en 30 minutos. Si no lo pediste, ignora este correo.</p>`,
  `Hola,\n\nTu código para entrar a El Oráculo es: ${code}\n\nVence en 30 minutos. Si no lo pediste, ignora este correo.`,
);
const sendAccessEmail = (to, what) => {
  const base = process.env.PUBLIC_BASE_URL ?? "https://el-oraculo.onrender.com";
  return sendEmail(
    to,
    "Tu acceso quedó activo — El Oráculo",
    `<p>Hola,</p><p>Tu pago de <strong>${what}</strong> quedó confirmado y tu acceso a El Oráculo ya está activo.</p><p>Entra en <a href="${base}">${base}</a> con tu correo: te llega un código de 6 dígitos y tu sesión queda guardada en tu teléfono.</p>`,
    `Hola,\n\nTu pago de ${what} quedó confirmado y tu acceso a El Oráculo ya está activo.\n\nEntra en ${base} con tu correo.`,
  );
};

// ---------- Fechas y contenido diario ----------
function cancunToday() {
  const now = new Date();
  const key = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Cancun", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
  const label = new Intl.DateTimeFormat("es-MX", {
    timeZone: "America/Cancun", weekday: "long", day: "numeric", month: "long", year: "numeric",
  }).format(now);
  return { key, label };
}
const monthKey = () => cancunToday().key.slice(0, 7);

function signFromBirthDate(birthDate) {
  const parts = String(birthDate).split("-").map(Number);
  const m = parts[1] ?? 0; const d = parts[2] ?? 0;
  if (!m || !d) return null;
  const table = [
    [1, 19, "capricornio"], [2, 18, "acuario"], [3, 20, "piscis"], [4, 19, "aries"],
    [5, 20, "tauro"], [6, 20, "geminis"], [7, 22, "cancer"], [8, 22, "leo"],
    [9, 22, "virgo"], [10, 22, "libra"], [11, 21, "escorpio"], [12, 21, "sagitario"],
    [12, 31, "capricornio"],
  ];
  for (const [tm, td, sign] of table) {
    if (m < tm || (m === tm && d <= td)) return sign;
  }
  return "capricornio";
}

function cardOut(card, reversed) {
  return {
    id: card.id, name: card.name, arcana: card.arcana,
    suitLabel: SUIT_LABEL[card.arcana] ?? card.arcana, rank: card.rank,
    glyph: card.glyph, reversed,
    meaning: reversed ? card.reversed : card.upright, advice: card.advice,
  };
}
const POSITIONS_3 = ["Pasado", "Presente", "Futuro"];
const POSITIONS_CELTA = [
  "La situación", "Lo que cruza", "Lo que piensas", "La raíz",
  "El pasado cercano", "Lo que viene", "Tu actitud", "Tu entorno",
  "Tus esperanzas y miedos", "El resultado",
];
const SPREADS = {
  tres: POSITIONS_3,
  celta: POSITIONS_CELTA,
  amor: ["Tú", "La otra persona", "Lo que los une", "Lo que duele", "Hacia dónde va"],
  semana: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"],
  sino: ["La respuesta"],
  dinero: ["Tu momento", "Lo que bloquea", "La oportunidad", "El consejo", "El resultado"],
};
function drawCards(count, positions) {
  const pool = [...DECK];
  const drawn = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    const card = pool.splice(idx, 1)[0];
    drawn.push({ cardId: card.id, reversed: Math.random() < 0.3, position: positions[i] ?? `Carta ${i + 1}` });
  }
  return drawn;
}
const drawnOut = (drawn) => drawn.map((d) => {
  const card = DECK.find((c) => c.id === d.cardId) ?? DECK[0];
  return { position: d.position, ...cardOut(card, d.reversed) };
});
// Base de conocimiento propia, alimentada del estilo de los grandes:
// tarot simbólico/evolutivo (Jodorowsky, Pollack) y enseñanza de orishas
// (tradición lukumi difundida por maestros como David Alá Aggayú).
// El Oráculo interpreta con su propio algoritmo; no copia textos de nadie.
const ORISHA_POR_PALO = {
  mayor: { nombre: "Obatalá", consejo: "pide claridad y cabeza fría antes de decidir; viste de blanco y respira" },
  bastos: { nombre: "Changó", consejo: "tu fuego manda: actúa con valentía, pero cuida tus palabras" },
  copas: { nombre: "Yemayá", consejo: "cuida tu corazón y tu casa; el agua calma lo que duele" },
  espadas: { nombre: "Oyá", consejo: "viene un cambio de viento: suelta lo viejo sin pelear" },
  oros: { nombre: "Ochún", consejo: "la dulzura abre puertas: agradece y comparte un poco de miel" },
};
const orishaDe = (card) => ORISHA_POR_PALO[card.arcana] ?? ORISHA_POR_PALO.mayor;
function composePersonalReading(question, drawn) {
  const q = question.trim();
  const nombre = (q.match(/Sobre ([A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2,})/) || q.match(/\b([A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2,})\b/) || [])[1];
  const quien = nombre && !/^(Qué|Que|Cómo|Como|Cuándo|Cuando|Dónde|Donde|Por|Porque|Porqué|Sobre|Tendré|Le|Me)$/.test(nombre) ? nombre : null;
  const silencio = /dejó de hablar|dejo de hablar|no me habla|no contesta|no responde|me bloqueó|me bloqueo|se alejó|se alejo|desapareció|desaparecio/i.test(q);
  const esAmor = silencio || /ama|amor|quiere|extraña|pareja|novia|novio|esposa|esposo|piensa en mí|busca/i.test(q);
  const esDinero = /dinero|trabajo|negocio|deuda|pagar|vender|empleo|cliente/i.test(q);
  const fecha = q.match(/(\d{1,2})\s*(?:\/|de)\s*(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|\d{1,2})/i);
  const cartas = drawn.map((d) => ({ d, card: DECK.find((c) => c.id === d.cardId) ?? DECK[0] }));
  const derechas = cartas.filter(({ d }) => !d.reversed).length;
  const parts = [];
  // Respuesta directa primero, a lo que preguntó
  if (silencio && quien) {
    const motivo = cartas[1].d.reversed
      ? `${quien} se cerró porque algo le dolió o le dio miedo, y en vez de hablarlo prefirió callar`
      : `${quien} se alejó para pensar: no es que no sienta, es que trae la cabeza y el corazón revueltos`;
    parts.push(`Ven, siéntate conmigo. Te respondo directo: ${motivo}. ${derechas >= 2 ? "Y ojo, las cartas dicen que ese silencio no es para siempre: hay vuelta si no la presionas." : "Las cartas piden que no la persigas ahorita; si insistes, se cierra más."}`);
  } else if (esAmor && quien) {
    parts.push(derechas >= 2
      ? `Te respondo directo: sí, ${quien} siente algo real por ti, aunque no siempre lo demuestre como tú esperas.`
      : `Te respondo directo: ${quien} hoy está cerrada o confundida; el sentimiento no está claro de su lado.`);
  } else if (esDinero) {
    parts.push(derechas >= 2
      ? "Te respondo directo: el dinero se mueve a tu favor si actúas esta semana, no si esperas."
      : "Te respondo directo: ahorita hay un bloqueo de dinero; primero ordena lo que debes y luego empuja.");
  }
  if (fecha && quien) parts.push(`Tomé en cuenta su fecha, ${fecha[0]}: su energía es de las que sienten profundo pero se guardan lo que les pasa.`);
  const intro = esAmor && quien
    ? [`Lo que ${quien} trae por dentro`, `Lo que pasó entre ustedes`, `Lo que viene si le das su espacio`]
    : esDinero
      ? ["Tu momento de dinero", "Lo que bloquea", "La oportunidad"]
      : drawn.map((d) => d.position);
  if (true) {
    const nombres = cartas.map(({d,card}) => card.name + (d.reversed ? " al revés" : "")).join(", ");
    const lectura = cartas.map(({d,card}) => (d.reversed ? card.reversed : card.upright).replace(/\.$/,"")).join("; ");
    parts.push(`Salieron ${nombres}. En una sola explicación: ${lectura.charAt(0).toLowerCase() + lectura.slice(1)}. Todo junto dice que ${derechas >= 2 ? "la energía está a tu favor, pero pide que actúes con calma y sin presionar" : "hay un bloqueo que primero debe acomodarse antes de que esto avance"}.`);
  }
  cartas.forEach(({ d, card }, i) => { return;
    const m = d.reversed ? card.reversed : card.upright;
    const aplicado = m.charAt(0).toLowerCase() + m.slice(1);
    let frase;
    if (silencio && quien) {
      frase = [
        `Antes del silencio había esto: ${aplicado} Por eso duele, porque no venían mal.`,
        `El silencio viene de aquí: ${aplicado} Eso es lo que ${quien} no te ha dicho con palabras.`,
        `Y esto se abre después: ${aplicado} Ahí está la puerta, si la tocas con calma y sin reclamo.`,
      ][i] ?? aplicado;
    } else if (esAmor && quien) {
      frase = [
        `Esto es lo que ${quien} siente: ${aplicado}`,
        `Entre ustedes se mueve esto: ${aplicado}`,
        `Hacia dónde va: ${aplicado}`,
      ][i] ?? aplicado;
    } else frase = aplicado.charAt(0).toUpperCase() + aplicado.slice(1);
    parts.push(`${intro[i] ?? d.position} — ${card.name}${d.reversed ? " (al revés)" : ""}: ${frase}`);
  });
  const last = cartas[cartas.length - 1].card;
  const orisha = orishaDe(last);
  parts.push(`Consejo de los orishas — ${orisha.nombre} te acompaña: ${orisha.consejo}.`);
  const copasN = cartas.filter(({card}) => card.arcana === "copas").length;
  const espadasN = cartas.filter(({card}) => card.arcana === "espadas").length;
  if (quien) {
    parts.push(`Lo concreto: ${copasN ? quien + " sí trae sentimiento (salió palo de Copas, el del corazón)" : quien + " ahorita piensa más con la cabeza que con el corazón"}${espadasN ? ", pero hay palabras o una discusión que todavía le pesa" : ""}. ${derechas >= 2 ? "La señal que vas a ver: un mensaje, una reacción o que busca un pretexto para acercarse en los próximos días." : "La señal de alerta: si tú empujas, ella se aleja más; el movimiento tiene que venir de ella."}`);
  }
  parts.push(derechas >= 2
    ? "Tiempo que marcan las cartas: esto se mueve pronto, en días, no en meses, si haces tu parte."
    : "Tiempo que marcan las cartas: dale de una a dos semanas de espacio antes de mover ficha.");
  parts.push(silencio && quien
    ? `Mi consejo de lectora, de corazón: no estás solo en esto.  no le mandes mensaje hoy. Déjala unos días, y cuando escribas, que sea corto, bonito y sin preguntarle por qué se fue. ${last.advice}`
    : `Mi consejo de lectora, de corazón: no estás solo en esto.  ${last.advice} Da el primer paso esta misma semana.`);
  return parts.join("\n\n");
}
async function createPersonalReading(accountId, question) {
  const drawn = drawCards(3, POSITIONS_3);
  const row = await store.createReading({
    accountId, type: "personalizada", question,
    cardsJson: JSON.stringify(drawn), text: (() => {
      const esPorque = /por qué|porque|porqué|cómo|cuándo|qué debo|que debo/i.test(question);
      const derechas = drawn.filter((d) => !d.reversed).length;
      const v = derechas >= 2 ? "La respuesta es SÍ" + (derechas === 3 ? ", con fuerza." : ", aunque con un cuidado.") : "La respuesta es NO por ahora" + (derechas === 0 ? ": las cartas salieron al revés." : ": hay algo bloqueado primero.");
      return (esPorque ? "" : v + "\n\n") + composePersonalReading(question, drawn);
    })(),
  });
  return row.id;
}

// ---------- Membresía ----------
const isMember = (a) => Boolean(a) && (
  a.freeForever ||
  (a.memberUntil && new Date(a.memberUntil).getTime() > Date.now()) ||
  (a.trialUntil && new Date(a.trialUntil).getTime() > Date.now())
);
function profileOf(a) {
  const member = isMember(a);
  return {
    email: a.email, name: a.name, birthDate: a.birthDate, sign: a.sign,
    isFounder: a.freeForever, isMember: member,
    memberUntil: a.memberUntil, trialUntil: a.trialUntil,
    includedReadingAvailable: member && a.includedReadingMonth !== monthKey(),
  };
}

// ---------- Sesión (cookie HttpOnly 90 días; fundador ~10 años) ----------
const SESSION_COOKIE = "oraculo_token";
function requestToken(req) {
  const header = String(req.headers.authorization ?? "");
  if (header.startsWith("Bearer ") && header.slice(7)) return header.slice(7);
  for (const part of String(req.headers.cookie ?? "").split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === SESSION_COOKIE && rest.length) {
      try { return decodeURIComponent(rest.join("=")); } catch { return rest.join("="); }
    }
  }
  return "";
}
function setSessionCookie(req, res, token, days) {
  const https = req.secure || String(req.headers["x-forwarded-proto"] ?? "").includes("https");
  res.setHeader("Set-Cookie",
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${days * 86400}; HttpOnly; SameSite=Lax${https ? "; Secure" : ""}`);
}
const sessionSecret = () => process.env.SESSION_SECRET || process.env.BREVO_API_KEY || "oraculo-local";
function signToken(account) {
  const payload = Buffer.from(JSON.stringify({
    email: account.email, name: account.name || "", birthDate: account.birthDate || null,
    exp: Date.now() + SESSION_DAYS * 86400000,
  })).toString("base64url");
  const sig = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  return payload + "." + sig;
}
function verifyToken(token) {
  const [payload, sig] = String(token).split(".");
  if (!payload || !sig) return null;
  const expected = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (!data.email || data.exp < Date.now()) return null;
    return data;
  } catch { return null; }
}
async function startSession(req, res, account) {
  const token = signToken(account);
  setSessionCookie(req, res, token, SESSION_DAYS);
  return token;
}
async function currentAccount(req, res) {
  const token = requestToken(req);
  if (!token) return null;
  const data = verifyToken(token);
  if (data) {
    // Sesión permanente firmada: sobrevive reinicios, no se pide entrar otra vez.
    let account = await store.getOrCreateAccount(normEmail(data.email));
    const patch = {};
    if (data.name && !account.name) patch.name = data.name;
    if (data.birthDate && !account.birthDate) patch.birthDate = data.birthDate;
    if (Object.keys(patch).length) account = await store.updateAccount(account.id, patch);
    setSessionCookie(req, res, signToken(account), SESSION_DAYS);
    return account;
  }
  const account = await store.getAccountBySessionHash(hashToken(token));
  if (!account || (account.sessionExpiresAt && new Date(account.sessionExpiresAt).getTime() < Date.now())) return null;
  return account;
}
async function requireAccount(req, res) {
  const account = await currentAccount(req, res);
  if (!account) bad(res, 401, "Inicia sesión para continuar.");
  return account;
}

// ---------- Ajustes / pago ----------

// Conteo mensual y bono extra en Brevo: persisten entre reinicios y el
// folio acreditado evita sumar dos veces el mismo pago al recargar/reintentar.
async function saveBrevoAttributes(email, attributes) {
  if (!brevoKey) return false;
  try {
    const r = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": brevoKey },
      body: JSON.stringify({ email, updateEnabled: true, attributes }),
    });
    return r.ok;
  } catch { return false; }
}
async function questionUsage(email) {
  const month = monthKey();
  const c = await brevoContactFull(email);
  const a = c?.attributes ?? {};
  const count = a.Q_MONTH === month ? Math.max(0, Number(a.Q_COUNT ?? 0) || 0) : 0;
  const bonus = a.Q_BONUS_MONTH === month ? Math.max(0, Number(a.Q_BONUS_COUNT ?? 0) || 0) : 0;
  const credited = String(a.Q_BONUS_PAYMENTS ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  return { month, count, bonus, credited, limit: MONTHLY_QUESTION_LIMIT + bonus };
}
async function creditExtraQuestions(payment) {
  const usage = await questionUsage(payment.email);
  if (usage.credited.includes(payment.folio)) return true; // ya acreditado: no duplicar
  const credited = [...usage.credited, payment.folio].slice(-50);
  return saveBrevoAttributes(payment.email, {
    Q_BONUS_MONTH: usage.month,
    Q_BONUS_COUNT: usage.bonus + EXTRA_QUESTIONS,
    Q_BONUS_PAYMENTS: credited.join(","),
  });
}

async function loadSettings() {
  const map = await store.getAllSettings();
  return {
    clabe: (map.get("clabe") ?? "") || (process.env.CLABE_CUENTA ?? process.env.PAYMENT_CLABE ?? ""),
    titular: (map.get("titular") ?? "") || (process.env.CLABE_TITULAR ?? ""),
    whatsapp: map.get("whatsapp") ?? WHATSAPP,
    // Cuenta Stripe propia de El Oráculo (2026-12-27): estos enlaces
    // mandan sobre ajustes guardados/entorno para no revivir la cuenta vieja.
    stripeMembresia: "https://buy.stripe.com/5kQ8wO1ATg4zfYe7OPfQI00",
    stripeLectura: "https://buy.stripe.com/cNidR82EX5pV3bs6KLfQI01",
    pinSet: Boolean(map.get("pin_hash")),
    pinHash: map.get("pin_hash") ?? "",
  };
}
function paymentInfo(s) {
  return {
    priceMember: PRICE_MEMBER, priceReading: PRICE_READING,
    monthlyQuestionLimit: MONTHLY_QUESTION_LIMIT, extraQuestions: EXTRA_QUESTIONS,
    concepto: CONCEPTO, clabe: s.clabe || null, titular: s.titular || null,
    whatsapp: s.whatsapp,
    stripeMembresia: s.stripeMembresia || null,
    stripeLectura: s.stripeLectura || null,
  };
}

/** Confirma un pago pendiente: membresía +30 días o bono de 10 preguntas. */
async function confirmPayment(paymentId, method) {
  const pending = await store.listPayments("pending");
  const payment = pending.find((p) => p.id === paymentId);
  if (!payment) return false;
  const account = payment.accountId
    ? await store.getAccountById(payment.accountId)
    : await store.getOrCreateAccount(payment.email);
  if (!account) return false;
  if (payment.kind === "membresia") {
    const base = account.memberUntil && new Date(account.memberUntil).getTime() > Date.now()
      ? new Date(account.memberUntil).getTime() : Date.now();
    await store.updateAccount(account.id, {
      memberUntil: new Date(base + 30 * 86400000).toISOString(),
    });
    await sendAccessEmail(payment.email, "Membresía de El Oráculo ($99/mes)");
  } else {
    const credited = await creditExtraQuestions(payment);
    if (!credited) return false; // queda pendiente para reintentar, sin cobrar dos veces
    await sendAccessEmail(payment.email, "10 preguntas adicionales de El Oráculo ($49), válidas este mes");
  }
  await store.updatePayment(payment.id, { status: "confirmed", method });
  console.log(`[pagos] Confirmado: ${payment.email} ${payment.kind} $${payment.amount} (${method})`);
  return true;
}

app.get("/health", (_req, res) => res.json({ ok: true, store: store.kind }));

// Webhook Stripe opcional (si después se configura endpoint propio).
app.post("/api/webhooks/stripe", express.raw({ type: "application/json" }), wrap(async (req, res) => {
  const secret = process.env.STRIPE_WEBHOOK_SECRET ?? "";
  if (!secret) return bad(res, 503, "Webhook de Stripe no configurado.");
  // Verificación de firma sin SDK: HMAC SHA-256 de "t.payload".
  const sigHeader = String(req.headers["stripe-signature"] ?? "");
  const parts = Object.fromEntries(sigHeader.split(",").map((kv) => kv.split("=")));
  const { createHmac } = await import("node:crypto");
  const expected = createHmac("sha256", secret)
    .update(`${parts.t}.${req.body.toString("utf8")}`).digest("hex");
  if (!parts.v1 || parts.v1.length !== expected.length ||
      !timingSafeEqual(Buffer.from(parts.v1), Buffer.from(expected))) {
    return bad(res, 400, "Firma de Stripe inválida.");
  }
  const event = JSON.parse(req.body.toString("utf8"));
  if (event.type === "checkout.session.completed" || event.type === "payment_intent.succeeded") {
    const obj = event.data?.object ?? {};
    const cents = obj.amount_total ?? obj.amount ?? 0;
    const email = normEmail(obj.customer_email ?? obj.customer_details?.email ?? "");
    const amountMxn = Math.round(cents / 100);
    if (isValidEmail(email) && amountMxn > 0) {
      const pending = (await store.listPayments("pending"))
        .filter((p) => p.email === email && p.amount === amountMxn);
      if (pending.length === 1) await confirmPayment(pending[0].id, "stripe");
    }
  }
  res.json({ ok: true });
}));

app.use(express.json({ limit: "1mb" }));
// ---------- Voz humana de la lectora (Edge TTS neuronal, gratis) ----------
// Voz femenina cálida es-MX-DaliaNeural sintetizada en el servidor; la
// página reproduce el MP3 y solo cae a la voz del navegador si esto falla.
const VOZ_NEURONAL = "es-MX-DaliaNeural";
const vozCache = new Map(); // hash -> Buffer MP3
let vozCacheBytes = 0;
const vozLimite = new Map(); // ip -> [timestamps]
function escaparXml(x){return x.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");}
async function sintetizarVoz(texto){
  const clave = createHash("sha256").update(VOZ_NEURONAL+"|"+texto).digest("hex");
  if(vozCache.has(clave)) return vozCache.get(clave);
  const { MsEdgeTTS, OUTPUT_FORMAT } = await import("msedge-tts");
  const tts = new MsEdgeTTS();
  await tts.setMetadata(VOZ_NEURONAL, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(escaparXml(texto), { rate: "-4%" });
  const partes = [];
  await Promise.race([
    (async()=>{ for await (const p of audioStream) partes.push(p); })(),
    new Promise((_,rej)=>setTimeout(()=>rej(new Error("voz timeout")),20000)),
  ]);
  const audio = Buffer.concat(partes);
  if(audio.length < 1000) throw new Error("voz vacía");
  vozCache.set(clave, audio); vozCacheBytes += audio.length;
  while(vozCache.size > 200 || vozCacheBytes > 30*1024*1024){
    const k = vozCache.keys().next().value;
    vozCacheBytes -= vozCache.get(k).length; vozCache.delete(k);
  }
  return audio;
}
async function responderVoz(req,res,textoCrudo){
  const texto = String(textoCrudo ?? "").replace(/\s+/g," ").trim().slice(0,600);
  if(!texto) return bad(res,400,"Falta el texto.");
  const ip = req.ip || "x"; const ahora = Date.now();
  const marcas = (vozLimite.get(ip)||[]).filter(x=>ahora-x<60000);
  if(marcas.length >= 90) return bad(res,429,"Demasiadas voces, espera un momento.");
  marcas.push(ahora); vozLimite.set(ip,marcas);
  try{
    const audio = await sintetizarVoz(texto);
    res.set({"Content-Type":"audio/mpeg","Cache-Control":"public, max-age=86400","X-Voz":VOZ_NEURONAL});
    res.send(audio);
  }catch(e){ console.error("[voz]",e.message); return bad(res,502,"Voz no disponible."); }
}
app.post("/api/voz", wrap(async (req,res)=>responderVoz(req,res,req.body?.texto)));
app.get("/api/voz", wrap(async (req,res)=>responderVoz(req,res,String(req.query.texto??"").slice(0,200))));


// ---------- Estado público y contenido del día ----------
app.get("/api/state", wrap(async (req, res) => {
  const s = await loadSettings();
  const account = await currentAccount(req, res);
  res.json({
    ok: true, app: "El Oráculo", pinSet: s.pinSet,
    payment: paymentInfo(s),
    profile: account ? profileOf(account) : null,
  });
}));

app.get("/api/deck", wrap(async (_req, res) => {
  res.json({ ok: true, cards: DECK.map((c) => cardOut(c, false)) });
}));

app.get("/api/today", wrap(async (_req, res) => {
  const { key, label } = cancunToday();
  const card = pickFrom(DECK, seedHash(`carta:${key}`));
  const reversed = seedHash(`carta-rev:${key}`) % 3 === 0;
  const moon = moonPhase(new Date());
  const ritual = RITUALS.find((r) => r.moonId === moon.phase.id) ?? null;
  const fechaCancun = new Date(`${key}T12:00:00Z`);
  const diaSemana = (fechaCancun.getUTCDay() + 6) % 7; // lunes = 0
  const lunes = new Date(fechaCancun); lunes.setUTCDate(fechaCancun.getUTCDate() - diaSemana);
  const semanaKey = lunes.toISOString().slice(0, 10);
  const mesKey = key.slice(0, 7);
  const AMOR = [
    "una palabra dulce abre la puerta que esperabas", "no persigas: deja que te busquen y observa",
    "un gesto sencillo vale más que mil promesas", "habla claro hoy y se acaba un malentendido",
    "alguien piensa en ti más de lo que demuestra", "cuida tu corazón: no todo el que vuelve merece entrar",
    "el cariño se nota en hechos, fíjate en eso", "una plática tranquila acomoda lo que dolía",
  ];
  const DINERO = [
    "cuida un gasto chico que se repite y ciérrale la llave", "un pendiente de pago se acomoda si lo enfrentas temprano",
    "no prestes lo que no te sobra", "una oportunidad llega por una conversación, escucha completo",
    "ordena una cuenta y se te aclara la cabeza", "lo seguro vale doble: nada de apuestas con tu dinero",
    "tu trabajo se nota; pide lo justo sin miedo", "antes de comprar, espera un día y decide con calma",
  ];
  const ENERGIA = [
    "tu energía sube si duermes a tu hora", "respira antes de responder y todo sale mejor",
    "tu intuición está fina: hazle caso", "suelta una preocupación antes de dormir",
    "un rato de sol y agua te recarga", "no cargues pendientes ajenos hoy",
    "tu cuerpo pide ritmo, no prisa", "cierra el día agradeciendo algo concreto",
  ];
  const horoscopoPeriodo = (periodo, periodoKey) => SIGNS.map((sign) => {
    const pick = (arr, campo) => arr[seedHash(`horo:${periodo}:${periodoKey}:${sign.id}:${campo}`) % arr.length];
    const amor = pick(AMOR, "amor"), dinero = pick(DINERO, "dinero"), energia = pick(ENERGIA, "energia");
    const seed = seedHash(`suerte:${periodo}:${periodoKey}:${sign.id}`);
    const cuando = periodo === "dia" ? "Hoy" : periodo === "semana" ? "Esta semana" : "Este mes";
    return {
      signId: sign.id, name: sign.name, glyph: sign.glyph, dates: sign.dates,
      element: sign.element, amor, dinero, energia,
      text: `${cuando}, ${sign.name}: en el amor, ${amor}. En el dinero, ${dinero}. Tu energía: ${energia}.`,
      luckyNumber: (seed % 99) + 1, luckyColor: pickFrom(LUCKY_COLORS, seed),
    };
  });
  const horoscopes = horoscopoPeriodo("dia", key);
  const horoscopePeriods = {
    dia: { label: "Horóscopo de hoy", key, horoscopes },
    semana: { label: "Horóscopo de la semana", key: semanaKey, horoscopes: horoscopoPeriodo("semana", semanaKey) },
    mes: { label: "Horóscopo del mes", key: mesKey, horoscopes: horoscopoPeriodo("mes", mesKey) },
  };
  res.json({
    ok: true, dateKey: key, dateLabel: label,
    dailyCard: cardOut(card, reversed),
    moon: {
      id: moon.phase.id, name: moon.phase.name, glyph: moon.phase.glyph,
      intention: moon.phase.intention, text: moon.phase.text,
      illumination: moon.illumination, ritualId: ritual?.id ?? null,
    },
    horoscopes, horoscopePeriods,
  });
}));

// ---------- Registro correo + código, prueba 24 h ----------
app.post("/api/auth/request-code", wrap(async (req, res) => {
  const emailRaw = req.body?.email;
  if (!isValidEmail(emailRaw)) return bad(res, 400, "Escribe un correo válido.");
  const email = normEmail(emailRaw);
  const code = String(randomInt(100000, 1000000));
  await store.createLoginCode(email, hashSecret(code),
    new Date(Date.now() + LOGIN_CODE_MINUTES * 60000).toISOString());
  const sent = await sendLoginCodeEmail(email, code);
  const devCode = !sent && process.env.NODE_ENV !== "production" ? code : undefined;
  res.json({
    ok: true, sent,
    message: sent
      ? "Te enviamos un código de 6 dígitos a tu correo."
      : "Código generado. Si no llega el correo, revisa spam o inténtalo de nuevo.",
    ...(devCode ? { devCode } : {}),
  });
}));

app.post("/api/auth/verify-code", wrap(async (req, res) => {
  const { email: emailRaw, code, name, birthDate } = req.body ?? {};
  if (!isValidEmail(emailRaw) || typeof code !== "string") {
    return bad(res, 400, "Falta el correo o el código.");
  }
  const email = normEmail(emailRaw);
  const row = await store.latestLoginCode(email);
  if (!row || row.usedAt) return bad(res, 400, "Pide un código nuevo.");
  if (new Date(row.expiresAt).getTime() < Date.now()) return bad(res, 400, "El código venció. Pide uno nuevo.");
  if (row.attempts >= LOGIN_CODE_MAX_ATTEMPTS) return bad(res, 429, "Demasiados intentos. Pide un código nuevo.");
  if (!verifySecret(code.trim(), row.codeHash)) {
    await store.bumpLoginAttempts(row.id);
    return bad(res, 400, "Código incorrecto.");
  }
  await store.markLoginCodeUsed(row.id);
  let account = await store.getOrCreateAccount(email);
  const patch = {};
  if (typeof name === "string" && name.trim().length >= 2) patch.name = name.trim().slice(0, 120);
  if (typeof birthDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
    patch.birthDate = birthDate;
    patch.sign = signFromBirthDate(birthDate);
  }
  // Prueba gratuita de 24 horas la primera vez que entra.
  if (!account.trialUntil && !account.memberUntil && !account.freeForever) {
    patch.trialUntil = daysFromNow(1);
  }
  if (Object.keys(patch).length) account = await store.updateAccount(account.id, patch);
  const token = await startSession(req, res, account);
  saveBrevoContact(account.email, account.name);
  res.json({ ok: true, token, profile: profileOf(account) });
}));

app.post("/api/auth/logout", wrap(async (req, res) => {
  const token = requestToken(req);
  if (token) await store.deleteSession(hashToken(token));
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`);
  res.json({ ok: true });
}));

app.get("/api/me", wrap(async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;
  res.json({ ok: true, profile: profileOf(account) });
}));

app.post("/api/profile", wrap(async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;
  const { name, birthDate } = req.body ?? {};
  const patch = {};
  if (typeof name === "string" && name.trim().length >= 2) patch.name = name.trim().slice(0, 120);
  if (typeof birthDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
    patch.birthDate = birthDate;
    patch.sign = signFromBirthDate(birthDate);
  }
  if (!Object.keys(patch).length) return bad(res, 400, "Nada que actualizar.");
  const updated = await store.updateAccount(account.id, patch);
  res.json({ ok: true, profile: profileOf(updated) });
}));

// ---------- Usuario y contraseña (después de registrar el correo) ----------
// Se guardan en Brevo (usuario + contraseña cifrada), persisten entre reinicios.
async function brevoContactFull(email) {
  if (!brevoKey) return null;
  try {
    const r = await fetch("https://api.brevo.com/v3/contacts/" + encodeURIComponent(email), {
      headers: { "api-key": brevoKey },
    });
    if (!r.ok) return null;
    return await r.json();
  } catch { return null; }
}
app.post("/api/auth/set-password", wrap(async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;
  const username = String(req.body?.username ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");
  if (!/^[a-z0-9._-]{3,30}$/.test(username)) return bad(res, 400, "Usuario: 3 a 30 letras, números, punto o guion.");
  if (password.length < 6) return bad(res, 400, "Contraseña de al menos 6 caracteres.");
  // Usuario único entre contactos
  const emails = await brevoContacts();
  for (const email of emails) {
    if (email === account.email) continue;
    const c = await brevoContactFull(email);
    if (String(c?.attributes?.USERNAME ?? "").toLowerCase() === username) {
      return bad(res, 400, "Ese usuario ya está ocupado, elige otro.");
    }
  }
  const r = await fetch("https://api.brevo.com/v3/contacts", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": brevoKey },
    body: JSON.stringify({ email: account.email, updateEnabled: true,
      attributes: { USERNAME: username, PASS_HASH: hashSecret(password) } }),
  });
  if (!r.ok) return bad(res, 500, "No se pudo guardar, intenta otra vez.");
  res.json({ ok: true, username });
}));
app.post("/api/auth/login-password", wrap(async (req, res) => {
  const username = String(req.body?.username ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");
  if (!username || !password) return bad(res, 400, "Escribe tu usuario y contraseña.");
  const emails = await brevoContacts();
  for (const email of emails) {
    const c = await brevoContactFull(email);
    if (String(c?.attributes?.USERNAME ?? "").toLowerCase() !== username) continue;
    if (!verifySecret(password, String(c.attributes.PASS_HASH ?? ""))) {
      return bad(res, 403, "Contraseña incorrecta.");
    }
    let account = await store.getOrCreateAccount(normEmail(email));
    const name = c.attributes.FIRSTNAME || account.name;
    if (name && !account.name) account = await store.updateAccount(account.id, { name });
    const token = await startSession(req, res, account);
    return res.json({ ok: true, token, profile: profileOf(account) });
  }
  return bad(res, 404, "Ese usuario no existe. Primero regístrate con tu correo.");
}));

// ---------- Lectura en vivo: preguntas abiertas ----------
// 1 pregunta gratis al público; con membresía, 15 al mes + bonos de 10.
const guestFreeUsed = new Set();
app.post("/api/live-question", wrap(async (req, res) => {
  const question = String(req.body?.question ?? "").trim();
  if (question.length < 5) return bad(res, 400, "Escribe tu pregunta completa.");
  const account = await currentAccount(req, res);
  let remaining = null;
  if (account && isMember(account)) {
    if (!account.freeForever) {
      const usage = await questionUsage(account.email);
      if (usage.count >= usage.limit) {
        return bad(res, 403, `Ya usaste tus ${usage.limit} preguntas de este mes. Por $49 MXN sumas 10 preguntas más dentro de este mismo mes.`);
      }
      const count = usage.count + 1;
      remaining = usage.limit - count;
      await saveBrevoAttributes(account.email, { Q_MONTH: usage.month, Q_COUNT: count });
    }
  } else {
    const guestId = String(req.body?.guestId ?? "").slice(0, 80);
    if (!guestId || guestFreeUsed.has(guestId)) {
      return bad(res, 403, "Tu pregunta gratis ya se usó. Con la membresía de $99/mes tienes 15 preguntas al mes.");
    }
    guestFreeUsed.add(guestId);
  }
  // Tirada distinta según lo que se pregunta
  let posiciones = POSITIONS_3;
  if (/ama|amor|quiere|extraña|pareja|novia|novio|esposa|esposo|ex\b/i.test(question))
    posiciones = ["Lo que siente por ti", "Lo que los une o los separa", "Hacia dónde va esto"];
  else if (/dinero|trabajo|negocio|deuda|pagar|vender|empleo|cliente/i.test(question))
    posiciones = ["Tu momento de dinero", "Lo que bloquea", "La oportunidad"];
  else if (/salud|enferm|dolor|operaci|cuerpo/i.test(question))
    posiciones = ["Cómo está tu energía", "Lo que debes cuidar", "El consejo de sanación"];
  else if (/viaje|mudanza|cambio|mover|salir/i.test(question))
    posiciones = ["De dónde vienes", "El camino", "A dónde llegas"];
  const unaCarta = Boolean(req.body?.unaCarta);
  const drawn = unaCarta ? drawCards(1, ["La respuesta"]) : drawCards(3, posiciones);
  // Respuesta directa a la duda según las cartas
  const derechas = drawn.filter((d) => !d.reversed).length;
  const copas = drawn.filter((d) => (DECK.find((c) => c.id === d.cardId)?.arcana) === "copas").length;
  let veredicto;
  if (derechas === 3) veredicto = "La respuesta de las cartas es SÍ, con fuerza: las tres salieron derechas.";
  else if (derechas === 2) veredicto = "La respuesta de las cartas es SÍ, aunque con un cuidado que debes atender.";
  else if (derechas === 1) veredicto = "La respuesta de las cartas es TODAVÍA NO: hay algo bloqueado que primero debe moverse.";
  else veredicto = "La respuesta de las cartas es NO por ahora: las tres salieron al revés, es momento de soltar y cuidarte.";
  if (/ama|amor|quiere|extraña|pareja|novia|novio|esposa|esposo/i.test(question) && copas > 0) {
    veredicto += " Y ojo: salió palo de Copas, el del corazón, así que hay sentimiento real en juego.";
  }
  const esPorque = /por qué|porque|porqué|cómo|cuándo|qué debo|que debo/i.test(question);
  let text;
  if (unaCarta) {
    const c0 = DECK.find((c) => c.id === drawn[0].cardId) ?? DECK[0];
    const si = !drawn[0].reversed;
    text = (si ? "SÍ. " : "NO, por ahora. ")
      + `Tu pregunta fue «${question}» y salió ${c0.name}${drawn[0].reversed ? " al revés" : ""}: ${drawn[0].reversed ? c0.reversed : c0.upright} `
      + (si ? "La carta está derecha, la energía fluye a tu favor: confía y actúa." : "La carta salió al revés, hay algo que primero debe acomodarse: espera, no fuerces.")
      + ` Consejo: ${c0.advice}`;
  } else {
    text = (esPorque ? "" : veredicto + "\n\n") + composePersonalReading(question, drawn);
  }
  res.json({ ok: true, cards: drawnOut(drawn), text, remaining });
}));

// ---------- Tiradas, lectura personal, rituales, numerología ----------
app.post("/api/spread", wrap(async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;
  const type = req.body?.type;
  if (!SPREADS[type]) return bad(res, 400, "Tirada no válida.");
  if (!isMember(account)) {
    return res.json({ ok: true, needsMembership: true, reading: null });
  }
  const positions = SPREADS[type];
  const drawn = drawCards(positions.length, positions);
  const row = await store.createReading({
    accountId: account.id, type, question: null,
    cardsJson: JSON.stringify(drawn), text: null,
  });
  res.json({
    ok: true, needsMembership: false,
    reading: { id: row.id, type, cards: drawnOut(drawn), createdAt: row.createdAt },
  });
}));

app.post("/api/personal-reading", wrap(async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;
  const question = typeof req.body?.question === "string" ? req.body.question.trim() : "";
  if (question.length < 5 || question.length > 300) {
    return bad(res, 400, "Escribe tu pregunta con un poco más de detalle.");
  }
  if (!isMember(account)) return res.json({ ok: true, status: "requiere_pago", readingId: null });
  if (!account.freeForever && account.includedReadingMonth === monthKey()) {
    return res.json({ ok: true, status: "ya_usada", readingId: null });
  }
  const readingId = await createPersonalReading(account.id, question);
  await store.updateAccount(account.id, { includedReadingMonth: monthKey() });
  res.json({ ok: true, status: "lista", readingId });
}));

app.get("/api/rituals", wrap(async (req, res) => {
  const account = await currentAccount(req, res);
  const member = isMember(account);
  res.json({
    ok: true, isMember: member,
    rituals: RITUALS.map((r) => {
      const locked = !member && !r.free;
      return {
        id: r.id, title: r.title, intention: r.intention, moon: r.moon,
        moonId: r.moonId ?? null, time: r.time, free: Boolean(r.free), locked,
        materials: locked ? [] : r.materials, steps: locked ? [] : r.steps,
        video: locked ? null : true,
      };
    }),
  });
}));

app.get("/api/numerology", wrap(async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;
  if (!isMember(account)) {
    return res.json({ ok: true, locked: true, hasBirthDate: Boolean(account.birthDate),
      numero: null, titulo: null, texto: null, fuerte: null, cuidado: null });
  }
  if (!account.birthDate) {
    return res.json({ ok: true, locked: false, hasBirthDate: false,
      numero: null, titulo: null, texto: null, fuerte: null, cuidado: null });
  }
  const numero = lifePathNumber(account.birthDate);
  const info = NUMEROS.find((n) => n.numero === numero) ?? null;
  res.json({
    ok: true, locked: false, hasBirthDate: true, numero,
    titulo: info?.titulo ?? null, texto: info?.texto ?? null,
    fuerte: info?.fuerte ?? null, cuidado: info?.cuidado ?? null,
  });
}));

app.get("/api/my-stuff", wrap(async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;
  const readingRows = await store.listReadings(account.id, 50);
  const paymentRows = await store.listPaymentsByAccount(account.id, 20);
  res.json({
    ok: true,
    readings: readingRows.map((r) => ({
      id: r.id, type: r.type, question: r.question, text: r.text,
      cards: drawnOut(JSON.parse(r.cardsJson)), createdAt: r.createdAt,
    })),
    payments: paymentRows.map((p) => ({
      id: p.id, folio: p.folio, kind: p.kind, amount: p.amount,
      concepto: CONCEPTO, status: p.status, createdAt: p.createdAt,
    })),
  });
}));

// ---------- Compra: tarjeta (Stripe) o transferencia (CLABE en pantalla) ----------
app.post("/api/checkout", wrap(async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;
  const { kind, method, question } = req.body ?? {};
  if (!["membresia", "lectura"].includes(kind)) return bad(res, 400, "Compra no válida.");
  if (!["stripe", "spei"].includes(method)) return bad(res, 400, "Elige cómo pagar.");
  if (kind === "lectura" && !isMember(account)) {
    return bad(res, 403, "Las 10 preguntas adicionales son para quien ya tiene membresía activa.");
  }
  if (account.freeForever) return bad(res, 400, "Eres el fundador: tu acceso es gratis de por vida.");
  const s = await loadSettings();
  const amount = kind === "membresia" ? PRICE_MEMBER : PRICE_READING;
  const stripeLink = kind === "membresia" ? s.stripeMembresia : s.stripeLectura;
  if (method === "stripe" && !stripeLink.startsWith("http")) {
    return bad(res, 503, "El pago con tarjeta aún no está configurado. Usa transferencia o escríbenos por WhatsApp.");
  }
  if (method === "spei" && !s.clabe) {
    return bad(res, 503, "La transferencia aún no está configurada. Escríbenos por WhatsApp.");
  }
  const payment = await store.createPayment({
    folio: newFolio(), accountId: account.id, email: account.email,
    kind, amount, method,
    question: null,
  });
  res.status(201).json({
    ok: true, folio: payment.folio, amount, kind, method,
    stripeLink: method === "stripe" ? stripeLink : null,
    clabe: method === "spei" ? s.clabe : null,
    titular: method === "spei" ? (s.titular || null) : null,
    concepto: CONCEPTO, whatsapp: s.whatsapp,
    note: kind === "lectura"
      ? "Al confirmarse tu pago se suman 10 preguntas a tu cuenta, válidas dentro de este mismo mes."
      : method === "stripe"
        ? "Paga con el mismo correo de tu cuenta y tu acceso se activa solo; aquí mismo verás la confirmación."
        : `Transfiere el monto exacto con concepto «${CONCEPTO}» y tu acceso se activa solo en minutos; aquí mismo verás la confirmación.`,
  });
}));

app.get("/api/payments/:folio/status", wrap(async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;
  const payment = await store.getPaymentByFolio(String(req.params.folio ?? ""));
  if (!payment || payment.accountId !== account.id) return bad(res, 404, "Pago no encontrado.");
  const fresh = await store.getAccountById(account.id);
  res.json({
    ok: true, folio: payment.folio, status: payment.status,
    amount: payment.amount, kind: payment.kind,
    profile: fresh ? profileOf(fresh) : null,
  });
}));

// ---------- Panel del creador (PIN; primera vez con código de fundador) ----------
async function requireCreator(req, res) {
  const s = await loadSettings();
  const pin = String(req.body?.pin ?? req.headers["x-creator-pin"] ?? "");
  if (!s.pinSet) { bad(res, 400, "Primero crea tu PIN en el Panel del creador."); return false; }
  if (!verifySecret(pin, s.pinHash)) { bad(res, 403, "PIN incorrecto."); return false; }
  return true;
}

app.post("/api/creator/set-pin", wrap(async (req, res) => {
  const { pin, setupCode, email } = req.body ?? {};
  const s = await loadSettings();
  if (s.pinSet) return bad(res, 400, "El PIN ya está creado. Ingresa con tu PIN.");
  if (typeof pin !== "string" || pin.trim().length < 4 || pin.trim().length > 12) {
    return bad(res, 400, "El PIN debe tener al menos 4 dígitos.");
  }
  if (typeof setupCode !== "string" || setupCode.trim().length < 4) {
    return bad(res, 400, "Escribe tu código de fundador.");
  }
  const setupHash = await store.getSetting("setup_hash");
  const hash = createHash("sha256")
    .update(`el-oraculo-setup:${setupCode.trim().toUpperCase()}`).digest("hex");
  if (!setupHash || setupHash !== hash) {
    return bad(res, 403, "Código de fundador incorrecto. Solo el dueño puede crear el PIN.");
  }
  await store.saveSetting("pin_hash", hashSecret(pin.trim()));
  await store.deleteSetting("setup_hash");
  // El correo del fundador queda gratis de por vida y con sesión larga.
  let token = null; let profile = null;
  if (isValidEmail(email)) {
    const account = await store.getOrCreateAccount(normEmail(email));
    const updated = await store.updateAccount(account.id, { freeForever: true });
    token = await startSession(req, res, updated);
    profile = profileOf(updated);
  }
  res.json({ ok: true, token, profile });
}));

app.post("/api/creator/login", wrap(async (req, res) => {
  if (!(await requireCreator(req, res))) return;
  // PIN recordado en el aparato: cookie larga solo para el panel.
  const pin = String(req.body?.pin ?? "");
  const https = req.secure || String(req.headers["x-forwarded-proto"] ?? "").includes("https");
  res.setHeader("Set-Cookie",
    `oraculo_pin=${encodeURIComponent(pin)}; Path=/; Max-Age=${FOUNDER_SESSION_DAYS * 86400}; HttpOnly; SameSite=Lax${https ? "; Secure" : ""}`);
  res.json({ ok: true });
}));

app.post("/api/creator/data", wrap(async (req, res) => {
  if (!(await requireCreator(req, res))) return;
  const s = await loadSettings();
  const accounts = await store.listAccounts();
  const pending = await store.listPayments("pending");
  const confirmed = await store.listPayments("confirmed");
  const byId = new Map(accounts.map((a) => [a.id, a]));
  res.json({
    ok: true,
    totalUsers: accounts.length,
    activeMembers: accounts.filter((a) => isMember(a)).length,
    revenueMxn: confirmed.reduce((sum, p) => sum + p.amount, 0),
    payment: paymentInfo(s),
    mailConfigured: mailConfigured(),
    pending: pending.map((p) => ({
      id: p.id, folio: p.folio, email: p.email,
      name: byId.get(p.accountId)?.name ?? "", kind: p.kind,
      amount: p.amount, method: p.method, question: p.question,
      createdAt: p.createdAt,
    })),
  });
}));

app.post("/api/creator/settings", wrap(async (req, res) => {
  if (!(await requireCreator(req, res))) return;
  const b = req.body ?? {};
  if (typeof b.clabe === "string") await store.saveSetting("clabe", b.clabe.replace(/\s/g, "").slice(0, 30));
  if (typeof b.titular === "string") await store.saveSetting("titular", b.titular.trim().slice(0, 120));
  if (typeof b.whatsapp === "string") await store.saveSetting("whatsapp", b.whatsapp.replace(/[^\d]/g, "").slice(0, 20));
  if (typeof b.stripeMembresia === "string") await store.saveSetting("stripe_membresia", b.stripeMembresia.trim().slice(0, 300));
  if (typeof b.stripeLectura === "string") await store.saveSetting("stripe_lectura", b.stripeLectura.trim().slice(0, 300));
  if (typeof b.newPin === "string" && b.newPin.trim().length >= 4) {
    await store.saveSetting("pin_hash", hashSecret(b.newPin.trim()));
  }
  res.json({ ok: true });
}));

app.post("/api/creator/decide-payment", wrap(async (req, res) => {
  if (!(await requireCreator(req, res))) return;
  const id = Number(req.body?.paymentId);
  if (!Number.isInteger(id)) return bad(res, 400, "Pago no válido.");
  if (req.body?.approve === true) {
    const done = await confirmPayment(id, "manual");
    if (!done) return bad(res, 404, "Ese pago ya no está pendiente.");
  } else {
    await store.updatePayment(id, { status: "rejected" });
  }
  res.json({ ok: true });
}));

app.post("/api/creator/grant-founder", wrap(async (req, res) => {
  if (!(await requireCreator(req, res))) return;
  if (!isValidEmail(req.body?.email)) return bad(res, 400, "Escribe el correo del fundador.");
  const account = await store.getOrCreateAccount(normEmail(req.body.email));
  await store.updateAccount(account.id, { freeForever: true });
  res.json({ ok: true, email: account.email, freeForever: true });
}));

// ---------- Notificación diaria: lectura del día por correo ----------
app.post("/api/cron/daily-reading", wrap(async (req, res) => {
  const secret = String(req.body?.secret ?? req.headers["x-cron-secret"] ?? "");
  const expected = process.env.DAILY_SECRET || "";
  if (!expected || !secret || secret !== expected) return bad(res, 403, "Sin autorización.");
  const { key } = cancunToday();
  const card = pickFrom(DECK, seedHash(`carta:${key}`));
  const reversed = seedHash(`carta-rev:${key}`) % 3 === 0;
  const meaning = reversed ? card.reversed : card.upright;
  const emails = await brevoContacts();
  let sent = 0;
  for (const email of emails) {
    const ok = await sendEmail(email,
      `🔮 Tu carta de hoy: ${card.name}${reversed ? " (al revés)" : ""} — El Oráculo`,
      `<p>Hola,</p><p>Tu lectura del día en <strong>El Oráculo</strong>:</p>
       <p style="font-size:22px"><strong>${card.name}${reversed ? " (al revés)" : ""}</strong></p>
       <p>${meaning}</p><p><em>Consejo: ${card.advice}</em></p>
       <p>${orishaDe(card).nombre} te acompaña hoy: ${orishaDe(card).consejo}.</p>
       <p><a href="https://el-oraculo-7esg.onrender.com">Entra a ver tu tirada completa y escúchala con la voz de la lectora</a></p>`,
      `Tu carta de hoy: ${card.name}${reversed ? " (al revés)" : ""}

${meaning}

Consejo: ${card.advice}

https://el-oraculo-7esg.onrender.com`);
    if (ok) sent++;
  }
  res.json({ ok: true, contacts: emails.length, sent, card: card.name });
}));

// ---------- Revisión automática SPEI (cron) ----------
app.post("/api/cron/sweep", wrap(async (req, res) => {
  const secret = String(req.body?.secret ?? req.headers["x-cron-secret"] ?? "");
  if (!process.env.CRON_SECRET || secret !== process.env.CRON_SECRET) {
    return bad(res, 403, "Sin autorización.");
  }
  const notices = await pollSpeiNotices(store);
  const pending = [...notices];
  for (const n of await store.listUnprocessedNotices()) {
    if (!pending.some((x) => x.messageId === n.messageId)) pending.push(n);
  }
  const sevenDaysAgo = Date.now() - 7 * 86400000;
  let activated = 0;
  for (const notice of pending) {
    if (Number(notice.amountMxn) !== PRICE_MEMBER && Number(notice.amountMxn) !== PRICE_READING) continue;
    const candidates = (await store.listPayments("pending")).filter(
      (p) => p.amount === Number(notice.amountMxn) &&
        new Date(p.createdAt).getTime() >= sevenDaysAgo,
    );
    if (candidates.length !== 1) continue; // 0 o varios: decide el fundador
    const done = await confirmPayment(candidates[0].id, "spei");
    if (done) {
      activated++;
      const stored = await store.getBankNotice(notice.messageId);
      if (stored) await store.markBankNoticeProcessed(stored.id);
    }
  }
  res.json({ ok: true, noticesFound: notices.length, activated });
}));

// ---------- Cliente estático ----------
const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(here, "../public");
app.use(express.static(publicDir, {
  setHeaders: (res, filePath) => {
    if (filePath.endsWith("index.html")) res.setHeader("Cache-Control", "no-cache");
    else res.setHeader("Cache-Control", "public, max-age=86400");
  },
}));
app.get("*", (_req, res) => {
  res.setHeader("Cache-Control", "no-cache");
  res.sendFile(path.join(publicDir, "index.html"));
});

app.use((err, _req, res, _next) => {
  console.error("[error]", err);
  res.status(500).json({ ok: false, error: "Error interno del servidor." });
});

const port = Number(process.env.PORT || 3000);
const storeReady = store.init();
if (process.env.NETLIFY_SERVER_ENTRY === "1") {
  // Netlify Server: la entrada netlify/server/index.mjs exporta la app;
  // aquí solo esperamos la BD antes de atender peticiones dinámicas.
  app.use((_req, _res, next) => { storeReady.then(() => next(), next); });
} else {
  storeReady
    .then(() => app.listen(port, () =>
      console.log(`El Oráculo en puerto ${port} (store: ${store.kind})`)))
    .catch((err) => {
      console.error("[store] No se pudo iniciar la base de datos:", err);
      process.exit(1);
    });
}
export { app };
