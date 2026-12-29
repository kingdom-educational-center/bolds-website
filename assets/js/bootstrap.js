// ru/en: keep the Uzbek fallback text from flashing before the strings are swapped
    (function (d) {
      var l = new URLSearchParams(location.search).get("lang");
      if (!l) { try { l = localStorage.getItem("bolds.lang"); } catch (e) {} }
      if (l === "ru" || l === "en") {
        d.classList.add("i18n-pending");
        setTimeout(function () { d.classList.remove("i18n-pending"); }, 3000);
      }
    })(document.documentElement);
