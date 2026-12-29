/* Thames Valley Wellness Clinic — demo interactions (no network requests) */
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
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuBtn.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuBtn.focus();
      }
    });
    var desktop = window.matchMedia("(min-width: 961px)");
    if (desktop.addEventListener) {
      desktop.addEventListener("change", function (e) { if (e.matches) setMenu(false); });
    }
  }

  /* ---------- Service buttons preselect the form ---------- */
  var serviceSelect = document.getElementById("cService");
  document.querySelectorAll("[data-service]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!serviceSelect) return;
      var wanted = btn.getAttribute("data-service");
      Array.prototype.forEach.call(serviceSelect.options, function (opt) {
        if (opt.value === wanted || opt.textContent === wanted) serviceSelect.value = opt.value;
      });
    });
  });

  /* ---------- Demo booking form ---------- */
  var form = document.getElementById("bookForm");
  if (!form) return;

  var success = document.getElementById("formSuccess");
  var status = document.getElementById("formStatus");
  var resetBtn = document.getElementById("formReset");

  var fields = {
    name: { el: document.getElementById("cName"), err: document.getElementById("cNameErr") },
    email: { el: document.getElementById("cEmail"), err: document.getElementById("cEmailErr") },
    phone: { el: document.getElementById("cPhone"), err: document.getElementById("cPhoneErr") },
    service: { el: document.getElementById("cService"), err: document.getElementById("cServiceErr") },
    date: { el: document.getElementById("cDate"), err: document.getElementById("cDateErr") }
  };
  var timeSelect = document.getElementById("cTime");

  function setError(key, message) {
    var f = fields[key];
    f.err.textContent = message || "";
    if (message) f.el.setAttribute("aria-invalid", "true");
    else f.el.removeAttribute("aria-invalid");
  }

  function digits(v) { return (v.match(/\d/g) || []).length; }

  function todayISO() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  fields.date.el.min = todayISO();

  function validate() {
    var errors = [];
    var name = fields.name.el.value.trim();
    var email = fields.email.el.value.trim();
    var phone = fields.phone.el.value.trim();
    var service = fields.service.el.value;
    var date = fields.date.el.value;

    if (name.length < 2) { setError("name", "Please enter your name."); errors.push("name"); }
    else setError("name");

    if (!email) { setError("email", "Please enter your email so we can confirm your appointment."); errors.push("email"); }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError("email", "Please enter a valid email address."); errors.push("email"); }
    else setError("email");

    if (phone && (!/^[+()\d\s.\-]+$/.test(phone) || digits(phone) < 10 || digits(phone) > 15)) {
      setError("phone", "Please enter a valid phone number, e.g. (519) 555-0186, or leave it blank."); errors.push("phone");
    } else setError("phone");

    if (!service) { setError("service", "Please choose a service."); errors.push("service"); }
    else setError("service");

    if (!date) { setError("date", "Please choose a preferred date."); errors.push("date"); }
    else if (date < todayISO()) { setError("date", "Please choose today or a future date."); errors.push("date"); }
    else setError("date");

    return errors;
  }

  function prettyDate(iso) {
    var p = iso.split("-");
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    try {
      return d.toLocaleDateString("en-CA", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
    } catch (e) {
      return iso;
    }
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
    document.getElementById("successName").textContent = fields.name.el.value.trim().split(/\s+/)[0];
    document.getElementById("successService").textContent = fields.service.el.value;
    var when = prettyDate(fields.date.el.value);
    if (timeSelect && timeSelect.value && timeSelect.value !== "Any time") when += " · " + timeSelect.value;
    document.getElementById("successWhen").textContent = when;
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
