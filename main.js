(() => {
  "use strict";
  const root = document.documentElement;
  root.classList.add("js");

  /* ---------- Theme toggle (saved in localStorage, falls back to system preference) ---------- */
  const themeButton = document.getElementById("theme");
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  const readSaved = () => {
    try { return localStorage.getItem("theme"); } catch (_) { return null; }
  };
  const applyTheme = theme => {
    root.dataset.theme = theme;
    if (themeMeta) themeMeta.setAttribute("content", theme === "dark" ? "#0f1226" : "#f6f6fd");
    if (themeButton) {
      themeButton.setAttribute("aria-pressed", String(theme === "dark"));
      themeButton.setAttribute("aria-label", theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
  };
  applyTheme(root.dataset.theme === "dark" ? "dark" : "light");

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("theme", next); } catch (_) {}
    });
  }
  // Follow OS changes only while the user has not chosen a theme themselves
  if (media && media.addEventListener) {
    media.addEventListener("change", event => {
      if (!readSaved()) applyTheme(event.matches ? "dark" : "light");
    });
  }

  /* ---------- Mobile hamburger menu ---------- */
  const menuButton = document.getElementById("menu");
  const nav = document.getElementById("nav");
  if (menuButton && nav) {
    const setMenu = open => {
      nav.classList.toggle("open", open);
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    menuButton.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", event => {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        setMenu(false);
        menuButton.focus();
      }
    });
    document.addEventListener("click", event => {
      if (nav.classList.contains("open") && !event.target.closest(".site-header")) setMenu(false);
    });
    // Reset when growing to the desktop layout
    window.matchMedia("(min-width: 768px)").addEventListener("change", event => {
      if (event.matches) setMenu(false);
    });
  }

  /* ---------- Header shadow after scrolling ---------- */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Scroll-reveal entrance animation ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
    reveals.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 4, 3) * 80}ms`;
      observer.observe(el);
    });
  } else {
    reveals.forEach(el => el.classList.add("in"));
  }

  /* ---------- Footer year ---------- */
  const year = document.getElementById("yr");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Contact form (validation + mailto) ---------- */
  const form = document.getElementById("cf");
  if (form) {
    const rules = {
      name: value => value.trim().length >= 2 || "Enter at least 2 characters for your name.",
      email: value => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim()) || "Enter a valid email address.",
      subject: value => value.trim().length >= 3 || "Enter a subject with at least 3 characters.",
      message: value => value.trim().length >= 10 || "Enter a message with at least 10 characters."
    };
    const fields = [...form.querySelectorAll("input, textarea")];
    const validate = field => {
      const result = rules[field.name](field.value);
      const valid = result === true;
      const error = document.getElementById(`${field.id}-err`);
      field.setAttribute("aria-invalid", String(!valid));
      error.hidden = valid;
      error.textContent = valid ? "" : result;
      return valid;
    };
    fields.forEach(field => {
      field.addEventListener("blur", () => validate(field));
      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") validate(field);
      });
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const invalid = fields.filter(field => !validate(field));
      const status = document.getElementById("st");
      if (invalid.length) {
        status.className = "st bad";
        status.textContent = `Please correct ${invalid.length} field(s) and try again.`;
        invalid[0].focus();
        return;
      }
      const values = Object.fromEntries(new FormData(form));
      status.className = "st ok";
      status.textContent = "Your default email application is opening. Review and send the message there.";
      const recipient = "tamiliniyan650@gmail.com";
      const body = `${values.message}\n\nFrom: ${values.name}\nReply email: ${values.email}`;
      window.location.href = `mailto:${recipient}?subject=${encodeURIComponent(values.subject)}&body=${encodeURIComponent(body)}`;
    });
  }
})();
