(function () {
  "use strict";

  const config = window.BOLDS_CONFIG;
  const I18N = window.BOLDS_I18N;
  const LANGS = ["uz", "ru", "en"];
  const STORAGE_KEY = "bolds.lang";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  let lang = initialLang();
  let result = null;   // { type: "ok" | "error" | "manual", data }
  let sending = false;
  const errors = {};   // field -> i18n key

  function initialLang() {
    const fromUrl = new URLSearchParams(location.search).get("lang");
    if (LANGS.includes(fromUrl)) return fromUrl;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (LANGS.includes(saved)) return saved;
    } catch (e) { /* storage blocked */ }
    return "uz";
  }

  function t(path) {
    return path.split(".").reduce((node, key) => (node == null ? node : node[key]), I18N[lang]);
  }

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, value]) => {
      if (key === "class") node.className = value;
      else node.setAttribute(key, value);
    });
    node.append(...children.filter((c) => c != null));
    return node;
  }

  // plain string or { uz, ru, en }
  const local = (value) => (value && typeof value === "object" ? value[lang] || "" : value || "");
  const telHref = (phone) => "tel:" + phone.replace(/[^\d+]/g, "");
  const external = (href, text, cls) => el("a", { href, target: "_blank", rel: "noopener noreferrer", class: cls || "" }, text);
  const handle = (url) => "@" + url.split("/").filter(Boolean).pop();
  const language = (code) => config.languages.find((l) => l.code === code);
  const telegramUrl = () => config.contacts.telegramBot || config.contacts.telegram;
  const phones = () => [config.contacts.phone, config.contacts.phone2].filter(Boolean);

  const pad2 = (n) => String(n).padStart(2, "0");

  // 24x24 stroke icons (constant markup only)
  const ICONS = {
    written: '<path d="M14 3H6v18h12V7zM14 3v4h4M9 12h6M9 16h6"/>',
    notary: '<circle cx="12" cy="9" r="6"/><path d="m9.500 9 1.8 1.8L14.5 7.600M8.500 14l-1.500 7 5-2.500 5 2.500-1.500-7"/>',
    apostille: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    specialized: '<path d="M12 4v16M7 20h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
    interpreting: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    localization: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M3 9h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5zM3 13l9 5 9-5"/>',
    pin: '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    telegram: '<path d="M21 4 3 11l6 2 2 6 3-4 5 4zM9 13l12-9"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  };
  function icon(name) {
    const span = el("span", { "aria-hidden": "true" });
    span.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24">' + ICONS[name] + "</svg>";
    return span.firstChild;
  }

  /* ---------- rendering ---------- */

  function fillSelect(select, options, fallback) {
    const current = select.value;
    select.replaceChildren(...options.map(([value, text]) => el("option", { value }, text)));
    select.value = options.some(([value]) => value === current) ? current : (fallback ?? options[0][0]);
  }

  function renderSelects() {
    const languages = config.languages.map((l) => [l.code, l.name[lang]]);
    const optional = [["", t("form.notSelected")], ...languages];
    fillSelect($("#cType"), Object.keys(config.pricing.types).map((id) => [id, t("calc.types." + id)]));
    fillSelect($("#cFrom"), languages, "uz");
    fillSelect($("#cTo"), languages, "en");
    fillSelect($("#cUrgency"), Object.entries(config.pricing.urgency).map(([id, k]) =>
      [id, t("calc.urgencies." + id) + (config.pricing.enabled && k !== 1 ? " (×" + k + ")" : "")]));
    fillSelect($("#fService"), [["", t("form.choose")], ...config.services.map((id) => [id, t("services.items." + id + ".name")])]);
    fillSelect($("#fFrom"), optional);
    fillSelect($("#fTo"), optional);
  }

  function renderLists() {
    $("#serviceList").replaceChildren(...config.services.map((id) => {
      const name = t("services.items." + id + ".name");
      return el("li", { class: "card service" }, icon(id in ICONS ? id : "written"),
        el("h3", {}, el("a", { href: "#order", "data-service": id }, name)),
        el("p", {}, t("services.items." + id + ".text")),
        el("ul", { class: "chips" }, ...t("services.items." + id + ".docs").map((doc) => el("li", {}, doc))));
    }));
    $("#priceRows").replaceChildren(...config.priceList.map((item) => {
      const name = t("priceList.items." + item.id);
      const ask = t("priceList.ask");
      // narrow no-break spaces between thousands
      const price = item.price == null
        ? el("a", { href: "#order", class: "price-ask", "data-service": item.service, "aria-label": ask + ": " + name }, ask)
        : t("priceList.from").replace("{price}", formatUZS(item.price).replace(/\u00a0/g, "\u202f"));
      return el("tr", {}, el("th", { scope: "row" }, name), el("td", {}, price));
    }));
    $("#langList").replaceChildren(...config.languages.map((l) =>
      el("li", {}, el("b", { "aria-hidden": "true" }, l.code), el("span", {}, l.name[lang]))));
    $("#stepList").replaceChildren(...t("process.items").map((item, i) =>
      el("li", { class: "card" }, el("b", { "aria-hidden": "true" }, String(i + 1)), el("h3", {}, item.title), el("p", {}, item.text))));

    const open = $$("#faqList details").map((d) => d.open);
    $("#faqList").replaceChildren(...t("faq.items").map((item, i) => {
      const details = el("details", {}, el("summary", {}, item.q), el("p", {}, item.a));
      details.open = Boolean(open[i]);
      return details;
    }));

    // only facts that follow from the config, plus the manually confirmed ones in config.stats
    const hours = local(config.contacts.hours);
    const space = hours.indexOf(" ");
    const facts = [
      { icon: "apostille", value: config.languages.length, label: t("trust.languages") },
      { icon: "layers", value: config.services.length, label: t("trust.services") },
      config.services.includes("notary") ? { icon: "notary", value: t("trust.notary"), label: t("trust.notaryNote") } : null,
      { icon: "shield", value: t("trust.nda"), label: t("trust.ndaNote") },
      // "Du–Ju 09:00–17:00" -> big time, small days
      hours ? { icon: "clock", value: hours.slice(space + 1), label: t("contacts.hours") + (space > 0 ? ", " + hours.slice(0, space) : "") } : null,
      ...config.stats.map((s) => ({ icon: "written", value: s.value, label: local(s.label) })),
    ].filter((s) => s && s.value);
    $("#trustList").replaceChildren(...facts.map((s) =>
      el("li", {}, icon(s.icon), el("div", {}, el("strong", {}, String(s.value)), el("span", {}, s.label)))));

    $("#clients").hidden = !config.clients.length;
    $("#clientList").replaceChildren(...config.clients.map((client) =>
      el("li", {}, client.logo
        ? el("img", { src: client.logo, alt: client.name, width: client.width || 160, height: client.height || 48, loading: "lazy" })
        : client.name || client)));

    $("#reviews").hidden = !config.reviews.length;
    $("#quoteList").replaceChildren(...config.reviews.map((q) =>
      el("li", {}, el("blockquote", {}, local(q.text)),
        el("footer", {}, [local(q.name), local(q.role)].filter(Boolean).join(", ")))));
  }

  // the third-party map is requested only once the visitor gets close to it
  let mapSrc = "";
  let mapNear = !("IntersectionObserver" in window);
  function loadMap() {
    const frame = $("#map");
    if (mapSrc && frame.getAttribute("src") !== mapSrc) frame.setAttribute("src", mapSrc);
  }
  // the empty frame stays invisible until it loads, so the placeholder shows through
  $("#map").addEventListener("load", (e) => {
    if (e.target.getAttribute("src")) e.target.classList.add("is-loaded");
  });
  if (!mapNear) {
    const watcher = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      watcher.disconnect();
      mapNear = true;
      loadMap();
    }, { rootMargin: "200px" });
    watcher.observe($("#mapBox"));
  }

  // shows the map only when mapUrl carries a "pt=lng,lat" point
  function renderMap() {
    let point = null;
    try { point = new URL(config.contacts.mapUrl).searchParams.get("pt"); } catch (e) { /* no map */ }
    $("#mapBox").hidden = !point;
    if (!point) return;
    $("#mapOpen").href = config.contacts.mapUrl;
    const src = "https://yandex.uz/map-widget/v1/?" + new URLSearchParams({
      ll: point, z: "16", pt: point + ",pm2rdm", lang: { uz: "uz_UZ", ru: "ru_RU", en: "en_US" }[lang],
    });
    const frame = $("#map");
    frame.title = t("contacts.map");
    mapSrc = src;
    if (mapNear) loadMap();
  }

  // missing values are simply not rendered
  function renderContacts() {
    const c = config.contacts;
    ["#topPhone", "#menuPhone", "#heroPhone", "#closingPhone", "#bizPhone"].forEach((id) => {
      const a = $(id);
      a.hidden = !c.phone;
      if (c.phone) { a.href = telHref(c.phone); a.textContent = c.phone; }
    });
    $("#topHours").textContent = local(c.hours);
    $("#topAddress").textContent = local(c.address);
    $("#topAddress").hidden = !local(c.address);

    const link = (id, url) => {
      const a = $(id);
      a.hidden = !url;
      if (url) a.href = url;
    };
    link("#topTelegram", c.telegram);
    link("#noteTelegram", telegramUrl());
    link("#barTelegram", telegramUrl());
    // mobile bar: Telegram takes the call button's place only when configured
    const call = $("#barCall");
    call.hidden = Boolean(telegramUrl()) || !c.phone;
    if (c.phone) call.href = telHref(c.phone);

    $("#fileNote strong").textContent = t(telegramUrl() ? "card.fileTitle" : "card.fileTitleUnavailable");

    const row = (label, ...value) => el("div", {}, el("span", {}, label), el("div", {}, ...value));
    $("#contacts").replaceChildren(...[
      local(c.address) ? row(t("contacts.address"), local(c.address)) : null,
      local(c.hours) ? row(t("contacts.hours"), local(c.hours)) : null,
      phones().length ? row(t("contacts.phone"), ...phones().map((p) => el("a", { href: telHref(p) }, p))) : null,
    ].filter(Boolean));

    const pill = (url, name, text) => {
      if (!url) return null;
      const a = external(url, text);
      a.prepend(icon(name));
      return a;
    };
    let point = null;
    try { point = new URL(c.mapUrl).searchParams.get("pt"); } catch (e) { /* no map */ }
    const google = point ? "https://www.google.com/maps/search/?api=1&query=" + point.split(",").reverse().join(",") : "";
    const mail = c.email ? el("a", { href: "mailto:" + c.email }, c.email) : null;
    if (mail) mail.prepend(icon("mail"));
    $("#mapLinks").replaceChildren(...[
      pill(google, "pin", "Google Maps"),
      pill(c.mapUrl, "pin", "Yandex Maps"),
      pill(c.telegramBot, "telegram", t("contacts.bot")),
      pill(c.telegram, "telegram", "Telegram"),
      pill(c.instagram, "instagram", "Instagram"),
      mail,
    ].filter(Boolean));

    const info = (label, value) => el("li", { class: "footer__info" }, el("span", {}, label), value);
    $("#footerContacts").replaceChildren(...[
      ...phones().map((p) => el("li", {}, el("a", { class: "footer__phone", href: telHref(p) }, p))),
      local(c.address) ? info(t("contacts.address"), local(c.address)) : null,
      local(c.hours) ? info(t("contacts.hours"), local(c.hours)) : null,
      telegramUrl() ? el("li", {}, external(telegramUrl(), "Telegram")) : null,
      c.email ? el("li", {}, el("a", { href: "mailto:" + c.email }, c.email)) : null,
    ].filter(Boolean));
    const social = [["Telegram", "telegram", c.telegram || c.telegramBot], ["Instagram", "instagram", c.instagram]]
      .filter(([, , url]) => url)
      .map(([label, name, url]) => {
        const a = external(url, "");
        a.setAttribute("aria-label", label);
        a.append(icon(name));
        return el("li", {}, a);
      });
    $("#socialList").replaceChildren(...social);
    $("#footerSocial").hidden = !social.length;
    $("#legalName").textContent = c.legalName || "Bold Steps";
  }

  /* ---------- SEO ---------- */

  function renderMeta() {
    const meta = t("meta");
    document.documentElement.lang = lang;
    document.title = meta.title;
    $('meta[name="description"]').content = meta.description;
    $('meta[property="og:title"]').content = meta.title;
    $('meta[property="og:description"]').content = meta.description;
    $('meta[property="og:locale"]').content = meta.ogLocale;
    const canonicalUrl = "https://kingdom-educational-center.github.io/bolds-website/" + (lang === "uz" ? "" : "?lang=" + lang);
    $('link[rel="canonical"]').href = canonicalUrl;
    $('meta[property="og:url"]').content = canonicalUrl;
    renderJsonLd(meta.description);
  }

  // empty values are left out
  function renderJsonLd(description) {
    const c = config.contacts;
    const data = {
      "@context": "https://schema.org",
      "@type": "ProfessionalService",
      name: "Bold Steps",
      description,
      legalName: c.legalName,
      telephone: phones(),
      email: c.email,
      address: local(c.address) && { "@type": "PostalAddress", streetAddress: local(c.address), addressCountry: "UZ" },
      hasMap: c.mapUrl,
      sameAs: [c.telegram, c.telegramBot, c.instagram].filter(Boolean),
      knowsLanguage: config.languages.map((l) => l.code),
    };
    Object.keys(data).forEach((key) => { if (!data[key] || data[key].length === 0) delete data[key]; });
    let script = $("#jsonLd");
    if (!script) {
      script = el("script", { type: "application/ld+json", id: "jsonLd" });
      document.head.append(script);
    }
    script.textContent = JSON.stringify(data);
  }

  /* ---------- calculator ---------- */

  const pagesCount = () => Math.min(999, Math.max(1, Math.floor(Number($("#cPages").value)) || 1));

  function formatUZS(value) {
    return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
  }

  function renderPrice() {
    const p = config.pricing;
    const from = language($("#cFrom").value);
    const to = language($("#cTo").value);
    const factor = p.types[$("#cType").value];
    let text;
    if (from.code === to.code) text = t("calc.sameLang");
    else if (!p.enabled || factor == null) text = t("calc.onRequest");
    else {
      const perPage = Math.max(p.perPage[from.group], p.perPage[to.group]);
      const total = perPage * factor * pagesCount() * p.urgency[$("#cUrgency").value] + ($("#cNotary").checked ? p.notaryFee : 0);
      text = "≈ " + formatUZS(Math.round(total / 1000) * 1000) + "\u00a0" + t("calc.currency");
    }
    $("#calcPrice").textContent = text;
  }

  // carries the calculator choices into the order form
  function useCalculation() {
    const type = $("#cType").value;
    const notary = $("#cNotary").checked;
    const special = { legal: "specialized", financial: "specialized", technical: "specialized", localization: "localization", interpreting: "interpreting" };
    $("#fService").value = special[type] || (notary ? "notary" : "written");
    setError("service", null);
    $("#fFrom").value = $("#cFrom").value;
    $("#fTo").value = $("#cTo").value;
    const comment = [
      t("calc.types." + type),
      t("calc.pages") + ": " + pagesCount(),
      t("calc.urgency") + ": " + t("calc.urgencies." + $("#cUrgency").value),
      notary ? t("calc.notary") : null,
    ].filter(Boolean).join("; ");
    if (!$("#fComment").value.trim() || $("#fComment").value === lastComment) {
      $("#fComment").value = lastComment = comment;
    }
    result = null;
    renderResult();
    $("#order").scrollIntoView();
    $("#fName").focus({ preventScroll: true });
  }
  let lastComment = "";

  /* ---------- page ---------- */

  function render(initial = false) {
    renderMeta();
    $$("[data-i18n]").forEach((node) => { const value = t(node.dataset.i18n); if (node.textContent !== value) node.textContent = value; });
    $$("[data-i18n-label]").forEach((node) => node.setAttribute("aria-label", t(node.dataset.i18nLabel)));
    $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    const tasks = [
      () => { renderLists(); },
      () => { renderSelects(); },
      () => { renderContacts(); },
      () => { renderMap(); },
      () => { $("#price").hidden = $("#navPrice").hidden = !config.pricing.enabled; },
      () => { renderPrice(); }
    ];
    const finish = () => {
      Object.keys(errors).forEach(showError);
      if (sending) $("#submitBtn").textContent = t("form.sending");
      renderResult();
    };
    if (!initial) { tasks.forEach(task => task()); finish(); return; }
    return (async () => {
      for (const task of tasks) {
        await (globalThis.scheduler?.yield ? scheduler.yield() : new Promise(resolve => setTimeout(resolve, 0)));
        task();
      }
      finish();
    })();
  }

  function setLang(next) {
    if (!LANGS.includes(next)) return;
    lang = next;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* storage blocked */ }
    const url = new URL(location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url);
    }
    render();
  }

  /* ---------- mobile menu ---------- */

  const burger = $("#burger");
  const nav = $("#nav");

  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  }

  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      burger.focus();
    }
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".header")) setMenu(false); });
  // tabbing out of the open menu closes it, so focus never hides behind it
  $(".header").addEventListener("focusout", (e) => {
    if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setMenu(false);
  });
  $$(".lang button").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));

  $("#calcForm").addEventListener("input", renderPrice);
  $("#calcForm").addEventListener("change", renderPrice);
  $("#calcForm").addEventListener("submit", (e) => e.preventDefault());
  $("#cPages").addEventListener("blur", () => { $("#cPages").value = pagesCount(); });
  $("#calcCta").addEventListener("click", useCalculation);

  /* ---------- form ---------- */

  const form = $("#leadForm");
  const fields = { name: $("#fName"), phone: $("#fPhone"), service: $("#fService") };
  const ERROR_KEYS = { name: "form.errName", phone: "form.errPhone", service: "form.errService" };

  function phoneDigits(raw) {
    let digits = raw.replace(/\D/g, "");
    // pasted or autofilled full number
    if (digits.startsWith("998") && (raw.trim().startsWith("+") || digits.length >= 12)) digits = digits.slice(3);
    return digits;
  }

  function formatPhone(digits) {
    return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)].filter(Boolean).join(" ");
  }

  function maskPhone(event) {
    const input = event.target;
    const before = input.value.slice(0, input.selectionStart).replace(/\D/g, "").length;
    const all = input.value.replace(/\D/g, "").length;
    input.value = formatPhone(phoneDigits(input.value).slice(0, 9));
    if (before < all) { // keep the caret in place when editing in the middle
      let pos = 0;
      for (let seen = 0; pos < input.value.length && seen < before; pos++) {
        if (/\d/.test(input.value[pos])) seen++;
      }
      input.setSelectionRange(pos, pos);
    }
  }
  fields.phone.addEventListener("input", maskPhone);

  function showError(field) {
    const key = errors[field];
    $('[data-error="' + field + '"]').textContent = key ? t(key) : "";
    fields[field].setAttribute("aria-invalid", String(Boolean(key)));
  }

  function setError(field, key) {
    errors[field] = key;
    showError(field);
  }

  Object.entries(fields).forEach(([name, input]) =>
    input.addEventListener("input", () => { if (errors[name]) setError(name, null); }));

  function validate() {
    const valid = {
      name: fields.name.value.trim().length >= 2 && fields.name.value.trim().length <= 80,
      phone: phoneDigits(fields.phone.value).length === 9,
      service: config.services.includes(fields.service.value),
    };
    Object.entries(valid).forEach(([name, ok]) => setError(name, ok ? null : ERROR_KEYS[name]));
    const firstBad = Object.keys(valid).find((name) => !valid[name]);
    if (firstBad) fields[firstBad].focus();
    return !firstBad;
  }

  function buildMessage(data) {
    const name = (code) => (code ? language(code).name[lang] : "—");
    return [
      t("form.messageHead"),
      t("form.name") + ": " + data.name,
      t("form.phone") + ": " + data.phone,
      t("form.service") + ": " + t("services.items." + data.service + ".name"),
      data.from || data.to ? t("form.pair") + ": " + name(data.from) + " → " + name(data.to) : null,
      data.comment ? t("form.comment") + ": " + data.comment : null,
    ].filter(Boolean).join("\n");
  }

  function copyText(area, button) {
    const done = () => { button.textContent = t("form.copied"); };
    const legacy = () => {
      area.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { /* unsupported */ }
      button.textContent = t(ok ? "form.copied" : "form.copyFail");
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(area.value).then(done, legacy);
    else legacy();
  }

  const hasDirectContact = () => Boolean(telegramUrl() || config.contacts.phone);

  function contactButtons() {
    return [
      telegramUrl() ? external(telegramUrl(), t("form.telegram"), "btn btn--accent") : null,
      config.contacts.phone ? el("a", { href: telHref(config.contacts.phone), class: "btn btn--outline" }, t("form.call")) : null,
    ].filter(Boolean);
  }

  function renderResult() {
    const box = $("#formResult");
    box.hidden = !result;
    // the form stays on screen when nothing was sent and there is nowhere else to go
    const keepForm = result && (result.type === "error" || (result.type === "manual" && !hasDirectContact()));
    form.hidden = Boolean(result) && !keepForm;
    if (!result) { box.replaceChildren(); return; }

    const back = el("button", { type: "button", class: "linklike" }, t("form.again"));
    back.addEventListener("click", () => { result = null; renderResult(); fields.name.focus(); });
    const actions = () => el("div", { class: "result__actions" }, ...contactButtons());

    if (result.type === "ok") {
      box.replaceChildren(el("h3", {}, t("form.okTitle")), el("p", {}, t("form.okText")), back);
    } else if (!hasDirectContact()) {
      box.replaceChildren(el("h3", {}, t("form.errTitle")), el("p", {}, t("form.laterText")));
    } else if (result.type === "error") {
      box.replaceChildren(el("h3", {}, t("form.errTitle")), el("p", {}, t("form.errText")), actions());
    } else {
      const area = el("textarea", { readonly: "", rows: "7", "aria-label": t("form.messageLabel") });
      area.value = buildMessage(result.data);
      const copy = el("button", { type: "button", class: "btn btn--outline" }, t("form.copy"));
      copy.addEventListener("click", () => copyText(area, copy));
      const buttons = actions();
      buttons.prepend(copy);
      box.replaceChildren(el("h3", {}, t("form.manualTitle")), el("p", {}, t("form.manualText")), area, buttons, back);
    }
  }

  function finish(type, data) {
    result = { type, data };
    renderResult();
    $("#formResult").focus({ preventScroll: true });
    $("#formResult").scrollIntoView({ block: "nearest" });
  }

  const replyName = () => ($('input[name="reply"]:checked').value === "Call" ? t("card.replyCall") : "Telegram");

  // Public lead forms only. Static GitHub Pages cannot receive POST requests.
  // Reject untrusted targets and redirects, never treat an HTML SPA fallback as success.
  function leadEndpoint() {
    if (!config.LEAD_ENDPOINT || location.hostname.endsWith(".github.io")) return null;
    try {
      const url = new URL(config.LEAD_ENDPOINT, location.href);
      if (url.origin !== location.origin || url.username || url.password || url.search || url.hash) return null;
      if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) return null;
      return url.pathname;
    } catch { return null; }
  }

  async function acceptedLead(response) {
    if (!response.ok || response.redirected) return false;
    if (response.status === 204) return true;
    const type = response.headers?.get("content-type") || "";
    if (type.includes("text/html")) return false;
    if (type.includes("json")) {
      try {
        const data = await response.json();
        if (data && (data.ok === false || data.success === false || data.error)) return false;
      } catch { return false; }
    }
    return true;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || !validate()) return;

    // honeypot: bots fill hidden fields; pretend everything went fine
    if ($("#fWebsite").value) { form.reset(); finish("ok"); return; }

    const data = {
      name: fields.name.value.trim(),
      phone: "+998" + phoneDigits(fields.phone.value),
      service: fields.service.value,
      from: language($("#fFrom").value) ? $("#fFrom").value : "",
      to: language($("#fTo").value) ? $("#fTo").value : "",
      comment: [t("card.reply") + ": " + replyName(), $("#fComment").value.trim()].filter(Boolean).join("\n"),
      lang,
      source: "website",
    };

    const endpoint = leadEndpoint();
    if (!endpoint) { finish("manual", data); return; }

    const button = $("#submitBtn");
    sending = true;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    button.textContent = t("form.sending");
    result = null;
    renderResult();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let ok = false;
    try {
      const response = await fetch(endpoint, {
        redirect: "error",
        credentials: "omit",
        cache: "no-store",
        referrerPolicy: "no-referrer",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: controller.signal,
      });
      ok = await acceptedLead(response);
    } catch (e) {
      ok = false;
    }
    clearTimeout(timer);
    sending = false;
    button.disabled = false;
    button.removeAttribute("aria-busy");
    button.textContent = t("form.submit");
    if (ok) form.reset();
    finish(ok ? "ok" : "error", data);
  });

  /* ---------- quote links ---------- */

  // every "#order" link brings the form into view and focuses it; data-service preselects
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href="#order"]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    if (sending) return;
    result = null;
    renderResult();
    if (link.dataset.service) {
      fields.service.value = link.dataset.service;
      setError("service", null);
    }
    $("#order").scrollIntoView();
    fields.service.focus({ preventScroll: true });
  });

  /* ---------- back to top ---------- */

  const toTop = $("#toTop");
  const toggleTop = () => { toTop.hidden = window.scrollY < 600; };
  window.addEventListener("scroll", toggleTop, { passive: true });
  toggleTop();

  $("#year").textContent = new Date().getFullYear();
  render(true).then(() => {
    document.documentElement.classList.remove("i18n-pending");
    $("#submitBtn").disabled = false;
  });
})();
