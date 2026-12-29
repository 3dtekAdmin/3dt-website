/* Forest City Roasters & Bakery — demo interactions (no network requests) */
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

  /* ---------- Order buttons preselect the form ---------- */
  var typeSelect = document.getElementById("oType");
  document.querySelectorAll("[data-order]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!typeSelect) return;
      var wanted = btn.getAttribute("data-order");
      Array.prototype.forEach.call(typeSelect.options, function (opt) {
        if (opt.value === wanted || opt.textContent === wanted) typeSelect.value = opt.value;
      });
    });
  });

  /* ---------- Demo order form ---------- */
  var form = document.getElementById("orderForm");
  if (!form) return;

  var success = document.getElementById("formSuccess");
  var status = document.getElementById("formStatus");
  var resetBtn = document.getElementById("formReset");

  var fields = {
    name: { el: document.getElementById("oName"), err: document.getElementById("oNameErr") },
    email: { el: document.getElementById("oEmail"), err: document.getElementById("oEmailErr") },
    phone: { el: document.getElementById("oPhone"), err: document.getElementById("oPhoneErr") },
    type: { el: document.getElementById("oType"), err: document.getElementById("oTypeErr") },
    date: { el: document.getElementById("oDate"), err: document.getElementById("oDateErr") },
    guests: { el: document.getElementById("oGuests"), err: document.getElementById("oGuestsErr") },
    details: { el: document.getElementById("oDetails"), err: document.getElementById("oDetailsErr") }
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
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }
  fields.date.el.min = todayISO();

  function validate() {
    var errors = [];
    var name = fields.name.el.value.trim();
    var email = fields.email.el.value.trim();
    var phone = fields.phone.el.value.trim();
    var type = fields.type.el.value;
    var date = fields.date.el.value;
    var guests = fields.guests.el.value.trim();
    var details = fields.details.el.value.trim();

    if (name.length < 2) { setError("name", "Please enter your name."); errors.push("name"); }
    else setError("name");

    if (!email) { setError("email", "Please enter your email so we can confirm your order."); errors.push("email"); }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError("email", "Please enter a valid email address."); errors.push("email"); }
    else setError("email");

    if (phone && (!/^[+()\d\s.\-]+$/.test(phone) || digits(phone) < 10 || digits(phone) > 15)) {
      setError("phone", "Please enter a valid phone number, e.g. (519) 555-0168, or leave it blank."); errors.push("phone");
    } else setError("phone");

    if (!type) { setError("type", "Please choose what you'd like to order."); errors.push("type"); }
    else setError("type");

    if (!date) { setError("date", "Please choose a pickup or delivery date."); errors.push("date"); }
    else if (date < todayISO()) { setError("date", "Please choose today or a future date."); errors.push("date"); }
    else setError("date");

    if (guests && (!/^\d+$/.test(guests) || Number(guests) < 1 || Number(guests) > 500)) {
      setError("guests", "Please enter a whole number between 1 and 500."); errors.push("guests");
    } else setError("guests");

    if (details.length < 5) { setError("details", "Please tell us a little about your order."); errors.push("details"); }
    else setError("details");

    return errors;
  }

  function prettyDate(iso) {
    var parts = iso.split("-");
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    try {
      return d.toLocaleDateString("en-CA", { weekday: "short", year: "numeric", month: "short", day: "numeric" });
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
    document.getElementById("successType").textContent = fields.type.el.value;
    document.getElementById("successDate").textContent = prettyDate(fields.date.el.value);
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
