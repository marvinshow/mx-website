(function () {
  "use strict";

  const translations = window.MXIPOS_TRANSLATIONS || {};
  const supportedLanguages = ["zh", "en", "vi", "ko", "ja", "th"];
  const languageNames = {
    zh: "中文",
    en: "English",
    vi: "Tiếng Việt",
    ko: "한국어",
    ja: "日本語",
    th: "ภาษาไทย"
  };

  const page = document.body.dataset.page || "home";
  const params = new URLSearchParams(window.location.search);
  const savedLanguage = localStorage.getItem("mxipos-language");
  const browserLanguage = (navigator.language || "vi").toLowerCase().split("-")[0];
  const requestedLanguage = params.get("lang");
  const initialLanguage = supportedLanguages.includes(requestedLanguage)
    ? requestedLanguage
    : supportedLanguages.includes(savedLanguage)
      ? savedLanguage
      : supportedLanguages.includes(browserLanguage)
        ? browserLanguage
        : "vi";

  let currentLanguage = initialLanguage;
  let lastFocusedElement = null;
  let promoAutoOpenTimer = null;

  function lookup(dictionary, path) {
    return path.split(".").reduce((value, part) => {
      if (value && Object.prototype.hasOwnProperty.call(value, part)) {
        return value[part];
      }
      return undefined;
    }, dictionary);
  }

  function translationFor(key, language) {
    return lookup(translations[language] || translations.vi || {}, key);
  }

  function setRouteLinks(language) {
    document.querySelectorAll("[data-route]").forEach((link) => {
      const route = link.dataset.route;
      const routeMap = {
        contact: "contact.html",
        guide: "guide.html",
        downloads: "downloads.html",
        home: "index.html"
      };
      if (routeMap[route]) {
        if (link.dataset.routeHash === undefined) {
          const currentHref = link.getAttribute("href") || "";
          const hashIndex = currentHref.indexOf("#");
          link.dataset.routeHash = hashIndex >= 0 ? currentHref.slice(hashIndex) : "";
        }
        const routeParams = new URLSearchParams({ lang: language });
        if (link.dataset.product) {
          routeParams.set("product", link.dataset.product);
        }
        link.href = `${routeMap[route]}?${routeParams.toString()}${link.dataset.routeHash}`;
      }
    });
  }

  function applyTranslations(language) {
    const dictionary = translations[language] || translations.vi;
    if (!dictionary) {
      return;
    }

    currentLanguage = language;
    document.documentElement.lang = language;
    localStorage.setItem("mxipos-language", language);

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const value = translationFor(element.dataset.i18n, language);
      if (typeof value === "string") {
        element.textContent = value;
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      const value = translationFor(element.dataset.i18nPlaceholder, language);
      if (typeof value === "string") {
        element.setAttribute("placeholder", value);
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
      const value = translationFor(element.dataset.i18nAria, language);
      if (typeof value === "string") {
        element.setAttribute("aria-label", value);
      }
    });

    const titleValue = translationFor(`meta.${page}`, language);
    if (typeof titleValue === "string") {
      document.title = titleValue;
    }

    document.querySelectorAll("[data-current-language]").forEach((element) => {
      element.textContent = languageNames[language];
    });

    document.querySelectorAll("[data-lang]").forEach((button) => {
      button.setAttribute("aria-current", button.dataset.lang === language ? "true" : "false");
    });

    document.querySelectorAll("[data-modal-lang]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.modalLang === language);
      button.setAttribute("aria-pressed", button.dataset.modalLang === language ? "true" : "false");
    });

    setRouteLinks(language);
    updateProductEnquiry();
    updateUrl(language);
  }

  function updateUrl(language) {
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set("lang", language);
    window.history.replaceState({}, "", nextUrl);
  }

  function selectLanguage(language) {
    if (!supportedLanguages.includes(language)) {
      return;
    }
    applyTranslations(language);
    closeLanguageMenu();
    closeNav();
  }

  function setLanguageMenu(open) {
    const switcher = document.querySelector("[data-language-switcher]");
    const button = document.querySelector("[data-language-button]");
    if (!switcher || !button) {
      return;
    }
    switcher.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function closeLanguageMenu() {
    setLanguageMenu(false);
  }

  function setNav(open) {
    const toggle = document.querySelector("[data-nav-toggle]");
    const nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) {
      return;
    }
    document.body.classList.toggle("nav-is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    const menuLabel = translationFor("nav.menu", currentLanguage);
    toggle.setAttribute("aria-label", open ? translationFor("common.close", currentLanguage) || "Close" : menuLabel || "Menu");
  }

  function closeNav() {
    setNav(false);
  }

  function setupLanguageSwitcher() {
    const button = document.querySelector("[data-language-button]");
    const menu = document.querySelector("[data-language-menu]");
    if (!button || !menu) {
      return;
    }

    button.addEventListener("click", () => {
      const isOpen = button.getAttribute("aria-expanded") === "true";
      setLanguageMenu(!isOpen);
    });

    document.querySelectorAll("[data-lang]").forEach((languageButton) => {
      languageButton.addEventListener("click", () => selectLanguage(languageButton.dataset.lang));
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest("[data-language-switcher]")) {
        closeLanguageMenu();
      }
      if (!event.target.closest("[data-nav]") && !event.target.closest("[data-nav-toggle]")) {
        closeNav();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeLanguageMenu();
        closeNav();
      }
    });
  }

  function setupMobileNavigation() {
    const toggle = document.querySelector("[data-nav-toggle]");
    if (!toggle) {
      return;
    }
    toggle.addEventListener("click", () => {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });

    document.querySelectorAll("[data-nav] a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });
  }

  function setupDemoVideo() {
    const video = document.querySelector("[data-demo-video]");
    const cover = document.querySelector("[data-video-cover]");
    if (!video || !cover) {
      return;
    }

    cover.addEventListener("click", () => {
      cover.classList.add("is-hidden");
      video.controls = true;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          cover.classList.remove("is-hidden");
        });
      }
    });

    video.addEventListener("ended", () => {
      cover.classList.remove("is-hidden");
      video.currentTime = 0;
    });
  }

  function getFocusable(dialog) {
    return Array.from(
      dialog.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])'
      )
    ).filter((element) => element.offsetParent !== null || element === dialog);
  }

  function openPromo(reason) {
    const modal = document.querySelector("[data-promo-modal]");
    const dialog = document.querySelector("[data-promo-dialog]");
    if (!modal || !dialog) {
      return;
    }
    if (reason !== "explicit" && sessionStorage.getItem("mxipos-promo-seen") === "true") {
      return;
    }

    lastFocusedElement = document.activeElement;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-is-open");
    window.setTimeout(() => dialog.focus(), 30);
  }

  function closePromo() {
    const modal = document.querySelector("[data-promo-modal]");
    const dialog = document.querySelector("[data-promo-dialog]");
    if (!modal || !dialog) {
      return;
    }
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-is-open");
    sessionStorage.setItem("mxipos-promo-seen", "true");
    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function setupPromo() {
    const modal = document.querySelector("[data-promo-modal]");
    const dialog = document.querySelector("[data-promo-dialog]");
    if (!modal || !dialog) {
      return;
    }

    document.querySelectorAll("[data-promo-close]").forEach((button) => {
      button.addEventListener("click", closePromo);
    });

    document.querySelectorAll("[data-modal-lang]").forEach((button) => {
      button.addEventListener("click", () => selectLanguage(button.dataset.modalLang));
    });

    modal.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closePromo();
        return;
      }
      if (event.key !== "Tab") {
        return;
      }
      const focusable = getFocusable(dialog);
      if (!focusable.length) {
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    const promoParam = params.get("promo");
    if (promoParam === "0") {
      sessionStorage.setItem("mxipos-promo-seen", "true");
      return;
    }
    if (promoParam === "1") {
      openPromo("explicit");
      return;
    }
    if (!sessionStorage.getItem("mxipos-promo-seen")) {
      promoAutoOpenTimer = window.setTimeout(() => openPromo("auto"), 700);
    }
  }

  async function copyText(text, button) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    const originalText = button.dataset.originalText || button.textContent;
    button.dataset.originalText = originalText;
    button.classList.add("is-copied");
    button.textContent = translationFor("contact.copied", currentLanguage) || "Copied";
    window.setTimeout(() => {
      button.classList.remove("is-copied");
      button.textContent = originalText;
    }, 1600);
  }

  function setupCopyButtons() {
    document.querySelectorAll("[data-copy-value]").forEach((button) => {
      button.addEventListener("click", () => copyText(button.dataset.copyValue, button));
    });
  }

  function setupContactForm() {
    const form = document.querySelector("[data-lead-form]");
    if (!form) {
      return;
    }
    const status = document.querySelector("[data-form-status]");
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) {
        return;
      }

      const formData = new FormData(form);
      const subject = "MXiPOS website enquiry";
      const body = [
        `Name: ${formData.get("name") || ""}`,
        `Email: ${formData.get("email") || ""}`,
        `Phone: ${formData.get("phone") || ""}`,
        `Interest: ${formData.get("intent") || ""}`,
        "",
        `${formData.get("message") || ""}`
      ].join("\n");

      if (status) {
        status.textContent = translationFor("contact.statusSuccess", currentLanguage);
        status.classList.add("is-success");
      }
      window.location.href = `mailto:mxipos6868@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  function updateProductEnquiry() {
    const message = document.querySelector('[data-lead-form] textarea[name="message"]');
    const requestedProduct = params.get("product");
    if (!message || !requestedProduct) {
      return;
    }
    if (message.value && message.dataset.autoFilled !== "true") {
      return;
    }

    const productKeys = {
      "single-pos": "hardware.singleTitle",
      "dual-pos": "hardware.dualTitle",
      "receipt-printer": "hardware.printerTitle",
      "label-printer": "hardware.labelTitle",
      "cash-drawer-4": "hardware.drawer4Title",
      "cash-drawer-10": "hardware.drawer10Title"
    };
    const productKey = productKeys[requestedProduct];
    if (!productKey) {
      return;
    }

    const productName = translationFor(productKey, currentLanguage);
    const intro = translationFor("contact.productIntro", currentLanguage);
    if (typeof productName === "string" && typeof intro === "string") {
      message.value = `${intro} ${productName}`;
      message.dataset.autoFilled = "true";
    }
  }

  function setActiveNavigation(section) {
    document
      .querySelectorAll(
        ".site-nav > a[data-nav-section], .site-nav__item > a[data-nav-section]"
      )
      .forEach((link) => {
        const active = link.dataset.navSection === section;
        link.classList.toggle("is-active", active);
        if (active) {
          link.setAttribute("aria-current", "location");
        } else if (link.getAttribute("aria-current") === "location") {
          link.removeAttribute("aria-current");
        }
      });
    document.querySelectorAll("[data-nav-target]").forEach((link) => {
      link.classList.toggle("is-active", link.dataset.navTarget === section);
    });
  }

  function setActiveProduct(productId) {
    document.querySelectorAll("[data-product-link]").forEach((link) => {
      const active = link.dataset.productLink === productId;
      link.classList.toggle("is-active", active);
      if (active) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    document.querySelectorAll("[data-product-card]").forEach((card) => {
      card.classList.toggle("is-selected", card.dataset.productCard === productId);
    });
  }

  function setupHomeNavigationState() {
    if (page !== "home") {
      return;
    }

    if (window.location.hash.startsWith("#device-")) {
      setActiveProduct(window.location.hash.slice(1));
    }

    const landmarks = [
      { id: "products", nav: "products" },
      { id: "features", nav: "products" },
      { id: "experience", nav: "products" },
      { id: "hardware", nav: "hardware" },
      { id: "solutions", nav: "solutions" }
    ]
      .map((item) => ({ ...item, element: document.getElementById(item.id) }))
      .filter((item) => item.element);
    let frame = 0;

    function update() {
      frame = 0;
      const marker = window.scrollY + Math.min(window.innerHeight * 0.34, 260);
      let activeSection = "home";
      landmarks.forEach((item) => {
        const top = item.element.getBoundingClientRect().top + window.scrollY;
        if (top <= marker) {
          activeSection = item.nav;
        }
      });
      setActiveNavigation(activeSection);
    }

    function schedule() {
      if (!frame) {
        frame = window.requestAnimationFrame(update);
      }
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("load", schedule, { once: true });
    schedule();
  }

  function setupYear() {
    document.querySelectorAll("[data-year]").forEach((element) => {
      element.textContent = new Date().getFullYear();
    });
  }

  function setupSmoothAnchors() {
    const header = document.querySelector("[data-header]");

    function scrollToAnchor(target, behavior) {
      if (!target) {
        return;
      }
      if (target.id === "main") {
        window.scrollTo({ top: 0, behavior });
        return;
      }
      if (target.id.startsWith("device-")) {
        target.scrollIntoView({ behavior, block: "start" });
        return;
      }

      const heading =
        target.querySelector(".product-services__head") ||
        target.querySelector(".section-heading") ||
        target.querySelector(".experience-copy") ||
        target.querySelector(".hardware-heading") ||
        target;
      const headerHeight = header ? header.getBoundingClientRect().height : 0;
      const top = Math.max(
        0,
        heading.getBoundingClientRect().top + window.scrollY - headerHeight - 24
      );
      window.scrollTo({ top, behavior });
    }

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (event) => {
        const id = link.getAttribute("href");
        if (id === "#" || id.length < 2) {
          return;
        }
        const target = document.querySelector(id);
        if (!target) {
          return;
        }
        event.preventDefault();
        if (link.dataset.navSection) {
          setActiveNavigation(link.dataset.navSection);
        }
        if (id.startsWith("#device-")) {
          setActiveProduct(id.slice(1));
        }
        scrollToAnchor(target, "smooth");
        window.history.replaceState({}, "", `${window.location.pathname}${window.location.search}${id}`);
      });
    });

    if (window.location.hash) {
      const initialTarget = document.querySelector(window.location.hash);
      if (initialTarget) {
        const alignInitialTarget = () => scrollToAnchor(initialTarget, "auto");
        window.requestAnimationFrame(alignInitialTarget);
        window.addEventListener("load", alignInitialTarget, { once: true });
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(alignInitialTarget);
        }
      }
    }
  }

  function bootstrap() {
    applyTranslations(currentLanguage);
    setupLanguageSwitcher();
    setupMobileNavigation();
    setupDemoVideo();
    setupPromo();
    setupCopyButtons();
    setupContactForm();
    const message = document.querySelector('[data-lead-form] textarea[name="message"]');
    if (message) {
      message.addEventListener("input", () => {
        message.dataset.autoFilled = "false";
      });
    }
    setupHomeNavigationState();
    setupYear();
    setupSmoothAnchors();

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1040) {
        closeNav();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
