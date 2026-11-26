/* NeoDys — scripts communs (menu mobile, confort de lecture, animations) */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.remove("no-js");

  /* ---------- Mode confort de lecture (mémorisé sur l'appareil) ---------- */
  var dysBtn = document.querySelector("[data-dys-toggle]");
  function setDys(on) {
    root.classList.toggle("dys-mode", on);
    if (dysBtn) dysBtn.setAttribute("aria-pressed", on ? "true" : "false");
    try { localStorage.setItem("neodys-dys", on ? "1" : "0"); } catch (e) {}
  }
  if (dysBtn) {
    dysBtn.setAttribute("aria-pressed", root.classList.contains("dys-mode") ? "true" : "false");
    dysBtn.addEventListener("click", function () {
      setDys(!root.classList.contains("dys-mode"));
    });
  }

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("main-nav");
  function closeNav() {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", "false");
    toggle.querySelector(".sr-only").textContent = "Ouvrir le menu";
    nav.classList.remove("open");
    document.body.classList.remove("nav-open");
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.querySelector(".sr-only").textContent = open ? "Fermer le menu" : "Ouvrir le menu";
      nav.classList.toggle("open", open);
      document.body.classList.toggle("nav-open", open);
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
    window.matchMedia("(min-width: 1180px)").addEventListener("change", closeNav);
  }

  /* ---------- Bouton retour en haut ---------- */
  var topBtn = document.querySelector(".to-top");
  if (topBtn) {
    var onScroll = function () { topBtn.classList.toggle("show", window.scrollY > 600); };
    window.addEventListener("scroll", onScroll, { passive: true });
    topBtn.addEventListener("click", function () { window.scrollTo({ top: 0 }); });
    onScroll();
  }

  /* ---------- Apparition au défilement + compteurs ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function animateCounter(el) {
    var target = parseInt(el.getAttribute("data-target"), 10) || 0;
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduce) { el.textContent = target.toLocaleString("fr-FR") + suffix; return; }
    var start = null, duration = 1600;
    function step(now) {
      if (!start) start = now;
      var p = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString("fr-FR") + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var items = document.querySelectorAll(".reveal, [data-target]");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        if (el.hasAttribute("data-target")) animateCounter(el);
        else el.classList.add("visible");
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) {
      if (el.hasAttribute("data-target")) animateCounter(el);
      else el.classList.add("visible");
    });
  }

  /* ---------- Filtre du glossaire ---------- */
  var filter = document.getElementById("glossaire-filtre");
  if (filter) {
    var entries = document.querySelectorAll("#glossaire details.acc");
    var empty = document.getElementById("glossaire-vide");
    var norm = function (s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); };
    filter.addEventListener("input", function () {
      var q = norm(filter.value.trim());
      var shown = 0;
      entries.forEach(function (d) {
        var ok = !q || norm(d.textContent).indexOf(q) !== -1;
        d.hidden = !ok;
        if (ok) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
    });
  }

  /* ---------- Formulaire de contact : prépare un e-mail ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var f = form.elements;
      var subject = "[Site NeoDys] " + f.sujet.value + " — " + f.nom.value;
      var body =
        "Nom : " + f.nom.value + "\n" +
        "E-mail : " + f.email.value + "\n" +
        "Je suis : " + f.profil.value + "\n\n" +
        f.message.value;
      window.location.href = "mailto:" + form.getAttribute("data-to") +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
      var status = document.getElementById("form-status");
      if (status) status.textContent = "Votre messagerie s’ouvre avec le message prêt à être envoyé. Si rien ne se passe, écrivez-nous directement à " + form.getAttribute("data-to") + ".";
    });
  }

  /* ---------- Année du pied de page ---------- */
  var y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
