(function () {
  "use strict";
  var D = window.UNWRITTEN_DATA;
  var I18N = window.UNWRITTEN_I18N;
  var MXN = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
  var fmt = function (n) { return MXN.format(n); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var findProp = function (id) {
    for (var i = 0; i < D.properties.length; i++) if (D.properties[i].id === id) return D.properties[i];
    return null;
  };

  /* ── i18n ─────────────────────────────────────────────────────────────── */
  var LANG_KEY = "unwritten.lang";
  var lang = localStorage.getItem(LANG_KEY) || "en"; // default: English

  function applyLang(l) {
    var t = I18N[l];
    if (!t) return;
    lang = l;
    localStorage.setItem(LANG_KEY, l);

    // <html lang>
    document.documentElement.setAttribute("lang", t.htmlLang);

    // text content: [data-i18n="key"]
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (t[key] !== undefined) el.innerHTML = t[key];
    });

    // attributes: [data-i18n-attr="attr1:key1,attr2:key2"]
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      var pairs = el.getAttribute("data-i18n-attr").split(",");
      pairs.forEach(function (pair) {
        var parts = pair.split(":");
        var attr = parts[0].trim(), key = parts[1] && parts[1].trim();
        if (key && t[key] !== undefined) el.setAttribute(attr, t[key]);
      });
    });

    // guest options: [data-i18n-guests="n"]
    document.querySelectorAll("[data-i18n-guests]").forEach(function (el) {
      var n = parseInt(el.getAttribute("data-i18n-guests"), 10);
      el.textContent = t.searchGuests.replace("{n}", n);
    });

    // page title & meta description
    if (t.pageTitle) document.title = t.pageTitle;
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && t.metaDesc) metaDesc.setAttribute("content", t.metaDesc);

    // lang-switch button: show the OTHER language label
    var btn = document.getElementById("lang-btn");
    if (btn) {
      btn.setAttribute("aria-label", t.langSwitchLabel);
      btn.textContent = t.langSwitchText;
    }
  }

  // Apply on load
  applyLang(lang);

  // Wire up the button
  var langBtn = document.getElementById("lang-btn");
  if (langBtn) {
    langBtn.removeAttribute("disabled");
    langBtn.addEventListener("click", function () {
      applyLang(lang === "en" ? "es" : "en");
      // Re-render property cards in new language
      renderProperties();
    });
  }

  function renderProperties() {
    var list = document.getElementById("property-list");
    if (!list) return;
    var t = I18N[lang];
    list.innerHTML = D.properties.map(function (p) {
      var a = p.accessibility;
      var access = [
        a.stepFreeAccess ? (lang === "en" ? "Step-free access" : "Acceso sin escalones") : null,
        a.elevator ? (lang === "en" ? "Elevator" : "Elevador") : null,
        a.emergencyButtons ? (lang === "en" ? "Emergency button" : "Botón de emergencia") : null,
        a.fallDetection ? (lang === "en" ? "Fall detection" : "Detección de caídas") : null
      ].filter(Boolean);
      return '<article class="property-card">' +
        '<div class="property-photo" role="img" aria-label="' + esc(t.propPhotoAlt) + ' ' + esc(p.name) + '">' + esc(t.propPhotoPending) + '</div>' +
        '<div class="property-body">' +
        '<div><h3>' + esc(p.name) + '</h3><div class="dest">' + esc(p.destination) + '</div></div>' +
        '<p>' + esc(p.shortDescription) + '</p>' +
        '<p style="font-size:16px;margin:0;color:var(--text-soft)"><strong>' + esc(t.propAccessLabel) + '</strong></p>' +
        '<ul class="tag-list">' + access.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul>' +
        '<a class="btn" href="reservar.html?dest=' + encodeURIComponent(p.id) + '">' + esc(t.propBookBtn) + ' ' + esc(p.name) + '</a>' +
        '</div></article>';
    }).join("");
  }

  /* ---------- Contact links (placeholders from data.js) ---------- */
  var wa = document.getElementById("contact-wa");
  var waMsg = lang === "en" ? "Hello, I need help with my Unwritten stay." : "Hola, necesito ayuda con mi estancia en Unwritten.";
  if (wa) wa.href = "https://wa.me/" + D.contact.whatsappNumber + "?text=" + encodeURIComponent(waMsg);
  var tel = document.getElementById("contact-tel");
  if (tel) tel.href = "tel:" + D.contact.phoneTel;
  var help = document.getElementById("help-link");
  if (help) help.href = "tel:" + D.contact.phoneTel;

  var page = document.body.getAttribute("data-page");

  /* Header del home: transparente sobre el hero, sólido al hacer scroll */
  if (page === "home") {
    var hdr = document.querySelector(".site-header");
    var onScroll = function () { hdr.classList.toggle("is-scrolled", window.scrollY > 40); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ── Navegación por secciones (menú) ───────────────────────────────── */
    // Map: data-nav value → array of section IDs to show
    var NAV_MAP = {
      "propiedades":  ["sec-propiedades"],
      "experiencia":  ["sec-experiencia", "sec-experiencia-det"],
      "confianza":    ["sec-confianza"],
      "contacto":     ["sec-contacto"]
    };
    var allSections = document.querySelectorAll(".site-section");
    var navLinks    = document.querySelectorAll("[data-nav]");

    function showSection(key) {
      var toShow = NAV_MAP[key] || [];
      allSections.forEach(function (s) { s.hidden = toShow.indexOf(s.id) === -1; });
      navLinks.forEach(function (a) {
        a.classList.toggle("nav-active", a.getAttribute("data-nav") === key);
      });
      // Scroll header into view cleanly
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    navLinks.forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        showSection(a.getAttribute("data-nav"));
      });
    });

    // Book button in header → go to reservar.html directly (no change needed)
    // "Find your next stay" CTA in hero was removed

    /* Marquesina / carrusel hero */
    var slides = document.querySelectorAll(".marquee-slide");
    var dots   = document.querySelectorAll(".marquee-dot");
    var current = 0;
    var INTERVAL = 5000; // ms entre transiciones
    var timer;

    function goTo(idx) {
      slides[current].classList.remove("active");
      dots[current].classList.remove("active");
      dots[current].setAttribute("aria-selected", "false");
      current = (idx + slides.length) % slides.length;
      slides[current].classList.add("active");
      dots[current].classList.add("active");
      dots[current].setAttribute("aria-selected", "true");
    }

    function startTimer() {
      clearInterval(timer);
      timer = setInterval(function () { goTo(current + 1); }, INTERVAL);
    }

    if (slides.length > 1) {
      dots.forEach(function (dot) {
        dot.addEventListener("click", function () {
          goTo(parseInt(dot.getAttribute("data-slide"), 10));
          startTimer();
        });
      });
      startTimer();
    }
  }

  /* ================= HOME ================= */
  if (page === "home") {
    renderProperties();

    var sel = document.getElementById("s-dest");
    sel.innerHTML = '<option value="">' + esc(I18N[lang].searchDestPlaceholder) + '</option>' + D.properties.map(function (p) {
      return '<option value="' + esc(p.id) + '">' + esc(p.name) + ' · ' + esc(p.destination) + '</option>';
    }).join("");

    var inp = document.getElementById("s-in"), out = document.getElementById("s-out");
    var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    var iso = today.toISOString().slice(0, 10);
    inp.min = iso; out.min = iso;
    inp.addEventListener("change", function () {
      if (inp.value) { out.min = inp.value; if (out.value && out.value <= inp.value) out.value = ""; }
    });
    document.getElementById("buscar").addEventListener("submit", function (e) {
      if (!sel.value) { e.preventDefault(); sel.focus(); return; }
      if (!inp.value || !out.value || out.value <= inp.value) {
        e.preventDefault(); (inp.value ? out : inp).focus();
      }
    });
    return;
  }

  /* ================= BOOKING ================= */
  if (page !== "booking") return;

  var qs = new URLSearchParams(window.location.search);
  var KEY = "unwritten.booking.v1";
  var state = { step: 1, propId: "", checkIn: "", checkOut: "", guests: 2, accId: "",
    first: "", last: "", email: "", phone: "", accessNeeds: "", diet: "", consent: false, policy: false,
    submitted: null };
  try { var saved = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (saved) state = Object.assign(state, saved); } catch (e) {}
  if (qs.get("dest")) state.propId = qs.get("dest");
  if (qs.get("in")) state.checkIn = qs.get("in");
  if (qs.get("out")) state.checkOut = qs.get("out");
  if (qs.get("guests")) state.guests = parseInt(qs.get("guests"), 10) || state.guests;

  var panel = document.getElementById("step-panel");
  var stepper = document.getElementById("stepper");
  var summaryList = document.getElementById("summary-list");

  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function nights() {
    if (!state.checkIn || !state.checkOut) return 0;
    var n = Math.round((new Date(state.checkOut) - new Date(state.checkIn)) / 86400000);
    return Math.max(0, n);
  }
  function currentAcc() {
    var p = findProp(state.propId);
    if (!p) return null;
    for (var i = 0; i < p.accommodations.length; i++) if (p.accommodations[i].id === state.accId) return p.accommodations[i];
    return null;
  }
  function totals() {
    var acc = currentAcc(), n = nights();
    if (!acc || !n) return null;
    var subtotal = acc.pricePerNight * n;
    var tax = Math.round(subtotal * D.taxRate);
    return { nights: n, subtotal: subtotal, tax: tax, total: subtotal + tax };
  }

  function renderStepper() {
    var items = stepper.querySelectorAll("li");
    items.forEach(function (li) {
      var s = parseInt(li.getAttribute("data-step"), 10);
      if (s === state.step) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
      li.setAttribute("data-done", s < state.step ? "true" : "false");
    });
  }

  function renderSummary() {
    var p = findProp(state.propId), acc = currentAcc(), t = totals();
    var rows = [];
    rows.push(["Propiedad", p ? p.name : "Por elegir"]);
    rows.push(["Llegada", state.checkIn || "Por elegir"]);
    rows.push(["Salida", state.checkOut || "Por elegir"]);
    rows.push(["Huéspedes", state.guests]);
    if (acc) rows.push(["Habitación", acc.name]);
    if (t) {
      rows.push(["Noches", t.nights]);
      rows.push(["Subtotal", fmt(t.subtotal)]);
      rows.push(["Impuestos", fmt(t.tax)]);
      rows.push(["Total estimado", fmt(t.total)]);
    }
    summaryList.innerHTML = rows.map(function (r, i) {
      var cls = r[0] === "Total estimado" ? ' class="total"' : "";
      return "<dt" + cls + ">" + esc(r[0]) + "</dt><dd" + cls + ">" + esc(r[1]) + "</dd>";
    }).join("");
  }

  function errorFor(id, msg) {
    return '<div class="error-text" id="' + id + '-err">' + (msg || "") + "</div>";
  }
  function focusFirstInvalid() {
    var el = panel.querySelector('[aria-invalid="true"]');
    if (el) { el.focus(); return true; }
    return false;
  }

  function render() {
    renderStepper(); renderSummary(); save();
    if (state.step === 1) renderStep1();
    else if (state.step === 2) renderStep2();
    else if (state.step === 3) renderStep3();
    else if (state.step === 4) renderStep4();
    else renderConfirm();
    panel.focus({ preventScroll: false });
  }

  /* Step 1 */
  function renderStep1() {
    var opts = D.properties.map(function (p) {
      return '<option value="' + esc(p.id) + '"' + (p.id === state.propId ? " selected" : "") + ">" + esc(p.name) + " · " + esc(p.destination) + "</option>";
    }).join("");
    panel.innerHTML =
      '<h2 tabindex="-1">Elige tus fechas</h2>' +
      '<p>Te mostraremos las habitaciones disponibles para estas fechas.</p>' +
      '<form id="f1" novalidate><div class="form-grid">' +
      '<div class="field full"><label for="b-prop">Propiedad</label><select id="b-prop" name="prop"><option value="">Elige una propiedad</option>' + opts + '</select>' + errorFor("b-prop") + '</div>' +
      '<div class="field"><label for="b-in">Fecha de llegada</label><input id="b-in" type="date" value="' + esc(state.checkIn) + '" aria-describedby="b-in-err">' + errorFor("b-in") + '</div>' +
      '<div class="field"><label for="b-out">Fecha de salida</label><input id="b-out" type="date" value="' + esc(state.checkOut) + '" aria-describedby="b-out-err">' + errorFor("b-out") + '</div>' +
      '<div class="field full"><label for="b-guests">Número de huéspedes</label><select id="b-guests">' +
      [1, 2, 3, 4].map(function (n) { return '<option value="' + n + '"' + (n === state.guests ? " selected" : "") + ">" + n + (n === 1 ? " huésped" : " huéspedes") + "</option>"; }).join("") +
      '</select></div></div>' +
      '<div class="actions"><span></span><button class="btn" type="submit">Continuar</button></div></form>';

    var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    var iso = today.toISOString().slice(0, 10);
    var bin = document.getElementById("b-in"), bout = document.getElementById("b-out");
    bin.min = iso; bout.min = iso;
    document.getElementById("f1").addEventListener("submit", function (e) {
      e.preventDefault();
      var prop = document.getElementById("b-prop"), err = {};
      state.propId = prop.value;
      state.checkIn = bin.value; state.checkOut = bout.value;
      state.guests = parseInt(document.getElementById("b-guests").value, 10);
      if (!state.propId) err["b-prop"] = "Elige una propiedad.";
      if (!state.checkIn) err["b-in"] = "Indica la fecha de llegada.";
      if (!state.checkOut) err["b-out"] = "Indica la fecha de salida.";
      else if (state.checkIn && state.checkOut <= state.checkIn) err["b-out"] = "La salida debe ser posterior a la llegada.";
      var keys = Object.keys(err);
      keys.forEach(function (k) {
        document.getElementById(k).setAttribute("aria-invalid", "true");
        document.getElementById(k + "-err").textContent = err[k];
      });
      if (keys.length) { save(); focusFirstInvalid(); return; }
      state.accId = ""; state.step = 2; render();
    });
  }

  /* Step 2 */
  function renderStep2() {
    var p = findProp(state.propId);
    if (!p || !nights()) { state.step = 1; return render(); }
    var rooms = p.accommodations.filter(function (a) { return a.maxGuests >= state.guests; });
    var html =
      '<h2 tabindex="-1">Elige tu habitación</h2>' +
      '<p>' + esc(p.name) + ' · ' + nights() + (nights() === 1 ? " noche" : " noches") + ' · ' + state.guests + (state.guests === 1 ? " huésped" : " huéspedes") + '</p>';
    if (!rooms.length) {
      html += '<div class="notice">No hay habitaciones para ' + state.guests + ' huéspedes en esta propiedad. Cambia el número de huéspedes o escríbenos.</div>';
    }
    html += '<div role="radiogroup" aria-labelledby="rooms-label">';
    html += '<p id="rooms-label" class="sr-only">Habitaciones disponibles</p>';
    rooms.forEach(function (a) {
      var t = a.pricePerNight * nights();
      var selected = a.id === state.accId;
      html += '<div class="room-option" role="radio" tabindex="0" aria-checked="' + selected + '" data-id="' + esc(a.id) + '">' +
        '<h3>' + esc(a.name) + '</h3>' +
        '<div class="meta">Hasta ' + a.maxGuests + ' huéspedes · ' + esc(a.beds) + '</div>' +
        '<div class="meta">' + (a.accessible ? "Habitación accesible" : "Habitación estándar (no es accesible)") + '</div>' +
        '<div class="meta">Incluye: ' + a.includes.map(esc).join(", ") + '</div>' +
        '<div class="price">' + fmt(t) + ' <span style="font-size:16px;font-weight:400">antes de impuestos (' + fmt(a.pricePerNight) + ' por noche)</span></div>' +
        '</div>';
    });
    html += '</div>';
    html += '<p class="error-text" id="acc-err"></p>';
    html += '<p class="notice">Servicios opcionales como private chef, traslados o terapias se agregan aparte y nunca están incluidos en la tarifa.</p>';
    html += '<div class="actions"><button class="btn btn-secondary" type="button" id="back">Atrás</button>' +
      '<button class="btn" type="button" id="next" ' + (rooms.length ? "" : "disabled") + '>Continuar</button></div>';
    panel.innerHTML = html;

    var cards = panel.querySelectorAll(".room-option");
    function pick(card) {
      state.accId = card.getAttribute("data-id");
      cards.forEach(function (c) { c.setAttribute("aria-checked", c === card ? "true" : "false"); });
      renderSummary(); save();
    }
    cards.forEach(function (c) {
      c.addEventListener("click", function () { pick(c); });
      c.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(c); }
      });
    });
    document.getElementById("back").addEventListener("click", function () { state.step = 1; render(); });
    document.getElementById("next").addEventListener("click", function () {
      if (!state.accId) {
        document.getElementById("acc-err").textContent = "Elige una habitación para continuar.";
        if (cards[0]) cards[0].focus();
        return;
      }
      state.step = 3; render();
    });
  }

  /* Step 3 */
  function renderStep3() {
    panel.innerHTML =
      '<h2 tabindex="-1">Tus datos</h2>' +
      '<p>Solo pedimos lo necesario para confirmar tu reserva. No necesitas crear una cuenta.</p>' +
      '<form id="f3" novalidate><div class="form-grid">' +
      field("g-first", "Nombre", "text", state.first, "given-name") +
      field("g-last", "Apellidos", "text", state.last, "family-name") +
      field("g-email", "Correo electrónico", "email", state.email, "email") +
      field("g-phone", "Teléfono (con lada)", "tel", state.phone, "tel", "Incluye lada. Ejemplo: +52 999 123 4567") +
      '<div class="field full"><label for="g-access">Necesidades de accesibilidad (opcional)</label>' +
      '<textarea id="g-access" rows="3" placeholder="Por ejemplo: silla de ruedas, barras de apoyo en la ducha">' + esc(state.accessNeeds) + '</textarea></div>' +
      '<div class="field full"><label for="g-diet">Preferencias de alimentación (opcional)</label>' +
      '<input id="g-diet" type="text" value="' + esc(state.diet) + '" placeholder="Por ejemplo: sin gluten, vegetariano"></div>' +
      '<div class="full checkbox-row"><input id="g-consent" type="checkbox"' + (state.consent ? " checked" : "") + ' aria-describedby="g-consent-err"><label for="g-consent">Acepto que Unwritten use mis datos para gestionar mi reserva, según el aviso de privacidad (pendiente de publicar).</label></div>' +
      '<div class="full">' + errorFor("g-consent") + '</div>' +
      '</div>' +
      '<div class="actions"><button class="btn btn-secondary" type="button" id="back">Atrás</button><button class="btn" type="submit">Revisar mi reserva</button></div></form>';

    document.getElementById("back").addEventListener("click", function () { save3(); state.step = 2; render(); });
    document.getElementById("f3").addEventListener("submit", function (e) {
      e.preventDefault();
      save3();
      var err = {};
      if (!state.first.trim()) err["g-first"] = "Escribe tu nombre.";
      if (!state.last.trim()) err["g-last"] = "Escribe tus apellidos.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email)) err["g-email"] = "Revisa el correo. Ejemplo: nombre@correo.com";
      if (state.phone.replace(/\D/g, "").length < 10) err["g-phone"] = "Escribe un teléfono de al menos 10 dígitos.";
      if (!state.consent) err["g-consent"] = "Debes aceptar para continuar.";
      var keys = Object.keys(err);
      ["g-first", "g-last", "g-email", "g-phone"].forEach(function (id) {
        var input = document.getElementById(id);
        if (err[id]) { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", id + "-err"); }
        else { input.removeAttribute("aria-invalid"); }
      });
      document.querySelectorAll(".error-text").forEach(function (el) { el.textContent = ""; });
      keys.forEach(function (k) { var el = document.getElementById(k + "-err"); if (el) el.textContent = err[k]; });
      if (keys.length) { save(); if (!focusFirstInvalid()) document.getElementById("g-consent").focus(); return; }
      state.step = 4; render();
    });
  }
  function save3() {
    var g = function (id) { var el = document.getElementById(id); return el ? el : null; };
    if (g("g-first")) {
      state.first = g("g-first").value; state.last = g("g-last").value;
      state.email = g("g-email").value.trim(); state.phone = g("g-phone").value.trim();
      state.accessNeeds = g("g-access").value.trim(); state.diet = g("g-diet").value.trim();
      state.consent = g("g-consent").checked;
    }
    save();
  }
  function field(id, label, type, value, ac, hint) {
    return '<div class="field"><label for="' + id + '">' + label + '</label>' +
      (hint ? '<span class="hint" id="' + id + '-hint">' + hint + '</span>' : "") +
      '<input id="' + id + '" type="' + type + '" value="' + esc(value) + '" autocomplete="' + ac + '"' + (hint ? ' aria-describedby="' + id + '-hint ' + id + '-err"' : ' aria-describedby="' + id + '-err"') + '>' +
      errorFor(id) + '</div>';
  }

  /* Step 4 */
  function renderStep4() {
    var p = findProp(state.propId), acc = currentAcc(), t = totals();
    panel.innerHTML =
      '<h2 tabindex="-1">Revisa tu reserva</h2>' +
      '<div class="review"><dl>' +
      '<dt>Propiedad</dt><dd>' + esc(p.name) + ', ' + esc(p.destination) + '</dd>' +
      '<dt>Fechas</dt><dd>' + esc(state.checkIn) + ' a ' + esc(state.checkOut) + ' (' + t.nights + (t.nights === 1 ? " noche" : " noches") + ')</dd>' +
      '<dt>Habitación</dt><dd>' + esc(acc.name) + ' · ' + state.guests + (state.guests === 1 ? " huésped" : " huéspedes") + '</dd>' +
      '<dt>Incluye</dt><dd>' + acc.includes.map(esc).join(", ") + '</dd>' +
      '<dt>Servicios opcionales</dt><dd>No incluidos. Puedes agregarlos después, con costo adicional.</dd>' +
      '<dt>Total estimado</dt><dd>' + fmt(t.total) + ' (incluye impuestos)</dd>' +
      '<dt>Huésped</dt><dd>' + esc(state.first) + ' ' + esc(state.last) + '<br>' + esc(state.email) + '<br>' + esc(state.phone) + '</dd>' +
      (state.accessNeeds ? '<dt>Accesibilidad</dt><dd>' + esc(state.accessNeeds) + '</dd>' : "") +
      (state.diet ? '<dt>Alimentación</dt><dd>' + esc(state.diet) + '</dd>' : "") +
      '<dt>Cancelación</dt><dd>' + esc(D.policies.cancellation) + '</dd>' +
      '<dt>Entrada y salida</dt><dd>Entrada desde las ' + D.policies.checkInFrom + ', salida hasta las ' + D.policies.checkOutUntil + '.</dd>' +
      '</dl></div>' +
      '<div class="checkbox-row" style="margin-top:24px"><input id="r-policy" type="checkbox"' + (state.policy ? " checked" : "") + ' aria-describedby="r-policy-err"><label for="r-policy">He leído la política de cancelación y las condiciones de pago.</label></div>' +
      errorFor("r-policy") +
      '<div class="notice"><strong>Esta versión no cobra nada.</strong> Al enviar, tu solicitud se registra y nuestro equipo te confirma por correo. El pago en línea se habilitará con el proveedor de pagos.</div>' +
      '<div class="actions"><button class="btn btn-secondary" type="button" id="back">Atrás</button><button class="btn" type="button" id="send">Enviar solicitud de reserva</button></div>';

    document.getElementById("back").addEventListener("click", function () { state.step = 3; render(); });
    document.getElementById("send").addEventListener("click", function () {
      var ok = document.getElementById("r-policy").checked;
      state.policy = ok; save();
      var er = document.getElementById("r-policy-err");
      if (!ok) {
        er.textContent = "Confirma que leíste las condiciones para continuar.";
        document.getElementById("r-policy").setAttribute("aria-invalid", "true");
        document.getElementById("r-policy").focus();
        return;
      }
      // TODO: enviar a la API de reservas / PMS. Hoy solo se guarda localmente.
      state.submitted = { ref: "SOL-" + Math.random().toString(36).slice(2, 8).toUpperCase(), at: new Date().toISOString() };
      state.step = 5; render();
    });
  }

  /* Confirmation */
  function renderConfirm() {
    var p = findProp(state.propId), acc = currentAcc(), t = totals();
    panel.innerHTML =
      '<div class="confirm-box"><h2 tabindex="-1">Recibimos tu solicitud</h2>' +
      '<p>Tu número de referencia es:</p><p class="code">' + esc(state.submitted.ref) + '</p>' +
      '<p>Te enviaremos la confirmación a <strong>' + esc(state.email) + '</strong>. Guarda este número por si necesitas ayuda.</p>' +
      '<div class="notice">Esta referencia es provisional hasta que el equipo confirme la disponibilidad.</div>' +
      '<p>' + esc(p.name) + ' · ' + esc(state.checkIn) + ' a ' + esc(state.checkOut) + ' · ' + esc(acc.name) + ' · Total estimado ' + fmt(t.total) + '</p>' +
      '<div class="actions"><a class="btn btn-secondary" href="index.html">Volver al inicio</a>' +
      '<button class="btn" type="button" id="new">Hacer otra reserva</button></div></div>';
    document.getElementById("new").addEventListener("click", function () {
      state = { step: 1, propId: "", checkIn: "", checkOut: "", guests: 2, accId: "", first: "", last: "", email: "", phone: "", accessNeeds: "", diet: "", consent: false, policy: false, submitted: null };
      save(); render();
    });
  }

  // Pasos 3 y 4 solo tienen sentido si ya hay propiedad y fechas.
  if (state.step > 1 && (!state.propId || !nights())) state.step = 1;
  if (state.step > 2 && !state.accId) state.step = 2;
  render();
})();
