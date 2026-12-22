// Loaded first on every page. Three shared jobs:
//  1. Language: English / Spanish / Portuguese switch (same idea as Yacht Bites). Text marked data-i18n="key" is
//     swapped for the translation in COMMON / COMMON_PT below or in the page's own
//     <script type="application/json" id="i18n-es"> / id="i18n-pt">. A key with no Portuguese stays in English.
//     Attributes: data-i18n-attr="placeholder:key;aria-label:key". The choice is remembered; ?lang=es / ?lang=pt work.
//     Visitors whose browser is set to Spanish or Portuguese see that language first.
//  2. Tracking: anonymous counts of page views and clicks (WhatsApp, calls, enquiries, yachts viewed), no cookies.
//     Sent to /api/track, which writes them to the Events tab of the Yachtique Google Sheet.
//  3. Shortlist: hearts on yachts, saved in this browser, compared at /shortlist.
(function () {
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }

  /* ---------------- Language ---------------- */
  var COMMON = {
    "nav.fleet": "Flota", "nav.available": "Disponibles", "nav.locations": "Destinos", "foot.locations": "Todos los destinos", "nav.experiences": "Experiencias", "nav.concierge": "Concierge",
    "nav.about": "Nosotros", "nav.enquire": "Reservar", "nav.menu": "Abrir menú",
    "foot.tag": "Alquiler privado de yates y concierge en Miami, organizado por un solo bróker desde el primer mensaje hasta el muelle.",
    "foot.explore": "Explorar", "foot.fleet": "La flota", "foot.available": "Disponibles esta semana", "foot.shortlist": "Mi selección",
    "foot.concierge": "Concierge", "foot.partners": "Programa de socios", "foot.faq": "Preguntas frecuentes", "foot.terms": "Condiciones de reserva", "foot.privacy": "Política de privacidad",
    "foot.where": "Dónde navegamos", "foot.occasions": "Ocasiones", "foot.contact": "Contacto",
    "foot.rights": "Yachtique. Miami, Florida.",
    "wa.chat": "Chatear por WhatsApp", "wa.ask": "Preguntar por WhatsApp", "wa.short": "WhatsApp",
    "mb.enquire": "Reservar", "mb.request": "Solicitar",
    "btn.enquiry": "Enviar una solicitud", "btn.viewyacht": "Ver yate", "btn.viewfleet": "Ver la flota", "btn.refresh": "Actualizar",
    "save.add": "Guardar en mi selección", "save.remove": "Quitar de mi selección", "save.pill": "Mi selección",
    "card.from": "desde", "card.guests": "invitados", "card.cabin": "camarote", "card.cabins": "camarotes",
    "card.quick": "Vista rápida de",
    "f.length": "Eslora", "f.guests": "Invitados", "f.cabins": "Camarotes", "f.sleeps": "Pernoctan", "f.crew": "Tripulación", "f.builder": "Astillero",
    "f.upto": "Hasta",
    "y.rates": "Tarifas", "y.onboard": "A bordo", "y.availability": "Disponibilidad", "y.theyacht": "El yate",
    "y.departs": "Sale desde", "y.toys": "Juguetes acuáticos", "y.onboardinc": "Incluido a bordo", "f.baths": "Baños", "y.gratuity": "Propina", "y.included": "Incluida", "y.notincluded": "No incluida", "y.tipchoice": "15, 18 o 20 %, a su elección",
    "y.fromprop": "De mi propuesta: yachtique.co/p/{id}",
    "y.weekend": "Viernes a domingo", "y.weekdays": "Lunes a jueves",
    "y.ratesnotedirect": "La propina para la tripulación está incluida. Se aplican un cargo por servicio del 4% y los impuestos. Su cotización final se confirma con la solicitud.",
    "y.ratesnote": "Tarifas desde el punto de salida más económico. Se aplican un cargo por servicio del 4% y los impuestos. La propina no está incluida: lo habitual es del 15 al 18 %, entregada directamente al capitán el día del alquiler, no a través de Yachtique. Su cotización final se confirma con la solicitud.",
    "y.popnote": "Tarifas desde. Se aplican un cargo por servicio del 4% y los impuestos. La propina no está incluida: lo habitual es del 15 al 18 %, entregada directamente al capitán el día del alquiler, no a través de Yachtique. Su cotización final se confirma con la solicitud.",
    "y.apa": "En alquileres de 24 horas o más se cobra por adelantado un fondo de aprovisionamiento (APA) del 35% del precio del alquiler para combustible, amarres, comida y bebida. Lo que no se use se devuelve.",
    "y.noavail": "La disponibilidad de este yate se confirma con la solicitud.",
    "y.full": "Ver todos los detalles", "y.enquire": "Solicitar", "y.photos": "Ver las {n} fotos", "y.photo": "Ver foto",
    "y.similar": "Yates similares", "y.english": "Descripción del yate en inglés.", "y.tap": "Toque un día libre para elegirlo",
    "y.request": "Solicitar", "y.nopay": "Sin pago ahora. Le respondemos con opciones, normalmente en menos de una hora.",
    "y.booked": "{y} está reservado en esta fecha. Envíe su solicitud de todos modos y le sugeriremos yates similares.",
    "y.partial": "{y} tiene otro alquiler ese día. Puede que aún queden horas libres.",
    "y.partialAt": "{y} está reservado {t} ese día. Puede que queden otras horas libres.", "y.bookedAt": "Reservado {t}",
    "t.range": "de {a} a {b}", "t.from": "desde las {a}", "t.and": " y ", "form.taken": "reservado",
    "y.notfound": "Este yate no está disponible", "y.notfound.p": "Puede que haya salido de la flota. Vea los yates que podemos ofrecer hoy.",
    "y.wait": "Un momento", "y.wait.p": "Estamos actualizando la flota. Actualice esta página en unos segundos o escríbanos por WhatsApp.",
    "form.date": "Fecha", "form.guests": "Invitados", "form.duration": "Duración", "form.name": "Nombre", "form.phone": "Teléfono / WhatsApp",
    "form.email": "Correo electrónico", "form.else": "¿Algo más?", "form.else.ph": "Ocasión, punto de salida, peticiones especiales…",
    "form.notsure": "Aún no lo sé", "x.title": "Añadir a su día", "x.food": "Comida a bordo", "x.transport": "Traslado a la marina", "x.decor": "Decoración", "x.dj": "DJ", "x.toys": "Juguetes acuáticos (moto de agua, Seabob)", "x.photo": "Fotógrafo", "x.security": "Seguridad", "y.food": "Comida a bordo", "y.food.p": "Tablas de chef, sliders y sushi de Yacht Bites, entregados en el muelle antes de zarpar. Pida antes de las 4 p. m. del día anterior.", "y.food.btn": "Ver el menú", "form.start": "Hora de salida", "form.flexible": "Flexible", "pay.secure": "Pago seguro con Stripe", "form.departure": "Punto de salida",
    "form.tip": "Propina", "form.tip.note": "Se suma a su total, así que no hay nada que pagar a bordo.", "form.mean": "¿Quiso decir {e}?",
    "cal.free": "Disponible", "cal.partial": "Parcialmente reservado", "cal.full": "Reservado",
    "cal.prev": "Mes anterior", "cal.next": "Mes siguiente",
    "dp.pick": "Elegir fecha", "dp.clear": "Borrar", "dp.close": "Cerrar", "dp.choose": "Elija una fecha",
    "dp.times": "Los horarios se acuerdan con usted", "dp.booked": "reservado", "dp.partial": "parcialmente reservado",
    "crumb.fleet": "La flota", "lang.label": "Idioma",
    "occ.sunset-cruise": "Cruceros al atardecer", "occ.birthday": "Cumpleaños y celebraciones", "occ.bachelorette-bachelor": "Despedidas de soltero y soltera",
    "occ.sandbar-day": "Días en el banco de arena", "occ.corporate": "Corporativo y VIP", "occ.proposal": "Propuestas de matrimonio",
    "area.miami-beach": "Miami Beach y Downtown Miami", "area.coconut-grove-key-biscayne": "Coconut Grove y Key Biscayne",
    "area.fort-lauderdale": "Fort Lauderdale", "area.palm-beach-boca-raton": "Palm Beach y Boca Raton", "area.key-west": "Key West",
    "area.bahamas-bimini": "Bimini y las Bahamas",
    "save.cta": "Guardar", "save.saved": "Guardado", "card.From": "Desde",
    // yacht types and durations from the fleet feed
    "type:Motor Yacht": "Yate a motor", "type:Express Cruiser": "Crucero exprés", "type:Power Catamaran": "Catamarán a motor",
    "type:Sailing catamaran": "Catamarán de vela", "type:Super Yacht": "Superyate", "type:Sport Yacht": "Yate deportivo",
  };
  // Portuguese (Brazil) for the same keys
  var COMMON_PT = { "nav.fleet": "Frota", "nav.available": "Disponíveis", "nav.locations": "Destinos", "foot.locations": "Todos os destinos", "nav.experiences": "Experiências", "nav.concierge": "Concierge", "nav.about": "Sobre nós", "nav.enquire": "Reservar", "nav.menu": "Abrir menu", "foot.tag": "Aluguel privado de iates e concierge em Miami, organizado por um único broker, da primeira mensagem até o píer.", "foot.explore": "Explorar", "foot.fleet": "A frota", "foot.available": "Disponíveis esta semana", "foot.shortlist": "Minha seleção", "foot.concierge": "Concierge", "foot.partners": "Programa de parceiros", "foot.faq": "Perguntas frequentes", "foot.terms": "Condições de reserva", "foot.privacy": "Política de privacidade", "foot.where": "Onde navegamos", "foot.occasions": "Ocasiões", "foot.contact": "Contato", "foot.rights": "Yachtique. Miami, Flórida.", "wa.chat": "Conversar no WhatsApp", "wa.ask": "Perguntar no WhatsApp", "wa.short": "WhatsApp", "mb.enquire": "Reservar", "mb.request": "Solicitar", "btn.enquiry": "Enviar uma solicitação", "btn.viewyacht": "Ver iate", "btn.viewfleet": "Ver a frota", "btn.refresh": "Atualizar", "save.add": "Salvar na minha seleção", "save.remove": "Remover da minha seleção", "save.pill": "Minha seleção", "card.from": "a partir de", "card.guests": "convidados", "card.cabin": "cabine", "card.cabins": "cabines", "card.quick": "Visualização rápida de", "f.length": "Comprimento", "f.guests": "Convidados", "f.cabins": "Cabines", "f.sleeps": "Pernoites", "f.crew": "Tripulação", "f.builder": "Estaleiro", "f.upto": "Até", "y.rates": "Tarifas", "y.onboard": "A bordo", "y.availability": "Disponibilidade", "y.theyacht": "O iate", "y.departs": "Sai de", "y.toys": "Brinquedos aquáticos", "y.onboardinc": "Incluído a bordo", "f.baths": "Banheiros", "y.gratuity": "Gorjeta", "y.included": "Incluída", "y.notincluded": "Não incluída", "y.tipchoice": "15, 18 ou 20%, à sua escolha", "y.fromprop": "Da minha proposta: yachtique.co/p/{id}", "y.weekend": "Sexta a domingo", "y.weekdays": "Segunda a quinta", "y.ratesnotedirect": "A gorjeta da tripulação está incluída. Aplicam-se uma taxa de serviço de 4% e os impostos. Seu orçamento final é confirmado com a solicitação.", "y.ratesnote": "Tarifas a partir do ponto de saída mais econômico. Aplicam-se uma taxa de serviço de 4% e os impostos. A gorjeta não está incluída: o habitual é de 15 a 18%, entregue diretamente ao capitão no dia do passeio, não por meio da Yachtique. Seu orçamento final é confirmado com a solicitação.", "y.popnote": "Tarifas a partir de. Aplicam-se uma taxa de serviço de 4% e os impostos. A gorjeta não está incluída: o habitual é de 15 a 18%, entregue diretamente ao capitão no dia do passeio, não por meio da Yachtique. Seu orçamento final é confirmado com a solicitação.", "y.apa": "Em aluguéis de 24 horas ou mais, é cobrado antecipadamente um fundo de provisões (APA) de 35% do valor do aluguel para combustível, marinas, comida e bebida. O que não for usado é devolvido.", "y.noavail": "A disponibilidade deste iate é confirmada com a solicitação.", "y.full": "Ver todos os detalhes", "y.enquire": "Solicitar", "y.photos": "Ver as {n} fotos", "y.photo": "Ver foto", "y.similar": "Iates semelhantes", "y.english": "Descrição do iate em inglês.", "y.tap": "Toque em um dia livre para escolhê-lo", "y.request": "Solicitar", "y.nopay": "Sem pagamento agora. Respondemos com opções, normalmente em menos de uma hora.", "y.booked": "{y} está reservado nesta data. Envie sua solicitação mesmo assim e sugeriremos iates semelhantes.", "y.partial": "{y} tem outro passeio nesse dia. Ainda pode haver horários livres.", "y.partialAt": "{y} está reservado {t} nesse dia. Pode haver outros horários livres.", "y.bookedAt": "Reservado {t}", "t.range": "das {a} às {b}", "t.from": "a partir das {a}", "t.and": " e ", "form.taken": "reservado", "y.notfound": "Este iate não está disponível", "y.notfound.p": "Ele pode ter saído da frota. Veja os iates que podemos oferecer hoje.", "y.wait": "Um momento", "y.wait.p": "Estamos atualizando a frota. Atualize esta página em alguns segundos ou fale conosco pelo WhatsApp.", "form.date": "Data", "form.guests": "Convidados", "form.duration": "Duração", "form.name": "Nome", "form.phone": "Telefone / WhatsApp", "form.email": "E-mail", "form.else": "Algo mais?", "form.else.ph": "Ocasião, ponto de saída, pedidos especiais…", "form.notsure": "Ainda não sei", "x.title": "Adicione ao seu dia", "x.food": "Comida a bordo", "x.transport": "Transfer até a marina", "x.decor": "Decoração", "x.dj": "DJ", "x.toys": "Brinquedos aquáticos (jet ski, Seabob)", "x.photo": "Fotógrafo", "x.security": "Segurança", "y.food": "Comida a bordo", "y.food.p": "Tábuas do chef, sliders e sushi da Yacht Bites, entregues no píer antes de zarpar. Peça até as 16h do dia anterior.", "y.food.btn": "Ver o cardápio", "form.start": "Horário de saída", "form.flexible": "Flexível", "pay.secure": "Pagamento seguro com Stripe", "form.departure": "Ponto de saída", "form.tip": "Gorjeta", "form.tip.note": "É somada ao seu total, então não há nada a pagar a bordo.", "form.mean": "Você quis dizer {e}?", "cal.free": "Disponível", "cal.partial": "Parcialmente reservado", "cal.full": "Reservado", "cal.prev": "Mês anterior", "cal.next": "Próximo mês", "dp.pick": "Escolher data", "dp.clear": "Limpar", "dp.close": "Fechar", "dp.choose": "Escolha uma data", "dp.times": "Os horários são combinados com você", "dp.booked": "reservado", "dp.partial": "parcialmente reservado", "crumb.fleet": "A frota", "lang.label": "Idioma", "occ.sunset-cruise": "Passeios ao pôr do sol", "occ.birthday": "Aniversários e celebrações", "occ.bachelorette-bachelor": "Despedidas de solteiro e solteira", "occ.sandbar-day": "Dias no banco de areia", "occ.corporate": "Corporativo e VIP", "occ.proposal": "Pedidos de casamento", "area.miami-beach": "Miami Beach e Downtown Miami", "area.coconut-grove-key-biscayne": "Coconut Grove e Key Biscayne", "area.fort-lauderdale": "Fort Lauderdale", "area.palm-beach-boca-raton": "Palm Beach e Boca Raton", "area.key-west": "Key West", "area.bahamas-bimini": "Bimini e Bahamas", "save.cta": "Salvar", "save.saved": "Salvo", "card.From": "A partir de", "type:Motor Yacht": "Iate a motor", "type:Express Cruiser": "Lancha express", "type:Power Catamaran": "Catamarã a motor", "type:Sailing catamaran": "Catamarã à vela", "type:Super Yacht": "Superiate", "type:Sport Yacht": "Iate esportivo" };
  function pageDict(id) { try { var pd = document.getElementById(id); return pd ? JSON.parse(pd.textContent) : {}; } catch (e) { return {}; } }
  function merge(list) { var o = {}; list.forEach(function (src) { for (var k in src) o[k] = src[k]; }); return o; }
  var ES = merge([COMMON, pageDict("i18n-es")]);
  var PT = merge([COMMON_PT, pageDict("i18n-pt")]);
  var DICT = { es: ES, pt: PT };
  var LANGS = ["en", "es", "pt"];

  var params = new URLSearchParams(location.search);
  var asked = params.get("lang");
  // A page can ask for a default (a proposal written for a Spanish-speaking client): <body data-lang-default="es">
  var pageDefault = document.body && document.body.getAttribute("data-lang-default");
  var saved = store("yq_lang");
  var lang = LANGS.indexOf(asked) > -1 ? asked
    : pageDefault === "es" || pageDefault === "pt" ? pageDefault
    : LANGS.indexOf(saved) > -1 ? saved
    : /^es\b/i.test(navigator.language || "") ? "es" : /^pt\b/i.test(navigator.language || "") ? "pt" : "en";
  if (LANGS.indexOf(asked) > -1) store("yq_lang", asked);

  // The translation of a key in the current language, or null (English then shows)
  function tr(key) { var d = DICT[lang]; return d && d[key] != null ? d[key] : null; }
  function t(key, en, vars) {
    var s = tr(key) != null ? tr(key) : en;
    if (vars) for (var v in vars) s = s.split("{" + v + "}").join(vars[v]);
    return s;
  }
  function type(tp) { return t("type:" + tp, tp); }
  function dur(label) {
    if (lang === "es") return String(label).replace(/(\d+)\s*hours?/i, "$1 horas").replace(/Day Trip/i, "excursión de un día").replace(/Multi-day \/ week/i, "Varios días / semana");
    if (lang === "pt") return String(label).replace(/(\d+)\s*hours?/i, "$1 horas").replace(/Day Trip/i, "passeio de um dia").replace(/Multi-day \/ week/i, "Vários dias / semana");
    return label;
  }
  // Booked hours on a partly booked day: [[780, 1020]] -> "from 1:00 pm to 5:00 pm" (Spanish: "de 13:00 a 17:00")
  function clock(m) {
    var h = Math.floor(m / 60) % 24, mi = ("0" + (m % 60)).slice(-2);
    return lang !== "en" ? h + ":" + mi : ((h + 11) % 12 + 1) + ":" + mi + (h < 12 ? " am" : " pm");
  }
  function bookedTimes(ranges) {
    return (ranges || []).map(function (r) {
      return r[1] != null ? t("t.range", "from {a} to {b}", { a: clock(r[0]), b: clock(r[1]) }) : t("t.from", "from {a}", { a: clock(r[0]) });
    }).join(t("t.and", " and "));
  }
  function guests(n) { return n + " " + t("card.guests", "guests"); }
  function cabins(n) { return n + " " + (n === 1 ? t("card.cabin", "cabin") : t("card.cabins", "cabins")); }
  function locale() { return lang === "es" ? "es-US" : lang === "pt" ? "pt-BR" : "en-US"; }

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      if (el._yqEn == null) el._yqEn = el.innerHTML;
      var k = el.getAttribute("data-i18n");
      el.innerHTML = tr(k) != null ? tr(k) : el._yqEn;
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var p = pair.split(":"), a = (p[0] || "").trim(), k = (p[1] || "").trim();
        if (!a || !k) return;
        el._yqAttr = el._yqAttr || {};
        if (el._yqAttr[a] == null) el._yqAttr[a] = el.getAttribute(a) || "";
        el.setAttribute(a, tr(k) != null ? tr(k) : el._yqAttr[a]);
      });
    });
    // WhatsApp links with a prefilled message: data-wa-es / data-wa-pt hold the translated message
    document.querySelectorAll("a[data-wa-es], a[data-wa-pt]").forEach(function (a) {
      if (a._yqHref == null) a._yqHref = a.getAttribute("href");
      var msg = lang !== "en" && a.getAttribute("data-wa-" + lang);
      a.setAttribute("href", msg ? a._yqHref.split("?")[0] + "?text=" + encodeURIComponent(msg) : a._yqHref);
    });
    document.querySelectorAll("[data-dur]").forEach(function (el) {
      if (el._yqEn == null) el._yqEn = el.textContent;
      el.textContent = dur(el._yqEn);
    });
    if (document._yqTitle == null) document._yqTitle = document.title;
    document.title = tr("_title") || document._yqTitle;
    document.querySelectorAll("[data-lang]").forEach(function (b) {
      var on = b.getAttribute("data-lang") === lang;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  var langSubs = [];
  function setLang(l) {
    if (l === lang || LANGS.indexOf(l) < 0) return;
    lang = l;
    store("yq_lang", l);
    apply();
    slSync();
    langSubs.forEach(function (fn) { try { fn(l); } catch (e) {} });
    track("language", { v: l });
  }

  /* ---------------- Tracking ---------------- */
  var source = (function () {
    var saved = null;
    try { saved = JSON.parse(store("yq_src") || "null"); } catch (e) {}
    if (saved && Date.now() - saved.t < 30 * 86400000) return saved.s;
    var u = params.get("utm_source") || params.get("ref");
    var ref = "";
    try { ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : ""; } catch (e) {}
    if (ref === location.hostname) ref = "";
    var s = (u ? u + (params.get("utm_campaign") ? " / " + params.get("utm_campaign") : "") : ref) || "direct";
    store("yq_src", JSON.stringify({ s: s, t: Date.now() }));
    return s;
  })();

  // Partner program: yachtique.co/?p=CODE is remembered for 60 days and sent with the inquiry
  var partner = (function () {
    var p = String(params.get("p") || "").toLowerCase();
    if (/^[a-z0-9-]{2,24}$/.test(p)) { store("yq_partner", JSON.stringify({ c: p, t: Date.now() })); return p; }
    var saved = null;
    try { saved = JSON.parse(store("yq_partner") || "null"); } catch (e) {}
    return saved && Date.now() - saved.t < 60 * 86400000 ? saved.c : "";
  })();

  // Google Ads: an inquiry (form sent or WhatsApp tapped) counts as a lead for the ads
  function adsLead() {
    if (typeof window.gtag !== "function") return;
    window.gtag("event", "conversion", { send_to: "AW-18590271031/59mECMnjwtIdELeMxKBF", transport_type: "beacon" });
  }

  function track(event, data) {
    if (/^(localhost|127\.)/.test(location.hostname)) return;
    data = data || {};
    var body = JSON.stringify({
      e: event, p: location.pathname, y: data.y || "", v: String(data.v || "").slice(0, 120),
      l: lang, s: source, d: window.innerWidth < 800 ? "phone" : "desktop",
    });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }))) return;
    } catch (e) {}
    try { fetch("/api/track", { method: "POST", body: body, keepalive: true, headers: { "Content-Type": "application/json" } }); } catch (e) {}
  }

  // Where on the page a click happened: the nearest data-track label, else the section id
  function placeOf(el) {
    var tagged = el.closest("[data-track]");
    if (tagged) return tagged.getAttribute("data-track");
    var sec = el.closest("section[id], header, footer, .mobilebar, .wa-float, .ybook, dialog");
    if (!sec) return "page";
    return sec.id || (sec.className && String(sec.className).split(" ")[0]) || sec.tagName.toLowerCase();
  }

  /* ---------------- Shortlist ---------------- */
  var SL = "yq_shortlist";
  function slGet() { try { var a = JSON.parse(store(SL) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  var slSubs = [];
  function slSet(a) { store(SL, JSON.stringify(a.slice(0, 12))); slSync(); slSubs.forEach(function (fn) { try { fn(slGet()); } catch (e) {} }); }
  function slToggle(h) {
    var a = slGet(), i = a.indexOf(h);
    if (i > -1) a.splice(i, 1); else a.push(h);
    slSet(a);
    track(i > -1 ? "shortlist_remove" : "shortlist_add", { y: h });
  }
  var pill = null;
  function slSync() {
    var a = slGet();
    document.querySelectorAll("[data-save]").forEach(function (b) {
      var on = a.indexOf(b.getAttribute("data-save")) > -1;
      b.classList.toggle("is-saved", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.setAttribute("aria-label", on ? t("save.remove", "Remove from shortlist") : t("save.add", "Save to shortlist"));
      var txt = b.querySelector(".save__txt");
      if (txt) txt.textContent = on ? t("save.saved", "Saved") : t("save.cta", "Save");
    });
    if (/^\/shortlist/.test(location.pathname)) { if (pill) pill.hidden = true; return; }
    if (!pill && a.length) {
      pill = document.createElement("a");
      pill.className = "slpill";
      pill.href = "/shortlist";
      document.body.appendChild(pill);
    }
    if (pill) {
      pill.hidden = !a.length;
      pill.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.5 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.5 0 5.6 3.5 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>' +
        "<span>" + t("save.pill", "Shortlist") + "</span><b>" + a.length + "</b>";
    }
  }

  /* ---------------- Wiring ---------------- */
  document.addEventListener("click", function (e) {
    var langBtn = e.target.closest("[data-lang]");
    if (langBtn) { e.preventDefault(); setLang(langBtn.getAttribute("data-lang")); return; }
    var save = e.target.closest("[data-save]");
    if (save) { e.preventDefault(); e.stopPropagation(); slToggle(save.getAttribute("data-save")); return; }
    var a = e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (/wa\.me\//.test(href)) { track("whatsapp", { v: placeOf(a), y: a.getAttribute("data-yacht") || "" }); adsLead(); }
    else if (/^tel:/.test(href)) track("call", { v: placeOf(a) });
    else if (/^mailto:/.test(href)) track("email", { v: placeOf(a) });
    else if (/instagram\.com/.test(href)) track("instagram", { v: placeOf(a) });
  }, true);

  // Links to a part of the same page ("Inquire" → #contact) scroll there without adding a step to Back,
  // so Back goes to the page the visitor came from. Links in popups handle themselves.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.closest("dialog")) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash || url.hash === "#") return;
    var el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth" });
    history.replaceState(history.state, "", url.hash);
  });

  // Enquiry forms: record the send, and pass the visit's source and language to the Sheet
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || f.getAttribute("name") !== "enquiry") return;
    [["source", source], ["lang", lang], ["partner", partner]].forEach(function (p) {
      var inp = f.querySelector('input[name="' + p[0] + '"]');
      if (!inp) { inp = document.createElement("input"); inp.type = "hidden"; inp.name = p[0]; f.appendChild(inp); }
      inp.value = p[1];
    });
    var y = f.querySelector('[name="yacht"]');
    track("enquiry", { v: placeOf(f), y: y ? y.value : "" });
    adsLead();
  }, true);

  // Email typos (gmal.com, hotmial.com, .con): a "Did you mean…?" under the field, one tap fixes it.
  // A wrong address means the client never gets our emails.
  var DOMAINS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com", "aol.com", "live.com", "msn.com", "me.com"];
  function near(a, b) {
    if (Math.abs(a.length - b.length) > 2) return false;
    var d = [], i, j;
    for (i = 0; i <= a.length; i++) d[i] = [i];
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length] <= 2;
  }
  function emailFix(v) {
    var m = /^([^@\s]+)@([^@\s]+)$/.exec(v.trim().toLowerCase());
    if (!m) return "";
    var dom = m[2].replace(/\.(con|cmo|ocm|om|co|comm)$/, ".com");
    if (DOMAINS.indexOf(dom) >= 0) return dom === m[2] ? "" : m[1] + "@" + dom;
    for (var k = 0; k < DOMAINS.length; k++) if (near(dom, DOMAINS[k])) return m[1] + "@" + DOMAINS[k];
    return "";
  }
  document.addEventListener("change", function (e) {
    var inp = e.target;
    if (!inp || inp.type !== "email") return;
    var hint = inp.parentNode.querySelector(".form__mean");
    var fix = emailFix(inp.value);
    if (!fix) { if (hint) hint.hidden = true; return; }
    if (!hint) {
      hint = document.createElement("button");
      hint.type = "button"; hint.className = "form__note form__mean link-btn";
      hint.addEventListener("click", function () { inp.value = hint.getAttribute("data-fix"); hint.hidden = true; });
      inp.parentNode.appendChild(hint);
    }
    hint.setAttribute("data-fix", fix);
    hint.textContent = t("form.mean", "Did you mean {e}?", { e: fix });
    hint.hidden = false;
  }, true);

  /* ---------------- The visitor's plan: date, guests, duration ----------------
     Chosen once (hero search, a calendar, a form), then filled in on every page they open next.
     Kept in this browser only; a date in the past is forgotten. ?date=YYYY-MM-DD&guests=8&duration=4%20hours in a link also sets it. */
  var TRIP = "yq_trip";
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function todayKey() { var d = new Date(); return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }
  function tripGet() {
    var t = {};
    try { t = JSON.parse(store(TRIP) || "{}") || {}; } catch (e) {}
    if (t.date && (!/^\d{4}-\d{2}-\d{2}$/.test(t.date) || t.date < todayKey())) delete t.date;
    return t;
  }
  function tripSet(part) {
    var t = tripGet();
    for (var k in part) { if (part[k]) t[k] = String(part[k]); else delete t[k]; }
    store(TRIP, JSON.stringify(t));
  }
  (function fromLink() {
    var d = params.get("date"), g = params.get("guests");
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) tripSet({ date: d });
    if (g && /^\d{1,3}$/.test(g)) tripSet({ guests: g });
    var du = params.get("duration");
    if (du && /^\d{1,2} hours?$/.test(du)) tripSet({ duration: du });
  })();
  // Remember what they pick, wherever they pick it
  document.addEventListener("change", function (e) {
    var el = e.target;
    if (!el || !el.name || el.closest("[data-no-trip]")) return;
    if (el.name === "date") tripSet({ date: el.value });
    else if (el.name === "guests") tripSet({ guests: el.value });
    else if (el.name === "duration" && !/not sure/i.test(el.value)) tripSet({ duration: el.value });
    else if (el.name === "yacht" && el.tagName === "SELECT") tripSet({ yacht: /help me choose/i.test(el.value) ? "" : el.value });
  }, true);
  // Fill empty fields with what they already chose
  function tripFill(root) {
    var t = tripGet();
    (root || document).querySelectorAll('input[name="date"]').forEach(function (i) {
      if (i.value || !t.date || (i.min && t.date < i.min)) return;
      i.value = t.date;
      i.dispatchEvent(new Event("input", { bubbles: true }));
      i.dispatchEvent(new Event("change", { bubbles: true }));
    });
    (root || document).querySelectorAll('[name="guests"]').forEach(function (i) {
      if (i.value || !t.guests) return;
      if (i.tagName === "SELECT") {
        // The hero search offers set sizes: pick the smallest that fits the group
        var best = null;
        [].forEach.call(i.options, function (o) { if (+o.value >= +t.guests && (best === null || +o.value < +best.value)) best = o; });
        if (best) i.value = best.value;
      } else {
        i.value = t.guests;
      }
    });
    (root || document).querySelectorAll('select[name="duration"]').forEach(function (s) {
      if (!t.duration) return;
      [].forEach.call(s.options, function (o) { if ((o.value || o.textContent) === t.duration) s.value = o.value || o.textContent; });
    });
    // Duration cards (yacht page)
    (root || document).querySelectorAll('input[type="radio"][name="duration"]').forEach(function (r) {
      if (t.duration && r.value === t.duration && !r.checked) { r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); }
    });
  }

  window.yq = {
    lang: function () { return lang; }, t: t, type: type, dur: dur, bookedTimes: bookedTimes, guests: guests, cabins: cabins, locale: locale,
    setLang: setLang, onLang: function (fn) { langSubs.push(fn); }, apply: apply,
    track: track,
    shortlist: { get: slGet, set: slSet, toggle: slToggle, sync: slSync, on: function (fn) { slSubs.push(fn); } },
    trip: { get: tripGet, set: tripSet, fill: tripFill },
  };

  function start() {
    apply();
    slSync();
    track("view", { y: document.body.getAttribute("data-yacht") || "" });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  // Fill forms once every script on the page is ready (so calendars and warnings react to the date)
  if (document.readyState === "complete") tripFill();
  else document.addEventListener("DOMContentLoaded", function () { setTimeout(tripFill, 0); });
})();
