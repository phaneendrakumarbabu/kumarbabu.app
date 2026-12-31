const $ = (selector) => document.querySelector(selector);
const all = (selector) => document.querySelectorAll(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const menu = $("#menu");
function toggleMenu(open) {
  $("nav").classList.toggle("visible", open);
  menu.setAttribute("aria-expanded", open);
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menu.onclick = () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  toggleMenu(open);
  if (open) $("nav a").focus({ preventScroll: true });
};
document.addEventListener("focusin", (e) => {
  if (
    !e.target.closest("nav") &&
    e.target !== menu &&
    menu.getAttribute("aria-expanded") === "true"
  )
    toggleMenu(false);
});
$("header").addEventListener("click", (e) => {
  if (e.target.closest("a")) toggleMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("nav").classList.contains("visible")) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("header")) toggleMenu(false);
});
const archive = $("#archive");
function route() {
  if (location.hash === "#archive" && !archive.open) {
    archive.open = true;
    archive.scrollIntoView();
  }
}
window.addEventListener("hashchange", route);
all('a[href="#archive"]').forEach(
  (a) =>
    (a.onclick = () => {
      archive.open = true;
      filter(a.hasAttribute("data-creative") ? "creative" : "all");
    }),
);
function projectLinks(p) {
  const link = (href, label) =>
    `<a href="${href}" target="_blank" rel="noopener">${label} ↗</a>`;
  const lines = [];
  if (p.link && p.link !== p.github) lines.push(link(p.link, "Live demo"));
  if (p.github)
    lines.push(
      link(p.github, p.github.includes("?tab=") ? "Repositories" : "GitHub"),
    );
  return lines.length ? `<div class="repo-links">${lines.join("")}</div>` : "";
}
function filter(key) {
  all("[data-filter]").forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.filter === key),
  );
  const filtered = projects.filter((p) => key === "all" || key === p.category);
  $("#result-count").textContent =
    `Showing ${filtered.length} of ${projects.length} projects`;
  $("#list").innerHTML = filtered
    .map((p) => {
      const cover = { 12: 1, 13: 2, 14: 3, 15: 4 }[p.num];
      const media = p.img
        ? `<img width="512" height="256" src="${p.img}" loading="lazy" alt="${p.name} preview">`
        : cover < 3
          ? `<div class="art cover-${cover}" aria-hidden="true"></div>`
          : `<div class="illustration ${cover === 3 ? "pet" : "orbit"}" aria-hidden="true"></div>`;
      return `<article>${media}<div class="archive-body">
      <small>${p.num} / ${p.status?.label || p.category}</small>
      <h3>${p.name}</h3><p>${p.desc}</p><small>${p.tags.join(" · ")}</small>
      ${projectLinks(p)}</div></article>`;
    })
    .join("");
}
all("[data-filter]").forEach(
  (b) => (b.onclick = () => filter(b.dataset.filter)),
);
archive.addEventListener("toggle", () => {
  if (archive.open && !$("#list").children.length) filter("all");
});
route();
const dialog = $("dialog"),
  form = $("form");
all("[data-message]").forEach(
  (button) =>
    (button.onclick = () => {
      toggleMenu(false);
      dialog.showModal();
    }),
);
$(".close").onclick = () => dialog.close();
dialog.onclick = (e) => {
  const r = dialog.getBoundingClientRect();
  if (
    e.target === dialog &&
    (e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom)
  )
    dialog.close();
};
const copyButton = $("#copy");
const copyIcon = copyButton.innerHTML;
let copyTimer;
copyButton.onclick = async () => {
  const email = $('[href^="mailto"]');
  try {
    await navigator.clipboard.writeText(email.textContent);
    copyButton.textContent = "✓";
    copyButton.setAttribute("aria-label", "Email copied");
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    copyButton.setAttribute(
      "aria-label",
      "Email selected. Copy the highlighted text.",
    );
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copyButton.innerHTML = copyIcon;
    copyButton.setAttribute("aria-label", "Copy email");
  }, 1800);
};
const EMAILJS_PUBLIC_KEY = "9ZiFMZqBMQze0325l"; // ✓ set
const EMAILJS_SERVICE_ID = "service_ofzgohi"; // ✓ set
const EMAILJS_TEMPLATE_ID = "template_p9872cc"; // ✓ set

if (typeof emailjs !== "undefined") {
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}
form.onsubmit = async (e) => {
  e.preventDefault();
  const status = $("output"),
    button = $("form button");
  if ([...new FormData(form).values()].some((v) => !v.trim())) {
    status.textContent = "Please complete every field.";
    return;
  }
  button.disabled = true;
  status.textContent = "Sending…";
  try {
    await emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form);
    status.textContent = "Message sent. Thank you!";
    form.reset();
  } catch {
    status.textContent =
      "Delivery failed. Please email goruphaneendra@gmail.com.";
  } finally {
    button.disabled = false;
  }
};
const steps = $("#process ol");
const word = $(".word");
const topButton = $("#back-to-top");
const header = $("header");
const progress = $("#progress");
const sections = [...all('nav a[href^="#"]')].map((link) => ({
  link,
  section: $(link.hash),
}));
let currentLink;
function update() {
  // Read geometry before changing styles to avoid forced layout during scrolling.
  const y = scrollY;
  const height = innerHeight;
  const end = document.documentElement.scrollHeight - height;
  const box = steps.getBoundingClientRect();
  const active = sections.find(({ section }) => {
    const bounds = section.getBoundingClientRect();
    return bounds.top <= height * 0.42 && bounds.bottom > height * 0.42;
  })?.link;
  if (currentLink !== active) {
    currentLink?.removeAttribute("aria-current");
    currentLink = active;
    currentLink?.setAttribute("aria-current", "location");
  }
  topButton.hidden = y < height * 0.65 || y >= end - 60;
  header.classList.toggle("scrolled", y > 10);
  progress.style.transform = "scaleX(" + y / Math.max(1, end) + ")";
  word.style.transform = reduced.matches
    ? "none"
    : "translateY(" + Math.min(y, height) * 0.23 + "px)";
  const fraction = (height * 0.85 - box.top) / box.height;
  const fill = reduced.matches ? 1 : Math.max(0, Math.min(1, fraction));
  steps.style.setProperty("--fill", fill * 100 + "%");
}
let framePending = false;
function requestUpdate() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(() => {
    framePending = false;
    update();
  });
}
addEventListener("scroll", requestUpdate, { passive: true });
addEventListener("resize", requestUpdate);
reduced.addEventListener("change", requestUpdate);
// The first resize notification also initializes the scroll indicators.
new ResizeObserver(requestUpdate).observe(document.body);

// Keep the cursor glow on its own small layer instead of repainting the page.
const glow = document.createElement("div");
glow.className = "cursor-glow";
glow.setAttribute("aria-hidden", "true");
document.body.append(glow);
addEventListener("pointermove", (e) => {
  if (reduced.matches || e.pointerType !== "mouse" || innerWidth < 1000) return;
  glow.style.transform =
    "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
});
// Reveal each element once, including individual cards in the horizontal gallery.
// The default state stays visible without JavaScript or when motion is disabled.
function setupReveals() {
  if (!("IntersectionObserver" in window) || reduced.matches) return;
  const targets = all(
    [
      ".heading h2",
      "hr",
      ".card",
      ".more",
      ".record",
      ".internship",
      "#education > h2",
      "#education > p",
      ".chips span",
      "#process li",
      "blockquote",
      "#contact > div:first-child",
      ".rows > *",
      ".desk",
    ].join(","),
  );
  const observer = new IntersectionObserver(
    (entries) => {
      const groups = new Map();
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        observer.unobserve(el);
        if (el.matches(":focus-within") || reduced.matches) continue;
        const order = groups.get(el.parentElement) || 0;
        groups.set(el.parentElement, order + 1);
        const spacing = el.matches(".chips span") ? 24 : 78;
        el.style.setProperty("--lag", Math.min(order * spacing, 280) + "ms");
        el.classList.add("entering");
        const finish = (event) => {
          if (event.target !== el) return;
          el.classList.remove("entering");
          el.style.removeProperty("--lag");
          el.removeEventListener("animationend", finish);
          el.removeEventListener("animationcancel", finish);
        };
        el.addEventListener("animationend", finish);
        el.addEventListener("animationcancel", finish);
      }
    },
    { rootMargin: "0px 0px -5% 0px" },
  );
  for (const el of targets) observer.observe(el);
}
setupReveals();
// Use Motion's frame loop for the counters. The full values stay in the HTML.
if (window.Motion && !reduced.matches) {
  const { frame, cancelFrame, inView } = Motion;
  inView(".stats", () => {
    const counters = [...all(".stats b")].map((el) => ({
      el,
      target: parseInt(el.textContent, 10),
      suffix: el.dataset.suffix ?? "+",
    }));
    const start = performance.now();
    function count() {
      const t =
        reduced.matches || document.hidden
          ? 1
          : Math.min(1, (performance.now() - start) / 760);
      for (const { el, target, suffix } of counters) {
        const text = Math.round((1 - (1 - t) ** 3) * target) + suffix;
        if (el.textContent !== text) el.textContent = text;
      }
      if (t >= 1) cancelFrame(count);
    }
    frame.update(count, true);
  });
}

// Keep continuous effects confined to the visible hero.
const atmosphere = $(".atmosphere");
const ambientToggle = $("#ambient-toggle");
let heroVisible = true;
function syncAtmosphere() {
  ambientToggle.hidden = reduced.matches;
  atmosphere.classList.toggle(
    "still",
    !heroVisible ||
      document.hidden ||
      ambientToggle.classList.contains("paused"),
  );
}
ambientToggle.onclick = () => {
  const paused = ambientToggle.classList.toggle("paused");
  ambientToggle.setAttribute(
    "aria-label",
    (paused ? "Play" : "Pause") + " background animation",
  );
  syncAtmosphere();
};
const particleCount = matchMedia("(max-width: 740px)").matches ? 14 : 40;
const particles = document.createDocumentFragment();
for (let i = 0; i < particleCount; i++) {
  const ember = document.createElement("span");
  ember.className = "ember";
  const duration = 8 + Math.random() * 10;
  ember.style.setProperty("--start", Math.random() * 100 + "%");
  ember.style.setProperty("--size", 1 + Math.random() * 2 + "px");
  ember.style.setProperty("--light", 0.25 + Math.random() * 0.5);
  ember.style.setProperty("--wind", 4 + Math.random() * 14 + "vw");
  ember.style.setProperty("--duration", duration + "s");
  ember.style.setProperty("--delay", -Math.random() * duration + "s");
  particles.append(ember);
}
atmosphere.append(particles);
new IntersectionObserver(([entry]) => {
  heroVisible = entry.isIntersecting;
  syncAtmosphere();
}).observe($("#hero"));
document.addEventListener("visibilitychange", syncAtmosphere);
reduced.addEventListener("change", syncAtmosphere);
syncAtmosphere();
