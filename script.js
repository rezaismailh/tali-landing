/* ==========================================================================
   Tali landing page — interactions
   ========================================================================== */

/* --------------------------------------------------------------------------
   CONFIG — plug in where form submissions and links should go.
   Leave a value empty ("") to keep the default behaviour.

   Forms:
   - formEndpoint: a URL that accepts a JSON POST, e.g. a Formspree form
       ("https://formspree.io/f/xxxxxxx") or your own webhook / serverless function.
       If empty, the form opens the visitor's email app with the message
       pre-filled to contactEmail (mailto fallback).
   - googleFormUrl: if set (and formEndpoint is empty), form buttons link out
       to this Google Form instead. Use brand/creator specific URLs if you have two.
   - whatsappUrl: optional WhatsApp Business link, e.g. "https://wa.me/<number>".
       Shown as an alternative contact line under each form when set.
       Do not publish a number that hasn't been confirmed.
   - contactEmail: fallback inbox for mailto submissions.
   -------------------------------------------------------------------------- */
const CONFIG = {
  contactEmail: "hello@jointali.online",
  forms: {
    brand:   { formEndpoint: "https://formsubmit.co/ajax/rezaismail1993@gmail.com", googleFormUrl: "" },
    creator: { formEndpoint: "https://formsubmit.co/ajax/rezaismail1993@gmail.com", googleFormUrl: "" }
  },
  whatsappUrl: "",
  social: {
    // Fill in the profile URLs. Empty links stay hidden in the footer.
    x: "https://x.com/talinetwork",          // e.g. "https://x.com/talinetwork"
    threads: "https://www.threads.net/@talinetwork",    // e.g. "https://www.threads.net/@talinetwork"
    instagram: "https://www.instagram.com/talinetwork/",  // e.g. "https://www.instagram.com/talinetwork"
    linkedin: "https://www.linkedin.com/company/talinetwork/"
  }
};

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Nav: scrolled state + mobile menu ---------- */
  const nav = $("#nav");
  const toggle = $(".nav__toggle");
  const menu = $("#mobile-menu");

  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
    nav.classList.toggle("is-open", open);
  }
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) { setMenu(false); toggle.focus(); }
  });
  window.matchMedia("(min-width: 960px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

  /* ---------- Active nav link ---------- */
  const navLinks = $$(".nav__links a");
  const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === "#" + en.target.id));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealTargets = $$(".section-head, .brand-strip, .campaign, .campaigns__note, .service, .pillar, .wl-preview, .step, .panel");
  if (!reduceMotion && "IntersectionObserver" in window) {
    const ro = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); obs.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    revealTargets.forEach((el) => { el.classList.add("reveal"); ro.observe(el); });
  }

  /* ---------- Motion polish: stagger, hero, count-up, tilt ---------- */
  (function motion() {
    if (reduceMotion) return;

    // Stagger siblings that share a parent (max 5 steps), and drop the delay once revealed so hovers stay snappy.
    const groups = new Map();
    $$(".reveal").forEach((el) => {
      const list = groups.get(el.parentElement) || [];
      list.push(el); groups.set(el.parentElement, list);
    });
    groups.forEach((list) => list.forEach((el, i) => {
      const d = Math.min(i, 5) * 70;
      el.style.setProperty("--d", d + "ms");
      el.addEventListener("transitionend", function done(e) {
        if (e.target !== el || e.propertyName !== "opacity" || !el.classList.contains("is-visible")) return;
        el.classList.add("is-done"); el.removeEventListener("transitionend", done);
      });
    }));

    // Pause ambient hero animation when the hero is off-screen.
    const hero = $(".hero");
    if (hero && "IntersectionObserver" in window) {
      new IntersectionObserver((es) => es.forEach((e) => hero.classList.toggle("is-off", !e.isIntersecting))).observe(hero);
    }

    // Count-up for numeric figures; the original text is always restored at the end.
    const re = /^(~?)(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)([KM]?)$/;
    const counters = $$(".stats dd").map((el) => ({ el, txt: el.textContent.trim() })).filter((c) => re.test(c.txt));
    if (counters.length && "IntersectionObserver" in window) {
      const run = ({ el, txt }) => {
        const [, pre, num, suf] = re.exec(txt);
        const comma = num.indexOf(",") > -1, dec = (num.split(".")[1] || "").length;
        const end = parseFloat(num.replace(/,/g, "")), t0 = performance.now(), dur = 1100;
        const fmt = (v) => pre + (comma ? Math.round(v).toLocaleString("en-US") : v.toFixed(dec)) + suf;
        (function tick(now) {
          const p = Math.min((now - t0) / dur, 1), v = end * (1 - Math.pow(1 - p, 3));
          el.textContent = p < 1 ? fmt(v) : txt;
          if (p < 1) requestAnimationFrame(tick);
        })(t0);
      };
      const co = new IntersectionObserver((es, obs) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        obs.unobserve(e.target);
        counters.filter((c) => e.target.contains(c.el)).forEach(run);
      }), { threshold: 0.6 });
      new Set(counters.map((c) => c.el.closest(".stats"))).forEach((s) => co.observe(s));
    }

    // Hero card tilt (mouse only, desktop).
    const vis = $(".hero__visual");
    if (vis && window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 960px)").matches) {
      let raf = 0;
      vis.addEventListener("pointermove", (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const r = vis.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          vis.style.setProperty("--ty", (x * 6).toFixed(2) + "deg");
          vis.style.setProperty("--tx", (-y * 5).toFixed(2) + "deg");
        });
      });
      vis.addEventListener("pointerleave", () => { vis.style.setProperty("--ty", "0deg"); vis.style.setProperty("--tx", "0deg"); });
    }
  })();

  /* ---------- Whitelist niche filter ---------- */
  const filters = $$(".filter");
  const cards = $$("#creator-grid .creator");
  const status = $("#filter-status");
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      filters.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      let shown = 0;
      cards.forEach((c) => {
        const show = f === "all" || c.dataset.niche === f;
        c.hidden = !show;
        if (show) shown++;
      });
      const label = btn.textContent.trim();
      status.textContent = "Showing " + shown + " sample profile" + (shown === 1 ? "" : "s") +
        (f === "all" ? "" : " in " + label) + ". Names and details are anonymised examples.";
    });
  });

  /* ---------- Social links ---------- */
  let anySocial = false;
  $$("[data-social]").forEach((a) => {
    const url = CONFIG.social[a.dataset.social];
    if (url) {
      a.href = url; a.hidden = false; a.target = "_blank"; a.rel = "noopener noreferrer";
      anySocial = true;
    }
  });
  const handleFallback = $("[data-handle-fallback]");
  if (handleFallback && anySocial) handleFallback.hidden = true;

  /* ---------- Contact email links ---------- */
  $$("[data-contact-email]").forEach((a) => {
    a.href = "mailto:" + CONFIG.contactEmail;
    a.textContent = CONFIG.contactEmail;
  });

  /* ---------- Forms ---------- */
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function fieldError(input, msg) {
    const err = document.getElementById(input.id + "-err");
    if (err) err.textContent = msg || "";
    if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    if (err && err.id) input.setAttribute("aria-describedby", err.id);
  }

  function validateField(input) {
    const v = input.value.trim();
    const label = (input.labels && input.labels[0] ? input.labels[0].textContent : "This field").trim();
    if (input.required && !v) { fieldError(input, label + " is required."); return false; }
    if (input.type === "email" && v && !EMAIL_RE.test(v)) { fieldError(input, "Enter a valid email address."); return false; }
    if (input.type === "url" && v) {
      try {
        const u = new URL(/^https?:\/\//i.test(v) ? v : "https://" + v);
        if (!u.hostname.includes(".")) throw new Error("bad");
      } catch (_) { fieldError(input, "Enter a valid channel link, e.g. https://youtube.com/@yourchannel"); return false; }
    }
    fieldError(input, "");
    return true;
  }

  function setStatus(box, html, isError) {
    box.innerHTML = html;
    box.classList.toggle("is-error", !!isError);
  }

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  $$(".form").forEach((form) => {
    const kind = form.dataset.form; // "brand" | "creator"
    const cfg = CONFIG.forms[kind] || {};
    const statusBox = $(".form__status", form);
    const submitBtn = $("button[type=submit]", form);
    const fields = $$("input, select, textarea", form);

    // Alternative contact line (email + optional WhatsApp)
    const alt = $("[data-alt-contact]", form);
    if (alt) {
      let html = 'Or email <a href="mailto:' + esc(CONFIG.contactEmail) + '">' + esc(CONFIG.contactEmail) + "</a>";
      if (CONFIG.whatsappUrl) html += ' · <a href="' + esc(CONFIG.whatsappUrl) + '" target="_blank" rel="noopener noreferrer">WhatsApp</a>';
      alt.innerHTML = html;
    }

    // Google Form mode: turn the submit button into an outbound link
    if (!cfg.formEndpoint && cfg.googleFormUrl) {
      const link = document.createElement("a");
      link.className = submitBtn.className;
      link.href = cfg.googleFormUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.innerHTML = submitBtn.innerHTML;
      submitBtn.replaceWith(link);
      fields.forEach((f) => { const wrap = f.closest(".field-row") || f.closest(".field"); if (wrap) wrap.style.display = "none"; });
      return;
    }

    fields.forEach((f) => {
      f.addEventListener("blur", () => { if (f.value || f.getAttribute("aria-invalid")) validateField(f); });
      f.addEventListener("input", () => { if (f.getAttribute("aria-invalid")) validateField(f); });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let firstBad = null;
      fields.forEach((f) => { if (!validateField(f) && !firstBad) firstBad = f; });
      if (firstBad) { firstBad.focus(); return; }

      const data = { form: kind, source: location.hostname || "local" };
      fields.forEach((f) => { data[f.name] = f.value.trim(); });

      const subject = kind === "brand"
        ? "Campaign brief from " + data.brand
        : "Whitelist application from " + data.name;
      const bodyLines = fields.map((f) => (f.labels[0].textContent.trim() + ": " + f.value.trim()));
      const mailto = "mailto:" + CONFIG.contactEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(bodyLines.join("\n"));

      if (cfg.formEndpoint) {
        submitBtn.disabled = true;
        const original = submitBtn.innerHTML;
        submitBtn.textContent = "Sending…";
        try {
          const res = await fetch(cfg.formEndpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Accept": "application/json" },
            body: JSON.stringify(Object.assign({ _subject: subject + " (jointali.online)", _captcha: "false", _template: "table" }, data))
          });
          if (!res.ok) throw new Error("HTTP " + res.status);
          const out = await res.json().catch(() => ({}));
          if (out.success === false || out.success === "false") throw new Error(out.message || "rejected");
          form.classList.add("is-sent");
          setStatus(statusBox, kind === "brand"
            ? "<strong>Brief received.</strong>Thanks. We'll review it and reply to " + esc(data.email) + "."
            : "<strong>Application received.</strong>Thanks. We'll review your channel and get back to you at " + esc(data.email) + ".", false);
          statusBox.focus();
        } catch (_) {
          setStatus(statusBox, "<strong>That didn't send.</strong>Please try again, or email us at <a href=\"" + esc(mailto) + "\">" + esc(CONFIG.contactEmail) + "</a>.", true);
        } finally {
          submitBtn.disabled = false;
          submitBtn.innerHTML = original;
        }
        return;
      }

      // Default: mailto fallback (no endpoint configured yet)
      window.location.href = mailto;
      form.classList.add("is-sent");
      setStatus(statusBox,
        "<strong>Your email app should open now.</strong>Send the pre-filled message to finish. If nothing opened, email <a href=\"" + esc(mailto) + "\">" + esc(CONFIG.contactEmail) + "</a> directly.",
        false);
      statusBox.focus();
    });
  });
})();
