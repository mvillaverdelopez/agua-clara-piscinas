/* Agua Clara · Piscinas — main.js (IIFE, no modules) */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  function safe(fn, name) {
    try { fn(); } catch (e) { console.warn("[init] " + name + " failed:", e); }
  }

  function initSplash() {
    var splash = document.querySelector("[data-splash]");
    if (!splash) return;
    var hide = function () { splash.classList.add("is-out"); };
    if (document.readyState === "complete") setTimeout(hide, 700);
    else window.addEventListener("load", function () { setTimeout(hide, 500); });
    setTimeout(hide, 4000);
  }

  function initNav() {
    var nav = document.querySelector("[data-nav]");
    var burger = document.querySelector("[data-burger]");
    var menu = document.querySelector("[data-menu]");
    if (nav) {
      var onScroll = function () { nav.classList.toggle("is-solid", window.scrollY > 40); };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
    if (burger && menu) {
      var toggle = function (open) {
        menu.classList.toggle("is-open", open);
        burger.setAttribute("aria-expanded", open ? "true" : "false");
        document.body.style.overflow = open ? "hidden" : "";
      };
      burger.addEventListener("click", function () { toggle(!menu.classList.contains("is-open")); });
      menu.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { toggle(false); }); });
    }
  }

  function initReveals() {
    var els = document.querySelectorAll("[data-reveal], .results-grid");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-revealed"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        if (el.classList.contains("results-grid")) {
          // observe the (unclipped) grid, then wave-reveal each clipped figure
          el.querySelectorAll("[data-wave]").forEach(function (fig, i) {
            setTimeout(function () {
              fig.classList.add("is-waving");
              setTimeout(function () { fig.classList.remove("is-waving"); fig.classList.add("is-revealed"); }, 650);
            }, i * 180);
          });
        } else {
          el.classList.add("is-revealed");
        }
        io.unobserve(el);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -2% 0px" });
    els.forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      document.querySelectorAll("[data-reveal]:not(.is-revealed), [data-wave]:not(.is-revealed)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) {
          el.classList.remove("is-waving");
          el.classList.add("is-revealed");
        }
      });
    }, 6000);
  }

  function initCounters() {
    var els = document.querySelectorAll("[data-count]");
    if (!els.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, end = parseFloat(el.getAttribute("data-count"));
        var dec = parseInt(el.getAttribute("data-decimals") || "0", 10);
        var t0 = performance.now(), dur = 1600;
        (function tick(now) {
          var p = Math.min((now - t0) / dur, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = (end * eased).toFixed(dec);
          if (p < 1) requestAnimationFrame(tick); else el.textContent = end.toFixed(dec);
        })(t0);
        io.unobserve(el);
      });
    }, { threshold: 0.05 });
    els.forEach(function (el) { io.observe(el); });
  }

  function initHeroParallax() {
    var photo = document.querySelector(".hero-copy");
    var blobs = document.querySelectorAll(".hero .water-caustic");
    if (!photo) return;
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (y < window.innerHeight * 1.2) {
          photo.style.transform = "translateY(" + (y * 0.15) + "px)";
          blobs.forEach(function (b, i) { b.style.translate = "0 " + (y * (i ? 0.1 : 0.2)) + "px"; });
        }
        ticking = false;
      });
    }, { passive: true });
  }

  function initServiceLinks() {
    document.querySelectorAll("[data-service]").forEach(function (a) {
      a.addEventListener("click", function () {
        var val = a.getAttribute("data-service");
        var radio = document.querySelector('input[name="servicio"][value="' + val + '"]');
        if (radio) radio.checked = true;
      });
    });
  }

  function initForm() {
    var form = document.querySelector("[data-form]");
    if (!form) return;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var nombre = form.nombre.value.trim();
      var field = form.nombre.closest(".field");
      if (!nombre) {
        field.classList.add("is-error");
        form.nombre.focus();
        return;
      }
      field.classList.remove("is-error");
      var servicio = (form.querySelector('input[name="servicio"]:checked') || {}).value || "";
      var zona = form.zona.value.trim();
      var msg = form.mensaje.value.trim();
      var text = "Hola Agua Clara, soy " + nombre + "." +
        (zona ? " Estoy en " + zona + "." : "") +
        " Me interesa: " + servicio + "." +
        (msg ? " " + msg : "");
      window.open("https://wa.me/59899193124?text=" + encodeURIComponent(text), "_blank", "noopener");
      var note = form.querySelector("[data-form-note]");
      if (note) note.textContent = "¡Listo! Si WhatsApp no se abrió, llamanos al 099 193 124.";
    });
  }

  function initYear() {
    var y = document.querySelector("[data-year]");
    if (y) y.textContent = new Date().getFullYear();
  }

  function boot() {
    safe(initSplash, "splash");
    safe(initNav, "nav");
    safe(initReveals, "reveals");
    safe(initCounters, "counters");
    safe(initHeroParallax, "parallax");
    safe(initServiceLinks, "serviceLinks");
    safe(initForm, "form");
    safe(initYear, "year");
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
