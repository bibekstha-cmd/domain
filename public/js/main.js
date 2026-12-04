const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");
const menuToggle = document.getElementById("menu-toggle");
const primaryNav = document.getElementById("primary-navigation");
const yearEl = document.getElementById("current-year");

if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

/* 1. Theme switcher */
function getEffectiveTheme() {
  const explicit = root.getAttribute("data-theme");
  if (explicit === "light" || explicit === "dark") {
    return explicit;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function syncThemeButton() {
  if (!themeToggle) return;
  const isDark = getEffectiveTheme() === "dark";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light theme" : "Switch to dark theme"
  );
}

if (themeToggle) {
  syncThemeButton();
  themeToggle.addEventListener("click", () => {
    const nextTheme = getEffectiveTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", nextTheme);
    try {
      localStorage.setItem("portfolio-theme", nextTheme);
    } catch {
      // Ignore storage errors.
    }
    syncThemeButton();
  });
}

/* 2. Mobile navigation menu */
function setMenuOpen(open) {
  if (!menuToggle || !primaryNav) return;
  primaryNav.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
}

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
}

/* 3. Focus area filtering */
const filterButtons = document.querySelectorAll(".filter-chip");
const projectCards = document.querySelectorAll(".project-card");
const projectsStatus = document.getElementById("projects-status");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.getAttribute("data-filter") || "all";

    filterButtons.forEach((btn) => {
      const active = btn === button;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    let visibleCount = 0;
    projectCards.forEach((card) => {
      const matches = filter === "all" || card.getAttribute("data-category") === filter;
      card.hidden = !matches;
      if (matches) {
        visibleCount += 1;
        card.classList.add("is-visible");
      }
    });

    if (projectsStatus) {
      projectsStatus.textContent = `Showing ${visibleCount} focus area${visibleCount === 1 ? "" : "s"}.`;
    }
  });
});

/* 4. Methodology modal (<dialog>) */
const dialog = document.getElementById("case-study-dialog");
const dialogClose = document.getElementById("dialog-close");
const dialogDone = document.getElementById("dialog-done");
const dialogTitle = document.getElementById("dialog-title");
const dialogMeta = document.getElementById("dialog-meta");
const dialogSummary = document.getElementById("dialog-summary");
const dialogImpact = document.getElementById("dialog-impact");
const dialogStack = document.getElementById("dialog-stack");

let lastTrigger = null;

document.querySelectorAll(".js-open-case-study").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".project-card");
    if (!card || !dialog) return;

    lastTrigger = button;
    dialogTitle.textContent = card.dataset.title || "Geomatics Workflow";
    dialogMeta.textContent = `${card.dataset.year || ""} · ${card.dataset.role || ""}`;
    dialogSummary.textContent = card.dataset.summary || "";
    dialogImpact.textContent = card.dataset.impact || "";
    dialogStack.textContent = card.dataset.stack || "";

    dialog.showModal();
  });
});

if (dialog) {
  [dialogClose, dialogDone].forEach((btn) => {
    if (btn) btn.addEventListener("click", () => dialog.close());
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  dialog.addEventListener("close", () => {
    if (lastTrigger instanceof HTMLElement) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  });
}

/* 5. Contact form validation & progressive mailto fallback */
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

function setFieldError(input, message) {
  const errorEl = document.getElementById(`${input.id}-error`);
  if (message) {
    input.setAttribute("aria-invalid", "true");
    if (errorEl) errorEl.textContent = message;
  } else {
    input.removeAttribute("aria-invalid");
    if (errorEl) errorEl.textContent = "";
  }
}

if (contactForm) {
  const fields = Array.from(contactForm.querySelectorAll("input[required], textarea[required]"));

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.validity.valid) {
        setFieldError(field, "");
      }
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const honeypot = contactForm.querySelector('input[name="website"]');
    if (honeypot && honeypot.value.trim() !== "") {
      return;
    }

    let firstInvalid = null;
    fields.forEach((field) => {
      let message = "";
      if (field.validity.valueMissing) {
        message = "This field is required.";
      } else if (field.validity.typeMismatch && field.type === "email") {
        message = "Please enter a valid email address.";
      } else if (field.validity.tooShort) {
        message = `Please enter at least ${field.minLength} characters.`;
      }
      setFieldError(field, message);
      if (message && !firstInvalid) {
        firstInvalid = field;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      if (formStatus) formStatus.textContent = "";
      return;
    }

    const nameVal = document.getElementById("contact-name").value.trim();
    const emailVal = document.getElementById("contact-email").value.trim();
    const messageVal = document.getElementById("contact-message").value.trim();
    const action = contactForm.getAttribute("action") || "mailto:hello@yourdomain.com";
    const targetEmail = action.replace(/^mailto:/, "");

    const subject = encodeURIComponent(`Portfolio inquiry from ${nameVal}`);
    const body = encodeURIComponent(`Name: ${nameVal}\nEmail: ${emailVal}\n\n${messageVal}`);

    if (formStatus) {
      formStatus.textContent = "Opening your email client with your message pre-filled.";
    }
    window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
  });
}

/* 6. Scroll reveal animation (respecting prefers-reduced-motion) */
const revealEls = document.querySelectorAll(".reveal");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealEls.forEach((el) => el.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
  );

  revealEls.forEach((el) => observer.observe(el));
}
