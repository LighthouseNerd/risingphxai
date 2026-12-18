// Rising Phoenix AI — small progressive-enhancement script (nav toggle + consultation form).
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  // Mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.hidden = false;
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    };
    setOpen(false);
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  // Consultation / contact form
  var form = document.getElementById("consult-form");
  if (!form) return;
  var summary = document.getElementById("form-errors");
  var summaryList = document.getElementById("form-errors-list");
  var status = document.getElementById("form-status");
  var confirmBox = document.getElementById("form-confirm");
  var submitBtn = form.querySelector("button[type=submit]");
  var getEndpoint = function () { return form.getAttribute("data-endpoint") || ""; };
  var phoneText = form.getAttribute("data-phone") || "";
  var MIN_FILL_MS = 3000; // submissions faster than this after page load are treated as bots
  var loadedAt = Date.now();
  var loadedField = document.getElementById("form-loaded-at");
  if (loadedField) loadedField.value = String(loadedAt);

  // Simple math check (spam protection). A new question is generated on every page load.
  var mathA = 2 + Math.floor(Math.random() * 8);
  var mathB = 1 + Math.floor(Math.random() * 8);
  var mathExpected = mathA + mathB;
  var mathQ = document.getElementById("math-question");
  if (mathQ) mathQ.textContent = mathA + " + " + mathB;

  var rules = [
    { id: "name", label: "your name", test: function (v) { return v.trim().length >= 2; }, msg: "Enter your name." },
    { id: "business", label: "your business name", test: function (v) { return v.trim().length >= 2; }, msg: "Enter your business name." },
    { id: "email", label: "your email", test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }, msg: "Enter a valid email address, like name@example.com." },
    { id: "phone", label: "your phone", optional: true, test: function (v) { return v.trim() === "" || v.replace(/\D/g, "").length >= 10; }, msg: "Enter a 10-digit phone number, or leave the phone field blank." },
    { id: "website", label: "your website", optional: true, test: function (v) { return v.trim() === "" || /^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i.test(v.trim()); }, msg: "Enter a website address like example.com, or leave it blank." },
    { id: "math-answer", label: "the quick check answer", test: function (v) { return /^\d+$/.test(v.trim()) && parseInt(v.trim(), 10) === mathExpected; }, msg: "Answer the quick check correctly: what is " + mathA + " + " + mathB + "?" }
  ];

  function setError(field, msg) {
    var input = document.getElementById(field.id);
    var err = document.getElementById(field.id + "-error");
    if (msg) {
      input.setAttribute("aria-invalid", "true");
      err.textContent = msg;
      err.hidden = false;
    } else {
      input.removeAttribute("aria-invalid");
      err.textContent = "";
      err.hidden = true;
    }
  }

  function validate() {
    var problems = [];
    rules.forEach(function (r) {
      var v = document.getElementById(r.id).value;
      if (!r.test(v)) { setError(r, r.msg); problems.push(r); }
      else setError(r, "");
    });
    return problems;
  }

  rules.forEach(function (r) {
    var input = document.getElementById(r.id);
    input.addEventListener("blur", function () {
      if (input.getAttribute("aria-invalid") === "true") setError(r, r.test(input.value) ? "" : r.msg);
    });
  });

  function showStatus(kind, text) {
    status.className = "form-status form-status--" + kind;
    status.textContent = text;
    status.hidden = false;
  }

  function phoenixTimestamp() {
    try {
      return new Intl.DateTimeFormat("en-US", { timeZone: "America/Phoenix", dateStyle: "medium", timeStyle: "short" }).format(new Date()) + " (Arizona time)";
    } catch (e) { return new Date().toISOString(); }
  }

  form.setAttribute("novalidate", "");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.hidden = true;
    var problems = validate();
    if (problems.length) {
      summaryList.innerHTML = "";
      problems.forEach(function (r) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = "#" + r.id;
        a.textContent = r.msg;
        li.appendChild(a);
        summaryList.appendChild(li);
      });
      summary.hidden = false;
      summary.focus();
      return;
    }
    summary.hidden = true;

    // Honeypot: bots that fill the hidden field get a quiet no-op.
    var honey = form.querySelector("[name=_honey]");
    if (honey && honey.value) return;

    // Load-to-submit timer: instant submits are bots. Quiet no-op.
    if (Date.now() - loadedAt < MIN_FILL_MS) return;

    var endpoint = getEndpoint();
    if (!endpoint) {
      showStatus("error", "Sorry, your request could not be sent. Please call " + phoneText + " or email us instead.");
      return;
    }

    var consent = document.getElementById("consent");
    var data = {
      name: document.getElementById("name").value.trim(),
      business: document.getElementById("business").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      website: document.getElementById("website").value.trim(),
      interest: document.getElementById("interest").value,
      message: document.getElementById("message").value.trim(),
      call_sms_consent: consent && consent.checked ? "Yes" : "No",
      consent_recorded_at: consent && consent.checked ? phoenixTimestamp() : "",
      page: window.location.href,
      _subject: "New consultation request from risingphxai.com",
      _template: "table",
      _captcha: "false"
    };

    submitBtn.disabled = true;
    var original = submitBtn.textContent;
    submitBtn.textContent = "Sending…";
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (body) {
        if (res.ok && String(body.success) === "true") {
          form.hidden = true;
          confirmBox.hidden = false;
          confirmBox.focus();
        } else {
          throw new Error("send failed");
        }
      });
    }).catch(function () {
      showStatus("error", "Sorry, your request could not be sent. Please try again" + (phoneText ? ", or call " + phoneText : "") + ", or email us instead.");
    }).then(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = original;
    });
  });
})();
