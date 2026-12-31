/* Motion layer: hero word, stamp, process scene. The page is complete without this file. */
(function () {
  "use strict";

  const root = document.documentElement;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- hero word: "translation" across languages and scripts ---------- */

  const WORDS = [
    ["uz", "Tarjima"], ["ru", "Перевод"], ["en", "Translation"], ["ar", "ترجمة"], ["zh", "翻译"],
    ["de", "Übersetzung"], ["ko", "번역"], ["fr", "Traduction"], ["ja", "翻訳"], ["tr", "Çeviri"],
  ];
  const box = document.getElementById("morph");
  const toggle = document.getElementById("morphToggle");
  let index = 0;
  let timer = 0;
  let paused = false;
  let visible = true;

  function show(next) {
    index = next % WORDS.length;
    const [lang, text] = WORDS[index];
    const word = document.createElement("span");
    word.className = "morph__word";
    word.lang = lang;
    word.dir = lang === "ar" ? "rtl" : "ltr";
    word.textContent = text;
    Array.from(box.children).forEach((old) => {
      if (old.classList.contains("is-out")) old.remove();
      else old.classList.replace("is-in", "is-out");
    });
    box.append(word);
    void word.offsetWidth; // start the transition from the resting position
    word.classList.add("is-in");
  }

  function schedule() {
    clearInterval(timer);
    if (paused || !visible || still.matches || document.hidden) return;
    timer = setInterval(() => show(index + 1), 2200);
  }

  // the word starts in the page language and follows the language switch
  function syncLanguage() {
    const at = WORDS.findIndex(([lang]) => lang === root.lang);
    if (at >= 0 && at !== index) show(at);
    schedule();
  }
  new MutationObserver(syncLanguage).observe(root, { attributes: true, attributeFilter: ["lang"] });

  toggle.addEventListener("click", () => {
    paused = !paused;
    toggle.setAttribute("aria-pressed", String(paused));
    schedule();
  });
  const motionChanged = () => { toggle.hidden = still.matches; schedule(); };
  still.addEventListener("change", motionChanged);
  document.addEventListener("visibilitychange", schedule);

  /* ---------- stamp ---------- */

  const sheet = document.getElementById("order");
  if ("IntersectionObserver" in window) {
    root.classList.add("fx");
    const stamper = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      sheet.classList.add("is-stamped");
      stamper.disconnect();
    }, { threshold: 0.6 });
    stamper.observe(sheet.querySelector(".stamp"));
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; schedule(); }).observe(box);
  }

  /* ---------- process scene ---------- */

  const scene = document.getElementById("scene");
  let queued = false;

  function paint() {
    queued = false;
    if (still.matches) { delete scene.dataset.stage; return; }
    const line = window.innerHeight * (window.innerWidth < 900 ? 0.82 : 0.6);
    const passed = Array.from(scene.querySelectorAll(".steps li")).filter((li) => li.getBoundingClientRect().top < line).length;
    const stage = String(Math.max(1, passed));
    if (scene.dataset.stage === stage) return;
    scene.dataset.stage = stage;
    scene.querySelectorAll(".steps li").forEach((li, i) => li.classList.toggle("is-current", i + 1 === Number(stage)));
  }
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(paint);
  }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  still.addEventListener("change", queue);
  // the steps are redrawn on language change
  new MutationObserver(() => { delete scene.dataset.stage; queue(); }).observe(document.getElementById("stepList"), { childList: true });

  motionChanged();
  syncLanguage();
  queue();
})();
