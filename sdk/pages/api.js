"use strict";

SdkDocs.registerSection((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const D = window.LUA_SDK_DATA;
  const { esc, escAttr, formatInline, codeBlock, tableWrap, enumPill, tableAliasPill, formatDefault, cmdHref } = SdkDocs;

  function formatParamSig(p) {
    return p.def !== undefined ? `${p.n}?` : p.n;
  }

  function buildSignature(cmd) {
    const parts = (cmd.p || []).map(formatParamSig);
    if (cmd.v) parts.push("...");
    return `${cmd.fn}(${parts.join(", ")})`;
  }

  function buildExampleCall(cmd) {
    const args = [];
    const setupLines = [];
    for (const p of cmd.p || []) {
      if (p.vo) {
        setupLines.push(`local ${p.n}_ref = sora.ref(0)`);
        args.push(`${p.n}_ref`);
      } else if (p.e === "chara") {
        args.push(p.def !== undefined ? formatDefault(p.def, "chara") : "sora.chara.OWNER");
      } else if (p.e && D.enums[p.e] && D.enums[p.e].values.length > 0) {
        if (p.def !== undefined) {
          args.push(formatDefault(p.def, p.e));
        } else {
          args.push(`sora.${p.e}.${D.enums[p.e].values[0][0]}`);
        }
      } else if (p.ta) {
        args.push(`sora.${p.ta}["..."]`);
      } else if (p.def !== undefined) {
        args.push(formatDefault(p.def));
      } else if (p.t === "string") {
        args.push(`"${p.n}"`);
      } else if (p.t === "number") {
        args.push("0.0");
      } else if (p.t === "boolean") {
        args.push("false");
      } else {
        args.push("0");
      }
    }
    if (cmd.v) {
      args.push(cmd.vt ? `sora.${cmd.vt}["..."]` : "0");
    }
    const call = `${cmd.fn}(${args.join(", ")})`;
    const line = cmd.ret ? `local result = ${call}` : call;
    return setupLines.length ? `${setupLines.join("\n")}\n${line}` : line;
  }

  function renderCmdCard(cmd) {
    const desc = isEn ? cmd.en : cmd.zh;
    const badges = [];
    badges.push(`<span class="badge"><code>sora.cmd(${cmd.g}, ${cmd.c})</code></span>`);
    badges.push(`<span class="badge">SCP: <code>${esc(cmd.w)}</code></span>`);
    if (cmd.ret) badges.push(`<span class="badge badge-ret">${t("返回", "returns")}: <code>${esc(cmd.ret)}</code></span>`);
    if (cmd.v) badges.push(`<span class="badge badge-var">${t("可变参", "varargs")}</span>`);
    if ((cmd.p || []).some((p) => p.vo)) badges.push(`<span class="badge badge-vo">${t("含 varout 引用", "has varout ref")}</span>`);
    if (cmd.ro) badges.push(`<span class="badge badge-ro">${t("可返回只读表", "read-only return")}</span>`);
    if (cmd.a) {
      badges.push(`<span class="badge badge-alias">${t("命令别名", "alias")}</span>`);
    }

    let paramsHtml = "";
    const params = cmd.p || [];
    if (params.length > 0 || cmd.v) {
      const rows = params
        .map((p) => {
          const pDesc = isEn ? p.en : p.zh;
          const extras = [];
          if (p.e) extras.push(enumPill(p.e));
          if (p.ta) extras.push(tableAliasPill(p.ta));
          if (p.vo) extras.push(`<span class="pill pill-vo">sora.ref / field_ref</span>`);
          const typeHtml = extras.length
            ? `<code>${esc(p.t)}</code><div>${extras.join(" ")}</div>`
            : `<code>${esc(p.t)}</code>`;
          const defHtml = p.def !== undefined ? `<code>${esc(formatDefault(p.def, p.e))}</code>` : `<span class="muted">—</span>`;
          const optMark = p.def !== undefined ? `<span class="opt-mark" title="${t("可选参数", "Optional")}">?</span>` : "";
          return `<tr>
            <td class="mono nowrap"><code>${esc(p.n)}</code>${optMark}</td>
            <td class="nowrap">${typeHtml}</td>
            <td class="mono nowrap">${defHtml}</td>
            <td>${formatInline(pDesc || "")}</td>
          </tr>`;
        })
        .join("");
      const varRow = cmd.v
        ? `<tr>
            <td class="mono nowrap"><code>...</code></td>
            <td class="nowrap"><code>any</code>${cmd.ve ? `<div>${enumPill(cmd.ve)}</div>` : ""}${cmd.vt ? `<div>${tableAliasPill(cmd.vt)}</div>` : ""}</td>
            <td class="muted">—</td>
            <td>${formatInline((isEn ? cmd.v_en : cmd.v_zh) || t("可变数量附加参数", "Variadic trailing arguments"))}</td>
          </tr>`
        : "";
      paramsHtml = tableWrap(`<table class="tbl">
        <thead><tr>
          <th>${t("参数", "Param")}</th>
          <th>${t("类型 / 枚举", "Type / Enum")}</th>
          <th>${t("默认值", "Default")}</th>
          <th>${t("说明", "Description")}</th>
        </tr></thead>
        <tbody>${rows}${varRow}</tbody>
      </table>`);
    } else {
      paramsHtml = `<p class="muted">${t("无参数。", "No parameters.")}</p>`;
    }

    const retHtml = cmd.ret
      ? `<div class="ret-box"><strong>${t("返回值", "Returns")}</strong> (<code>${esc(cmd.ret)}</code>): ${formatInline((isEn ? cmd.ret_en : cmd.ret_zh) || "")}</div>`
      : "";

    const searchText = [
      cmd.w,
      cmd.m,
      cmd.fn,
      `${cmd.g},${cmd.c}`,
      cmd.zh,
      cmd.en,
      ...(cmd.p || []).flatMap((p) => [p.n, p.e || "", p.ta || "", p.zh || "", p.en || ""]),
    ]
      .join(" ")
      .toLowerCase();

    return `<section class="api-card" data-anchor="${escAttr(cmd.m)}" data-search="${escAttr(searchText)}">
      <div class="api-head">
        <code class="api-sig">${esc(buildSignature(cmd))}</code>
        <div class="api-badges">${badges.join("")}</div>
      </div>
      <p>${formatInline(desc || "")}</p>
      ${paramsHtml}
      ${retHtml}
      ${codeBlock(buildExampleCall(cmd), "Lua")}
    </section>`;
  }

  function renderOverview() {
    const sectionsHtml = D.apiTabs
      .map((tab) => {
        const rows = tab.groups
          .map((gname) => {
            const g = D.groups[gname];
            if (!g) return "";
            const gDesc = isEn ? g.en : g.zh;
            return `<tr>
              <td class="mono nowrap"><a href="${cmdHref(gname)}"><code>sora.${esc(gname)}.*</code></a></td>
              <td class="num">${g.id}</td>
              <td class="num">${g.count}</td>
              <td>${formatInline(gDesc)}</td>
            </tr>`;
          })
          .join("");
        return `<h2>${esc(isEn ? tab.en : tab.zh)} <span class="muted">(${esc(tab.label)})</span></h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr>
              <th>${t("命令组", "Group")}</th>
              <th class="num">${t("组号", "ID")}</th>
              <th class="num">${t("命令数", "Count")}</th>
              <th>${t("职责说明", "Description")}</th>
            </tr></thead>
            <tbody>${rows}</tbody>
          </table>`)}`;
      })
      .join("");

    return `<h1>${t("命令组 API 参考总览", "Command Group API Overview")}</h1>
      <p class="doc-lead">${t(
        `共收录 ${D.stats.groups} 个非空引擎命令组、${D.stats.commands} 条脚本命令。点击任意命令组查看完整签名、参数默认值、枚举链接与 Lua 调用范例，或按 Ctrl+K / / 直接搜索任意命令名、SCP 原名与枚举。`,
        `Covers all ${D.stats.groups} non-empty engine command groups and ${D.stats.commands} script commands. Select a group to inspect signatures, defaults, enum links, and Lua examples, or press Ctrl+K / / to search by Lua name, SCP name, or enum.`
      )}</p>
      ${sectionsHtml}`;
  }

  function renderGroupPage(gname) {
    const g = D.groups[gname];
    const cmds = D.commands[gname] || [];
    const gDesc = isEn ? g.en : g.zh;
    const summaryRows = cmds
      .map((cmd) => {
        const desc = isEn ? cmd.en : cmd.zh;
        const searchText = `${cmd.w} ${cmd.m} ${cmd.fn} ${cmd.zh} ${cmd.en}`.toLowerCase();
        return `<tr data-summary-row="${escAttr(cmd.m)}" data-search="${escAttr(searchText)}">
          <td class="mono nowrap"><a href="${cmdHref(gname, cmd.m)}"><code>${esc(cmd.fn)}</code></a></td>
          <td class="mono nowrap"><code>${esc(cmd.w)}</code></td>
          <td class="mono nowrap"><code>${cmd.g},${cmd.c}</code></td>
          <td>${formatInline(desc || "")}</td>
        </tr>`;
      })
      .join("");

    let detailsHtml = "";
    if (g.subgroups && g.subgroups.length > 0) {
      detailsHtml = g.subgroups
        .map((sg) => {
          const sgCmds = cmds.filter((c) => c.sg === sg.id);
          const sgTitle = isEn ? sg.en : sg.zh;
          return `<div class="api-subgroup" data-subgroup="${escAttr(sg.id)}">
            <h2 id="sg-${escAttr(sg.id)}">${esc(sgTitle)} <span class="muted">(${sgCmds.length})</span></h2>
            <div class="api-list">${sgCmds.map(renderCmdCard).join("")}</div>
          </div>`;
        })
        .join("");
    } else {
      detailsHtml = `<h2>${t("详细文档", "Command Details")}</h2>
        <div class="api-list">${cmds.map(renderCmdCard).join("")}</div>`;
    }

    return `<h1><code>sora.${esc(gname)}.*</code> <span class="muted">(${t(`组 ${g.id}`, `Group ${g.id}`)} · ${cmds.length} ${t("条命令", "commands")})</span></h1>
      <p class="doc-lead">${formatInline(gDesc)}</p>
      <div class="page-filter-bar">
        <input type="search" data-api-filter placeholder="${escAttr(t(`筛选 sora.${gname}.* 中的命令名、SCP 原名、参数或枚举…`, `Filter commands in sora.${gname}.* by name, SCP name, param, or enum…`))}" />
        <span class="page-filter-count" data-api-count>${cmds.length} / ${cmds.length}</span>
      </div>
      <h2>${t("命令一览", "Summary")}</h2>
      ${tableWrap(`<table class="tbl">
        <thead><tr>
          <th>Lua API</th>
          <th>${t("SCP 原名", "SCP Name")}</th>
          <th>ID</th>
          <th>${t("说明", "Description")}</th>
        </tr></thead>
        <tbody>${summaryRows}</tbody>
      </table>`)}
      ${detailsHtml}`;
  }

  function mountGroupPage(articleEl) {
    const input = articleEl.querySelector("[data-api-filter]");
    const countEl = articleEl.querySelector("[data-api-count]");
    if (!input || !countEl) return;
    const cards = Array.from(articleEl.querySelectorAll(".api-card"));
    const rows = Array.from(articleEl.querySelectorAll("tr[data-summary-row]"));
    const subgroups = Array.from(articleEl.querySelectorAll(".api-subgroup"));
    const total = cards.length;

    function applyFilter() {
      const tokens = (input.value || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      for (const card of cards) {
        const hay = card.getAttribute("data-search") || "";
        const ok = tokens.length === 0 || tokens.every((tk) => hay.includes(tk));
        card.hidden = !ok;
        if (ok) shown++;
      }
      for (const row of rows) {
        const hay = row.getAttribute("data-search") || "";
        const ok = tokens.length === 0 || tokens.every((tk) => hay.includes(tk));
        row.hidden = !ok;
      }
      for (const sg of subgroups) {
        const hasVisible = Array.from(sg.querySelectorAll(".api-card")).some((c) => !c.hidden);
        sg.hidden = !hasVisible;
      }
      countEl.textContent = `${shown} / ${total}`;
    }

    input.addEventListener("input", applyFilter);
  }

  const sidebarGroups = D.apiTabs.map((tab, tabIdx) => {
    const pages = [];
    if (tabIdx === 0) {
      pages.push({
        id: "overview",
        title: t("命令组总览", "All Command Groups"),
        summary: t(`全部 ${D.stats.groups} 组 ${D.stats.commands} 条命令索引`, `Index of all ${D.stats.groups} groups and ${D.stats.commands} commands`),
        keywords: "api overview groups commands index",
        badge: D.stats.commands,
        render: renderOverview,
      });
    }
    for (const gname of tab.groups) {
      const g = D.groups[gname];
      const cmds = D.commands[gname] || [];
      if (!g) continue;
      const searchItems = cmds.map((cmd) => {
        const desc = isEn ? cmd.en : cmd.zh;
        return {
          title: cmd.fn,
          category: `API · ${cmd.w} (${cmd.g},${cmd.c})`,
          sub: desc || "",
          href: cmdHref(gname, cmd.m),
          haystack: [
            cmd.w,
            cmd.m,
            cmd.fn,
            `sora.cmd(${cmd.g}, ${cmd.c})`,
            cmd.zh,
            cmd.en,
            ...(cmd.p || []).flatMap((p) => [p.n, p.e || "", p.ta || ""]),
          ]
            .join(" ")
            .toLowerCase(),
          priority: 2,
        };
      });
      pages.push({
        id: gname,
        title: `sora.${gname}.*`,
        summary: isEn ? g.en : g.zh,
        keywords: `${gname} group ${g.id} ${g.zh} ${g.en}`,
        badge: cmds.length,
        searchItems,
        render: () => renderGroupPage(gname),
        mount: mountGroupPage,
      });
    }
    return {
      title: isEn ? tab.en : tab.zh,
      pages,
    };
  });

  return {
    id: "api",
    navLabel: t("API 参考", "API Reference"),
    defaultPage: "overview",
    groups: sidebarGroups,
  };
});
