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
  const external = (href, text, cls) => el("a", { href, target: "_blank", rel: "noopener", class: cls || "" }, text);
  const handle = (url) => "@" + url.split("/").filter(Boolean).pop();
  const language = (code) => config.languages.find((l) => l.code === code);
  const telegramUrl = () => config.contacts.telegramBot || config.contacts.telegram;
  const phones = () => [config.contacts.phone, config.contacts.phone2].filter(Boolean);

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
    $("#serviceList").replaceChildren(...config.services.map((id) =>
      el("li", {}, el("h3", {}, t("services.items." + id + ".name")), el("p", {}, t("services.items." + id + ".text")))));
    $("#langList").replaceChildren(...config.languages.map((l) =>
      el("li", {}, el("b", { "aria-hidden": "true" }, l.code), el("span", {}, l.name[lang]))));
    $("#stepList").replaceChildren(...t("process.items").map((item, i) =>
      el("li", {}, el("b", { "aria-hidden": "true" }, "0" + (i + 1)), el("h3", {}, item.title), el("p", {}, item.text))));
    $("#perkList").replaceChildren(...t("business.items").map((item) =>
      el("li", {}, el("h3", {}, item.title), el("p", {}, item.text))));

    const open = $$("#faqList details").map((d) => d.open);
    $("#faqList").replaceChildren(...t("faq.items").map((item, i) => {
      const details = el("details", {}, el("summary", {}, item.q), el("p", {}, item.a));
      details.open = Boolean(open[i]);
      return details;
    }));

    $("#stats").hidden = !config.stats.length;
    $("#stats").replaceChildren(...config.stats.map((s) =>
      el("li", {}, el("strong", {}, s.value), el("span", {}, local(s.label)))));

    $("#reviews").hidden = !config.testimonials.length && !config.clients.length;
    $("#quoteList").replaceChildren(...config.testimonials.map((q) =>
      el("li", {}, el("blockquote", {}, local(q.text)),
        el("footer", {}, [local(q.name), local(q.role)].filter(Boolean).join(", ")))));
    $("#clientList").replaceChildren(...config.clients.map((name) => el("li", {}, name)));
  }

  // missing values are simply not rendered
  function renderContacts() {
    const c = config.contacts;
    const header = $("#headerPhone");
    header.hidden = !c.phone;
    if (c.phone) { header.href = telHref(c.phone); header.textContent = c.phone; }

    const hero = $("#heroTelegram");
    hero.hidden = !telegramUrl();
    if (telegramUrl()) hero.href = telegramUrl();

    const row = (label, ...values) => el("div", {}, el("span", {}, label), ...values);
    const link = (label, url, text) => (url ? row(label, external(url, text || handle(url))) : null);
    const rows = [
      ...phones().map((p) => row(t("contacts.phone"), el("a", { href: telHref(p) }, p))),
      link(t("contacts.bot"), c.telegramBot),
      link("Telegram", c.telegram),
      link("Instagram", c.instagram),
      c.email ? row("Email", el("a", { href: "mailto:" + c.email }, c.email)) : null,
      local(c.address) ? row(t("contacts.address"), el("b", {}, local(c.address))) : null,
      local(c.hours) ? row(t("contacts.hours"), el("b", {}, local(c.hours))) : null,
      link(t("contacts.map"), c.mapUrl, t("contacts.openMap")),
    ].filter(Boolean);
    $("#contacts").replaceChildren(...rows);
    $("#contacts").hidden = !rows.length;

    $("#footerContacts").replaceChildren(
      ...phones().map((p) => el("li", {}, el("a", { href: telHref(p) }, p))),
      ...[["Telegram", c.telegram || c.telegramBot], ["Instagram", c.instagram]].filter(([, url]) => url)
        .map(([label, url]) => el("li", {}, external(url, label))));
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

  function render() {
    renderMeta();
    $$("[data-i18n]").forEach((node) => { node.textContent = t(node.dataset.i18n); });
    $$("[data-i18n-label]").forEach((node) => node.setAttribute("aria-label", t(node.dataset.i18nLabel)));
    $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
    renderLists();
    renderSelects();
    renderContacts();
    renderPrice();
    Object.keys(errors).forEach(showError);
    if (sending) $("#submitBtn").textContent = t("form.sending");
    renderResult();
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

  fields.phone.addEventListener("input", () => {
    const input = fields.phone;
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
  });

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
      name: fields.name.value.trim().length >= 2,
      phone: phoneDigits(fields.phone.value).length === 9,
      service: fields.service.value !== "",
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

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || !validate()) return;

    // honeypot: bots fill hidden fields; pretend everything went fine
    if ($("#fWebsite").value) { form.reset(); finish("ok"); return; }

    const data = {
      name: fields.name.value.trim(),
      phone: "+998" + phoneDigits(fields.phone.value),
      service: fields.service.value,
      from: $("#fFrom").value,
      to: $("#fTo").value,
      comment: $("#fComment").value.trim(),
      lang,
      source: "website",
    };

    if (!config.LEAD_ENDPOINT) { finish("manual", data); return; }

    const button = $("#submitBtn");
    sending = true;
    button.disabled = true;
    button.textContent = t("form.sending");
    result = null;
    renderResult();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let ok = false;
    try {
      const response = await fetch(config.LEAD_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: controller.signal,
      });
      ok = response.ok;
    } catch (e) {
      ok = false;
    }
    clearTimeout(timer);
    sending = false;
    button.disabled = false;
    button.textContent = t("form.submit");
    if (ok) form.reset();
    finish(ok ? "ok" : "error", data);
  });

  $("#year").textContent = new Date().getFullYear();
  render();
})();
