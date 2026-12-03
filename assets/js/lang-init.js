(function () {
  "use strict";

  const supportedLanguages = ["zh", "en", "vi", "ko", "ja", "th"];

  try {
    const requested = new URLSearchParams(window.location.search).get("lang");
    const saved = localStorage.getItem("mxipos-language");
    const browser = (navigator.language || "vi").toLowerCase().split("-")[0];
    const selected = supportedLanguages.includes(requested)
      ? requested
      : supportedLanguages.includes(saved)
        ? saved
        : supportedLanguages.includes(browser)
          ? browser
          : "vi";
    document.documentElement.lang = selected;
  } catch {
    document.documentElement.lang = "vi";
  }
})();
