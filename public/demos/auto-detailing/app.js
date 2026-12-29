/* Apex Auto Detailing Studio — demo interactions (no network requests) */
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
    var desktop = window.matchMedia("(min-width: 1001px)");
    if (desktop.addEventListener) {
      desktop.addEventListener("change", function (e) { if (e.matches) setMenu(false); });
    }
  }

  /* ---------- Package buttons preselect the form ---------- */
  var packageSelect = document.getElementById("bPackage");
  document.querySelectorAll("[data-package]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!packageSelect) return;
      var wanted = btn.getAttribute("data-package");
      Array.prototype.forEach.call(packageSelect.options, function (opt) {
        if (opt.value === wanted || opt.textContent === wanted) packageSelect.value = opt.value;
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
    name: { el: document.getElementById("bName"), err: document.getElementById("bNameErr") },
    phone: { el: document.getElementById("bPhone"), err: document.getElementById("bPhoneErr") },
    email: { el: document.getElementById("bEmail"), err: document.getElementById("bEmailErr") },
    vehicle: { el: document.getElementById("bVehicle"), err: document.getElementById("bVehicleErr") },
    pkg: { el: document.getElementById("bPackage"), err: document.getElementById("bPackageErr") },
    date: { el: document.getElementById("bDate"), err: document.getElementById("bDateErr") }
  };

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
    var phone = fields.phone.el.value.trim();
    var email = fields.email.el.value.trim();
    var vehicle = fields.vehicle.el.value.trim();
    var pkg = fields.pkg.el.value;
    var date = fields.date.el.value;

    if (name.length < 2) { setError("name", "Please enter your name."); errors.push("name"); }
    else setError("name");

    if (!phone) { setError("phone", "Please enter a phone number."); errors.push("phone"); }
    else if (!/^[+()\d\s.\-]+$/.test(phone) || digits(phone) < 10 || digits(phone) > 15) {
      setError("phone", "Please enter a valid phone number, e.g. (519) 555-0173."); errors.push("phone");
    } else setError("phone");

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError("email", "Please enter a valid email address, or leave it blank."); errors.push("email");
    } else setError("email");

    if (vehicle.length < 3) { setError("vehicle", "Please enter your vehicle, e.g. 2021 Honda CR-V."); errors.push("vehicle"); }
    else setError("vehicle");

    if (!pkg) { setError("pkg", "Please choose a package."); errors.push("pkg"); }
    else setError("pkg");

    if (!date) { setError("date", "Please choose a preferred date."); errors.push("date"); }
    else if (date < todayISO()) { setError("date", "Please choose today or a future date."); errors.push("date"); }
    else setError("date");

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
    document.getElementById("successName").textContent = fields.name.el.value.trim().split(/\s+/)[0];
    document.getElementById("successPackage").textContent = fields.pkg.el.value;
    document.getElementById("successVehicle").textContent = fields.vehicle.el.value.trim();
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
