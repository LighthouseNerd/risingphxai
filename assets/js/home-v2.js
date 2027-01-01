(() => {
  "use strict";
  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");
  const modalPanel = modalBackdrop.querySelector(".modal-panel");
  let lastTrigger = null;

  // Same Web3Forms endpoint the contact and booking forms use.
  const FORM_ENDPOINT = "https://api.web3forms.com/submit";
  const WEB3FORMS_ACCESS_KEY = "cde42811-9a1b-4a5d-a209-4b590e344fe6";
  const PHONE_TEXT = "(602) 339-9052";
  const MIN_FILL_MS = 3000;

  const INDUSTRY_DATA = {
    spas: {
      title: "Multi-Location Spas",
      chips: [
        { icon: "📞", label: "Answer Every Booking Call" },
        { icon: "🗓️", label: "Fill Empty Treatment Rooms" },
        { icon: "⭐", label: "Auto Rebook & Reviews" }
      ],
      note: "Built for multi-location health spas in your desired locations. Rising Phoenix AI runs it; you keep final approval."
    },
    wellness: {
      title: "Longevity & Wellness",
      chips: [
        { icon: "💬", label: "Fast Patient Replies" },
        { icon: "📅", label: "Book Consults 24/7" },
        { icon: "🔁", label: "Follow Up Quiet Leads" }
      ],
      note: "Built for longevity and alternative healthcare clinics in your desired locations. Zero guesswork, full owner control."
    },
    auto: {
      title: "Auto Repair Shops",
      chips: [
        { icon: "🔧", label: "Rescue Missed Bay Calls" },
        { icon: "🚗", label: "Book Technician Estimates" },
        { icon: "🔔", label: "Auto Service Reminders" }
      ],
      note: "Built for multi-location auto repair shops in your desired locations so your technicians stay on cars, not phones."
    },
    local: {
      title: "Local Services",
      chips: [
        { icon: "📍", label: "Show Up in AI & Maps" },
        { icon: "⚡", label: "Instant Missed-Call Text" },
        { icon: "📊", label: "Simple Evening Scorecard" }
      ],
      note: "Built for growing local service businesses in your desired locations. We run the system; nothing big goes out without your OK."
    },
    pest: {
      title: "Pest & Home Services",
      chips: [
        { icon: "⚡", label: "Instant Missed-Call Text" },
        { icon: "🗓️", label: "Route & Visit Booking" },
        { icon: "⭐", label: "Review Follow-Up" }
      ],
      note: "Built for pest control and home service businesses in your desired locations. We run it; nothing big goes out without your OK."
    },
    vending: {
      title: "Vending & Route Businesses",
      chips: [
        { icon: "📍", label: "Spot & Lead Capture" },
        { icon: "🔁", label: "Smart Follow-Up" },
        { icon: "🔔", label: "Placement Reminders" }
      ],
      note: "Built for vending and route businesses in your desired locations. We run it; you keep the final OK."
    }
  };

  function focusables() {
    return Array.from(modalPanel.querySelectorAll('a[href], button:not([disabled]), input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])'))
      .filter((el) => !el.closest("[hidden]") && el.offsetParent !== null);
  }

  function openModal(title, html, trigger) {
    lastTrigger = trigger || document.activeElement;
    modalTitle.textContent = title;
    modalBody.innerHTML = html;
    modalBackdrop.classList.add("is-open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalClose.focus();
  }

  function closeModal() {
    if (!modalBackdrop.classList.contains("is-open")) return;
    modalBackdrop.classList.remove("is-open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  function openFaq(trigger) {
    openModal("Have Questions?", `
      <div class="faq-list">
        <details class="faq-item" open>
          <summary>Do I have to learn new software? <span>+</span></summary>
          <p>No. Rising Phoenix AI builds it, runs it, and tunes it for you. You only spend about 5 minutes a day tapping approve on anything big.</p>
        </details>
        <details class="faq-item">
          <summary>Will AI send things without asking me? <span>+</span></summary>
          <p>Never for big decisions. Nothing major goes out to your customers without your final OK.</p>
        </details>
        <details class="faq-item">
          <summary>Where do you work? <span>+</span></summary>
          <p>We help businesses show up and book more jobs in your desired locations.</p>
        </details>
        <details class="faq-item">
          <summary>How do we start? <span>+</span></summary>
          <p>A quick free call, then a small test. You only grow if you see it working.</p>
        </details>
      </div>
      <p class="form-note">See all answers on our <a class="text-link" href="/faq/">FAQ page</a>.</p>
      <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" data-open-contact>Book Free Call</button>
        <a class="btn btn-secondary" href="tel:+16023399052">Call (602) 339-9052</a>
      </div>
    `, trigger);
  }

  function field(id, label, type, extra, required) {
    const req = required ? ' <span class="req" aria-hidden="true">*</span><span class="hint"> (required)</span>' : ' <span class="hint">(optional)</span>';
    return `<div class="field"><label for="${id}">${label}${req}</label>
      <input class="form-input" id="${id}" name="${id}" type="${type}" ${extra} ${required ? "required" : ""} aria-describedby="${id}-error">
      <p class="field-error" id="${id}-error" hidden></p></div>`;
  }

  // Keep the 302px captcha widget inside the form on narrow screens.
  function setupCaptcha(form) {
    var holder = form.querySelector(".captcha-holder");
    var widget = form.querySelector(".h-captcha");
    if (!holder || !widget) return;
    function fit() {
      var inner = widget.firstElementChild;
      var available = holder.clientWidth;
      if (!available) return;
      var target = widget.querySelector("iframe") || inner;
      var width = target ? target.offsetWidth : 0;
      var height = target ? target.offsetHeight : 0;
      if (!width || !height) { width = 302; height = 78; }
      var scale = Math.min(1, available / width);
      widget.style.transform = scale < 1 ? "scale(" + scale + ")" : "";
      holder.style.height = Math.ceil(height * scale) + "px";
    }
    fit();
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () {
        if (!form.isConnected) { ro.disconnect(); return; }
        fit();
      });
      ro.observe(holder);
      ro.observe(widget);
      var mo = new MutationObserver(function () {
        if (!form.isConnected) { mo.disconnect(); return; }
        var frame = widget.querySelector("iframe");
        if (frame) ro.observe(frame);
        fit();
      });
      mo.observe(widget, { childList: true, subtree: true });
    }
    window.addEventListener("resize", fit);
  }

  function captchaToken(form) {
    var field = form.querySelector("textarea[name=h-captcha-response]") || form.querySelector("[name=h-captcha-response]");
    var token = field ? String(field.value || "").trim() : "";
    var error = form.querySelector("#captcha-error");
    if (error) {
      error.textContent = token ? "" : "Please check the box to show you're a person";
      error.hidden = !!token;
    }
    return token;
  }

  function resetCaptcha(form) {
    try {
      var widget = form.querySelector(".h-captcha");
      if (window.hcaptcha && widget) {
        var id = widget.getAttribute("data-hcaptcha-widget-id");
        if (id !== null && id !== "") window.hcaptcha.reset(id);
        else window.hcaptcha.reset();
      }
    } catch (e) {}
    form.querySelectorAll("[name=h-captcha-response]").forEach(function (field) { field.value = ""; });
  }

  // The homepage form is created when the modal opens, after the Web3Forms script has run.
  // Render its captcha explicitly, including when the visitor closes and reopens the modal.
  const HCAPTCHA_SITEKEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";
  let homeCaptchaLoader = null;
  function renderHomeCaptcha() {
    const widget = document.querySelector("#consult-form .h-captcha");
    if (!widget) return;
    if (widget.hasAttribute("data-hcaptcha-widget-id") || widget.querySelector("iframe")) return;
    if (window.hcaptcha && typeof window.hcaptcha.render === "function" && homeCaptchaLoader && homeCaptchaLoader.ready) {
      try {
        const id = window.hcaptcha.render(widget, { sitekey: HCAPTCHA_SITEKEY });
        widget.setAttribute("data-hcaptcha-widget-id", String(id));
      } catch (e) {}
    }
  }
  function loadHomeCaptcha(form) {
    setupCaptcha(form);
    if (document.querySelector('script[src*="hcaptcha.com"]') && !homeCaptchaLoader) {
      // The initial Web3Forms script already started automatic rendering.
      return;
    }
    if (homeCaptchaLoader) { renderHomeCaptcha(); }
    if (homeCaptchaLoader && !homeCaptchaLoader.failed) return;
    if (homeCaptchaLoader && homeCaptchaLoader.failed) homeCaptchaLoader.script.remove();
    const state = { ready: false, failed: false, script: document.createElement("script") };
    homeCaptchaLoader = state;
    window.risingPhoenixCaptchaReady = function () {
      state.ready = true;
      renderHomeCaptcha();
    };
    state.script.src = "https://js.hcaptcha.com/1/api.js?recaptchacompat=off&render=explicit&onload=risingPhoenixCaptchaReady";
    state.script.async = true;
    state.script.onerror = function () { state.failed = true; };
    document.body.appendChild(state.script);
  }

  function openContact(trigger) {
    const mathA = 2 + Math.floor(Math.random() * 8);
    const mathB = 1 + Math.floor(Math.random() * 8);
    openModal("Book Your Free Call", `
      <div class="contact-cards">
        <a class="contact-mini" href="tel:+16023399052">📞 (602) 339-9052</a>
        <a class="contact-mini" href="mailto:justin@risingphxai.com">✉️ justin@risingphxai.com</a>
      </div>
      <div class="error-summary" id="form-errors" role="alert" tabindex="-1" hidden>
        <p class="error-summary-title">Please fix the following:</p>
        <ul id="form-errors-list"></ul>
      </div>
      <form class="form-grid" id="consult-form" action="${FORM_ENDPOINT}" method="post" novalidate>
        ${field("name", "Your name", "text", 'autocomplete="name"', true)}
        ${field("business", "Business name", "text", 'autocomplete="organization"', true)}
        ${field("email", "Email", "email", 'autocomplete="email" inputmode="email"', true)}
        ${field("phone", "Phone", "tel", 'autocomplete="tel" inputmode="tel"', false)}
        ${field("website", "Business website", "text", 'autocomplete="url" inputmode="url" placeholder="example.com"', false)}
        <div class="field"><label for="interest">What are you interested in? <span class="hint">(optional)</span></label>
          <select class="form-input" id="interest" name="interest"><option>Not sure yet</option><option>AI Agents</option><option>AI Automation</option><option>AI Website Design</option><option>AI Marketing Automation</option><option>Something else</option></select></div>
        <div class="field"><label for="message">What takes up the most time in your business? <span class="hint">(optional)</span></label>
          <textarea class="form-input" id="message" name="message" rows="3"></textarea></div>
        <div class="field math-check"><label for="math-answer">Quick check: what is <span id="math-question">${mathA} + ${mathB}</span>? <span class="req" aria-hidden="true">*</span><span class="hint"> (required)</span></label>
          <input class="form-input" id="math-answer" name="math_answer" type="text" inputmode="numeric" autocomplete="off" required aria-describedby="math-hint math-answer-error">
          <p class="hint" id="math-hint">This helps us block spam.</p>
          <p class="field-error" id="math-answer-error" hidden></p></div>
        <div class="hp" aria-hidden="true"><label for="_honey">Leave this field empty</label><input id="_honey" name="_honey" type="text" tabindex="-1" autocomplete="off"></div>
        <div class="consent">
          <input id="consent" name="call_sms_consent" type="checkbox" value="yes">
          <label for="consent">Optional: I agree that Rising Phoenix AI may call or text me at the phone number provided about my request. Consent is not a condition of purchase. Message and data rates may apply. Message frequency varies. Reply STOP to opt out or HELP for help.</label>
        </div>
        <input type="checkbox" name="botcheck" hidden tabindex="-1" autocomplete="off" aria-hidden="true" style="display:none">
        <div class="captcha-box">
          <div class="captcha-holder"><div class="h-captcha" data-captcha="true"></div></div>
          <p class="field-error" id="captcha-error" role="alert" hidden></p>
        </div>
        <button type="submit" class="btn btn-primary">Request My Free Consultation</button>
        <p class="form-note">We use your details only to respond to your request. See our <a class="text-link" href="/privacy-policy/">Privacy Policy</a>. If you don't tick the box above, we'll reply by email only.</p>
        <div class="form-status" id="form-status" role="status" hidden></div>
      </form>
      <div class="form-confirm" id="form-confirm" role="status" tabindex="-1" hidden>
        <p class="form-confirm-title">Thanks, your request was sent.</p>
        <p>We'll reply by email to set up your free call.</p>
      </div>
      <p class="form-note form-alt-links">Prefer a full page? <a class="text-link" href="/book-consultation/">Book a consultation</a> or <a class="text-link" href="/contact/">contact us</a>.</p>
    `, trigger);
    wireForm(mathA, mathB);
    loadHomeCaptcha(document.getElementById("consult-form"));
  }

  function wireForm(mathA, mathB) {
    const form = document.getElementById("consult-form");
    if (!form) return;
    const summary = document.getElementById("form-errors");
    const summaryList = document.getElementById("form-errors-list");
    const status = document.getElementById("form-status");
    const confirmBox = document.getElementById("form-confirm");
    const submitBtn = form.querySelector("button[type=submit]");
    const openedAt = Date.now();
    const mathExpected = mathA + mathB;

    const rules = [
      { id: "name", test: (v) => v.trim().length >= 2, msg: "Enter your name." },
      { id: "business", test: (v) => v.trim().length >= 2, msg: "Enter your business name." },
      { id: "email", test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), msg: "Enter a valid email address, like name@example.com." },
      { id: "phone", test: (v) => v.trim() === "" || v.replace(/\D/g, "").length >= 10, msg: "Enter a 10-digit phone number, or leave the phone field blank." },
      { id: "website", test: (v) => v.trim() === "" || /^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i.test(v.trim()), msg: "Enter a website address like example.com, or leave it blank." },
      { id: "math-answer", test: (v) => /^\d+$/.test(v.trim()) && parseInt(v.trim(), 10) === mathExpected, msg: "Answer the quick check correctly: what is " + mathA + " + " + mathB + "?" }
    ];

    function setError(rule, msg) {
      const input = document.getElementById(rule.id);
      const err = document.getElementById(rule.id + "-error");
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
      const problems = [];
      rules.forEach((r) => {
        const v = document.getElementById(r.id).value;
        if (!r.test(v)) { setError(r, r.msg); problems.push(r); }
        else setError(r, "");
      });
      return problems;
    }

    rules.forEach((r) => {
      const input = document.getElementById(r.id);
      input.addEventListener("blur", () => {
        if (input.getAttribute("aria-invalid") === "true") setError(r, r.test(input.value) ? "" : r.msg);
      });
    });

    function showStatus(text) {
      status.className = "form-status form-status--error";
      status.textContent = text;
      status.hidden = false;
    }

    function consentTimestamp() {
      try {
        return new Intl.DateTimeFormat("en-US", { timeZone: "America/Phoenix", dateStyle: "medium", timeStyle: "short" }).format(new Date()) + " (Arizona time)";
      } catch (e) { return new Date().toISOString(); }
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      status.hidden = true;
      const problems = validate();
      if (problems.length) {
        summaryList.innerHTML = "";
        problems.forEach((r) => {
          const li = document.createElement("li");
          const a = document.createElement("a");
          a.href = "#" + r.id;
          a.textContent = r.msg;
          a.addEventListener("click", (ev) => { ev.preventDefault(); document.getElementById(r.id).focus(); });
          li.appendChild(a);
          summaryList.appendChild(li);
        });
        summary.hidden = false;
        summary.focus();
        return;
      }
      summary.hidden = true;

      // Honeypot: bots that fill the hidden field get a quiet no-op.
      const honey = form.querySelector("[name=_honey]");
      if (honey && honey.value) return;
      const botcheck = form.querySelector("[name=botcheck]");
      if (botcheck && botcheck.checked) return;

      // Open-to-submit timer: instant submits are bots. Quiet no-op.
      if (Date.now() - openedAt < MIN_FILL_MS) return;

      const token = captchaToken(form);
      if (!token) {
        form.querySelector(".captcha-box").scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }
      if (submitBtn.disabled) return;

      const consent = document.getElementById("consent");
      const val = (id) => document.getElementById(id).value.trim();
      const data = {
        name: val("name"),
        business: val("business"),
        email: val("email"),
        phone: val("phone"),
        website: val("website"),
        interest: document.getElementById("interest").value,
        message: val("message"),
        call_sms_consent: consent && consent.checked ? "Yes" : "No",
        consent_recorded_at: consent && consent.checked ? consentTimestamp() : "",
        page: window.location.href,
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: "New consultation request from risingphxai.com",
        from_name: "risingphxai.com website",
        replyto: document.getElementById("email").value.trim(),
        botcheck: false,
        "h-captcha-response": token,
      };

      submitBtn.disabled = true;
      const original = submitBtn.textContent;
      submitBtn.textContent = "Sending...";

      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (body) {
          if (res.ok && body && String(body.success) === "true") {
            form.hidden = true;
            confirmBox.hidden = false;
            confirmBox.focus();
          } else {
            throw new Error("send failed");
          }
        });
      }).catch(function () {
        resetCaptcha(form);
        showStatus("Sorry, your request could not be sent. Please try again, or call " + PHONE_TEXT + ", or email us instead.");
      }).then(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = original;
      });
    });
  }

  function openIndustry(key, trigger) {
    const item = INDUSTRY_DATA[key];
    if (!item) return;
    const chipsHtml = item.chips.map((c) => `
      <div class="drawer-chip">
        <span style="font-size:1.8rem;" aria-hidden="true">${c.icon}</span>
        <span>${c.label}</span>
      </div>
    `).join("");
    openModal(item.title, `
      <div class="drawer-chips">${chipsHtml}</div>
      <p style="margin:0 0 18px;color:#5c554f;font-size:0.95rem;">${item.note}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" data-open-contact>Book Free Call</button>
        <a class="btn btn-secondary" href="tel:+16023399052">Call (602) 339-9052</a>
      </div>
    `, trigger);
  }

  document.addEventListener("click", (e) => {
    const faqBtn = e.target.closest("[data-open-faq]");
    if (faqBtn) { openFaq(faqBtn); return; }

    const contactBtn = e.target.closest("[data-open-contact]");
    if (contactBtn) { openContact(contactBtn); return; }

    const indBtn = e.target.closest("[data-industry]");
    if (indBtn) { openIndustry(indBtn.getAttribute("data-industry"), indBtn); return; }

    if (e.target === modalBackdrop) closeModal();
  });

  modalClose.addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (!modalBackdrop.classList.contains("is-open")) return;
    if (e.key === "Escape") { closeModal(); return; }
    if (e.key === "Tab") {
      const list = focusables();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && (document.activeElement === first || !modalPanel.contains(document.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !modalPanel.contains(document.activeElement))) {
        e.preventDefault(); first.focus();
      }
    }
  });

  const params = new URLSearchParams(window.location.search);
  if (params.get("faq") === "1") openFaq(null);
  if (params.get("contact") === "1") openContact(null);
  if (params.get("industry")) openIndustry(params.get("industry"), null);
})();
