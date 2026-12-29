"use strict";

(() => {
  const UI = window.LuaSdkUi;

  function buildCallExample(cmd) {
    const args = [];
    for (const p of cmd.p) {
      if (p.vo) {
        args.push(`sora.ref(0)`);
      } else if (p.def !== undefined) {
        args.push(UI.formatDefault(p.def, p.e));
      } else if (p.e === "chara") {
        args.push("sora.chara.OWNER");
      } else if (p.e && window.LUA_SDK_DATA?.enums?.[p.e]?.values?.length) {
        const first = window.LUA_SDK_DATA.enums[p.e].values[0][0];
        args.push(`sora.${p.e}.${first}`);
      } else if (p.ta === "item_id") {
        args.push('sora.id.item["回复药"]');
      } else if (p.ta === "skill_id") {
        args.push("100");
      } else if (p.ta === "quest_id") {
        args.push("1");
      } else if (p.ta === "bgm_id") {
        args.push("1");
      } else if (p.t === "string") {
        args.push(`"${p.n}"`);
      } else if (p.t === "number") {
        args.push("0.0");
      } else if (p.t === "boolean") {
        args.push("true");
      } else {
        args.push("0");
      }
    }
    if (cmd.v) {
      args.push(cmd.ve === "mes_code" ? '"Hello", sora.mes_code.NEWLINE, "World"' : "...");
    }
    const call = `${cmd.fn}(${args.join(", ")})`;
    return cmd.ret ? `local res = ${call}` : call;
  }

  function renderSignatureLine(cmd) {
    const parts = cmd.p.map((p) => {
      const opt = p.def !== undefined ? "?" : "";
      const refTag = p.vo ? " [varout]" : "";
      return `${p.n}${opt}${refTag}`;
    });
    if (cmd.v) {
      parts.push("...");
    }
    const ret = cmd.ret ? ` -> ${cmd.ret}` : "";
    return `${cmd.fn}(${parts.join(", ")})${ret}`;
  }

  function renderParamType(p) {
    const bits = [];
    if (p.vo) {
      bits.push(`<span class="sdk-pill sdk-pill-varout">sora.ref</span>`);
    }
    if (p.e) {
      bits.push(UI.enumPill(p.e));
    }
    if (p.ta) {
      bits.push(UI.tableAliasPill(p.ta));
    }
    bits.push(`<code class="sdk-type">${UI.esc(p.t)}</code>`);
    return bits.join(" ");
  }

  function renderCommandCard(cmd, lang) {
    const isEn = lang === "en";
    const doc = isEn ? cmd.en : cmd.zh;
    const badges = [
      `<span class="sdk-badge sdk-badge-scp">SCP: <code>${UI.esc(cmd.w)}</code> &middot; <code>sora.cmd(${cmd.g}, ${cmd.c})</code></span>`,
    ];
    if (cmd.ret) {
      badges.push(`<span class="sdk-badge sdk-badge-ret">${isEn ? "returns" : "返回"}: <code>${UI.esc(cmd.ret)}</code></span>`);
    }
    if (cmd.v) {
      badges.push(`<span class="sdk-badge sdk-badge-var">variadic</span>`);
    }
    if (cmd.p.some((p) => p.vo)) {
      badges.push(`<span class="sdk-badge sdk-badge-vo">varout</span>`);
    }
    if (cmd.ro) {
      badges.push(`<span class="sdk-badge sdk-badge-ro">${isEn ? "query" : "只读查询"}</span>`);
    }
    if (cmd.a) {
      badges.push(`<span class="sdk-badge sdk-badge-alias">${isEn ? "alias" : "预设别名"}</span>`);
    }

    let paramsHtml = "";
    if (cmd.p.length > 0 || cmd.v) {
      const rows = cmd.p
        .map((p) => {
          const pdoc = isEn ? p.en : p.zh;
          const defStr = p.def !== undefined ? `<code class="sdk-def">${UI.esc(UI.formatDefault(p.def, p.e))}</code>` : "—";
          return `<tr>
            <td class="mono nowrap"><b>${UI.esc(p.n)}</b>${p.def !== undefined ? '<span class="sdk-opt">?</span>' : ""}</td>
            <td class="nowrap">${renderParamType(p)}</td>
            <td class="mono nowrap">${defStr}</td>
            <td>${UI.formatInlineDoc(pdoc)}</td>
          </tr>`;
        })
        .join("");

      let varRow = "";
      if (cmd.v) {
        const vdoc = isEn ? cmd.v_en : cmd.v_zh;
        const vtype = [
          cmd.ve ? UI.enumPill(cmd.ve) : "",
          cmd.vt ? UI.tableAliasPill(cmd.vt) : "",
          `<code class="sdk-type">any...</code>`,
        ]
          .filter(Boolean)
          .join(" ");
        varRow = `<tr>
          <td class="mono nowrap"><b>...</b></td>
          <td class="nowrap">${vtype}</td>
          <td class="mono nowrap">—</td>
          <td>${UI.formatInlineDoc(vdoc)}</td>
        </tr>`;
      }

      paramsHtml = `<table class="tbl sdk-param-tbl">
        <tr><th>${isEn ? "Param" : "参数"}</th><th>${isEn ? "Type / Enum" : "类型 / 枚举"}</th><th>${isEn ? "Default" : "默认值"}</th><th>${isEn ? "Description" : "说明"}</th></tr>
        ${rows}${varRow}
      </table>`;
    } else {
      paramsHtml = `<p class="sdk-muted">${isEn ? "No parameters." : "无参数。"}</p>`;
    }

    let retHtml = "";
    if (cmd.ret) {
      const rdoc = isEn ? cmd.ret_en : cmd.ret_zh;
      if (rdoc) {
        retHtml = `<div class="sdk-ret-note"><b>${isEn ? "Return" : "返回值"}</b> (<code>${UI.esc(cmd.ret)}</code>): ${UI.formatInlineDoc(rdoc)}</div>`;
      }
    }

    const searchTokens = [
      cmd.fn,
      cmd.m,
      cmd.w,
      `sora.cmd(${cmd.g}, ${cmd.c})`,
      `${cmd.g},${cmd.c}`,
      cmd.zh,
      cmd.en,
      ...cmd.p.map((p) => `${p.n} ${p.e ?? ""} ${p.zh} ${p.en}`),
    ].join(" ");

    return `<section class="sdk-api-card" data-anchor="${UI.escAttr(cmd.m)}" data-cmd-search="${UI.escAttr(searchTokens.toLowerCase())}">
      <div class="sdk-api-head">
        <div class="sdk-api-title"><code class="sdk-sig">${UI.esc(renderSignatureLine(cmd))}</code></div>
        <div class="sdk-api-badges">${badges.join("")}</div>
      </div>
      <p class="sdk-api-doc">${UI.formatInlineDoc(doc)}</p>
      ${paramsHtml}
      ${retHtml}
      ${UI.codeBlock(buildCallExample(cmd), "Lua", true)}
    </section>`;
  }

  function renderGroupPage(gname, lang) {
    const data = window.LUA_SDK_DATA;
    const isEn = lang === "en";
    const gmeta = data.groups[gname];
    const cmds = data.commands[gname] || [];
    const gdesc = isEn ? gmeta.en : gmeta.zh;

    const summaryRows = cmds
      .map((cmd) => {
        const doc = isEn ? cmd.en : cmd.zh;
        const kw = [cmd.fn, cmd.m, cmd.w, `${cmd.g},${cmd.c}`, cmd.zh, cmd.en, ...cmd.p.map((p) => p.e ?? "")].join(" ");
        const flags = [
          cmd.v ? "variadic" : "",
          cmd.p.some((p) => p.vo) ? "varout" : "",
          cmd.ret ? cmd.ret : "",
        ]
          .filter(Boolean)
          .join(" · ");
        return `<tr data-search="${UI.escAttr(kw)}">
          <td class="mono nowrap"><a href="${UI.cmdHref(gname, cmd.m)}"><b>${UI.esc(cmd.fn)}</b></a></td>
          <td class="mono nowrap">(${cmd.g}, ${cmd.c})</td>
          <td class="mono nowrap">${UI.esc(cmd.w)}</td>
          <td class="mono nowrap">${UI.esc(flags || "void")}</td>
          <td>${UI.formatInlineDoc(doc)}</td>
        </tr>`;
      })
      .join("");

    const cards = cmds.map((cmd) => renderCommandCard(cmd, lang)).join("");

    return `
      <div class="caption">
        <p><code>sora.${UI.esc(gname)}.*</code> — ${isEn ? `Group <em>${gmeta.id}</em>, <em>${cmds.length}</em> commands.` : `命令组 <em>${gmeta.id}</em>，共 <em>${cmds.length}</em> 条脚本命令。`}</p>
        <p>${UI.formatInlineDoc(gdesc)}</p>
      </div>
      <div class="text">
        <div class="sdk-local-search">
          <input type="search" class="sdk-card-filter" placeholder="${isEn ? `Filter ${cmds.length} commands in sora.${gname}.* by name, SCP id, enum, or description…` : `按函数名、SCP 编号、枚举名或说明过滤 sora.${gname}.* 的 ${cmds.length} 条命令…`}" aria-label="Filter commands">
          <span class="sdk-filter-status">${cmds.length} / ${cmds.length}</span>
        </div>
        <h3>${isEn ? "Command Index" : "命令速查表"}</h3>
        <table class="tbl" data-filterable="true">
          <tr>
            <th>${isEn ? "Lua API" : "Lua 接口"}</th>
            <th>${isEn ? "ID" : "编号"}</th>
            <th>${isEn ? "SCP Name" : "原版 SCP"}</th>
            <th>${isEn ? "Return / Traits" : "返回 / 特性"}</th>
            <th>${isEn ? "Summary" : "功能说明"}</th>
          </tr>
          ${summaryRows}
        </table>
        <h3>${isEn ? "Detailed Reference" : "接口详述"}</h3>
        <div class="sdk-api-list">${cards}</div>
      </div>`;
  }

  function renderOverviewPage(lang) {
    const data = window.LUA_SDK_DATA;
    const isEn = lang === "en";
    const rows = Object.values(data.groups)
      .sort((a, b) => a.id - b.id)
      .map((g) => {
        const tabMeta = data.apiTabs.find((t) => t.id === g.tab);
        const tabTitle = tabMeta ? (isEn ? tabMeta.en : tabMeta.zh) : g.tab;
        const desc = isEn ? g.en : g.zh;
        return `<tr data-search="${UI.escAttr(`${g.id} ${g.name} sora.${g.name} ${g.zh} ${g.en} ${tabTitle}`)}">
          <td class="num mono">${g.id}</td>
          <td class="mono nowrap"><a href="${UI.cmdHref(g.name)}"><b>sora.${UI.esc(g.name)}.*</b></a></td>
          <td class="nowrap">${UI.esc(tabTitle)}</td>
          <td class="num mono">${g.count}</td>
          <td>${UI.formatInlineDoc(desc)}</td>
        </tr>`;
      })
      .join("");

    return `
      <div class="caption">
        <p>${
          isEn
            ? `Complete auto-generated reference of all <em>${data.stats.commands}</em> engine script commands across <em>${data.stats.groups}</em> active groups (plus <em>${data.stats.enums}</em> enums and <em>${data.stats.chara}</em> character constants).`
            : `由 <code>scp2lua</code> 元数据自动生成的完整引擎脚本 API 参考，共 <em>${data.stats.groups}</em> 个命令组、<em>${data.stats.commands}</em> 条命令（配套 <em>${data.stats.enums}</em> 组枚举与 <em>${data.stats.chara}</em> 个角色目标常量）。`
        }</p>
        <p>${
          isEn
            ? `Press <code>/</code> anywhere to search across every Lua method, SCP name, <code>(group, cmd)</code> ID, enum, or description.`
            : `任意页面按 <code>/</code> 可全局搜索任意 <code>sora.*</code> 函数名、原版 SCP 命令名、<code>(group, cmd)</code> 编号、枚举名或中英文说明。`
        }</p>
      </div>
      <div class="text">
        <h3>${isEn ? "All Command Groups" : "全部命令组一览"}</h3>
        <table class="tbl" data-filterable="true">
          <tr>
            <th class="num">G</th>
            <th>${isEn ? "Namespace" : "命名空间"}</th>
            <th>${isEn ? "Category" : "所属分类"}</th>
            <th class="num">${isEn ? "Commands" : "命令数"}</th>
            <th>${isEn ? "Description" : "职责说明"}</th>
          </tr>
          ${rows}
        </table>
      </div>`;
  }

  function mountGroupPage(body, lang, anchorId) {
    UI.bindCopyButtons(body, lang);
    const input = body.querySelector(".sdk-card-filter");
    const status = body.querySelector(".sdk-filter-status");
    const cards = [...body.querySelectorAll(".sdk-api-card")];
    const tableRows = [...body.querySelectorAll("table[data-filterable] tr[data-search]")];
    if (input && status) {
      input.addEventListener("input", () => {
        const tokens = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
        let visible = 0;
        for (const card of cards) {
          const hay = card.getAttribute("data-cmd-search") || "";
          const match = tokens.every((t) => hay.includes(t));
          card.hidden = !match;
          if (match) visible++;
        }
        for (const tr of tableRows) {
          const hay = (tr.getAttribute("data-search") || "").toLowerCase();
          tr.hidden = !tokens.every((t) => hay.includes(t));
        }
        status.textContent = `${visible} / ${cards.length}`;
      });
    }
    UI.scrollToAnchor(body, anchorId);
  }

  Manual.registerFactory((lang) => {
    const data = window.LUA_SDK_DATA;
    const isEn = lang === "en";
    const chapters = data.apiTabs.map((tab, idx) => {
      const topics = [];
      if (idx === 0) {
        topics.push({
          id: "overview",
          title: isEn ? "All 27 Command Groups" : "全部 27 命令组总览",
          keywords: "api commands groups overview sora.cmd " + Object.keys(data.groups).join(" "),
          html: renderOverviewPage(lang),
        });
      }
      for (const gname of tab.groups) {
        const gmeta = data.groups[gname];
        const cmds = data.commands[gname] || [];
        const kw = [
          `sora.${gname}`,
          gmeta.zh,
          gmeta.en,
          ...cmds.map((c) => `${c.fn} ${c.w} ${c.g},${c.c} ${c.zh} ${c.en}`),
        ].join(" ");
        topics.push({
          id: gname,
          title: `sora.${gname}.* (${cmds.length})`,
          keywords: kw,
          html: renderGroupPage(gname, lang),
          mount: (body, anchorId) => mountGroupPage(body, lang, anchorId),
        });
      }
      return {
        id: tab.id,
        label: tab.label,
        tab: isEn ? tab.en : tab.zh,
        topics,
      };
    });

    return {
      id: "lua-api",
      group: isEn ? "LUA SCRIPT SDK" : "LUA 脚本 SDK",
      title: isEn ? "Lua API Reference" : "Lua 脚本 API 参考",
      summary: isEn
        ? `All ${data.stats.commands} script commands across ${data.stats.groups} groups with signatures, defaults, varout markers, and enum cross-links.`
        : `完整收录 ${data.stats.groups} 个命令组、${data.stats.commands} 条引擎脚本 API，含参数类型、默认值、varout 标记与枚举联动跳转。`,
      chapters,
    };
  });
})();
