/* Log in and register pages. Plain JavaScript, no libraries.
   Validation here is for usability only. The backend is the real check.
   Nothing sensitive is stored in the browser: no passwords, tokens or user records. */
(function () {
  "use strict";

  /* ================= 1. PLACEHOLDER API CALLS (REPLACE THESE) =================
     Assumed request and response shapes:

     POST /api/auth/login      body: { email, password }
       200 -> { user: { id, name, role } }       role is "customer" or "admin"
       401 -> { message: "Incorrect email or password." }
       The session is kept by the server (for example an HttpOnly cookie), never in JS.

     POST /api/auth/register   body: { name, email, phone, address, password }
       201 -> { message?: "..." }                 creates a customer only
       400/409/422 -> { message?: "...", errors?: { email: "Email already in use." } }
       errors is optional and keyed by field name. confirm_password is checked
       in the browser only and is not sent.

     To go live, swap the bodies below for the commented fetch versions.
     Each function must resolve to { ok, status, data }. */

  /* DEV ONLY: set to "customer" or "admin" to preview the success path without a backend.
     It checks no credentials and stores nothing. Leave as null. */
  const DEV_PREVIEW_ROLE = null;

  /*
  async function postJson(url, body) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body)
    });
    let data = {};
    try { data = await res.json(); } catch (e) { data = {}; }
    return { ok: res.ok, status: res.status, data: data };
  }
  */

  async function requestLogin(credentials) {
    // PLACEHOLDER. Replace with: return postJson("/api/auth/login", credentials);
    if (DEV_PREVIEW_ROLE) return { ok: true, status: 200, data: { user: { role: DEV_PREVIEW_ROLE } } };
    return { ok: false, status: 0, data: { message: "Log in is not connected to the backend yet." } };
  }

  async function requestRegister(payload) {
    // PLACEHOLDER. Replace with: return postJson("/api/auth/register", payload);
    if (DEV_PREVIEW_ROLE) return { ok: true, status: 201, data: {} };
    return { ok: false, status: 0, data: { message: "Registration is not connected to the backend yet." } };
  }
  /* ================= END PLACEHOLDER API CALLS ================= */

  const ROLE_HOME = { admin: "/admin/dashboard.html", customer: "/customer/dashboard.html" };
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const GENERIC_ERROR = "Something went wrong. Please try again.";

  /* ---------- validation rules ---------- */
  const required = (msg) => (v) => (v ? "" : msg);
  const emailRule = (v) => (!v ? "Enter your email address." : EMAIL_RE.test(v) ? "" : "Enter a valid email address.");

  const LOGIN_FIELDS = [
    { name: "email", rule: emailRule },
    { name: "password", rule: required("Enter your password.") }
  ];
  const REGISTER_FIELDS = [
    { name: "name", rule: required("Enter your full name.") },
    { name: "email", rule: emailRule },
    { name: "phone", rule: required("Enter your phone number.") },
    { name: "address", rule: required("Enter your residential address.") },
    { name: "password", rule: (v) => (!v ? "Create a password." : v.length < 8 ? "Password must be at least 8 characters." : "") },
    { name: "confirm_password", rule: (v, form) => (!v ? "Confirm your password." : v !== form.elements.password.value ? "Passwords do not match." : "") }
  ];

  /* ---------- helpers ---------- */
  function valueOf(input) {
    // Passwords are never trimmed.
    return input.name === "password" || input.name === "confirm_password" ? input.value : input.value.trim();
  }

  function showFieldError(input, message) {
    const err = document.getElementById(input.id + "-error");
    input.classList.toggle("is-error", Boolean(message));
    if (message) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    if (err) {
      err.textContent = message;
      err.classList.toggle("hidden", !message);
    }
  }

  function validateField(form, spec) {
    const input = form.elements[spec.name];
    const message = spec.rule(valueOf(input), form);
    showFieldError(input, message);
    return message === "";
  }

  function validateForm(form, specs) {
    let firstInvalid = null;
    specs.forEach(function (spec) {
      if (!validateField(form, spec) && !firstInvalid) firstInvalid = form.elements[spec.name];
    });
    if (firstInvalid) firstInvalid.focus();
    return firstInvalid === null;
  }

  // Once a field shows an error, re-check it as the person types.
  function watchFields(form, specs) {
    form.addEventListener("input", function () {
      specs.forEach(function (spec) {
        if (form.elements[spec.name].classList.contains("is-error")) validateField(form, spec);
      });
    });
  }

  function showNote(note, message) {
    note.textContent = message;               // textContent only: server text is never inserted as HTML
    note.classList.remove("hidden");
    note.scrollIntoView({ block: "nearest" });
  }
  function hideNote(note) {
    note.textContent = "";
    note.classList.add("hidden");
  }

  function setBusy(form, busy, busyLabel) {
    const btn = form.querySelector('button[type="submit"]');
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    btn.disabled = busy;
    btn.textContent = busy ? busyLabel : btn.dataset.label;
  }

  function messageFrom(data, fallback) {
    return data && typeof data.message === "string" && data.message ? data.message : fallback;
  }

  /* ---------- show / hide password ---------- */
  function setPasswordVisible(button, visible) {
    const input = button.closest(".auth-pw").querySelector("input");
    input.type = visible ? "text" : "password";
    button.textContent = visible ? "Hide" : "Show";
    button.setAttribute("aria-pressed", String(visible));
    button.setAttribute("aria-label", (visible ? "Hide " : "Show ") + button.dataset.label);
  }
  function initPasswordToggles(form) {
    form.querySelectorAll(".auth-pw-toggle").forEach(function (button) {
      button.addEventListener("click", function () {
        setPasswordVisible(button, button.getAttribute("aria-pressed") !== "true");
      });
    });
  }
  function hideAllPasswords(form) {
    form.querySelectorAll(".auth-pw-toggle").forEach(function (b) { setPasswordVisible(b, false); });
  }

  /* ---------- log in ---------- */
  function initLogin(form) {
    const note = document.getElementById("login-error");
    initPasswordToggles(form);
    watchFields(form, LOGIN_FIELDS);

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      hideNote(note);
      if (!validateForm(form, LOGIN_FIELDS)) return;

      setBusy(form, true, "Logging in…");
      try {
        const res = await requestLogin({
          email: valueOf(form.elements.email),
          password: form.elements.password.value
        });
        if (res.ok) {
          const role = res.data && res.data.user && res.data.user.role;
          if (Object.prototype.hasOwnProperty.call(ROLE_HOME, role)) {
            window.location.assign(ROLE_HOME[role]);
            return;                                   // leave the button disabled while redirecting
          }
          showNote(note, "Your account has no valid role. Please contact the administrator.");
        } else {
          showNote(note, messageFrom(res.data, res.status === 401 ? "Incorrect email or password." : GENERIC_ERROR));
        }
      } catch (err) {
        showNote(note, GENERIC_ERROR);
      }
      setBusy(form, false);
    });

    window.addEventListener("pageshow", function (e) { if (e.persisted) setBusy(form, false); });
  }

  /* ---------- register ---------- */
  function initRegister(form) {
    const errorNote = document.getElementById("register-error");
    const successNote = document.getElementById("register-success");
    initPasswordToggles(form);
    watchFields(form, REGISTER_FIELDS);

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      hideNote(errorNote);
      hideNote(successNote);
      if (!validateForm(form, REGISTER_FIELDS)) return;

      setBusy(form, true, "Creating account…");
      try {
        const res = await requestRegister({
          name: valueOf(form.elements.name),
          email: valueOf(form.elements.email),
          phone: valueOf(form.elements.phone),
          address: valueOf(form.elements.address),
          password: form.elements.password.value
        });
        if (res.ok) {
          form.reset();
          hideAllPasswords(form);
          successNote.textContent = "Account created. You can now ";
          const link = document.createElement("a");
          link.href = "/login.html";
          link.textContent = "log in";
          successNote.appendChild(link);
          successNote.appendChild(document.createTextNode("."));
          successNote.classList.remove("hidden");
          successNote.scrollIntoView({ block: "nearest" });
        } else {
          // Optional field-level messages from the backend, for known fields only.
          const fieldErrors = res.data && res.data.errors;
          let shown = false;
          if (fieldErrors && typeof fieldErrors === "object") {
            REGISTER_FIELDS.forEach(function (spec) {
              if (typeof fieldErrors[spec.name] === "string") {
                showFieldError(form.elements[spec.name], fieldErrors[spec.name]);
                shown = true;
              }
            });
          }
          if (!shown) showNote(errorNote, messageFrom(res.data, GENERIC_ERROR));
        }
      } catch (err) {
        showNote(errorNote, GENERIC_ERROR);
      }
      setBusy(form, false);
    });

    window.addEventListener("pageshow", function (e) { if (e.persisted) setBusy(form, false); });
  }

  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  if (loginForm) initLogin(loginForm);
  if (registerForm) initRegister(registerForm);

  /* ===== DEMO LOGINS: START (optional, delete with the demo block in login.html) =====
     Reads the email and password from the demo block's own text, so no credentials live in this file. */
  document.querySelectorAll("[data-demo-item]").forEach(function (item) {
    const fill = item.querySelector("[data-demo-fill]");
    if (!fill || !loginForm) return;
    fill.addEventListener("click", function () {
      loginForm.elements.email.value = item.querySelector("[data-demo-email]").textContent.trim();
      loginForm.elements.password.value = item.querySelector("[data-demo-password]").textContent.trim();
      hideNote(document.getElementById("login-error"));
      loginForm.dispatchEvent(new Event("input"));   // clears any old field errors
      loginForm.querySelector('button[type="submit"]').focus();
    });
  });
  /* ===== DEMO LOGINS: END ===== */
})();
