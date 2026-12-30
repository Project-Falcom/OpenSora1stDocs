"use strict";

// Central registry of all OpenSora1st documentation systems.
// Adding a 3rd, 4th, or 5th doc site only requires adding an entry here.
(() => {
  const SITES = [
    {
      id: "manual",
      path: "index.html",
      activeHref: "#/",
      zh: "玩家说明书",
      en: "Game Manual",
    },
    {
      id: "sdk",
      path: "sdk/index.html",
      activeHref: "#/guide/overview",
      zh: "Lua 脚本 SDK",
      shortZh: "Lua SDK",
      en: "Lua SDK",
    },
  ];

  const DROPDOWN_THRESHOLD = 5;

  const scriptEl = document.currentScript;
  const currentSiteId = scriptEl?.dataset?.site || "manual";
  const docsRoot = (scriptEl?.dataset?.docsRoot || ".").replace(/\/+$/, "");
  const targetSelector = scriptEl?.dataset?.target || "#site-switcher";
  const useCompact = scriptEl?.dataset?.compact === "1";

  let currentLang = "zh-CN";
  let activeSites = SITES;
  let boundDocClick = false;

  function esc(text) {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function resolveHref(site) {
    if (site.id === currentSiteId && site.activeHref) {
      return site.activeHref;
    }
    if (docsRoot === "" || docsRoot === ".") {
      return site.path;
    }
    return `${docsRoot}/${site.path}`;
  }

  function labelOf(site) {
    if (currentLang === "en") {
      return site.en || site.zh;
    }
    return useCompact && site.shortZh ? site.shortZh : site.zh;
  }

  function closeMenus() {
    document.querySelectorAll(".sys-dropdown-menu").forEach((m) => {
      m.hidden = true;
    });
    document.querySelectorAll(".sys-dropdown-btn").forEach((b) => {
      b.setAttribute("aria-expanded", "false");
    });
  }

  function render(customSites) {
    if (Array.isArray(customSites) && customSites.length > 0) {
      activeSites = customSites;
    }
    const container = document.querySelector(targetSelector);
    if (!container) return;

    if (activeSites.length < DROPDOWN_THRESHOLD) {
      container.classList.remove("is-dropdown");
      container.innerHTML = activeSites
        .map((site) => {
          const active = site.id === currentSiteId;
          const href = resolveHref(site);
          return `<a class="sys-tab${active ? " active" : ""}" href="${esc(href)}"${active ? ' aria-current="page"' : ""}>${esc(labelOf(site))}</a>`;
        })
        .join("");
      return;
    }

    container.classList.add("is-dropdown");
    const activeSite = activeSites.find((s) => s.id === currentSiteId) || activeSites[0];
    const itemsHtml = activeSites
      .map((site) => {
        const active = site.id === currentSiteId;
        const href = resolveHref(site);
        return `<a class="sys-dd-item${active ? " active" : ""}" href="${esc(href)}"${active ? ' aria-current="page"' : ""}>${esc(labelOf(site))}</a>`;
      })
      .join("");

    container.innerHTML =
      `<button type="button" class="sys-dropdown-btn" aria-haspopup="true" aria-expanded="false">` +
      `<span>${esc(labelOf(activeSite))}</span><span class="sys-dd-caret" aria-hidden="true">▾</span>` +
      `</button>` +
      `<div class="sys-dropdown-menu" hidden>${itemsHtml}</div>`;

    const btn = container.querySelector(".sys-dropdown-btn");
    const menu = container.querySelector(".sys-dropdown-menu");
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = menu.hidden;
      closeMenus();
      menu.hidden = !willOpen;
      btn.setAttribute("aria-expanded", String(willOpen));
    });

    if (!boundDocClick) {
      boundDocClick = true;
      document.addEventListener("click", closeMenus);
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeMenus();
      });
    }
  }

  function setLang(lang) {
    currentLang = lang === "en" ? "en" : "zh-CN";
    render();
  }

  window.OpenSoraDocsSites = {
    sites: SITES,
    render,
    setLang,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => render());
  } else {
    render();
  }
})();
