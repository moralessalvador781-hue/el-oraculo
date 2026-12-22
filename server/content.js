const SUIT_LABEL = {
  mayor: "Arcano mayor",
  bastos: "Bastos",
  copas: "Copas",
  espadas: "Espadas",
  oros: "Oros"
};
const DECK = [
  // ---------- Arcanos mayores ----------
  { id: "el-loco", name: "El Loco", arcana: "mayor", rank: "0", glyph: "\u2726", upright: "Empieza algo nuevo. Hay ganas de cambiar y de probar un camino distinto, sin miedo.", reversed: "Est\xE1s actuando sin pensar. Puedes cometer un error por prisa o por no hacer caso a los consejos.", advice: "Atr\xE9vete, pero mira bien d\xF3nde pisas antes de dar el salto." },
  { id: "el-mago", name: "El Mago", arcana: "mayor", rank: "I", glyph: "\u221E", upright: "Tienes todo lo que necesitas para lograrlo: talento, herramientas y ganas. Es momento de actuar.", reversed: "Hay enga\xF1o o palabras vac\xEDas cerca de ti. Alguien puede estar prometiendo m\xE1s de lo que cumple.", advice: "Usa lo que ya tienes. No esperes el momento perfecto." },
  { id: "la-sacerdotisa", name: "La Sacerdotisa", arcana: "mayor", rank: "II", glyph: "\u263D", upright: "Tu intuici\xF3n sabe la respuesta. Hay algo que todav\xEDa no se ve, pero tu interior ya lo siente.", reversed: "Est\xE1s ignorando lo que sientes. Tambi\xE9n puede haber un secreto que pronto saldr\xE1 a la luz.", advice: "Escucha tu voz interior antes de escuchar a los dem\xE1s." },
  { id: "la-emperatriz", name: "La Emperatriz", arcana: "mayor", rank: "III", glyph: "\u2640", upright: "Etapa de crecimiento y abundancia. Lo que cuidas con cari\xF1o empieza a dar frutos.", reversed: "Te est\xE1s descuidando a ti por cuidar a todos. Tambi\xE9n puede haber gastos de m\xE1s.", advice: "Cu\xEDdate t\xFA primero; desde ah\xED todo crece mejor." },
  { id: "el-emperador", name: "El Emperador", arcana: "mayor", rank: "IV", glyph: "\u265C", upright: "Orden y firmeza. Es momento de poner reglas claras y sostener lo que decides.", reversed: "Hay rigidez o una persona que quiere mandar en todo. Cuidado con los pleitos por control.", advice: "Pon orden sin perder la calma ni la bondad." },
  { id: "el-sumo-sacerdote", name: "El Sumo Sacerdote", arcana: "mayor", rank: "V", glyph: "\u2020", upright: "Consejo sabio y caminos probados. Un maestro, un familiar mayor o una tradici\xF3n te puede guiar.", reversed: "Las reglas de siempre ya no te quedan. Es hora de pensar por tu cuenta.", advice: "Respeta lo aprendido, pero decide con tu propia cabeza." },
  { id: "los-enamorados", name: "Los Enamorados", arcana: "mayor", rank: "VI", glyph: "\u2665", upright: "Amor y una decisi\xF3n importante del coraz\xF3n. Dos caminos se unen y hay que elegir con honestidad.", reversed: "Dudas en el amor o una decisi\xF3n tomada por presi\xF3n. Puede haber desacuerdo con alguien cercano.", advice: "Elige lo que de verdad sientes, no lo que otros esperan." },
  { id: "el-carro", name: "El Carro", arcana: "mayor", rank: "VII", glyph: "\u27A4", upright: "Avance y victoria. Si tomas las riendas y no te detienes, llegas a tu meta.", reversed: "Vas sin rumbo o con demasiada prisa. Puedes perder el control si no bajas la velocidad.", advice: "Ten claro a d\xF3nde vas y no sueltes las riendas." },
  { id: "la-fuerza", name: "La Fuerza", arcana: "mayor", rank: "VIII", glyph: "\u221E", upright: "Fuerza tranquila. Con paciencia y buen trato logras m\xE1s que con gritos o presi\xF3n.", reversed: "Est\xE1s perdiendo la paciencia o te falta confianza. No te rindas por un mal d\xEDa.", advice: "La calma tambi\xE9n es una forma de poder." },
  { id: "el-ermitano", name: "El Ermita\xF1o", arcana: "mayor", rank: "IX", glyph: "\u2727", upright: "Necesitas un momento a solas para pensar. La respuesta est\xE1 adentro, no afuera.", reversed: "Te est\xE1s aislando de m\xE1s. Pedir compa\xF1\xEDa o ayuda tambi\xE9n es sabio.", advice: "T\xF3mate tu tiempo, pero no te encierres del todo." },
  { id: "la-rueda", name: "La Rueda de la Fortuna", arcana: "mayor", rank: "X", glyph: "\u2638", upright: "La suerte gira a tu favor. Un cambio inesperado puede abrirte una puerta.", reversed: "Una racha dif\xEDcil o un retraso. Nada es para siempre: la rueda sigue girando.", advice: "Aprovecha el buen momento y no te aferres al malo." },
  { id: "la-justicia", name: "La Justicia", arcana: "mayor", rank: "XI", glyph: "\u2696", upright: "Verdad y equilibrio. Cada quien recibe lo que merece; act\xFAa con honestidad y todo se acomoda.", reversed: "Algo no es justo o hay un papel, deuda o promesa pendiente. Revisa bien antes de firmar.", advice: "Di la verdad y pide lo justo, sin miedo." },
  { id: "el-colgado", name: "El Colgado", arcana: "mayor", rank: "XII", glyph: "\u25D0", upright: "Pausa necesaria. Ver las cosas desde otro \xE1ngulo te dar\xE1 la respuesta que buscas.", reversed: "Est\xE1s esperando de m\xE1s o sacrific\xE1ndote por algo que no avanza. Es hora de moverte.", advice: "Detente, mira distinto y luego decide." },
  { id: "la-muerte", name: "La Muerte", arcana: "mayor", rank: "XIII", glyph: "\u2671", upright: "Un ciclo se cierra para que empiece otro mejor. Soltar lo viejo hace espacio a lo nuevo.", reversed: "Te aferras a algo que ya termin\xF3. Ese apego te est\xE1 frenando.", advice: "Desp\xEDdete con gratitud y abre la puerta a lo que viene." },
  { id: "la-templanza", name: "La Templanza", arcana: "mayor", rank: "XIV", glyph: "\u224B", upright: "Equilibrio y paciencia. Todo se va mezclando poco a poco hasta quedar bien.", reversed: "Hay exceso o desorden: mucho de algo y nada de otra cosa. Busca el punto medio.", advice: "Ni todo ni nada: el centro es tu lugar." },
  { id: "el-diablo", name: "El Diablo", arcana: "mayor", rank: "XV", glyph: "\u2660", upright: "Un vicio, una deuda o una relaci\xF3n que te ata. Reconocer la cadena es el primer paso para soltarla.", reversed: "Est\xE1s rompiendo una atadura. Recuperas tu libertad poco a poco.", advice: "Lo que te controla pierde fuerza cuando lo miras de frente." },
  { id: "la-torre", name: "La Torre", arcana: "mayor", rank: "XVI", glyph: "\u26A1", upright: "Un cambio fuerte y de golpe rompe lo que no era firme. Duele, pero libera.", reversed: "Evitas un cambio que ya es necesario. Si lo enfrentas t\xFA, ser\xE1 m\xE1s suave.", advice: "Lo que se cae no era s\xF3lido. Reconstruye con bases firmes." },
  { id: "la-estrella", name: "La Estrella", arcana: "mayor", rank: "XVII", glyph: "\u2606", upright: "Esperanza y calma despu\xE9s de la tormenta. Tus deseos tienen camino si conf\xEDas y eres constante.", reversed: "Te falta fe en ti. No apagues tu luz por un tropiezo.", advice: "Conf\xEDa: est\xE1s m\xE1s cerca de lo que crees." },
  { id: "la-luna", name: "La Luna", arcana: "mayor", rank: "XVIII", glyph: "\u263E", upright: "Dudas, sue\xF1os y cosas que no se ven claras. No decidas en la niebla: espera a ver mejor.", reversed: "La verdad empieza a salir. Los miedos pierden fuerza y entiendes lo que pasaba.", advice: "Escucha tus sue\xF1os, pero confirma con los ojos abiertos." },
  { id: "el-sol", name: "El Sol", arcana: "mayor", rank: "XIX", glyph: "\u2600", upright: "Alegr\xEDa, \xE9xito y claridad. Todo se ve con luz: es un s\xED rotundo.", reversed: "Un buen momento se retrasa o te falta energ\xEDa. La alegr\xEDa llega, dale un poco de tiempo.", advice: "Sal a la luz: comparte tu alegr\xEDa y tu plan." },
  { id: "el-juicio", name: "El Juicio", arcana: "mayor", rank: "XX", glyph: "\u266A", upright: "Un llamado a despertar. Es hora de perdonar el pasado y empezar de nuevo con lo aprendido.", reversed: "Te juzgas muy duro o evitas una decisi\xF3n que ya sabes que debes tomar.", advice: "Perd\xF3nate y empieza: la segunda oportunidad es real." },
  { id: "el-mundo", name: "El Mundo", arcana: "mayor", rank: "XXI", glyph: "\u25CE", upright: "Meta cumplida. Un ciclo se cierra completo y bien; mereces celebrarlo.", reversed: "Algo qued\xF3 a medias. Falta un \xFAltimo paso para cerrar el ciclo como se debe.", advice: "Termina lo que empezaste y celebra el cierre." },
  // ---------- Bastos (fuego: trabajo, energía, proyectos) ----------
  { id: "as-bastos", name: "As de Bastos", arcana: "bastos", rank: "As", glyph: "\u2726", upright: "Una chispa nueva: idea, proyecto o ganas de empezar. La energ\xEDa est\xE1 de tu lado.", reversed: "Falta de ganas o un inicio que se retrasa. No fuerces lo que a\xFAn no prende.", advice: "Empieza hoy, aunque sea con un paso chico." },
  { id: "2-bastos", name: "Dos de Bastos", arcana: "bastos", rank: "2", glyph: "\u2726", upright: "Planes a futuro. Miras lejos y eliges el mejor camino antes de moverte.", reversed: "Miedo a salir de lo conocido. El plan se queda en la cabeza y no avanza.", advice: "Decide tu rumbo y da el primer paso esta semana." },
  { id: "3-bastos", name: "Tres de Bastos", arcana: "bastos", rank: "3", glyph: "\u2726", upright: "Lo que sembraste empieza a moverse. Llegan noticias y oportunidades de lejos.", reversed: "Retrasos en planes o env\xEDos. La paciencia hoy rinde m\xE1s que la prisa.", advice: "Sigue mirando el horizonte: lo tuyo viene en camino." },
  { id: "4-bastos", name: "Cuatro de Bastos", arcana: "bastos", rank: "4", glyph: "\u2726", upright: "Celebraci\xF3n en casa. Un logro se comparte con la familia y hay armon\xEDa.", reversed: "Un festejo se pospone o hay tensi\xF3n en casa. Habla claro y se arregla.", advice: "Celebra lo logrado, aunque sea peque\xF1o." },
  { id: "5-bastos", name: "Cinco de Bastos", arcana: "bastos", rank: "5", glyph: "\u2726", upright: "Competencia y opiniones distintas. Todos quieren ganar; escucha antes de pelear.", reversed: "El conflicto se calma o era puro ruido. No vale la pena seguir la pelea.", advice: "Elige tus batallas: no todas merecen tu energ\xEDa." },
  { id: "6-bastos", name: "Seis de Bastos", arcana: "bastos", rank: "6", glyph: "\u2726", upright: "Reconocimiento. Tu esfuerzo se nota y la gente te felicita; viene un triunfo.", reversed: "Esperabas un reconocimiento que no llega a\xFAn. Tu valor no depende de aplausos.", advice: "Recibe el m\xE9rito sin soberbia y sigue avanzando." },
  { id: "7-bastos", name: "Siete de Bastos", arcana: "bastos", rank: "7", glyph: "\u2726", upright: "Defiende tu lugar. Tienes la ventaja si sostienes tu posici\xF3n con firmeza.", reversed: "Te sientes atacado por todos lados. Quiz\xE1 conviene ceder en lo menor.", advice: "Mantente firme en lo importante y flexible en lo dem\xE1s." },
  { id: "8-bastos", name: "Ocho de Bastos", arcana: "bastos", rank: "8", glyph: "\u2726", upright: "Todo se mueve r\xE1pido: mensajes, viajes, noticias. Act\xFAa sin demora.", reversed: "Retrasos y mensajes que no llegan. Revisa bien antes de enviar o firmar.", advice: "Aprovecha la velocidad, pero lee dos veces." },
  { id: "9-bastos", name: "Nueve de Bastos", arcana: "bastos", rank: "9", glyph: "\u2726", upright: "Est\xE1s cansado pero cerca de la meta. Tu experiencia te protege; no te rindas.", reversed: "Agotamiento. Bajar la guardia y descansar tambi\xE9n es parte del camino.", advice: "Descansa sin soltar lo que ya avanzaste." },
  { id: "10-bastos", name: "Diez de Bastos", arcana: "bastos", rank: "10", glyph: "\u2726", upright: "Cargas demasiado. Llevas el peso de todos y el cuerpo ya lo siente.", reversed: "Empiezas a soltar cargas. Pedir ayuda te libera m\xE1s de lo que crees.", advice: "Reparte el peso: no tienes que cargar todo t\xFA." },
  { id: "sota-bastos", name: "Sota de Bastos", arcana: "bastos", rank: "Sota", glyph: "\u2726", upright: "Noticias con entusiasmo. Una persona joven o un mensaje trae una idea emocionante.", reversed: "Noticias que se retrasan o entusiasmo que se apaga r\xE1pido. Confirma antes de ilusionarte.", advice: "Deja que la curiosidad te gu\xEDe, con los pies en la tierra." },
  { id: "caballero-bastos", name: "Caballero de Bastos", arcana: "bastos", rank: "Caballero", glyph: "\u2726", upright: "Movimiento y aventura. Cambios r\xE1pidos, un viaje o una persona decidida que entra en tu vida.", reversed: "Impulsividad: decisiones a lo loco o alguien que promete y se va. Frena un poco.", advice: "Mu\xE9vete, pero con un plan m\xEDnimo en la mano." },
  { id: "reina-bastos", name: "Reina de Bastos", arcana: "bastos", rank: "Reina", glyph: "\u2726", upright: "Confianza y carisma. Una mujer segura (o tu propia energ\xEDa) atrae oportunidades.", reversed: "Celos o ganas de controlar. No dejes que la inseguridad apague tu luz.", advice: "Tu seguridad abre puertas: \xFAsala con generosidad." },
  { id: "rey-bastos", name: "Rey de Bastos", arcana: "bastos", rank: "Rey", glyph: "\u2726", upright: "Liderazgo y visi\xF3n. Un hombre emprendedor (o tu propia fuerza) sabe dirigir el proyecto.", reversed: "Autoridad sin escucha. Mandar sin mirar a la gente sale caro.", advice: "Dirige con el ejemplo, no con gritos." },
  // ---------- Copas (agua: amor, familia, emociones) ----------
  { id: "as-copas", name: "As de Copas", arcana: "copas", rank: "As", glyph: "\u2665", upright: "Un amor nuevo o una alegr\xEDa que llena el coraz\xF3n. El coraz\xF3n se abre.", reversed: "Tristeza o un coraz\xF3n cerrado. Primero sana lo de adentro.", advice: "Deja que el cari\xF1o entre: tambi\xE9n mereces recibir." },
  { id: "2-copas", name: "Dos de Copas", arcana: "copas", rank: "2", glyph: "\u2665", upright: "Uni\xF3n y buen acuerdo entre dos personas. Amor, sociedad o amistad que se fortalece.", reversed: "Un desacuerdo entre dos. Hablar con calma evita que se rompa el lazo.", advice: "Escucha a la otra persona como quieres que te escuchen." },
  { id: "3-copas", name: "Tres de Copas", arcana: "copas", rank: "3", glyph: "\u2665", upright: "Festejo con amigas y amigos. Buenas noticias que se celebran en grupo.", reversed: "Chismes o un tercero meti\xE9ndose en lo que no le toca. Cuida tu c\xEDrculo.", advice: "Celebra con tu gente de verdad." },
  { id: "4-copas", name: "Cuatro de Copas", arcana: "copas", rank: "4", glyph: "\u2665", upright: "Aburrimiento: tienes cosas buenas enfrente y no las ves por estar pensando en otra parte.", reversed: "Sales del aburrimiento. Una oportunidad nueva por fin te llama la atenci\xF3n.", advice: "Mira lo que ya tienes antes de buscar m\xE1s." },
  { id: "5-copas", name: "Cinco de Copas", arcana: "copas", rank: "5", glyph: "\u2665", upright: "Tristeza por algo que se perdi\xF3. Pero no todo se cay\xF3: queda m\xE1s de lo que crees.", reversed: "Empiezas a sanar. El perd\xF3n y el tiempo acomodan lo que dol\xEDa.", advice: "Llora lo perdido y luego mira lo que sigue en pie." },
  { id: "6-copas", name: "Seis de Copas", arcana: "copas", rank: "6", glyph: "\u2665", upright: "Recuerdos bonitos y personas del pasado. Puede volver alguien que quieres.", reversed: "Vives en el pasado. Lo que fue ya fue: el presente te est\xE1 esperando.", advice: "Agradece el recuerdo y vuelve al presente." },
  { id: "7-copas", name: "Siete de Copas", arcana: "copas", rank: "7", glyph: "\u2665", upright: "Muchas opciones y algo de fantas\xEDa. No todo lo que brilla es real: elige con calma.", reversed: "Por fin ves claro y eliges. Se acaban las ilusiones sin base.", advice: "Elige una sola cosa y ve por ella de verdad." },
  { id: "8-copas", name: "Ocho de Copas", arcana: "copas", rank: "8", glyph: "\u2665", upright: "Te alejas de algo que ya no te llena, aunque duela. Buscas algo m\xE1s verdadero.", reversed: "Miedo a soltar. Sabes que debes irte de ah\xED, pero te cuesta dar el paso.", advice: "Irte a tiempo tambi\xE9n es quererte." },
  { id: "9-copas", name: "Nueve de Copas", arcana: "copas", rank: "9", glyph: "\u2665", upright: "Un deseo se cumple. Satisfacci\xF3n y gusto por la vida: pide, que se te puede dar.", reversed: "Un gusto que no llena. Lo que pediste llega, pero no era lo que necesitabas.", advice: "Pide con el coraz\xF3n, no solo con el antojo." },
  { id: "10-copas", name: "Diez de Copas", arcana: "copas", rank: "10", glyph: "\u2665", upright: "Felicidad en familia. Amor completo y un hogar en paz: lo mejor de la vida.", reversed: "Un roce familiar nubla el ambiente. Con cari\xF1o y una buena pl\xE1tica se aclara.", advice: "La familia es el tesoro: cu\xEDdala hoy con un gesto." },
  { id: "sota-copas", name: "Sota de Copas", arcana: "copas", rank: "Sota", glyph: "\u2665", upright: "Un mensaje cari\xF1oso o una disculpa sincera. El coraz\xF3n habla bajito pero claro.", reversed: "Sensibilidad de m\xE1s o un mensaje que se malinterpreta. Pregunta antes de ofenderte.", advice: "Di lo que sientes con palabras dulces y claras." },
  { id: "caballero-copas", name: "Caballero de Copas", arcana: "copas", rank: "Caballero", glyph: "\u2665", upright: "Una propuesta rom\xE1ntica o una invitaci\xF3n bonita. Alguien llega con el coraz\xF3n en la mano.", reversed: "Promesas dulces pero vac\xEDas. Mira los hechos, no solo las palabras bonitas.", advice: "Acepta el cari\xF1o, pero mira que sea verdadero." },
  { id: "reina-copas", name: "Reina de Copas", arcana: "copas", rank: "Reina", glyph: "\u2665", upright: "Intuici\xF3n y cari\xF1o. Una mujer sensible (o tu propia ternura) entiende sin que le expliquen.", reversed: "Emociones desbordadas. No decidas con el coraz\xF3n revuelto.", advice: "Siente todo, pero decide cuando est\xE9s en calma." },
  { id: "rey-copas", name: "Rey de Copas", arcana: "copas", rank: "Rey", glyph: "\u2665", upright: "Calma emocional y buen consejo. Un hombre sereno (o tu madurez) sostiene a los dem\xE1s.", reversed: "Sentimientos guardados que pesan. Hablar libera m\xE1s que callar.", advice: "Tu calma es un regalo para quien te rodea." },
  // ---------- Espadas (aire: mente, verdad, conflictos) ----------
  { id: "as-espadas", name: "As de Espadas", arcana: "espadas", rank: "As", glyph: "\u2660", upright: "Claridad y verdad. Una idea clara corta la confusi\xF3n y te deja ver el camino.", reversed: "Confusi\xF3n o una verdad a medias. No firmes ni decidas sin leer todo.", advice: "Di la verdad con calma: corta mejor que el grito." },
  { id: "2-espadas", name: "Dos de Espadas", arcana: "espadas", rank: "2", glyph: "\u2660", upright: "Est\xE1s entre dos opciones y prefieres no mirar. La decisi\xF3n no se va a tomar sola.", reversed: "Por fin te quitas la venda. La decisi\xF3n duele menos de lo que tem\xEDas.", advice: "Elige: no elegir tambi\xE9n es una elecci\xF3n." },
  { id: "3-espadas", name: "Tres de Espadas", arcana: "espadas", rank: "3", glyph: "\u2660", upright: "Un dolor del coraz\xF3n: una verdad dura, una separaci\xF3n o una decepci\xF3n. Llorar tambi\xE9n sana.", reversed: "El dolor empieza a salir. Perdonar te libera m\xE1s a ti que al otro.", advice: "Siente el dolor sin quedarte a vivir en \xE9l." },
  { id: "4-espadas", name: "Cuatro de Espadas", arcana: "espadas", rank: "4", glyph: "\u2660", upright: "Descanso necesario. Tu mente y tu cuerpo piden una pausa para recuperarse.", reversed: "Llevas demasiado sin parar. Si no descansas t\xFA, el cuerpo te va a obligar.", advice: "Para hoy: descansa. Ma\xF1ana decides mejor." },
  { id: "5-espadas", name: "Cinco de Espadas", arcana: "espadas", rank: "5", glyph: "\u2660", upright: "Un pleito donde alguien gana a costa de otros. Preg\xFAntate si ese triunfo vale la pena.", reversed: "El conflicto se enfr\xEDa. Es buen momento de pedir perd\xF3n o soltar el rencor.", advice: "Ganar la pelea y perder a la persona no es ganar." },
  { id: "6-espadas", name: "Seis de Espadas", arcana: "espadas", rank: "6", glyph: "\u2660", upright: "Te mueves hacia aguas m\xE1s tranquilas. Dejas atr\xE1s una etapa dif\xEDcil, poco a poco.", reversed: "Te cuesta soltar el problema. Sigues mirando atr\xE1s y el bote no avanza.", advice: "Rema hacia adelante: la orilla tranquila existe." },
  { id: "7-espadas", name: "Siete de Espadas", arcana: "espadas", rank: "7", glyph: "\u2660", upright: "Alguien no est\xE1 jugando limpio, o t\xFA evitas decir algo. Cuida tus cosas y tu informaci\xF3n.", reversed: "Un secreto sale a la luz. Mejor que la verdad salga por tu boca.", advice: "La estrategia sirve; la mentira, solo un rato." },
  { id: "8-espadas", name: "Ocho de Espadas", arcana: "espadas", rank: "8", glyph: "\u2660", upright: "Te sientes atrapado, pero la salida existe: la trampa est\xE1 m\xE1s en tu mente que afuera.", reversed: "Te liberas de un miedo. Empiezas a moverte y a recuperar tu poder.", advice: "Da un paso chiquito: la venda se cae caminando." },
  { id: "9-espadas", name: "Nueve de Espadas", arcana: "espadas", rank: "9", glyph: "\u2660", upright: "Preocupaci\xF3n que no te deja dormir. Mucho de ese miedo es m\xE1s grande en tu cabeza que en la realidad.", reversed: "La ansiedad baja. Compartir lo que te pesa con alguien lo hace m\xE1s ligero.", advice: "Cu\xE9ntaselo a alguien de confianza hoy mismo." },
  { id: "10-espadas", name: "Diez de Espadas", arcana: "espadas", rank: "10", glyph: "\u2660", upright: "Un final duro: algo lleg\xF3 a su l\xEDmite. Lo bueno: desde el fondo solo queda subir.", reversed: "Empieza la recuperaci\xF3n. Lo peor ya pas\xF3 y tu fuerza vuelve.", advice: "Acepta el final: es tambi\xE9n un principio." },
  { id: "sota-espadas", name: "Sota de Espadas", arcana: "espadas", rank: "Sota", glyph: "\u2660", upright: "Curiosidad y vigilancia. Una persona joven pregunta mucho; tambi\xE9n: revisa bien los mensajes.", reversed: "Chismes o palabras dichas sin pensar. Piensa antes de reenviar o repetir.", advice: "Pregunta todo, pero habla con cuidado." },
  { id: "caballero-espadas", name: "Caballero de Espadas", arcana: "espadas", rank: "Caballero", glyph: "\u2660", upright: "Rapidez mental y decisiones firmes. Alguien directo llega con una propuesta clara.", reversed: "Palabras hirientes o decisiones a la carrera. La velocidad sin rumbo lastima.", advice: "Piensa r\xE1pido, pero habla despacio." },
  { id: "reina-espadas", name: "Reina de Espadas", arcana: "espadas", rank: "Reina", glyph: "\u2660", upright: "Claridad y experiencia. Una mujer directa (o tu propia franqueza) corta lo que no sirve.", reversed: "Frialdad o palabras que hieren. La verdad no necesita filo de m\xE1s.", advice: "S\xE9 clara sin ser dura: se puede." },
  { id: "rey-espadas", name: "Rey de Espadas", arcana: "espadas", rank: "Rey", glyph: "\u2660", upright: "Justicia y mente fr\xEDa. Un hombre justo (o tu raz\xF3n) decide con la cabeza clara.", reversed: "Alguien usa las reglas para su conveniencia. Pide todo por escrito.", advice: "Decide con la raz\xF3n y revisa las letras chicas." },
  // ---------- Oros (tierra: dinero, casa, cuerpo) ----------
  { id: "as-oros", name: "As de Oros", arcana: "oros", rank: "As", glyph: "\u25C6", upright: "Una oportunidad de dinero o trabajo s\xF3lido. Algo real y valioso empieza.", reversed: "Una oportunidad de dinero se retrasa o un gasto inesperado. Revisa tus cuentas.", advice: "Lo que empieza hoy puede durar a\xF1os: hazlo bien." },
  { id: "2-oros", name: "Dos de Oros", arcana: "oros", rank: "2", glyph: "\u25C6", upright: "Malabareas dinero, trabajo y casa. Con organizaci\xF3n todo se sostiene.", reversed: "Demasiadas cosas a la vez: algo se te puede caer. Prioriza lo urgente.", advice: "Anota todo y atiende una cosa a la vez." },
  { id: "3-oros", name: "Tres de Oros", arcana: "oros", rank: "3", glyph: "\u25C6", upright: "Trabajo en equipo bien hecho. Tu oficio se reconoce y se construye algo firme.", reversed: "El equipo no se entiende. Aclara tareas y acuerdos antes de seguir.", advice: "Lo bien hecho en equipo llega m\xE1s lejos." },
  { id: "4-oros", name: "Cuatro de Oros", arcana: "oros", rank: "4", glyph: "\u25C6", upright: "Cuidas tu dinero y tus cosas. Ahorrar est\xE1 bien, pero no te aferres de m\xE1s.", reversed: "Soltar un gasto o un apego te libera. Lo que se comparte se multiplica.", advice: "Guarda con orden, pero vive con la mano abierta." },
  { id: "5-oros", name: "Cinco de Oros", arcana: "oros", rank: "5", glyph: "\u25C6", upright: "Una etapa apretada de dinero o de \xE1nimo. La ayuda existe: hay que pedirla.", reversed: "La situaci\xF3n mejora poco a poco. Llega un apoyo o un ingreso que alivia.", advice: "Pedir ayuda no es debilidad: es un puente." },
  { id: "6-oros", name: "Seis de Oros", arcana: "oros", rank: "6", glyph: "\u25C6", upright: "Dar y recibir en equilibrio. Alguien te ayuda o t\xFA ayudas a alguien; el dinero se mueve justo.", reversed: "Un favor con condiciones o una deuda que pesa. Aclara los acuerdos.", advice: "Da sin esperar y recibe sin pena." },
  { id: "7-oros", name: "Siete de Oros", arcana: "oros", rank: "7", glyph: "\u25C6", upright: "Paciencia: lo que sembraste crece, pero tarda. Revisa si vale la pena seguir invirtiendo ah\xED.", reversed: "Impaciencia con los resultados. Quiz\xE1 el esfuerzo va al lugar equivocado.", advice: "Lo que vale la pena tarda: riega y espera." },
  { id: "8-oros", name: "Ocho de Oros", arcana: "oros", rank: "8", glyph: "\u25C6", upright: "Aprender un oficio y practicar. El trabajo constante te vuelve mejor cada d\xEDa.", reversed: "Trabajo hecho a la carrera o sin ganas. La calidad baja cuando no hay coraz\xF3n.", advice: "Practica hoy un poco: la maestr\xEDa es constancia." },
  { id: "9-oros", name: "Nueve de Oros", arcana: "oros", rank: "9", glyph: "\u25C6", upright: "Abundancia ganada con tu esfuerzo. Disfruta lo que tienes: te lo mereces.", reversed: "Gastas para aparentar o dependes de alguien. Tu valor no est\xE1 en lo que muestras.", advice: "Disfruta tu fruto sin compararte con nadie." },
  { id: "10-oros", name: "Diez de Oros", arcana: "oros", rank: "10", glyph: "\u25C6", upright: "Estabilidad para la familia: casa, dinero seguro y algo que queda para los tuyos.", reversed: "Un tema de herencia, casa o dinero familiar necesita orden y papeles claros.", advice: "Piensa en lo que dejas: ordena tus papeles." },
  { id: "sota-oros", name: "Sota de Oros", arcana: "oros", rank: "Sota", glyph: "\u25C6", upright: "Una noticia de dinero o estudios. Alguien joven trae una oportunidad pr\xE1ctica.", reversed: "Descuido con el dinero chico. Los gastos hormiga tambi\xE9n cuentan.", advice: "Aprende algo \xFAtil hoy: rinde frutos pronto." },
  { id: "caballero-oros", name: "Caballero de Oros", arcana: "oros", rank: "Caballero", glyph: "\u25C6", upright: "Constancia y responsabilidad. Avanza lento pero seguro, sin atajos.", reversed: "Rutina que aburre o terquedad. Un poco de flexibilidad no rompe el plan.", advice: "Lento y seguro tambi\xE9n llega, y llega bien." },
  { id: "reina-oros", name: "Reina de Oros", arcana: "oros", rank: "Reina", glyph: "\u25C6", upright: "Cuidado pr\xE1ctico: una mujer (o tu propia mano) administra bien la casa y el dinero.", reversed: "Desorden en casa o en gastos. Primero lo b\xE1sico: comida, cuentas y descanso.", advice: "Ordena un rinc\xF3n y ordenas tu cabeza." },
  { id: "rey-oros", name: "Rey de Oros", arcana: "oros", rank: "Rey", glyph: "\u25C6", upright: "Estabilidad y buen manejo del dinero. Un hombre pr\xF3spero (o tu disciplina) da seguridad.", reversed: "Solo pensar en dinero enfr\xEDa lo dem\xE1s. La riqueza tambi\xE9n es tiempo y cari\xF1o.", advice: "Que el dinero trabaje para tu vida, no al rev\xE9s." }
];
const SIGNS = [
  { id: "aries", name: "Aries", glyph: "\u2648", dates: "21 mar \u2013 19 abr", element: "Fuego" },
  { id: "tauro", name: "Tauro", glyph: "\u2649", dates: "20 abr \u2013 20 may", element: "Tierra" },
  { id: "geminis", name: "G\xE9minis", glyph: "\u264A", dates: "21 may \u2013 20 jun", element: "Aire" },
  { id: "cancer", name: "C\xE1ncer", glyph: "\u264B", dates: "21 jun \u2013 22 jul", element: "Agua" },
  { id: "leo", name: "Leo", glyph: "\u264C", dates: "23 jul \u2013 22 ago", element: "Fuego" },
  { id: "virgo", name: "Virgo", glyph: "\u264D", dates: "23 ago \u2013 22 sep", element: "Tierra" },
  { id: "libra", name: "Libra", glyph: "\u264E", dates: "23 sep \u2013 22 oct", element: "Aire" },
  { id: "escorpio", name: "Escorpio", glyph: "\u264F", dates: "23 oct \u2013 21 nov", element: "Agua" },
  { id: "sagitario", name: "Sagitario", glyph: "\u2650", dates: "22 nov \u2013 21 dic", element: "Fuego" },
  { id: "capricornio", name: "Capricornio", glyph: "\u2651", dates: "22 dic \u2013 19 ene", element: "Tierra" },
  { id: "acuario", name: "Acuario", glyph: "\u2652", dates: "20 ene \u2013 18 feb", element: "Aire" },
  { id: "piscis", name: "Piscis", glyph: "\u2653", dates: "19 feb \u2013 20 mar", element: "Agua" }
];
const HOROSCOPE_TEXTS = {
  aries: [
    "Hoy tu energ\xEDa va hacia adelante. Un pendiente que tra\xEDas arrastrando se resuelve si lo atacas temprano, sin darle m\xE1s vueltas.",
    "D\xEDa de decisiones r\xE1pidas, Aries. En el dinero, evita prestar lo que no te sobra; en el amor, una palabra directa abre la puerta que esperabas.",
    "Tu impulso es tu fuerza, pero hoy conviene contar hasta diez antes de responder. Una noticia de trabajo o de un proyecto te levanta el \xE1nimo.",
    "Alguien cercano necesita tu empuje, no tu rega\xF1o. Si ordenas un solo pendiente hoy, la semana entera se acomoda mejor.",
    "Buen d\xEDa para empezar eso que vienes posponiendo. No esperes permiso: tu se\xF1al es esta. En la noche, descansa el cuerpo y la cabeza."
  ],
  tauro: [
    "Hoy lo seguro vale doble, Tauro. Un gasto que parec\xEDa necesario puede esperar; en cambio, un gusto sencillo en casa te devuelve la calma.",
    "Tu paciencia rinde frutos: algo que sembraste hace semanas empieza a dar se\xF1ales. En el amor, un gesto vale m\xE1s que mil palabras.",
    "D\xEDa para cuidar el dinero y el cuerpo. Come a tus horas y no cargues pendientes ajenos: cada quien con lo suyo, con cari\xF1o pero con l\xEDmites.",
    "Una pl\xE1tica pendiente con familia se acomoda si la buscas t\xFA primero. Tu palabra tranquila baja cualquier pleito.",
    "Hoy no corras: lo tuyo llega a paso firme. Revisa un papel o una cuenta que traes en la cabeza; quedar\xE1 claro y te quitar\xE1s un peso."
  ],
  geminis: [
    "Tu mente va r\xE1pida hoy, G\xE9minis. Una conversaci\xF3n puede abrirte una oportunidad: escucha completo antes de responder.",
    "D\xEDa de mensajes y noticias. En el dinero, lee dos veces antes de aceptar un trato; en el amor, di lo que sientes sin rodeos.",
    "Tienes dos ideas peleando en tu cabeza. Escr\xEDbelas en papel y la mejor se va a notar sola. Hoy no decidas cansado.",
    "Alguien te busca para contarte algo importante. Guarda el secreto y agradece la confianza: eso vale oro.",
    "Buen d\xEDa para aprender algo nuevo o retomar un curso pendiente. Tu curiosidad hoy te puede traer dinero ma\xF1ana."
  ],
  cancer: [
    "Hoy tu casa y tu gente piden tu atenci\xF3n, C\xE1ncer. Un gesto de cari\xF1o temprano cambia el ambiente de todo el d\xEDa.",
    "Tu intuici\xF3n est\xE1 fina: si algo no te late, hazle caso. En el dinero, evita comprar por tristeza o por antojo del momento.",
    "D\xEDa para perdonar un enojo viejo. No por la otra persona: por tu propio descanso. En la noche, un ba\xF1o caliente y a soltar.",
    "Un recuerdo te visita, pero no te quedes a vivir ah\xED. Lo que viene para ti necesita tus manos libres y tu coraz\xF3n ligero.",
    "Hoy protege tu energ\xEDa: no todo el que pide tu tiempo lo merece. Decir \xABhoy no puedo\xBB tambi\xE9n es amor propio."
  ],
  leo: [
    "Hoy brillas sin esfuerzo, Leo. Una persona importante nota tu trabajo: deja que te vean, no te escondas.",
    "D\xEDa de orgullo bien puesto. En el dinero, un gusto merecido s\xED, pero sin vaciar la bolsa; en el amor, tu generosidad enamora.",
    "Alguien puede querer opacar tu momento. No entres en la pelea: tu luz no se defiende, se nota sola.",
    "Un plan con amigos o familia se arma hoy. Di que s\xED a la invitaci\xF3n: ah\xED hay una noticia que te conviene escuchar.",
    "Hoy tu palabra tiene peso. \xDAsala para animar a alguien que lo necesita; ese gesto regresa a ti multiplicado."
  ],
  virgo: [
    "Hoy el orden te da paz, Virgo. Acomoda un solo rinc\xF3n \u2014 un caj\xF3n, una cuenta, un pendiente \u2014 y la cabeza se te aclara.",
    "D\xEDa de detalles que rinden: revisar, corregir y terminar. En la salud, tu cuerpo pide rutina: come y duerme a tu hora.",
    "No todo tiene que salir perfecto hoy. Lo hecho con cari\xF1o vale m\xE1s que lo perfecto que nunca se entrega.",
    "Una persona agradece tu ayuda de antes. Acepta el agradecimiento sin quitarle importancia: lo que hiciste vali\xF3 mucho.",
    "En el dinero, un gasto chico repetido es el que pesa. Hoy es buen d\xEDa para encontrarlo y cerrarle la llave."
  ],
  libra: [
    "Hoy buscas equilibrio, Libra, y lo encuentras diciendo lo que de verdad quieres, sin adornarlo tanto.",
    "D\xEDa de acuerdos: una pl\xE1tica que tem\xEDas sale mejor de lo esperado si hablas primero del cari\xF1o y luego del problema.",
    "En el amor, un detalle sencillo pesa m\xE1s que un regalo caro. En el dinero, no firmes por compromiso: pide tu tiempo.",
    "Tu gusto por lo bonito hoy te puede traer una oportunidad: arregla tu espacio o tu presentaci\xF3n y observa qu\xE9 pasa.",
    "Dos personas te jalan para lados contrarios. Tu centro es tu respuesta: no tienes que elegir bando para querer a ambos."
  ],
  escorpio: [
    "Hoy ves lo que otros no ven, Escorpio. Una verdad que intu\xEDas se confirma: \xFAsala con calma, no como arma.",
    "D\xEDa de soltar un rencor. No porque la otra persona lo merezca, sino porque ese peso ya te cans\xF3 los hombros.",
    "En el dinero, una deuda o un pago pendiente se acomoda si lo enfrentas hoy. En el amor, tu intensidad bien guiada enamora.",
    "Guarda un secreto que te conf\xEDan. Tu silencio hoy construye una confianza que ma\xF1ana te abre puertas.",
    "Tu energ\xEDa est\xE1 fuerte para terminar algo dif\xEDcil. Empieza por lo que m\xE1s evitas: lo dem\xE1s sale solo despu\xE9s."
  ],
  sagitario: [
    "Hoy te llama lo nuevo, Sagitario: un camino, un plan, una idea de viaje o de estudio. An\xF3talo y dale fecha.",
    "D\xEDa de suerte en lo social: una conversaci\xF3n casual trae una propuesta. Escucha completo antes de decir que no.",
    "Tu franqueza ayuda hoy, pero mide el tono: la verdad con sonrisa entra mejor y logra m\xE1s.",
    "En el dinero, cuidado con gastar por emoci\xF3n del momento. Lo que quieres hoy, ma\xF1ana puede esperar y costar menos.",
    "Buen d\xEDa para moverte: camina, sal, cambia la ruta de siempre. El cuerpo en movimiento te ordena las ideas."
  ],
  capricornio: [
    "Hoy tu constancia se nota, Capricornio. Un paso firme vale m\xE1s que tres promesas: termina lo que ya empezaste.",
    "D\xEDa para hablar de dinero sin pena: una cuenta, un precio o un sueldo se pueden renegociar si llevas tus n\xFAmeros claros.",
    "Tu familia te ve como el fuerte, pero tambi\xE9n mereces descanso. Hoy delega una sola cosa y mira c\xF3mo el mundo no se cae.",
    "Una persona mayor te da un consejo que suena simple y es oro. No lo desprecies por sencillo.",
    "Lo que construyes despacio nadie te lo quita. Hoy revisa tu meta del mes y ajusta un solo n\xFAmero: eso basta."
  ],
  acuario: [
    "Hoy tu idea diferente es justo la que hace falta, Acuario. Dila sin miedo, aunque al principio suene rara.",
    "D\xEDa de comunidad: un amigo o un grupo te necesita, y en ese dar encuentras una respuesta para ti.",
    "En el dinero, una forma nueva de ganar o ahorrar se te ocurre hoy. Escr\xEDbela antes de que se te olvide.",
    "No discutas por ganar: hoy convences m\xE1s con calma y datos que con volumen. Tu rareza es tu marca, \xFAsala.",
    "Un cambio chico en tu rutina \u2014 la hora, el camino, el orden \u2014 te devuelve energ\xEDa que cre\xEDas perdida."
  ],
  piscis: [
    "Hoy tu sensibilidad es un radar, Piscis: sientes el ambiente antes que nadie. \xDAsalo para cuidar, no para cargarte lo ajeno.",
    "D\xEDa de sue\xF1os con mensaje. Anota lo que recuerdes al despertar: ah\xED hay una pista para un pendiente real.",
    "En el amor, tu ternura llega lejos si tambi\xE9n pones un l\xEDmite. Amar no es aguantarlo todo.",
    "El agua te ordena hoy: un ba\xF1o, el mar, un vaso de agua con calma. Tu cuerpo pide pausa y tu cabeza silencio.",
    "Una ayuda que diste sin esperar nada empieza a regresar. Rec\xEDbela sin culpa: el dar y el recibir son el mismo r\xEDo."
  ]
};
const LUCKY_COLORS = ["dorado", "violeta", "verde esmeralda", "rojo quemado", "azul noche", "rosa p\xE1lido", "blanco perla", "turquesa", "cobre", "lavanda"];
const MOON_PHASES = [
  { id: "nueva", name: "Luna nueva", glyph: "\u25CF", intention: "Empezar y pedir", text: "Cielo oscuro y energ\xEDa de inicio. Es el mejor momento para sembrar deseos, empezar proyectos y pedir lo que quieres." },
  { id: "creciente", name: "Luna creciente", glyph: "\u263D", intention: "Atraer y crecer", text: "La luna crece y con ella crece lo que pides: dinero, amor, clientes, fuerzas. Momento de empujar tus planes." },
  { id: "cuarto-creciente", name: "Cuarto creciente", glyph: "\u25D0", intention: "Decidir y actuar", text: "Mitad luz, mitad sombra. Toca ajustar el plan, quitar lo que estorba y seguir avanzando con decisi\xF3n." },
  { id: "gibosa-creciente", name: "Gibosa creciente", glyph: "\u25D0", intention: "Afinar y tener fe", text: "Casi llena. Afina los detalles y ten paciencia: lo que pediste est\xE1 a punto de mostrarse." },
  { id: "llena", name: "Luna llena", glyph: "\u25CB", intention: "Agradecer y soltar", text: "Luz completa: todo se ve claro. Agradece lo que lleg\xF3, cobra lo que te deben y suelta lo que pesa." },
  { id: "gibosa-menguante", name: "Gibosa menguante", glyph: "\u25D1", intention: "Compartir y perdonar", text: "La luz empieza a bajar. Comparte lo que aprendiste y perdona lo que qued\xF3 pendiente." },
  { id: "cuarto-menguante", name: "Cuarto menguante", glyph: "\u25D1", intention: "Limpiar y cerrar", text: "Momento de limpieza: casa, deudas, pleitos y malos h\xE1bitos. Cierra ciclos sin culpa." },
  { id: "menguante", name: "Luna menguante", glyph: "\u263E", intention: "Descansar y soltar", text: "La luna se apaga despacio. Descansa, suelta y prep\xE1rate en silencio para el ciclo que viene." }
];
function moonPhase(date) {
  const synodic = 29.530588853;
  const known = Date.UTC(2e3, 0, 6, 18, 14) / 864e5;
  const days = date.getTime() / 864e5;
  let age = (days - known) % synodic;
  if (age < 0) age += synodic;
  const idx = Math.floor(age / synodic * 8) % 8;
  const illumination = Math.round((1 - Math.cos(2 * Math.PI * age / synodic)) * 50);
  return { phase: MOON_PHASES[idx] ?? MOON_PHASES[0], ageDays: Math.round(age * 10) / 10, illumination };
}
const INTENTIONS = [
  { id: "amor", label: "Amor" },
  { id: "dinero", label: "Dinero" },
  { id: "proteccion", label: "Protecci\xF3n" },
  { id: "trabajo", label: "Trabajo" },
  { id: "salud", label: "Salud" }
];
const RITUALS = [
  // Amor
  {
    id: "vela-rosa-amor",
    title: "Vela rosa para abrir el coraz\xF3n",
    intention: "amor",
    moon: "Luna creciente o llena",
    moonId: "creciente",
    time: "20 minutos",
    free: true,
    materials: ["1 vela rosa", "1 cucharadita de miel", "1 papel y pluma", "Cerillos de madera"],
    steps: ["Escribe en el papel el nombre de la persona o, si es amor propio, tu propio nombre.", "Unta un poco de miel en la vela, de abajo hacia arriba, pensando en el cari\xF1o que quieres atraer.", "Enciende la vela un viernes en la noche y deja que se consuma en un lugar seguro.", "Guarda el papel bajo tu almohada 3 noches y luego qu\xE9malo con cuidado, dando las gracias."]
  },
  {
    id: "bano-rosas",
    title: "Ba\xF1o de rosas y canela",
    intention: "amor",
    moon: "Luna llena",
    moonId: "llena",
    time: "30 minutos",
    free: false,
    materials: ["P\xE9talos de 3 rosas rojas o rosas", "1 raja de canela", "1 litro de agua", "1 vela blanca"],
    steps: ["Hierve el agua con los p\xE9talos y la canela por 5 minutos. Deja que se entibie.", "B\xE1\xF1ate como siempre y al final \xE9chate el agua del cuello hacia abajo, sin enjuagar.", "Mientras cae el agua, repite: \xABMerezco amor bueno y lo recibo\xBB.", "S\xE9cate al aire un momento y ponte ropa limpia de un color claro."]
  },
  {
    id: "carta-luna-amor",
    title: "Carta a la luna para un amor sano",
    intention: "amor",
    moon: "Luna nueva",
    moonId: "nueva",
    time: "15 minutos",
    free: false,
    materials: ["1 papel blanco", "Pluma de tinta roja o rosa", "1 sobre o cajita"],
    steps: ["Escribe una carta describiendo el amor que quieres: c\xF3mo te trata, c\xF3mo te sientes, qu\xE9 comparten.", "Escribe en presente, como si ya fuera real, y sin pedir a una persona en contra de su voluntad.", "L\xE9ela en voz alta mirando al cielo y gu\xE1rdala en el sobre.", "\xC1brela en la siguiente luna llena y agradece lo que haya cambiado."]
  },
  {
    id: "endulzamiento",
    title: "Endulzamiento suave para la pareja",
    intention: "amor",
    moon: "Luna creciente",
    moonId: "creciente",
    time: "10 minutos + 7 d\xEDas",
    free: false,
    materials: ["1 frasco chico con tapa", "Miel", "2 papelitos", "1 vela rosa"],
    steps: ["Escribe tu nombre en un papelito y el de tu pareja en el otro.", "Pon los dos papelitos dentro del frasco, c\xFAbrelos con miel y ci\xE9rralo.", "Enciende la vela rosa junto al frasco y pide dulzura y buena palabra entre ustedes.", "Guarda el frasco en un lugar tranquilo 7 d\xEDas. Este ritual es para suavizar, nunca para obligar."]
  },
  {
    id: "espejo-amor-propio",
    title: "Ritual del espejo: amor propio",
    intention: "amor",
    moon: "Cualquiera",
    moonId: "cualquiera",
    time: "10 minutos",
    free: false,
    materials: ["1 espejo", "1 vela blanca", "Tu perfume favorito"],
    steps: ["En la noche, enciende la vela frente al espejo y m\xEDrate a los ojos.", "Di en voz alta 3 cosas buenas de ti, sin burlarte ni dudar.", "Ponte un poco de tu perfume como quien se viste para alguien importante: t\xFA.", "Repite 7 noches seguidas. El amor bueno empieza por casa."]
  },
  {
    id: "soltar-ex",
    title: "Soltar a un amor del pasado",
    intention: "amor",
    moon: "Luna menguante",
    moonId: "menguante",
    time: "20 minutos",
    free: false,
    materials: ["1 papel y pluma", "1 vela blanca", "1 recipiente seguro para quemar", "Sal"],
    steps: ["Escribe todo lo que te qued\xF3 por decir, sin filtro y sin miedo.", "Lee la carta una vez, en voz baja, y desp\xEDdete dando las gracias por lo aprendido.", "Quema el papel en el recipiente con cuidado y echa una pizca de sal a las cenizas.", "Entierra las cenizas lejos de tu casa o t\xEDralas a la basura fuera de ella."]
  },
  // Dinero
  {
    id: "vela-verde-dinero",
    title: "Vela verde de la abundancia",
    intention: "dinero",
    moon: "Luna creciente",
    moonId: "creciente",
    time: "20 minutos",
    free: true,
    materials: ["1 vela verde", "3 monedas en curso", "1 plato blanco", "Canela en polvo"],
    steps: ["Pon la vela en el plato y las 3 monedas alrededor, formando un tri\xE1ngulo.", "Espolvorea un poco de canela sobre el plato, sin tocar la mecha.", "Enciende la vela un jueves y pide trabajo y dinero bien ganado, con palabras claras.", "Cuando se consuma, guarda las monedas en tu bolsa o monedero: no se gastan."]
  },
  {
    id: "arroz-abundancia",
    title: "Frasco de arroz y monedas",
    intention: "dinero",
    moon: "Luna nueva",
    moonId: "nueva",
    time: "10 minutos",
    free: false,
    materials: ["1 frasco de vidrio con tapa", "Arroz crudo", "7 monedas", "1 hoja de laurel"],
    steps: ["Llena la mitad del frasco con arroz.", "Mete las 7 monedas una por una, pidiendo en voz baja con cada una: trabajo, clientes, pago justo, ahorro, salud para trabajar, gratitud y constancia.", "Escribe en el laurel la palabra \xABabundancia\xBB y ponlo dentro. Tapa el frasco.", "D\xE9jalo cerca de donde guardas tu dinero o tus herramientas de trabajo."]
  },
  {
    id: "laurel-cartera",
    title: "Laurel en la cartera",
    intention: "dinero",
    moon: "Cualquiera",
    moonId: "cualquiera",
    time: "5 minutos",
    free: false,
    materials: ["1 hoja de laurel seca y entera", "Tu cartera o monedero"],
    steps: ["Elige una hoja de laurel bonita y sin roturas.", "P\xE1sala entre tus manos y di: \xABEl dinero llega, se queda y se multiplica con orden\xBB.", "Gu\xE1rdala en el compartimento de los billetes.", "C\xE1mbiala cada luna nueva y tira la vieja a la tierra, dando las gracias."]
  },
  {
    id: "bano-sal-abre-caminos",
    title: "Ba\xF1o de sal y laurel: abre caminos",
    intention: "dinero",
    moon: "Luna menguante para limpiar, creciente para atraer",
    moonId: "menguante",
    time: "25 minutos",
    free: false,
    materials: ["1 pu\xF1o de sal de grano", "5 hojas de laurel", "2 litros de agua"],
    steps: ["Hierve el agua con el laurel, apaga y agrega la sal. Deja entibiar.", "B\xE1\xF1ate normal y al final \xE9chate el agua del cuello hacia abajo.", "Pide que se vaya lo que bloquea tu dinero y que se abran tus caminos de trabajo.", "No te enjuagues en 8 horas. Hazlo 3 d\xEDas seguidos si la racha es dura."]
  },
  {
    id: "limpieza-billetera",
    title: "Limpieza de cartera y cuentas claras",
    intention: "dinero",
    moon: "Cuarto menguante",
    moonId: "cuarto-menguante",
    time: "30 minutos",
    free: false,
    materials: ["Tu cartera completa", "1 vela blanca", "Papel y pluma", "1 trapo limpio"],
    steps: ["Saca todo de tu cartera: tira recibos viejos y papeles que ya no sirven.", "Limpia la cartera con el trapo y ordena los billetes de menor a mayor, todos hacia el mismo lado.", "Enciende la vela y anota en el papel tus deudas y tus ingresos reales, sin asustarte: ver claro es el ritual.", "Guarda la lista donde la veas cada semana y cumple un pago, aunque sea chico."]
  },
  {
    id: "puerta-negocio",
    title: "Agua de canela para la puerta del negocio",
    intention: "dinero",
    moon: "Luna creciente",
    moonId: "creciente",
    time: "15 minutos",
    free: false,
    materials: ["3 rajas de canela", "1 litro de agua", "1 atomizador o cubeta chica"],
    steps: ["Hierve la canela en el agua 10 minutos y deja enfriar.", "Limpia la entrada de tu negocio o de tu casa como de costumbre.", "Roc\xEDa o trapea la entrada con el agua de canela, de afuera hacia adentro, llamando a los clientes.", "Hazlo el primer jueves de luna creciente de cada mes."]
  },
  // Protección
  {
    id: "sal-puerta",
    title: "Sal en la puerta contra malas energ\xEDas",
    intention: "proteccion",
    moon: "Luna menguante",
    moonId: "menguante",
    time: "10 minutos",
    free: true,
    materials: ["Sal de grano", "1 escoba"],
    steps: ["Barre la entrada de tu casa de adentro hacia afuera, sacando todo lo pesado.", "Echa una l\xEDnea delgada de sal en el marco de la puerta, por dentro.", "Di: \xABEn esta casa solo entra lo bueno\xBB.", "A los 3 d\xEDas barre la sal hacia afuera y t\xEDrala a la basura fuera de la casa."]
  },
  {
    id: "vela-blanca-proteccion",
    title: "Vela blanca de protecci\xF3n del hogar",
    intention: "proteccion",
    moon: "Luna llena",
    moonId: "llena",
    time: "15 minutos",
    free: false,
    materials: ["1 vela blanca", "1 vaso de agua", "Cerillos de madera"],
    steps: ["Pon la vela junto al vaso de agua en el centro de tu casa o en tu cuarto.", "Enci\xE9ndela y recorre mentalmente cada cuarto, imagin\xE1ndolo con luz tranquila.", "Pide protecci\xF3n para quienes viven ah\xED y para quien entra con buen coraz\xF3n.", "Deja que la vela se consuma en un lugar seguro y tira el agua a la calle."]
  },
  {
    id: "huevo-limpia",
    title: "Limpia con huevo (tradicional)",
    intention: "proteccion",
    moon: "Cualquiera, mejor en martes o viernes",
    moonId: "cualquiera",
    time: "10 minutos",
    free: false,
    materials: ["1 huevo fresco a temperatura ambiente", "1 vaso con agua", "Sal"],
    steps: ["Pasa el huevo por todo tu cuerpo, de la cabeza a los pies, rezando o pidiendo en silencio que recoja lo pesado.", "No lo aprietes: es un pase suave, con ropa ligera o sobre la ropa.", "Rompe el huevo en el vaso con agua y \xE9chale una pizca de sal sin mirarlo mucho tiempo.", "T\xEDralo al inodoro de inmediato y l\xE1vate las manos. Es una limpia tradicional de alivio, no sustituye al m\xE9dico."]
  },
  {
    id: "romero-humo",
    title: "Humo de romero para limpiar la casa",
    intention: "proteccion",
    moon: "Cuarto menguante",
    moonId: "cuarto-menguante",
    time: "20 minutos",
    free: false,
    materials: ["1 ramito de romero seco", "Cerillos", "1 plato resistente al calor"],
    steps: ["Abre puertas y ventanas para que lo pesado tenga por d\xF3nde salir.", "Enciende la punta del romero, apaga la flama y deja que salga humo.", "Camina por cada cuarto llevando el humo a las esquinas, sin prisa.", "Al terminar, apaga bien el ramito en el plato y agradece en voz alta."]
  },
  {
    id: "amuleto-bolsa",
    title: "Bolsita de protecci\xF3n para traer contigo",
    intention: "proteccion",
    moon: "Luna llena",
    moonId: "llena",
    time: "15 minutos",
    free: false,
    materials: ["1 bolsita de tela negra o morada", "Sal de grano", "1 ramita de ruda o romero seco", "1 piedra chica que te guste"],
    steps: ["Mete en la bolsita un poco de sal, la hierba y la piedra.", "D\xE9jala toda la noche de luna llena junto a una ventana.", "En la ma\xF1ana di: \xABVoy con bien y regreso con bien\xBB y gu\xE1rdala en tu bolsa.", "Si la bolsita se rompe o se pierde, era su trabajo: haz otra sin preocuparte."]
  },
  {
    id: "agua-luna-proteccion",
    title: "Agua de luna para rociar la casa",
    intention: "proteccion",
    moon: "Luna llena",
    moonId: "llena",
    time: "5 minutos + una noche",
    free: false,
    materials: ["1 frasco de vidrio con tapa", "Agua limpia", "1 atomizador"],
    steps: ["Llena el frasco con agua y d\xE9jalo destapado donde le d\xE9 la luz de la luna llena toda la noche.", "En la ma\xF1ana t\xE1palo y p\xE1salo al atomizador.", "Roc\xEDa puertas, ventanas y tu cama pidiendo paz y protecci\xF3n.", "\xDAsala en la misma semana; no es para beber."]
  },
  // Trabajo
  {
    id: "vela-amarilla-trabajo",
    title: "Vela amarilla para conseguir trabajo",
    intention: "trabajo",
    moon: "Luna creciente",
    moonId: "creciente",
    time: "20 minutos",
    free: true,
    materials: ["1 vela amarilla", "Tu curr\xEDculum impreso o una tarjeta con tu nombre y oficio", "1 plato blanco"],
    steps: ["Pon la vela sobre el plato y el papel debajo del plato.", "Enciende la vela un mi\xE9rcoles y di en voz alta el trabajo que buscas, con detalles: lugar, horario, pago justo.", "Deja que se consuma en un lugar seguro.", "Lleva el papel en tu cartera cuando vayas a entrevistas. El ritual acompa\xF1a: t\xFA sigue buscando todos los d\xEDas."]
  },
  {
    id: "entrevista-laurel",
    title: "Laurel y miel antes de una entrevista",
    intention: "trabajo",
    moon: "Cualquiera",
    moonId: "cualquiera",
    time: "10 minutos",
    free: false,
    materials: ["1 hoja de laurel", "1 gotita de miel", "Tus zapatos de la entrevista"],
    steps: ["La noche antes, pon la hoja de laurel dentro de tu zapato derecho.", "En la ma\xF1ana, antes de salir, toca tu lengua con una gotita de miel para pedir palabra dulce y clara.", "Camina a tu entrevista sabiendo que el laurel va contigo.", "Al volver, tira el laurel a la tierra y agradece, salga como salga."]
  },
  {
    id: "escritorio-orden",
    title: "Ritual de orden para el trabajo",
    intention: "trabajo",
    moon: "Luna nueva",
    moonId: "nueva",
    time: "30 minutos",
    free: false,
    materials: ["1 vela blanca", "1 vaso de agua", "Bolsa para tirar lo que no sirve"],
    steps: ["Tira o regala todo lo roto, viejo o in\xFAtil de tu mesa de trabajo.", "Limpia la superficie y pon solo lo que usas cada d\xEDa.", "Enciende la vela y pon el vaso de agua a un lado: pide claridad para tus pendientes.", "Escribe tus 3 metas de trabajo del mes y ponlas donde las veas diario."]
  },
  {
    id: "clientes-canela",
    title: "Canela en la entrada para atraer clientes",
    intention: "trabajo",
    moon: "Primer d\xEDa del mes",
    moonId: "nueva",
    time: "5 minutos",
    free: false,
    materials: ["Canela en polvo", "La puerta de tu negocio o de tu casa"],
    steps: ["El d\xEDa 1 de cada mes, ponte un poco de canela en la palma de la mano derecha.", "P\xE1rate afuera de tu puerta, mirando hacia adentro.", "Sopla la canela hacia adentro diciendo: \xABClientes, trabajo y prosperidad entran a esta casa\xBB.", "No barras la entrada en 24 horas. Es un ritual muy usado por comerciantes."]
  },
  {
    id: "jefe-dificil",
    title: "Endulzar un ambiente pesado en el trabajo",
    intention: "trabajo",
    moon: "Luna creciente",
    moonId: "creciente",
    time: "10 minutos",
    free: false,
    materials: ["1 vaso de agua", "1 cucharada de az\xFAcar", "1 papelito con los nombres del equipo (o solo \xABmi trabajo\xBB)"],
    steps: ["Pon el papelito debajo del vaso con agua y az\xFAcar.", "D\xE9jalo en un rinc\xF3n tranquilo de tu casa, no en la oficina.", "Pide buena palabra y respeto en tu trabajo, sin desearle mal a nadie.", "A los 3 d\xEDas tira el agua a una planta y el papel a la basura."]
  },
  {
    id: "proyecto-nuevo",
    title: "Encender un proyecto nuevo",
    intention: "trabajo",
    moon: "Luna nueva",
    moonId: "nueva",
    time: "25 minutos",
    free: false,
    materials: ["1 vela naranja", "1 papel y pluma", "1 semilla o planta chica"],
    steps: ["Escribe tu proyecto en el papel: qu\xE9 es, para qui\xE9n y para cu\xE1ndo.", "Enciende la vela naranja y lee tu proyecto en voz alta, como una promesa contigo.", "Siembra la semilla o riega tu planta: tu proyecto tambi\xE9n se cuida todos los d\xEDas.", "Guarda el papel en tu cuaderno de trabajo y rev\xEDsalo cada luna nueva."]
  },
  // Salud
  {
    id: "vela-salud",
    title: "Vela blanca por la salud de alguien",
    intention: "salud",
    moon: "Luna llena",
    moonId: "llena",
    time: "15 minutos",
    free: true,
    materials: ["1 vela blanca", "1 papelito con el nombre de la persona", "1 vaso de agua"],
    steps: ["Pon el papelito bajo la vela y el vaso de agua a un lado.", "Enciende la vela y pide salud y fuerza para esa persona, con su nombre completo.", "Qu\xE9date unos minutos en silencio, mand\xE1ndole buenos deseos.", "Este ritual acompa\xF1a el \xE1nimo; nunca sustituye al m\xE9dico ni al tratamiento."]
  },
  {
    id: "bano-eucalipto",
    title: "Ba\xF1o de eucalipto para respirar y soltar",
    intention: "salud",
    moon: "Cualquiera",
    moonId: "cualquiera",
    time: "25 minutos",
    free: false,
    materials: ["Hojas de eucalipto o 1 ramito", "2 litros de agua", "1 toalla"],
    steps: ["Hierve el agua con el eucalipto 5 minutos y deja entibiar.", "En el ba\xF1o, \xE9chate el agua del cuello hacia abajo respirando el vapor con calma.", "Imagina que con cada respiro sueltas cansancio y pesadez.", "Si est\xE1s enfermo de verdad, esto es un apapacho: tu tratamiento m\xE9dico sigue primero."]
  },
  {
    id: "te-gratitud",
    title: "T\xE9 de la noche: ritual de descanso",
    intention: "salud",
    moon: "Cualquiera",
    moonId: "cualquiera",
    time: "15 minutos",
    free: false,
    materials: ["T\xE9 de manzanilla o tila", "Tu taza favorita", "1 libreta chica"],
    steps: ["Prepara el t\xE9 sin el tel\xE9fono en la mano.", "Mientras lo tomas despacio, escribe 3 cosas buenas del d\xEDa, aunque sean chiquitas.", "Escribe tambi\xE9n lo que ma\xF1ana quieres soltar, y cierra la libreta.", "Acu\xE9state sin pantallas un rato. Dormir bien tambi\xE9n es un ritual de salud."]
  },
  {
    id: "sal-dolores",
    title: "Compresa de sal caliente para el cansancio",
    intention: "salud",
    moon: "Cualquiera",
    moonId: "cualquiera",
    time: "15 minutos",
    free: false,
    materials: ["1 taza de sal de grano", "1 trapo o calcet\xEDn limpio de algod\xF3n", "1 sart\xE9n"],
    steps: ["Calienta la sal en el sart\xE9n a fuego bajo, moviendo, sin que queme.", "M\xE9tela en el trapo o calcet\xEDn y ci\xE9rralo bien.", "Ponlo tibio sobre el cuello, los hombros o donde traigas el cansancio, cuidando que no queme.", "Descansa 15 minutos respirando despacio. Si hay dolor fuerte o seguido, ve al m\xE9dico."]
  },
  {
    id: "caminata-luna",
    title: "Caminata bajo la luna para la ansiedad",
    intention: "salud",
    moon: "Luna llena o creciente",
    moonId: "llena",
    time: "20 minutos",
    free: false,
    materials: ["Un lugar seguro para caminar", "Zapatos c\xF3modos"],
    steps: ["Sal a caminar cuando la luna ya se vea, por un lugar seguro y conocido.", "Camina sin aud\xEDfonos los primeros 5 minutos: escucha la noche.", "Con cada paso di en silencio: \xABsuelto\xBB al inhalar, \xABy sigo\xBB al exhalar... o al rev\xE9s, como te nazca.", "Al volver, toma un vaso de agua y anota una sola frase de c\xF3mo te sientes."]
  },
  {
    id: "frasco-calma",
    title: "Frasco de la calma para momentos dif\xEDciles",
    intention: "salud",
    moon: "Luna nueva",
    moonId: "nueva",
    time: "15 minutos",
    free: false,
    materials: ["1 frasco chico con tapa", "Papelitos de colores", "Pluma"],
    steps: ["Escribe en cada papelito una frase que te calme, un recuerdo bonito o el nombre de alguien que te quiere.", "Dobla los papelitos y m\xE9telos en el frasco.", "Cuando la ansiedad apriete, saca uno y l\xE9elo respirando despacio.", "Llena el frasco poco a poco: cada d\xEDa bueno deja un papelito nuevo."]
  },
  { id:"amarre-suave", title:"Amarre suave de amor (sin obligar)", intention:"amor", moon:"Luna creciente", moonId:"creciente", time:"20 minutos", free:false,
    materials:["1 vela roja","1 listón rojo","2 papelitos","Miel"],
    steps:["Escribe tu nombre y el de la persona en los papelitos.","Únelos con una gota de miel y átalos con el listón haciendo un nudo suave.","Enciende la vela roja y pide cercanía y buena comunicación, nunca obligar.","Guarda el atado en un cajón 7 días y observa si la persona se acerca por su voluntad."] },
  { id:"que-me-busque", title:"Para que te busque y te escriba", intention:"amor", moon:"Luna creciente", moonId:"creciente", time:"10 minutos", free:false,
    materials:["1 vela rosa","1 papel","Pluma roja"],
    steps:["Escribe el nombre de la persona y debajo: que me busque con cariño y respeto.","Dobla el papel hacia ti tres veces.","Enciende la vela rosa sobre el papel en un plato seguro.","Déjala consumirse y no mandes mensaje tú: deja que el movimiento venga de la otra persona."] },
  { id:"abre-caminos-llave", title:"Abre caminos con llave y vela", intention:"dinero", moon:"Luna nueva", moonId:"nueva", time:"15 minutos", free:false,
    materials:["1 llave vieja","1 vela amarilla","1 plato"],
    steps:["Pon la llave en el plato y la vela encendida junto a ella.","Di en voz alta qué camino quieres abrir: trabajo, dinero, amor o un trámite.","Deja la llave cerca de tu puerta 7 días.","Cada mañana tócala y sal a hacer tu parte: el ritual abre, tú caminas."] },
  { id:"atraer-dinero-rapido", title:"Atraer dinero: moneda y canela", intention:"dinero", moon:"Luna creciente", moonId:"creciente", time:"10 minutos", free:false,
    materials:["1 moneda dorada","Canela en polvo","1 vela verde"],
    steps:["Pon la moneda en tu mano derecha y espolvorea un poco de canela.","Enciende la vela verde y pide dinero que llegue de forma honesta.","Guarda la moneda en tu cartera y no la gastes en 30 días.","Anota cada ingreso que llegue, aunque sea chico, para ver el movimiento."] },
  { id:"romper-bloqueo", title:"Romper un bloqueo o mala racha", intention:"proteccion", moon:"Luna menguante", moonId:"menguante", time:"20 minutos", free:false,
    materials:["1 vela negra o blanca","Sal","1 papel"],
    steps:["Escribe en el papel lo que sientes bloqueado.","Rodea la vela con un círculo de sal en un plato.","Enciéndela y di: suelto este bloqueo y recupero mi camino.","Al terminar, tira la sal y el papel a la basura fuera de tu casa."] },
  { id:"limpia-energetica", title:"Limpia energética completa", intention:"proteccion", moon:"Cualquiera", moonId:"cualquiera", time:"30 minutos", free:false,
    materials:["Ruda o romero","1 vela blanca","1 vaso de agua"],
    steps:["Pasa la hierba por tu cuerpo de la cabeza a los pies, sin tocarte fuerte.","Enciende la vela y pon el vaso de agua junto a ella.","Quédate en silencio unos minutos respirando despacio.","Tira el agua y la hierba fuera de tu casa al día siguiente."] },
  { id:"proteccion-envidia", title:"Protección contra envidia", intention:"proteccion", moon:"Cualquiera", moonId:"cualquiera", time:"10 minutos", free:false,
    materials:["1 listón rojo","1 vela blanca"],
    steps:["Amarra el listón rojo en tu muñeca izquierda con tres nudos.","Enciende la vela y pide protección para ti y tu casa.","No cuentes tus planes a todo el mundo mientras el listón esté puesto.","Cuando se caiga solo, quémalo o entiérralo y ponte uno nuevo si quieres."] },
  { id:"suerte-juego-negocio", title:"Suerte para negocio y ventas", intention:"trabajo", moon:"Luna creciente", moonId:"creciente", time:"15 minutos", free:false,
    materials:["1 vela amarilla","Miel","1 moneda"],
    steps:["Unta un poco de miel en la vela de abajo hacia arriba.","Pon la moneda junto a la vela y enciéndela antes de abrir tu negocio o publicar tu venta.","Pide clientes buenos y ventas justas.","Guarda la moneda en la caja o cartera del negocio."] },
  { id:"reconciliacion", title:"Reconciliación y perdón", intention:"amor", moon:"Luna nueva", moonId:"nueva", time:"15 minutos", free:false,
    materials:["1 vela rosa","1 papel","Miel"],
    steps:["Escribe lo que quieres sanar con esa persona, sin reclamos.","Pon una gota de miel sobre el papel.","Enciende la vela y pide palabras dulces y un encuentro en paz.","Después, si nace de ti, manda un mensaje corto y amable, sin exigir respuesta."] },
  { id:"salud-fuerza", title:"Salud y fuerza para ti", intention:"salud", moon:"Luna creciente", moonId:"creciente", time:"15 minutos", free:false,
    materials:["1 vela blanca","1 vaso de agua","1 fruta"],
    steps:["Enciende la vela y pon el agua y la fruta frente a ti.","Pide salud y fuerza con tus propias palabras.","Come la fruta despacio y toma el agua.","Este ritual acompaña tu cuidado; no sustituye al médico."] },

];
const NUMEROS = [
  { numero: 1, titulo: "El l\xEDder", texto: "Viniste a abrir camino. Eres de arranques, de ideas propias y de no esperar permiso. Tu destino se mueve cuando tomas la iniciativa.", fuerte: "Decisi\xF3n y valent\xEDa.", cuidado: "No quieras hacerlo todo solo; pedir ayuda no te quita fuerza." },
  { numero: 2, titulo: "El coraz\xF3n que une", texto: "Tu don es unir personas y calmar pleitos. Sientes lo que otros no dicen y tu palabra suave acomoda lo que la fuerza no puede.", fuerte: "Empat\xEDa y paciencia.", cuidado: "No te quedes callado por evitar problemas: tu voz tambi\xE9n cuenta." },
  { numero: 3, titulo: "La voz alegre", texto: "Viniste a comunicar: hablar, escribir, vender, ense\xF1ar. Tu alegr\xEDa abre puertas y tu palabra bien usada es tu mejor herramienta.", fuerte: "Expresi\xF3n y optimismo.", cuidado: "Termina lo que empiezas; no dejes todo a la mitad por aburrimiento." },
  { numero: 4, titulo: "El constructor", texto: "Tu destino es construir cosas que duren: una casa, un negocio, una familia firme. El orden y la constancia son tu magia.", fuerte: "Trabajo y lealtad.", cuidado: "No todo es trabajo: deja espacio para el gusto y el descanso." },
  { numero: 5, titulo: "El alma libre", texto: "Necesitas movimiento y cambio: viajar, aprender, probar. Tu vida mejora cuando no te encierras en una sola rutina.", fuerte: "Adaptaci\xF3n y curiosidad.", cuidado: "Libertad no es huir: cumple tus compromisos antes de cambiar de rumbo." },
  { numero: 6, titulo: "El cuidador", texto: "Tu centro es la familia y el hogar. La gente te busca porque contigo se siente segura; tu cari\xF1o es tu mayor poder.", fuerte: "Responsabilidad y cari\xF1o.", cuidado: "No cargues la vida de todos: cada quien tiene su propio camino." },
  { numero: 7, titulo: "El buscador", texto: "Viniste a entender: estudias, preguntas, observas. Tu destino mezcla lo pr\xE1ctico con lo espiritual, y tu intuici\xF3n es muy fina.", fuerte: "An\xE1lisis e intuici\xF3n.", cuidado: "No te a\xEDsles de m\xE1s; comparte lo que sabes, que ayudas mucho." },
  { numero: 8, titulo: "El poder y el dinero", texto: "Tu camino pasa por el dinero y la autoridad: negocios, mando, resultados. Bien usado, tu poder levanta a mucha gente.", fuerte: "Ambici\xF3n y organizaci\xF3n.", cuidado: "El dinero es herramienta, no el fin: cuida tu salud y tu familia igual que tus cuentas." },
  { numero: 9, titulo: "El coraz\xF3n grande", texto: "Viniste a ayudar y a cerrar ciclos con sabidur\xEDa. Entiendes el dolor ajeno porque has vivido lo tuyo; tu compasi\xF3n sana.", fuerte: "Generosidad y experiencia.", cuidado: "Aprende a soltar: no puedes salvar a todos ni cargar su historia." },
  { numero: 11, titulo: "El inspirador (n\xFAmero maestro)", texto: "Tienes una intuici\xF3n fuera de lo com\xFAn y una luz que inspira a otros, a veces sin darte cuenta. Tu destino es guiar con el ejemplo.", fuerte: "Intuici\xF3n e inspiraci\xF3n.", cuidado: "Cuida tus nervios: tu sensibilidad necesita descanso y silencio." },
  { numero: 22, titulo: "El gran constructor (n\xFAmero maestro)", texto: "Puedes volver realidad proyectos grandes que ayudan a muchos. Sue\xF1as en grande y tambi\xE9n sabes hacer las cuentas.", fuerte: "Visi\xF3n y disciplina.", cuidado: "No te exijas perfecci\xF3n: lo grande se construye paso a paso." }
];
function lifePathNumber(birthDate) {
  const digits = birthDate.replace(/\D/g, "");
  if (digits.length !== 8) return null;
  let sum = digits.split("").reduce((a, d) => a + Number(d), 0);
  while (sum > 9 && sum !== 11 && sum !== 22) {
    sum = String(sum).split("").reduce((a, d) => a + Number(d), 0);
  }
  return sum;
}
function seedHash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}
function pickFrom(items, seed) {
  return items[seed % items.length];
}
export {
  DECK,
  HOROSCOPE_TEXTS,
  INTENTIONS,
  LUCKY_COLORS,
  MOON_PHASES,
  NUMEROS,
  RITUALS,
  SIGNS,
  SUIT_LABEL,
  lifePathNumber,
  moonPhase,
  pickFrom,
  seedHash
};
