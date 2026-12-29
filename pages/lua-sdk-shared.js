"use strict";

// Shared helpers for bilingual Lua Script SDK pages (lua-sdk-guide, lua-sdk-api, lua-sdk-enums).
window.LuaSdkUi = (() => {
  const LUA_KEYWORDS = new Set([
    "and", "break", "do", "else", "elseif", "end", "false", "for", "function",
    "goto", "if", "in", "local", "nil", "not", "or", "repeat", "return",
    "then", "true", "until", "while",
  ]);

  function esc(text) {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function escAttr(text) {
    return esc(text).replace(/"/g, "&quot;");
  }

  function highlightLua(code) {
    const src = String(code ?? "");
    const re = /(--\[\[[\s\S]*?\]\]|--[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|0[xX][0-9a-fA-F]+|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
    let out = "";
    let last = 0;
    for (const m of src.matchAll(re)) {
      const idx = m.index;
      if (idx > last) {
        out += esc(src.slice(last, idx));
      }
      const tok = m[0];
      if (tok.startsWith("--")) {
        out += `<span class="hl-cmt">${esc(tok)}</span>`;
      } else if (tok.startsWith('"') || tok.startsWith("'")) {
        out += `<span class="hl-str">${esc(tok)}</span>`;
      } else if (/^0[xX]|\d/.test(tok)) {
        out += `<span class="hl-num">${esc(tok)}</span>`;
      } else if (LUA_KEYWORDS.has(tok)) {
        out += `<span class="hl-kw">${esc(tok)}</span>`;
      } else if (tok === "sora" || tok === "globals") {
        out += `<span class="hl-ns">${esc(tok)}</span>`;
      } else {
        out += esc(tok);
      }
      last = idx + tok.length;
    }
    if (last < src.length) {
      out += esc(src.slice(last));
    }
    return out;
  }

  function codeBlock(code, langLabel, isLua = true) {
    const clean = String(code ?? "").replace(/^\n+|\n+$/g, "");
    const body = isLua ? highlightLua(clean) : esc(clean);
    const label = langLabel ? `<span class="sdk-code-lang">${esc(langLabel)}</span>` : "";
    return `<div class="sdk-code-wrap"><div class="sdk-code-bar">${label}<button type="button" class="sdk-copy-btn" data-copy="${escAttr(clean)}">Copy</button></div><pre class="sdk-code"><code>${body}</code></pre></div>`;
  }

  function callout(kind, title, bodyHtml) {
    return `<div class="sdk-callout sdk-callout-${escAttr(kind)}"><div class="sdk-callout-title">${esc(title)}</div><div class="sdk-callout-body">${bodyHtml}</div></div>`;
  }

  function enumHref(enumName) {
    if (enumName === "chara") {
      return "#/lua-enums/overview/chara";
    }
    const data = window.LUA_SDK_DATA;
    const spec = data?.enums?.[enumName];
    if (!spec) {
      return "#/lua-enums/overview/index";
    }
    return `#/lua-enums/${spec.tab}/${enumName}`;
  }

  function cmdHref(groupName, methodName) {
    const data = window.LUA_SDK_DATA;
    const g = data?.groups?.[groupName];
    if (!g) {
      return "#/lua-api/core/overview";
    }
    return methodName ? `#/lua-api/${g.tab}/${groupName}/${methodName}` : `#/lua-api/${g.tab}/${groupName}`;
  }

  function enumPill(enumName) {
    return `<a class="sdk-pill sdk-pill-enum" href="${enumHref(enumName)}">sora.${esc(enumName)}</a>`;
  }

  function tableAliasPill(alias) {
    return `<a class="sdk-pill sdk-pill-id" href="#/lua-enums/overview/id-tables">sora.${esc(alias)}</a>`;
  }

  function formatDefault(val, enumName) {
    if (val === undefined || val === null) {
      return "";
    }
    if (typeof val === "string") {
      return JSON.stringify(val);
    }
    if (enumName === "chara") {
      const ch = window.LUA_SDK_DATA?.chara?.find((item) => item[1] === val);
      if (ch) {
        return `sora.chara.${ch[0]}`;
      }
    } else if (enumName && window.LUA_SDK_DATA?.enums?.[enumName]) {
      const espec = window.LUA_SDK_DATA.enums[enumName];
      const exact = espec.values.find((item) => item[1] === val);
      if (exact) {
        return `sora.${enumName}.${exact[0]}`;
      }
      if (espec.flags && val > 0) {
        return `0x${val.toString(16).toUpperCase()}`;
      }
    }
    return String(val);
  }

  function formatInlineDoc(text) {
    return esc(text).replace(/`([^`]+)`/g, "<code>$1</code>");
  }

  function bindCopyButtons(root, lang) {
    const isEn = lang === "en";
    const labelIdle = isEn ? "Copy" : "复制";
    const labelDone = isEn ? "Copied!" : "已复制";
    root.querySelectorAll(".sdk-copy-btn").forEach((btn) => {
      btn.textContent = labelIdle;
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
          btn.textContent = labelDone;
          btn.classList.add("copied");
          setTimeout(() => {
            btn.textContent = labelIdle;
            btn.classList.remove("copied");
          }, 1300);
        } catch {
          btn.textContent = isEn ? "Failed" : "失败";
        }
      });
    });
  }

  function scrollToAnchor(root, anchorId) {
    if (!anchorId) {
      return;
    }
    const target = root.querySelector(`[data-anchor="${CSS.escape(anchorId)}"]`);
    if (!target) {
      return;
    }
    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      target.classList.add("sdk-anchor-flash");
      setTimeout(() => target.classList.remove("sdk-anchor-flash"), 2000);
    });
  }

  return {
    esc,
    escAttr,
    highlightLua,
    codeBlock,
    callout,
    enumHref,
    cmdHref,
    enumPill,
    tableAliasPill,
    formatDefault,
    formatInlineDoc,
    bindCopyButtons,
    scrollToAnchor,
  };
})();
