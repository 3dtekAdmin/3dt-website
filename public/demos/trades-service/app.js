/* Maple Ridge Plumbing & Heating — demo interactions (no network requests) */
(function () {
  "use strict";

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById("mobileMenuBtn");
  var menu = document.getElementById("mobileMenu");

  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
    });

    menu.addEventListener("click", function (e) {
      var link = e.target.closest("a");
      if (link) setMenu(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuBtn.focus();
      }
    });

    var desktop = window.matchMedia("(min-width: 961px)");
    var onChange = function (e) { if (e.matches) setMenu(false); };
    if (desktop.addEventListener) desktop.addEventListener("change", onChange);
  }

  /* ---------- Service card buttons preselect the form ---------- */
  var serviceSelect = document.getElementById("qService");
  document.querySelectorAll("[data-service]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!serviceSelect) return;
      var wanted = btn.getAttribute("data-service");
      Array.prototype.forEach.call(serviceSelect.options, function (opt) {
        if (opt.value === wanted || opt.textContent === wanted) serviceSelect.value = opt.value;
      });
    });
  });

  /* ---------- Demo quote form ---------- */
  var form = document.getElementById("quoteForm");
  if (!form) return;

  var success = document.getElementById("formSuccess");
  var status = document.getElementById("formStatus");
  var resetBtn = document.getElementById("formReset");

  var fields = {
    name: { el: document.getElementById("qName"), err: document.getElementById("qNameErr") },
    phone: { el: document.getElementById("qPhone"), err: document.getElementById("qPhoneErr") },
    email: { el: document.getElementById("qEmail"), err: document.getElementById("qEmailErr") },
    service: { el: document.getElementById("qService"), err: document.getElementById("qServiceErr") },
    details: { el: document.getElementById("qDetails"), err: document.getElementById("qDetailsErr") }
  };

  function setError(key, message) {
    var f = fields[key];
    f.err.textContent = message || "";
    if (message) f.el.setAttribute("aria-invalid", "true");
    else f.el.removeAttribute("aria-invalid");
  }

  function digits(v) { return (v.match(/\d/g) || []).length; }

  function validate() {
    var errors = [];
    var name = fields.name.el.value.trim();
    var phone = fields.phone.el.value.trim();
    var email = fields.email.el.value.trim();
    var service = fields.service.el.value;
    var details = fields.details.el.value.trim();

    if (name.length < 2) { setError("name", "Please enter your name."); errors.push("name"); }
    else setError("name");

    if (!phone) { setError("phone", "Please enter a phone number."); errors.push("phone"); }
    else if (!/^[+()\d\s.\-]+$/.test(phone) || digits(phone) < 10 || digits(phone) > 15) {
      setError("phone", "Please enter a valid phone number, e.g. (519) 555-0142."); errors.push("phone");
    } else setError("phone");

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError("email", "Please enter a valid email address, or leave it blank."); errors.push("email");
    } else setError("email");

    if (!service) { setError("service", "Please choose a service."); errors.push("service"); }
    else setError("service");

    if (details.length < 10) { setError("details", "Please describe the problem in a few words (at least 10 characters)."); errors.push("details"); }
    else setError("details");

    return errors;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var errors = validate();
    if (errors.length) {
      status.textContent = errors.length === 1
        ? "Please fix the highlighted field."
        : "Please fix the " + errors.length + " highlighted fields.";
      fields[errors[0]].el.focus();
      return;
    }
    status.textContent = "";

    var firstName = fields.name.el.value.trim().split(/\s+/)[0];
    document.getElementById("successName").textContent = firstName;
    document.getElementById("successService").textContent = fields.service.el.value;
    document.getElementById("successPhone").textContent = fields.phone.el.value.trim();

    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  Object.keys(fields).forEach(function (key) {
    var el = fields[key].el;
    var evt = el.tagName === "SELECT" ? "change" : "input";
    el.addEventListener(evt, function () {
      if (el.getAttribute("aria-invalid") === "true") validate();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      form.reset();
      Object.keys(fields).forEach(function (key) { setError(key); });
      success.hidden = true;
      form.hidden = false;
      fields.name.el.focus();
    });
  }
})();
