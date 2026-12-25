/* ------------------------------------------------------------------
   Resource catalog, search, filter, clipboard and reveal behaviours.
------------------------------------------------------------------ */
(function () {
  "use strict";

  const catalog = document.getElementById("catalog");
  if (!catalog || typeof SITE_DATA === "undefined") return;

  const searchInput = document.getElementById("searchInput");
  const resultCount = document.getElementById("resultCount");
  const emptyState = document.getElementById("emptyState");
  const resetFilters = document.getElementById("resetFilters");
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const toast = document.getElementById("toast");
  const toastMessage = document.getElementById("toastMessage");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const allSites = SITE_DATA.categories.flatMap((category) => category.sites);
  const siteMap = new Map(allSites.map((site) => [site.number, site]));
  const categoryLabel = new Map(SITE_DATA.categories.map((category) => [category.id, category.name]));

  const state = {
    query: "",
    category: "all"
  };

  let toastTimer = 0;

  function escapeHTML(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function normalize(value) {
    return String(value).normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  }

  function iconMarkup(site) {
    return `<img src="${escapeHTML(site.icon)}" alt="" draggable="false">`;
  }

  function cardMarkup(site, category) {
    const searchText = normalize([
      site.name,
      site.desc,
      site.note,
      site.host,
      site.tags.join(" "),
      category.name,
      category.en
    ].join(" "));

    return `
      <article class="site-card" data-site="${escapeHTML(site.number)}" data-category="${escapeHTML(category.id)}" data-search="${escapeHTML(searchText)}">
        <div class="site-card__main">
          <div class="icon-frame" aria-hidden="true">
            ${iconMarkup(site)}
          </div>
          <div class="site-card__copy">
            <p class="site-meta">
              <span class="site-meta__number">${escapeHTML(site.number)}</span>
              <span class="site-meta__line" aria-hidden="true"></span>
              <span>${escapeHTML(category.name)}</span>
            </p>
            <h3 class="site-name" id="site-${escapeHTML(site.number)}">${escapeHTML(site.name)}</h3>
            <p class="site-desc">${escapeHTML(site.desc)}</p>
            <p class="site-host">${escapeHTML(site.host)}</p>
          </div>
        </div>

        <div class="site-actions">
          <button class="action-btn copy-btn" type="button" data-copy="${escapeHTML(site.number)}" aria-label="复制 ${escapeHTML(site.name)} 的网址">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <rect x="7" y="7" width="9" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/>
              <path d="M12.5 6.5V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6.5a2 2 0 0 0 2 2h1.2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
            </svg>
            <span>复制网址</span>
          </button>

          <a class="action-btn visit-btn" href="${escapeHTML(site.url)}" target="_blank" rel="noopener noreferrer" aria-label="跳转到 ${escapeHTML(site.name)}">
            <span>跳转网页</span>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M7 4.5h8.5V13M15.2 4.8 5 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </a>
        </div>
      </article>
    `;
  }

  function categoryMarkup(category) {
    const cards = category.sites.map((site) => cardMarkup(site, category)).join("");

    return `
      <section class="category" id="${escapeHTML(category.id)}" data-theme="${escapeHTML(category.theme)}" aria-labelledby="category-${escapeHTML(category.id)}">
        <header class="category__head">
          <span class="category__number" aria-hidden="true">${escapeHTML(category.index)}</span>
          <div>
            <p class="category__en">${escapeHTML(category.en)}</p>
            <h2 class="category__title" id="category-${escapeHTML(category.id)}">${escapeHTML(category.name)}</h2>
            <p class="category__desc">${escapeHTML(category.description)}</p>
          </div>
          <span class="category__count">${category.sites.length} 个入口</span>
        </header>
        <div class="site-list">
          ${cards}
        </div>
      </section>
    `;
  }

  catalog.innerHTML = SITE_DATA.categories.map(categoryMarkup).join("");

  function updateResult() {
    const query = normalize(state.query);
    let visibleTotal = 0;

    document.querySelectorAll(".category").forEach((section) => {
      let visibleInCategory = 0;

      section.querySelectorAll(".site-card").forEach((card) => {
        const matchCategory = state.category === "all" || card.dataset.category === state.category;
        const matchQuery = !query || card.dataset.search.includes(query);
        const show = matchCategory && matchQuery;

        card.classList.toggle("is-filtered-out", !show);
        if (show) visibleInCategory += 1;
      });

      section.hidden = visibleInCategory === 0;
      visibleTotal += visibleInCategory;
    });

    resultCount.textContent = `${visibleTotal} 个入口`;
    emptyState.hidden = visibleTotal !== 0;
  }

  function setCategory(category) {
    state.category = category;
    filterButtons.forEach((button) => {
      const isActive = button.dataset.filter === category;
      button.classList.toggle("is-active", isActive);
      button.setAttribute("aria-pressed", String(isActive));
    });
    updateResult();
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => setCategory(button.dataset.filter));
  });

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    updateResult();
  });

  resetFilters.addEventListener("click", () => {
    searchInput.value = "";
    state.query = "";
    setCategory("all");
    searchInput.focus();
  });

  document.addEventListener("keydown", (event) => {
    const active = document.activeElement;
    const isTyping = active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable);

    if (event.key === "/" && !isTyping && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      searchInput.focus();
      searchInput.select();
    }

    if (event.key === "Escape" && active === searchInput) {
      if (searchInput.value) {
        searchInput.value = "";
        state.query = "";
        updateResult();
      } else {
        searchInput.blur();
      }
    }
  });

  /* Floating pointer light inside each card */
  catalog.addEventListener("pointermove", (event) => {
    const card = event.target.closest(".site-card");
    if (!card) return;

    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    card.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }, { passive: true });

  /* Clipboard with a file:// friendly path. The legacy path is attempted
     synchronously, while the click still counts as user activation. */
  async function copyText(value) {
    let copied = false;
    const textarea = document.createElement("textarea");
    textarea.value = value;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "0";
    textarea.style.width = "1px";
    textarea.style.height = "1px";
    textarea.style.padding = "0";
    textarea.style.border = "0";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    textarea.remove();

    if (copied) return true;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch (error) {
        return false;
      }
    }

    return false;
  }

  function showToast(message) {
    if (!toast || !toastMessage) return;
    window.clearTimeout(toastTimer);
    toastMessage.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  catalog.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-copy]");
    if (!button) return;

    const site = siteMap.get(button.dataset.copy);
    if (!site) return;

    const url = new URL(site.url, window.location.href).href;
    const copied = await copyText(url);

    showToast(copied ? `已复制：${site.name} 的网址` : "复制失败，请手动选择网址复制");

    if (!copied) return;

    const label = button.querySelector("span");
    const original = label ? label.textContent : "复制网址";
    button.classList.add("is-copied");
    if (label) label.textContent = "已复制";

    window.setTimeout(() => {
      button.classList.remove("is-copied");
      if (label) label.textContent = original;
    }, 1600);
  });

  /* Reveal on scroll */
  document.body.classList.add("reveal-ready");

  const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -7% 0px"
    });

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  updateResult();
})();
