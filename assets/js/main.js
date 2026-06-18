const STORAGE_KEY = "cv-language";
const FILTER_KEY = "cv-role-filter";

function setLanguage(language) {
  const normalized = language === "es" ? "es" : "en";
  document.documentElement.lang = normalized;
  document.body.classList.toggle("lang-en", normalized === "en");
  document.body.classList.toggle("lang-es", normalized === "es");
  localStorage.setItem(STORAGE_KEY, normalized);

  document.querySelectorAll("[data-set-lang]").forEach((button) => {
    const isActive = button.dataset.setLang === normalized;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

function matchesFilter(element, filter) {
  if (filter === "all") {
    return true;
  }

  const tags = (element.dataset.tags || "").split(/\s+/);
  return tags.includes(filter);
}

function applyRoleFilter(filter) {
  const normalized = filter || "all";
  const filterable = document.querySelectorAll("[data-tags]");
  let visibleCount = 0;

  filterable.forEach((element) => {
    const visible = matchesFilter(element, normalized);
    element.classList.toggle("is-role-filtered-out", !visible);
    if (visible) {
      visibleCount += 1;
    }
  });

  document.querySelectorAll("[data-filter]").forEach((button) => {
    const isActive = button.dataset.filter === normalized;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  const summary = document.querySelector("[data-match-summary]");
  if (summary) {
    summary.textContent = normalized === "all"
      ? `${visibleCount} resume sections visible.`
      : `${visibleCount} sections matched "${normalized}".`;
  }

  localStorage.setItem(FILTER_KEY, normalized);
}

function normalizeText(value) {
  return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function applySkillSearch(query) {
  const normalized = normalizeText(query || "");
  const skillCards = document.querySelectorAll("[data-skill-card]");

  skillCards.forEach((card) => {
    const text = normalizeText(card.textContent);
    const visible = !normalized || text.includes(normalized);
    card.classList.toggle("is-search-filtered-out", !visible);
  });
}

function setupActiveNavigation() {
  const links = [...document.querySelectorAll(".nav-link[href^='#']")];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!("IntersectionObserver" in window) || sections.length === 0) {
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    const active = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!active) {
      return;
    }

    links.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${active.target.id}`);
    });
  }, { rootMargin: "-20% 0px -65% 0px", threshold: [0.1, 0.25, 0.5] });

  sections.forEach((section) => observer.observe(section));
}

document.querySelectorAll("[data-set-lang]").forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.setLang));
});

document.querySelectorAll("[data-filter]").forEach((button) => {
  button.addEventListener("click", () => applyRoleFilter(button.dataset.filter));
});

const skillSearch = document.querySelector("[data-skill-search]");
if (skillSearch) {
  skillSearch.addEventListener("input", () => applySkillSearch(skillSearch.value));
}

document.querySelectorAll("[data-print]").forEach((button) => {
  button.addEventListener("click", () => window.print());
});

const savedLanguage = localStorage.getItem(STORAGE_KEY);
const browserLanguage = navigator.language && navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
setLanguage(savedLanguage || browserLanguage);
applyRoleFilter(localStorage.getItem(FILTER_KEY) || "all");
setupActiveNavigation();
