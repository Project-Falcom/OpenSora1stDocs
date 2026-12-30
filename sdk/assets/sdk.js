"use strict";

const SdkDocs = (() => {
  const LANG_KEY = "opensora1st_sdk_lang";
  const THEME_KEY = "opensora1st_sdk_theme";
  const MAX_SEARCH_RESULTS = 80;

  const LUA_KEYWORDS = new Set([
    "and", "break", "do", "else", "elseif", "end", "false", "for", "function",
    "goto", "if", "in", "local", "nil", "not", "or", "repeat", "return",
    "then", "true", "until", "while",
  ]);

  const sectionFactories = [];
  const guideGroupFactories = [];
  const routeAliases = {};
  let sections = [];
  let searchIndex = [];
  let activeSectionId = "";
  let modalSelected = -1;
  let modalLinks = [];

  let currentLang = (() => {
    try {
      return localStorage.getItem(LANG_KEY) === "en" ? "en" : "zh-CN";
    } catch {
      return "zh-CN";
    }
  })();

  let currentTheme = (() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch {
      // ignore
    }
    return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
  })();

  // DOM refs
  let topNavEl;
  let sidebarFilterEl;
  let sidebarNavEl;
  let articleEl;
  let pagerEl;
  let tocNavEl;
  let tocTitleEl;
  let langBtnEl;
  let themeBtnEl;
  let searchTriggerLabelEl;
  let modalEl;
  let modalInputEl;
  let modalStatsEl;
  let modalResultsEl;

  function esc(text) {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function escAttr(text) {
    return esc(text).replace(/"/g, "&quot;");
  }

  function formatInline(text) {
    return esc(text).replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function highlightLua(code) {
    const src = String(code ?? "");
    const re = /(--\[\[[\s\S]*?\]\]|--[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|0[xX][0-9a-fA-F]+|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
    let out = "";
    let last = 0;
    for (const m of src.matchAll(re)) {
      const idx = m.index;
      if (idx > last) out += esc(src.slice(last, idx));
      const tok = m[0];
      if (tok.startsWith("--")) out += `<span class="hl-cmt">${esc(tok)}</span>`;
      else if (tok.startsWith('"') || tok.startsWith("'")) out += `<span class="hl-str">${esc(tok)}</span>`;
      else if (/^0[xX]|\d/.test(tok)) out += `<span class="hl-num">${esc(tok)}</span>`;
      else if (LUA_KEYWORDS.has(tok)) out += `<span class="hl-kw">${esc(tok)}</span>`;
      else if (tok === "sora" || tok === "globals") out += `<span class="hl-ns">${esc(tok)}</span>`;
      else out += esc(tok);
      last = idx + tok.length;
    }
    if (last < src.length) out += esc(src.slice(last));
    return out;
  }

  function codeBlock(code, langLabel, isLua = true) {
    const clean = String(code ?? "").replace(/^\n+|\n+$/g, "");
    const body = isLua ? highlightLua(clean) : esc(clean);
    const label = langLabel ? `<span class="code-lang">${esc(langLabel)}</span>` : "<span></span>";
    return `<div class="code-wrap"><div class="code-bar">${label}<button type="button" class="copy-btn" data-copy="${escAttr(clean)}">Copy</button></div><pre class="code-pre"><code>${body}</code></pre></div>`;
  }

  function callout(kind, title, html) {
    return `<div class="callout callout-${escAttr(kind)}"><div class="callout-title">${esc(title)}</div><div>${html}</div></div>`;
  }

  function tableWrap(innerHtml) {
    return `<div class="table-scroll">${innerHtml}</div>`;
  }

  function enumHref(enumName) {
    if (enumName === "chara") return "#/enums/chara";
    return `#/enums/${enumName}`;
  }

  function cmdHref(groupName, methodName) {
    return methodName ? `#/api/${groupName}/${methodName}` : `#/api/${groupName}`;
  }

  function enumPill(enumName) {
    return `<a class="pill pill-enum" href="${enumHref(enumName)}">sora.${esc(enumName)}</a>`;
  }

  function tableAliasPill(alias) {
    return `<a class="pill pill-id" href="#/enums/id-tables">sora.${esc(alias)}</a>`;
  }

  function formatDefault(val, enumName) {
    if (val === undefined || val === null) return "";
    if (typeof val === "string") return JSON.stringify(val);
    if (enumName === "chara") {
      const ch = window.LUA_SDK_DATA?.chara?.find((c) => c[1] === val);
      if (ch) return `sora.chara.${ch[0]}`;
    } else if (enumName && window.LUA_SDK_DATA?.enums?.[enumName]) {
      const spec = window.LUA_SDK_DATA.enums[enumName];
      const exact = spec.values.find((v) => v[1] === val);
      if (exact) return `sora.${enumName}.${exact[0]}`;
      if (spec.flags && val > 0) return `0x${val.toString(16).toUpperCase()}`;
    }
    return String(val);
  }

  function registerSection(factory) {
    sectionFactories.push(factory);
  }

  function registerGuideGroup(factory) {
    guideGroupFactories.push(factory);
  }

  function registerRouteAliases(map) {
    Object.assign(routeAliases, map);
  }

  function buildSectionsForLang(lang) {
    const out = [];
    if (guideGroupFactories.length > 0) {
      out.push({
        id: "guide",
        navLabel: lang === "en" ? "SDK Guide" : "开发指南",
        defaultPage: "overview",
        groups: guideGroupFactories.map((fn) => fn(lang)),
      });
    }
    for (const fn of sectionFactories) {
      out.push(fn(lang));
    }
    return out;
  }

  function rebuildSections() {
    sections = buildSectionsForLang(currentLang);
    buildSearchIndex();
  }

  function buildSearchIndex() {
    searchIndex = [];
    for (const sec of sections) {
      for (const grp of sec.groups) {
        for (const page of grp.pages) {
          searchIndex.push({
            title: page.title,
            category: `${sec.navLabel} · ${grp.title}`,
            sub: page.summary || "",
            href: `#/${sec.id}/${page.id}`,
            haystack: `${sec.navLabel} ${grp.title} ${page.title} ${page.id} ${page.keywords || ""}`.toLowerCase(),
            priority: 1,
          });
          if (page.searchItems) {
            for (const item of page.searchItems) {
              searchIndex.push(item);
            }
          }
        }
      }
    }
  }

  function parseRoute() {
    const raw = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    const [secId = "", pageId = "", anchorId = ""] = raw.split("/");
    return { secId, pageId, anchorId };
  }

  function applyChrome() {
    const isEn = currentLang === "en";
    document.documentElement.lang = currentLang;
    document.documentElement.setAttribute("data-theme", currentTheme);
    if (langBtnEl) {
      langBtnEl.textContent = isEn ? "中文" : "EN";
      langBtnEl.title = isEn ? "切换为简体中文" : "Switch to English";
    }
    if (themeBtnEl) {
      themeBtnEl.textContent = currentTheme === "dark" ? "☀" : "☾";
      themeBtnEl.title = isEn ? "Toggle light/dark theme" : "切换浅色/深色主题";
    }
    window.OpenSoraDocsSites?.setLang(currentLang);
    if (searchTriggerLabelEl) {
      searchTriggerLabelEl.textContent = isEn ? "Search API, enums, guide…" : "搜索 API / 枚举 / 指南…";
    }
    if (sidebarFilterEl) {
      sidebarFilterEl.placeholder = isEn ? "Filter sidebar…" : "筛选目录…";
    }
    if (tocTitleEl) {
      tocTitleEl.textContent = isEn ? "On this page" : "本页目录";
    }
    if (modalInputEl) {
      modalInputEl.placeholder = isEn
        ? "Search sora.menu.create, SCP name, enum (menu_kind), or keyword…"
        : "搜索命令 (sora.menu.create)、SCP 名、枚举 (menu_kind) 或关键词…";
    }
  }

  function renderTopNav(secId) {
    topNavEl.innerHTML = sections
      .map((s) => `<a href="#/${s.id}/${s.defaultPage}" class="${s.id === secId ? "active" : ""}">${esc(s.navLabel)}</a>`)
      .join("");
  }

  function renderSidebar(sec, activePageId) {
    const query = (sidebarFilterEl.value || "").trim().toLowerCase();
    const tokens = query ? query.split(/\s+/).filter(Boolean) : [];
    const html = sec.groups
      .map((grp) => {
        const items = grp.pages
          .filter((p) => {
            if (tokens.length === 0) return true;
            const hay = `${p.title} ${p.id} ${p.keywords || ""}`.toLowerCase();
            return tokens.every((t) => hay.includes(t));
          })
          .map((p) => {
            const cls = p.id === activePageId ? "sb-link active" : "sb-link";
            const cnt = p.badge !== undefined ? `<span class="sb-count">${esc(p.badge)}</span>` : "";
            return `<li><a class="${cls}" href="#/${sec.id}/${p.id}"><span>${esc(p.title)}</span>${cnt}</a></li>`;
          })
          .join("");
        if (!items) return "";
        return `<div class="sb-group"><div class="sb-group-title">${esc(grp.title)}</div><ul class="sb-list">${items}</ul></div>`;
      })
      .join("");
    sidebarNavEl.innerHTML = html || `<div class="sr-empty">${currentLang === "en" ? "No matching entries" : "无匹配目录项"}</div>`;
  }

  function buildToc(article) {
    const headings = [...article.querySelectorAll("h2[id], h3[id]")];
    if (headings.length === 0) {
      // Auto-assign IDs to h2/h3
      let idx = 0;
      article.querySelectorAll("h2, h3").forEach((h) => {
        h.id = `sec-${++idx}`;
        headings.push(h);
      });
    }
    if (headings.length === 0) {
      tocNavEl.innerHTML = "";
      return;
    }
    tocNavEl.innerHTML = headings
      .slice(0, 60)
      .map((h) => {
        const cls = h.tagName === "H3" ? "toc-sub" : "";
        return `<a class="${cls}" href="javascript:void(0)" data-toc-target="${escAttr(h.id)}">${esc(h.textContent)}</a>`;
      })
      .join("");
    tocNavEl.querySelectorAll("a[data-toc-target]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const el = document.getElementById(a.getAttribute("data-toc-target"));
        el?.scrollIntoView({ behavior: "instant", block: "start" });
      });
    });
  }

  function bindCopyButtons(root) {
    const isEn = currentLang === "en";
    const idle = isEn ? "Copy" : "复制";
    const done = isEn ? "Copied!" : "已复制";
    root.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.textContent = idle;
      btn.addEventListener("click", async () => {
        const text = btn.getAttribute("data-copy") ?? "";
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.append(ta);
            ta.select();
            document.execCommand("copy");
            ta.remove();
          }
          btn.textContent = done;
          btn.classList.add("copied");
          setTimeout(() => {
            btn.textContent = idle;
            btn.classList.remove("copied");
          }, 1300);
        } catch {
          btn.textContent = isEn ? "Error" : "失败";
        }
      });
    });
  }

  function renderPager(sec, pageId) {
    const isEn = currentLang === "en";
    const flat = sec.groups.flatMap((g) => g.pages);
    const idx = flat.findIndex((p) => p.id === pageId);
    const prev = idx > 0 ? flat[idx - 1] : null;
    const next = idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null;
    pagerEl.innerHTML =
      (prev
        ? `<a class="pager-link prev" href="#/${sec.id}/${prev.id}"><span class="pager-dir">&larr; ${isEn ? "Previous" : "上一页"}</span><span class="pager-title">${esc(prev.title)}</span></a>`
        : "") +
      (next
        ? `<a class="pager-link next" href="#/${sec.id}/${next.id}"><span class="pager-dir">${isEn ? "Next" : "下一页"} &rarr;</span><span class="pager-title">${esc(next.title)}</span></a>`
        : "");
  }

  function render() {
    document.documentElement.classList.remove("nav-open");
    let { secId, pageId, anchorId } = parseRoute();
    const aliasTarget = routeAliases[`${secId}/${pageId}`];
    if (aliasTarget) {
      const [newSec, newPage] = aliasTarget.split("/");
      secId = newSec;
      pageId = newPage;
    }
    const sec = sections.find((s) => s.id === secId) || sections[0];
    const allPages = sec.groups.flatMap((g) => g.pages);
    const page = allPages.find((p) => p.id === pageId) || allPages[0];

    if (sec.id !== secId || page.id !== pageId) {
      history.replaceState(null, "", `#/${sec.id}/${page.id}`);
    }
    if (activeSectionId !== sec.id) {
      sidebarFilterEl.value = "";
      activeSectionId = sec.id;
    }

    document.title = `${page.title} · OpenSora1st Lua SDK`;
    renderTopNav(sec.id);
    renderSidebar(sec, page.id);
    articleEl.innerHTML = page.render();
    bindCopyButtons(articleEl);
    buildToc(articleEl);
    renderPager(sec, page.id);
    page.mount?.(articleEl, anchorId);

    if (anchorId) {
      const target = articleEl.querySelector(`[data-anchor="${CSS.escape(anchorId)}"]`);
      if (target) {
        requestAnimationFrame(() => {
          target.scrollIntoView({ behavior: "instant", block: "start" });
          target.classList.add("anchor-flash");
          setTimeout(() => target.classList.remove("anchor-flash"), 2000);
        });
      }
    } else {
      window.scrollTo(0, 0);
    }
  }

  // ---------- Search Modal ----------

  function openSearch() {
    modalEl.hidden = false;
    modalInputEl.focus();
    modalInputEl.select();
    renderSearchResults();
  }

  function closeSearch() {
    modalEl.hidden = true;
    modalSelected = -1;
    modalLinks = [];
  }

  function selectModalItem(idx) {
    if (modalLinks.length === 0) return;
    const clamped = (idx + modalLinks.length) % modalLinks.length;
    if (modalSelected >= 0 && modalLinks[modalSelected]) {
      modalLinks[modalSelected].classList.remove("selected");
    }
    modalSelected = clamped;
    modalLinks[clamped].classList.add("selected");
    modalLinks[clamped].scrollIntoView({ block: "nearest" });
  }

  function renderSearchResults() {
    const isEn = currentLang === "en";
    const q = modalInputEl.value.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    let matches;
    if (tokens.length === 0) {
      matches = searchIndex.filter((x) => x.priority === 1).slice(0, 20);
      modalStatsEl.textContent = isEn
        ? `Quick jump (${searchIndex.length} indexed entries — type to filter)`
        : `快速跳转（共索引 ${searchIndex.length} 条记录，输入关键词实时筛选）`;
    } else {
      matches = searchIndex
        .filter((x) => tokens.every((t) => x.haystack.includes(t)))
        .sort((a, b) => {
          const aExact = a.title.toLowerCase().includes(q) ? 0 : 1;
          const bExact = b.title.toLowerCase().includes(q) ? 0 : 1;
          if (aExact !== bExact) return aExact - bExact;
          return (a.priority ?? 2) - (b.priority ?? 2);
        });
      modalStatsEl.textContent = isEn
        ? `${matches.length} result(s)${matches.length > MAX_SEARCH_RESULTS ? ` (showing top ${MAX_SEARCH_RESULTS})` : ""}`
        : `匹配 ${matches.length} 条结果${matches.length > MAX_SEARCH_RESULTS ? `（显示前 ${MAX_SEARCH_RESULTS} 条）` : ""}`;
    }

    const shown = matches.slice(0, MAX_SEARCH_RESULTS);
    if (shown.length === 0) {
      modalResultsEl.innerHTML = `<div class="sr-empty">${isEn ? "No matching commands, enums, or guide sections." : "未找到匹配的命令、枚举或指南章节。"}</div>`;
      modalLinks = [];
      modalSelected = -1;
      return;
    }

    modalResultsEl.innerHTML = shown
      .map(
        (m) =>
          `<a class="sr-item" href="${escAttr(m.href)}"><div class="sr-top"><span class="sr-title">${esc(m.title)}</span><span class="sr-cat">${esc(m.category)}</span></div>${m.sub ? `<div class="sr-sub">${esc(m.sub)}</div>` : ""}</a>`,
      )
      .join("");
    modalLinks = [...modalResultsEl.querySelectorAll(".sr-item")];
    modalSelected = -1;
    modalLinks.forEach((a) => {
      a.addEventListener("click", () => closeSearch());
    });
    if (tokens.length > 0 && modalLinks.length > 0) {
      selectModalItem(0);
    }
  }

  function start() {
    topNavEl = document.getElementById("top-nav");
    sidebarFilterEl = document.getElementById("sidebar-filter");
    sidebarNavEl = document.getElementById("sidebar-nav");
    articleEl = document.getElementById("doc-article");
    pagerEl = document.getElementById("doc-pager");
    tocNavEl = document.getElementById("toc-nav");
    tocTitleEl = document.getElementById("toc-title");
    langBtnEl = document.getElementById("lang-toggle");
    themeBtnEl = document.getElementById("theme-toggle");
    searchTriggerLabelEl = document.getElementById("search-trigger-label");
    modalEl = document.getElementById("search-modal");
    modalInputEl = document.getElementById("modal-search-input");
    modalStatsEl = document.getElementById("modal-search-stats");
    modalResultsEl = document.getElementById("modal-search-results");

    applyChrome();
    rebuildSections();

    langBtnEl.addEventListener("click", () => {
      currentLang = currentLang === "en" ? "zh-CN" : "en";
      try { localStorage.setItem(LANG_KEY, currentLang); } catch {}
      applyChrome();
      rebuildSections();
      render();
    });

    themeBtnEl.addEventListener("click", () => {
      currentTheme = currentTheme === "dark" ? "light" : "dark";
      try { localStorage.setItem(THEME_KEY, currentTheme); } catch {}
      applyChrome();
    });

    document.getElementById("nav-toggle").addEventListener("click", () => {
      document.documentElement.classList.toggle("nav-open");
    });
    document.getElementById("sidebar-backdrop").addEventListener("click", () => {
      document.documentElement.classList.remove("nav-open");
    });

    sidebarFilterEl.addEventListener("input", () => {
      const { secId, pageId } = parseRoute();
      const sec = sections.find((s) => s.id === secId) || sections[0];
      renderSidebar(sec, pageId);
    });

    document.getElementById("search-trigger").addEventListener("click", openSearch);
    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) closeSearch();
    });
    modalInputEl.addEventListener("input", renderSearchResults);
    modalInputEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        selectModalItem(modalSelected + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        selectModalItem(modalSelected <= 0 ? modalLinks.length - 1 : modalSelected - 1);
      } else if (e.key === "Enter") {
        if (modalLinks.length > 0) {
          e.preventDefault();
          const target = modalLinks[modalSelected >= 0 ? modalSelected : 0];
          location.hash = target.getAttribute("href");
          closeSearch();
        }
      } else if (e.key === "Escape") {
        closeSearch();
      }
    });

    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (modalEl.hidden) openSearch();
        else closeSearch();
        return;
      }
      if (e.key === "/" && !e.target.closest?.("input, textarea, select") && modalEl.hidden) {
        e.preventDefault();
        openSearch();
      } else if (e.key === "Escape" && !modalEl.hidden) {
        closeSearch();
      }
    });

    window.addEventListener("hashchange", render);
    render();
  }

  return {
    registerSection,
    registerGuideGroup,
    registerRouteAliases,
    buildSectionsForLang,
    getRouteAliases: () => ({ ...routeAliases }),
    start,
    esc,
    escAttr,
    formatInline,
    codeBlock,
    callout,
    tableWrap,
    enumHref,
    cmdHref,
    enumPill,
    tableAliasPill,
    formatDefault,
  };
})();
