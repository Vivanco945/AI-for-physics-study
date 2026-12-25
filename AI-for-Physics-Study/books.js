/* ------------------------------------------------------------------
   The local textbook shelf.
   PDFs live in assets/textbooks and are opened directly by the browser.
------------------------------------------------------------------ */
(function () {
  "use strict";

  const BOOK_DATA = {
    collections: [
      {
        id: "junior",
        stage: "junior",
        label: "初中 · 义务教育",
        en: "JUNIOR HIGH",
        description: "从声、光、力、热到电，先把身边的物理现象看明白。",
        books: [
          {
            id: "junior-8a",
            title: "八年级物理 · 上册",
            short: "八上",
            grade: "八年级",
            volume: "上册",
            series: "义务教育教科书",
            pages: 131,
            tone: "jade",
            file: "assets/textbooks/junior-8a.pdf",
            focus: "机械运动 · 声 · 物态变化 · 光 · 质量与密度"
          },
          {
            id: "junior-8b",
            title: "八年级物理 · 下册",
            short: "八下",
            grade: "八年级",
            volume: "下册",
            series: "义务教育教科书",
            pages: 96,
            tone: "jade",
            file: "assets/textbooks/junior-8b.pdf",
            focus: "力 · 运动和力 · 压强 · 浮力 · 功和机械能"
          },
          {
            id: "junior-9",
            title: "九年级物理 · 全一册",
            short: "九全",
            grade: "九年级",
            volume: "全一册",
            series: "义务教育教科书",
            pages: 191,
            tone: "amber",
            file: "assets/textbooks/junior-9.pdf",
            focus: "内能 · 电路 · 欧姆定律 · 电功率 · 电与磁"
          }
        ]
      },
      {
        id: "required",
        stage: "senior",
        label: "高中 · 必修",
        en: "SENIOR HIGH / REQUIRED",
        description: "把力学、运动学和电磁学的主干，一节一节搭起来。",
        books: [
          {
            id: "senior-required-1",
            title: "高中物理 · 必修第一册",
            short: "必修一",
            grade: "高中",
            volume: "必修 第一册",
            series: "普通高中教科书",
            pages: 134,
            tone: "azure",
            file: "assets/textbooks/senior-required-1.pdf",
            focus: "运动的描述 · 相互作用 · 牛顿运动定律"
          },
          {
            id: "senior-required-2",
            title: "高中物理 · 必修第二册",
            short: "必修二",
            grade: "高中",
            volume: "必修 第二册",
            series: "普通高中教科书",
            pages: 114,
            tone: "azure",
            file: "assets/textbooks/senior-required-2.pdf",
            focus: "抛体运动 · 圆周运动 · 万有引力 · 机械能"
          },
          {
            id: "senior-required-3",
            title: "高中物理 · 必修第三册",
            short: "必修三",
            grade: "高中",
            volume: "必修 第三册",
            series: "普通高中教科书",
            pages: 143,
            tone: "azure",
            file: "assets/textbooks/senior-required-3.pdf",
            focus: "静电场 · 电路 · 磁场 · 电磁感应初步"
          }
        ]
      },
      {
        id: "selective",
        stage: "senior",
        label: "高中 · 选择性必修",
        en: "SENIOR HIGH / SELECTIVE",
        description: "沿着力学、电磁学和热学的分支，走向更完整的物理图景。",
        books: [
          {
            id: "senior-selective-1",
            title: "高中物理 · 选择性必修第一册",
            short: "选必一",
            grade: "高中",
            volume: "选择性必修 第一册",
            series: "普通高中教科书",
            pages: 130,
            tone: "violet",
            file: "assets/textbooks/senior-selective-1.pdf",
            focus: "动量 · 机械振动 · 机械波 · 光"
          },
          {
            id: "senior-selective-2",
            title: "高中物理 · 选择性必修第二册",
            short: "选必二",
            grade: "高中",
            volume: "选择性必修 第二册",
            series: "普通高中教科书",
            pages: 122,
            tone: "violet",
            file: "assets/textbooks/senior-selective-2.pdf",
            focus: "安培力 · 洛伦兹力 · 电磁感应 · 交变电流"
          },
          {
            id: "senior-selective-3",
            title: "高中物理 · 选择性必修第三册",
            short: "选必三",
            grade: "高中",
            volume: "选择性必修 第三册",
            series: "普通高中教科书",
            pages: 143,
            tone: "violet",
            file: "assets/textbooks/senior-selective-3.pdf",
            focus: "分子动理论 · 气体 · 热力学 · 原子与核"
          }
        ]
      }
    ]
  };

  const shelves = document.getElementById("bookShelves");
  const searchInput = document.getElementById("bookSearch");
  const resultCount = document.getElementById("bookCount");
  const emptyState = document.getElementById("bookEmpty");
  const resetButton = document.getElementById("resetBookFilters");
  const filterButtons = Array.from(document.querySelectorAll("[data-book-filter]"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!shelves) return;

  const state = {
    stage: "all",
    query: ""
  };

  let allBooks = [];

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

  function bookMarkup(book, index) {
    const searchText = normalize([
      book.title,
      book.short,
      book.grade,
      book.volume,
      book.series,
      book.focus,
      "物理",
      "人教版",
      "PDF"
    ].join(" "));

    return `
      <article class="book-card" data-stage="${book.grade === "高中" ? "senior" : "junior"}" data-search="${escapeHTML(searchText)}" style="--i:${index}">
        <a class="book-cover book-cover--${escapeHTML(book.tone)}" href="${escapeHTML(book.file)}" target="_blank" rel="noopener" aria-label="打开 ${escapeHTML(book.title)} PDF">
          <span class="book-cover__spine" aria-hidden="true"></span>
          <span class="book-cover__series">人教版</span>
          <span class="book-cover__subject">物理</span>
          <span class="book-cover__grade">${escapeHTML(book.grade)}</span>
          <span class="book-cover__volume">${escapeHTML(book.volume)}</span>
          <span class="book-cover__mark" aria-hidden="true">P</span>
          <span class="book-cover__foot">PHYSICS · ${escapeHTML(book.pages)} PAGES</span>
        </a>

        <div class="book-card__body">
          <p class="book-meta">
            <span>${escapeHTML(book.series)}</span>
            <span class="book-meta__dot" aria-hidden="true"></span>
            <span>${book.pages} 页</span>
          </p>
          <h3 class="book-title">
            <a href="${escapeHTML(book.file)}" target="_blank" rel="noopener">${escapeHTML(book.title)}</a>
          </h3>
          <p class="book-focus">${escapeHTML(book.focus)}</p>
          <a class="book-open" href="${escapeHTML(book.file)}" target="_blank" rel="noopener">
            <span>打开 PDF</span>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 4.5h8.5V13M15.2 4.8 5 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </a>
        </div>
      </article>
    `;
  }

  function collectionMarkup(collection) {
    let index = 0;

    const cards = collection.books.map((book) => {
      const markup = bookMarkup(book, index);
      index += 1;
      return markup;
    }).join("");

    return `
      <section class="book-shelf" data-stage="${escapeHTML(collection.stage)}" aria-labelledby="shelf-${escapeHTML(collection.id)}">
        <header class="book-shelf__head">
          <div>
            <p class="kicker">${escapeHTML(collection.en)}</p>
            <h2 id="shelf-${escapeHTML(collection.id)}">${escapeHTML(collection.label)}</h2>
            <p>${escapeHTML(collection.description)}</p>
          </div>
          <span class="book-shelf__count">${collection.books.length} 册</span>
        </header>
        <div class="book-grid">
          ${cards}
        </div>
      </section>
    `;
  }

  shelves.innerHTML = BOOK_DATA.collections.map(collectionMarkup).join("");
  allBooks = Array.from(shelves.querySelectorAll(".book-card"));

  function updateBooks() {
    const query = normalize(state.query);
    let visible = 0;

    shelves.querySelectorAll(".book-shelf").forEach((shelf) => {
      let visibleInShelf = 0;

      shelf.querySelectorAll(".book-card").forEach((card) => {
        const matchStage = state.stage === "all" || card.dataset.stage === state.stage;
        const matchQuery = !query || card.dataset.search.includes(query);
        const show = matchStage && matchQuery;

        card.classList.toggle("is-filtered-out", !show);
        if (show) visibleInShelf += 1;
      });

      shelf.hidden = visibleInShelf === 0;
      visible += visibleInShelf;
    });

    resultCount.textContent = `${visible} 册`;
    emptyState.hidden = visible !== 0;
  }

  function setStage(stage) {
    state.stage = stage;

    filterButtons.forEach((button) => {
      const active = button.dataset.bookFilter === stage;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    updateBooks();
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => setStage(button.dataset.bookFilter));
  });

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    updateBooks();
  });

  resetButton.addEventListener("click", () => {
    searchInput.value = "";
    state.query = "";
    setStage("all");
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
        updateBooks();
      } else {
        searchInput.blur();
      }
    }
  });

  /* A soft light follows the pointer over the shelves */
  shelves.addEventListener("pointermove", (event) => {
    const card = event.target.closest(".book-card");
    if (!card) return;

    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    card.style.setProperty("--my", `${event.clientY - rect.top}px`);
  }, { passive: true });

  /* Reveal section headers, not the shelf cards — filtered cards must stay visible. */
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
    }, { threshold: 0.10, rootMargin: "0px 0px -5% 0px" });

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  updateBooks();
})();
