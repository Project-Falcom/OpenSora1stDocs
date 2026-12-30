"use strict";

SdkDocs.registerSection((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const D = window.LUA_SDK_DATA;
  const { esc, escAttr, formatInline, codeBlock, callout, tableWrap, enumHref, cmdHref } = SdkDocs;

  function formatMemberVal(val, isFlags) {
    if (isFlags && typeof val === "number" && val >= 0) {
      return `0x${val.toString(16).toUpperCase()} (${val})`;
    }
    return String(val);
  }

  function renderEnumsIndex() {
    const sectionsHtml = D.enumTabs
      .map((tab) => {
        const list = Object.values(D.enums)
          .filter((e) => e.tab === tab.id)
          .sort((a, b) => a.name.localeCompare(b.name));
        const rows = list
          .map((spec) => {
            const desc = isEn ? spec.en : spec.zh;
            const kindBadge = spec.flags
              ? `<span class="badge badge-var">${t("位掩码", "bitmask")}</span>`
              : `<span class="badge">${t("枚举", "enum")}</span>`;
            return `<tr>
              <td class="mono nowrap"><a href="${enumHref(spec.name)}"><code>sora.${esc(spec.name)}</code></a></td>
              <td class="nowrap">${kindBadge}</td>
              <td class="num">${spec.values.length}</td>
              <td class="num">${spec.used.length}</td>
              <td>${formatInline(desc || "")}</td>
            </tr>`;
          })
          .join("");
        return `<h2>${esc(isEn ? tab.en : tab.zh)} <span class="muted">(${list.length})</span></h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr>
              <th>${t("枚举表", "Enum Table")}</th>
              <th>${t("类型", "Kind")}</th>
              <th class="num">${t("成员数", "Values")}</th>
              <th class="num">${t("引用数", "Refs")}</th>
              <th>${t("说明", "Description")}</th>
            </tr></thead>
            <tbody>${rows}</tbody>
          </table>`)}`;
      })
      .join("");

    return `<h1>${t("枚举与常量总览", "Enums & Constants Overview")}</h1>
      <p class="doc-lead">${t(
        `共收录 ${D.stats.enums} 组经 C++ 源码核对的枚举与位掩码常量表、${D.stats.chara} 个 sora.chara 角色常量、5 张 sora.id.* 运行时查表，以及 ${D.builtins.length} 个核心内置接口。所有枚举表在沙箱中均为只读表，可直接在脚本中使用。`,
        `Documents all ${D.stats.enums} C++-verified enum/bitmask tables, ${D.stats.chara} sora.chara actor constants, 5 sora.id.* lookup tables, and ${D.builtins.length} core built-ins. All enum tables are frozen read-only tables in the sandbox.`
      )}</p>
      ${callout(
        "tip",
        t("位掩码组合写法", "Combining Bitmask Flags"),
        t(
          "类型为「位掩码」的枚举在 Lua 5.4 中可直接用原生按位运算符组合，例如 <code>sora.chr_flag.HIDDEN | sora.chr_flag.NO_COLLISION</code>。",
          "Bitmask tables can be combined directly with Lua 5.4 bitwise operators, e.g. <code>sora.chr_flag.HIDDEN | sora.chr_flag.NO_COLLISION</code>."
        )
      )}
      ${sectionsHtml}`;
  }

  function renderEnumDetail(ename) {
    const spec = D.enums[ename];
    const desc = isEn ? spec.en : spec.zh;
    const kindBadge = spec.flags
      ? `<span class="badge badge-var">${t("位掩码 (bitmask)", "Bitmask Flags")}</span>`
      : `<span class="badge">${t("枚举 (enum)", "Closed Enum")}</span>`;

    const memberRows = spec.values
      .map((v) => {
        const mName = v[0];
        const mVal = v[1];
        const mDesc = isEn ? v[3] : v[2];
        const searchText = `${mName} ${mVal} ${v[2] || ""} ${v[3] || ""}`.toLowerCase();
        return `<tr data-enum-row data-search="${escAttr(searchText)}">
          <td class="mono nowrap"><code>sora.${esc(ename)}.${esc(mName)}</code></td>
          <td class="mono nowrap"><code>${esc(formatMemberVal(mVal, spec.flags))}</code></td>
          <td>${formatInline(mDesc || "")}</td>
        </tr>`;
      })
      .join("");

    const sampleVal = spec.values.length > 0 ? spec.values[0][0] : "VALUE";
    const sampleSecond = spec.values.length > 1 ? spec.values[1][0] : null;
    const exampleCode = spec.flags && sampleSecond
      ? `local flags = sora.${ename}.${sampleVal} | sora.${ename}.${sampleSecond}`
      : `local mode = sora.${ename}.${sampleVal}`;

    let usedHtml = "";
    if (spec.used.length > 0) {
      const items = spec.used
        .map((u) => {
          const gname = u[1];
          const fullName = u[2];
          const pname = u[3];
          const cmd = (D.commands[gname] || []).find((c) => c.fn === fullName);
          const display = cmd ? cmd.fn : fullName;
          const anchor = cmd ? cmd.m : "";
          return `<li><a href="${cmdHref(gname, anchor)}"><code>${esc(display)}</code></a> <span class="muted">(${t("参数", "param")} <code>${esc(pname)}</code>)</span></li>`;
        })
        .join("");
      usedHtml = `<h2>${t(`使用该枚举的 API (${spec.used.length})`, `Referenced by APIs (${spec.used.length})`)}</h2>
        <ul class="used-grid">${items}</ul>`;
    }

    const filterBar = spec.values.length > 12
      ? `<div class="page-filter-bar">
          <input type="search" data-enum-filter placeholder="${escAttr(t("筛选成员名、数值或说明…", "Filter member name, value, or description…"))}" />
          <span class="page-filter-count" data-enum-count>${spec.values.length} / ${spec.values.length}</span>
        </div>`
      : "";

    return `<h1><code>sora.${esc(ename)}</code> ${kindBadge}</h1>
      <p class="doc-lead">${formatInline(desc || "")}</p>
      <h2>${t("用法示例", "Usage Example")}</h2>
      ${codeBlock(exampleCode, "Lua")}
      <h2>${t(`成员列表 (${spec.values.length})`, `Members (${spec.values.length})`)}</h2>
      ${filterBar}
      ${tableWrap(`<table class="tbl">
        <thead><tr>
          <th>${t("常量名", "Constant")}</th>
          <th>${t("数值", "Value")}</th>
          <th>${t("说明", "Description")}</th>
        </tr></thead>
        <tbody>${memberRows}</tbody>
      </table>`)}
      ${usedHtml}`;
  }

  function mountTableFilter(articleEl) {
    const input = articleEl.querySelector("[data-enum-filter]");
    const countEl = articleEl.querySelector("[data-enum-count]");
    if (!input || !countEl) return;
    const rows = Array.from(articleEl.querySelectorAll("tr[data-enum-row]"));
    const total = rows.length;
    input.addEventListener("input", () => {
      const tokens = (input.value || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      for (const row of rows) {
        const hay = row.getAttribute("data-search") || "";
        const ok = tokens.length === 0 || tokens.every((tk) => hay.includes(tk));
        row.hidden = !ok;
        if (ok) shown++;
      }
      countEl.textContent = `${shown} / ${total}`;
    });
  }

  function renderCharaPage() {
    const rows = D.chara
      .map((c) => {
        const name = c[0];
        const val = c[1];
        const doc = isEn ? c[3] : c[2];
        const hex = val >= 0 ? `0x${val.toString(16).toUpperCase()}` : String(val);
        const searchText = `${name} ${val} ${hex} ${c[2] || ""} ${c[3] || ""}`.toLowerCase();
        return `<tr data-enum-row data-search="${escAttr(searchText)}">
          <td class="mono nowrap"><code>sora.chara.${esc(name)}</code></td>
          <td class="mono nowrap"><code>${esc(hex)} (${val})</code></td>
          <td>${formatInline(doc || "")}</td>
        </tr>`;
      })
      .join("");

    return `<h1><code>sora.chara</code> <span class="muted">(${D.chara.length} ${t("项", "constants")})</span></h1>
      <p class="doc-lead">${t(
        "常用角色 ID、特殊哨兵值（如 OWNER / PLAYER / SELF / LEADER / PARTY_0~7）以及队伍与剧情主要角色编号，可直接传给 chr.*、mes.*、btl.* 等接口。",
        "Built-in actor IDs, sentinel targets (OWNER / PLAYER / SELF / LEADER / PARTY_0..7), and main cast IDs accepted by chr.*, mes.*, btl.*, and related commands."
      )}</p>
      ${codeBlock(
        `-- ${t("让当前脚本所属角色转身面向玩家", "Turn the script owner to face the player")}\nsora.chr.turn_to(sora.chara.OWNER, sora.chara.PLAYER, 0.25)\nsora.mes.talk(sora.chara.ESTELLE, "Hello!")`,
        "Lua"
      )}
      <div class="page-filter-bar">
        <input type="search" data-enum-filter placeholder="${escAttr(t("筛选角色常量名、编号或说明…", "Filter chara constant name, ID, or description…"))}" />
        <span class="page-filter-count" data-enum-count>${D.chara.length} / ${D.chara.length}</span>
      </div>
      ${tableWrap(`<table class="tbl">
        <thead><tr>
          <th>${t("常量名", "Constant")}</th>
          <th>${t("编号", "ID")}</th>
          <th>${t("说明", "Description")}</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>`)}`;
  }

  function renderIdTablesPage() {
    const tables = [
      ["sora.id.item", "sora_ext/runtime/id/item.lua", t("道具 ID 反查表（键为道具名称/标识符，值为道具数字 ID）", "Item ID lookup table (name/key -> numeric item ID)")],
      ["sora.id.skill", "sora_ext/runtime/id/skill.lua", t("战技 / 魔法 / 敌人技能 ID 反查表", "Arts / Crafts / Enemy skill ID lookup table")],
      ["sora.id.quest", "sora_ext/runtime/id/quest.lua", t("任务 ID 反查表", "Quest ID lookup table")],
      ["sora.id.chara", "sora_ext/runtime/id/chara.lua", t("角色名称 / 标识符到角色数字 ID 的反查表", "Actor name/key to numeric character ID lookup table")],
      ["sora.id.bgm", "sora_ext/runtime/id/bgm.lua", t("BGM 曲目 ID 反查表", "BGM track ID lookup table")],
    ];
    const rows = tables
      .map(
        (r) => `<tr>
          <td class="mono nowrap"><code>${esc(r[0])}</code></td>
          <td class="mono nowrap"><code>${esc(r[1])}</code></td>
          <td>${formatInline(r[2])}</td>
        </tr>`
      )
      .join("");

    return `<h1><code>sora.id.*</code> ${t("运行时 ID 查表", "Runtime ID Lookup Tables")}</h1>
      <p class="doc-lead">${t(
        "引擎初始化每个 Lua VM 时，会从游戏目录的 sora_ext/runtime/id/*.lua 加载 5 张数据表，并逐表冻结为不可修改的只读 userdata proxy。",
        "During Lua VM creation, the engine loads 5 data tables from sora_ext/runtime/id/*.lua and freezes each individually into an immutable read-only userdata proxy."
      )}</p>
      <h2>${t("可用查表清单", "Available Tables")}</h2>
      ${tableWrap(`<table class="tbl">
        <thead><tr>
          <th>${t("全局路径", "Global Path")}</th>
          <th>${t("数据文件", "Data File")}</th>
          <th>${t("用途", "Purpose")}</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>`)}
      <h2>${t("使用范例", "Example")}</h2>
      ${codeBlock(
        `-- ${t("使用名称查表而非硬编码数字 ID", "Look up numeric IDs by name instead of hardcoding magic numbers")}\nlocal heal_id = sora.id.item["回复药"] or 100\nsora.item.add(heal_id, 3)\nsora.sound.play_bgm(sora.id.bgm["ed6_001"] or 1, 0.5)`,
        "Lua"
      )}
      ${callout(
        "note",
        t("沙箱安全与冻结机制", "Sandbox Isolation & Freezing"),
        t(
          "每个 <code>id/*.lua</code> 在独立的空环境中以受限指令预算执行（仅允许纯 <code>return { ... }</code> 数据表）；冻结时采用受保护的 <code>lua_pcall</code> 并限制最大嵌套深度 32 层，因此单个损坏或循环引用的 ID 文件会被安全跳过，不会影响其余查表与 VM 启动。任何运行期写入 <code>sora.id.*</code> 的操作都会抛出只读错误。",
          "Each <code>id/*.lua</code> executes in an empty environment under the default instruction budget (pure <code>return { ... }</code> data only) and is frozen inside a protected <code>lua_pcall</code> with a max nesting depth of 32. Malformed or cyclic tables are safely skipped without breaking VM startup. Writing to <code>sora.id.*</code> raises a read-only error."
        )
      )}`;
  }

  function spritePos(idx, size) {
    const cols = window.LUA_SDK_ICONS ? window.LUA_SDK_ICONS.cols : 21;
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    return `background-position:-${col * size}px -${row * size}px`;
  }

  function renderIconsPage() {
    const IC = window.LUA_SDK_ICONS;
    if (!IC) return `<h1>${t("行内图标", "Inline Icons")}</h1>`;

    const uiCount = IC.uiGroups.reduce((n, g) => n + g.items.length, 0);
    const padCount = IC.padIcons.length;
    const kbCount = IC.kbGroups.reduce((n, g) => n + g.items.length, 0);
    const dynCount = IC.dynamicGroups.reduce((n, g) => n + g.items.length, 0);
    const totalVisual = uiCount + padCount + kbCount;

    const uiSectionsHtml = IC.uiGroups
      .map((grp) => {
        const cards = grp.items
          .map(([id, zh, en]) => {
            const label = isEn ? en : zh;
            const tag = `<I${id}>`;
            const hex = `0x${id.toString(16).toUpperCase()}`;
            const hay = `${tag} ${id} ${hex} ${zh} ${en} ${grp.zh} ${grp.en} ui`.toLowerCase();
            return `<button type="button" class="icon-card" data-icon-item data-icon-cat="ui" data-copy="${escAttr(tag)}" data-search="${escAttr(hay)}" title="${escAttr(t("点击复制 " + tag, "Click to copy " + tag))}">
              <span class="icon-swatch"><span class="icon-sprite icon-sprite-ui" style="${spritePos(id, 36)}"></span></span>
              <code class="icon-code">&lt;I${id}&gt;</code>
              <span class="icon-name">${esc(label)}</span>
            </button>`;
          })
          .join("");
        return `<div class="icon-group-block" data-icon-section="ui">
          <h3>${esc(isEn ? grp.en : grp.zh)} <span class="muted">(${grp.items.length})</span></h3>
          <div class="icon-grid">${cards}</div>
        </div>`;
      })
      .join("");

    const defaultPad = IC.padStyles[0];
    const padStyleBtns = IC.padStyles
      .map(
        (st, idx) =>
          `<button type="button" class="icon-pad-btn${idx === 0 ? " active" : ""}" data-pad-style="${escAttr(st.id)}">${esc(st.label)}</button>`
      )
      .join("");

    const padCardsHtml = IC.padIcons
      .map(([code, wideMode, zh, en]) => {
        const label = isEn ? en : zh;
        const tag = `<I${code}>`;
        const hex = `0x${code.toString(16).toUpperCase()}`;
        const cellIdx = (code - 1000) + defaultPad.offset;
        const isWide = wideMode === 1 || (wideMode === 2 && defaultPad.padType <= 1);
        const hay = `${tag} ${code} ${hex} ${zh} ${en} gamepad pad controller 手柄 按键`.toLowerCase();
        return `<button type="button" class="icon-card" data-icon-item data-icon-cat="pad" data-copy="${escAttr(tag)}" data-search="${escAttr(hay)}" title="${escAttr(t("点击复制 " + tag, "Click to copy " + tag))}">
          <span class="icon-swatch"><span class="icon-sprite icon-sprite-btn${isWide ? " icon-sprite-wide" : ""}" data-pad-code="${code}" data-pad-wide="${wideMode}" style="${spritePos(cellIdx, 36)}"></span></span>
          <code class="icon-code">&lt;I${code}&gt;</code>
          <span class="icon-name">${esc(label)}</span>
        </button>`;
      })
      .join("");

    const kbSectionsHtml = IC.kbGroups
      .map((grp) => {
        const cards = grp.items
          .map(([code, zh, en]) => {
            const label = isEn ? en : zh;
            const tag = `<I${code}>`;
            const hex = `0x${code.toString(16).toUpperCase()}`;
            const cellIdx = code - 785;
            const hay = `${tag} ${code} ${hex} ${zh} ${en} ${grp.zh} ${grp.en} keyboard mouse 键盘 鼠标`.toLowerCase();
            return `<button type="button" class="icon-card" data-icon-item data-icon-cat="kb" data-copy="${escAttr(tag)}" data-search="${escAttr(hay)}" title="${escAttr(t("点击复制 " + tag, "Click to copy " + tag))}">
              <span class="icon-swatch"><span class="icon-sprite icon-sprite-btn" style="${spritePos(cellIdx, 36)}"></span></span>
              <code class="icon-code">&lt;I${code}&gt;</code>
              <span class="icon-name">${esc(label)}</span>
            </button>`;
          })
          .join("");
        return `<div class="icon-group-block" data-icon-section="kb">
          <h3>${esc(isEn ? grp.en : grp.zh)} <span class="muted">(${grp.items.length})</span></h3>
          <div class="icon-grid">${cards}</div>
        </div>`;
      })
      .join("");

    const dynSectionsHtml = IC.dynamicGroups
      .map((grp) => {
        const rows = grp.items
          .map(([code, zh, en]) => {
            const tag = `<I${code}>`;
            const hex = `0x${code.toString(16).toUpperCase()}`;
            const hay = `${tag} ${code} ${hex} ${zh} ${en} ${grp.zh} ${grp.en} dynamic action 动态 动作`.toLowerCase();
            return `<tr data-icon-item data-icon-cat="dyn" data-search="${escAttr(hay)}">
              <td class="mono nowrap"><button type="button" class="icon-copy-chip" data-copy="${escAttr(tag)}" title="${escAttr(t("点击复制 " + tag, "Click to copy " + tag))}">&lt;I${code}&gt;</button></td>
              <td class="mono nowrap"><code>${hex}</code></td>
              <td>${esc(isEn ? en : zh)}</td>
              <td class="muted">${esc(isEn ? zh : en)}</td>
            </tr>`;
          })
          .join("");
        return `<div class="icon-group-block" data-icon-section="dyn">
          <h3>${esc(isEn ? grp.en : grp.zh)} <span class="muted">(${grp.items.length})</span></h3>
          ${tableWrap(`<table class="tbl">
            <thead><tr>
              <th>${t("标签（点击复制）", "Tag (click to copy)")}</th>
              <th>${t("十六进制", "Hex")}</th>
              <th>${t("对应功能动作", "Bound Action")}</th>
              <th>${t("对照名", "Alt Label")}</th>
            </tr></thead>
            <tbody>${rows}</tbody>
          </table>`)}
        </div>`;
      })
      .join("");

    return `<h1>${t("行内图标对照表（&lt;I编号&gt;）", "Inline Text Icons (&lt;Iid&gt;)")}</h1>
      <p class="doc-lead">${t(
        `提取自游戏本体贴图图集，共收录 ${totalVisual} 枚可直接预览的原图图标（道具/属性/状态/地图 ${uiCount} 枚、手柄按键 ${padCount} 枚、键鼠按键 ${kbCount} 枚）及 ${dynCount} 个动态按键动作编号。在 <code>sora.mes.talk</code> / <code>message</code> 字符串中写入 <code>&lt;I编号&gt;</code> 即可嵌入行内图标；点击任意图标卡片即可直接复制标签。`,
        `Extracted directly from the game's icon atlases: ${totalVisual} visual sprite icons (${uiCount} UI/item/element/status/map, ${padCount} gamepad buttons, ${kbCount} keyboard & mouse keys) plus ${dynCount} dynamic action IDs. Insert <code>&lt;Iid&gt;</code> inside <code>sora.mes.talk</code> / <code>message</code> text; click any card to copy its tag.`
      )}</p>
      ${codeBlock(
        `-- ${t("在对话中混用属性、道具、任务标记与动态按键图标", "Combine element, quest marker, and dynamic action icons in dialogue")}\nsora.mes.talk(\n    sora.chara.ESTELLE,\n    "${t("<I44>火属性魔法可造成<I317>炎伤！按 <I1531> 打开魔法列表，或跟随 <I426> 主线标记前进。", "<I44>Fire Arts can inflict <I317>Burn! Press <I1531> for Arts or follow the <I426> main marker.")}"\n)`,
        "Lua"
      )}
      <div class="icon-toolbar">
        <div class="icon-tabs" role="tablist">
          <button type="button" class="icon-tab-btn active" data-icon-tab="all">${t(`全部 (${totalVisual + dynCount})`, `All (${totalVisual + dynCount})`)}</button>
          <button type="button" class="icon-tab-btn" data-icon-tab="ui">${t(`道具与 UI (${uiCount})`, `UI & Items (${uiCount})`)}</button>
          <button type="button" class="icon-tab-btn" data-icon-tab="pad">${t(`手柄按键 (${padCount})`, `Gamepad (${padCount})`)}</button>
          <button type="button" class="icon-tab-btn" data-icon-tab="kb">${t(`键鼠按键 (${kbCount})`, `KB / Mouse (${kbCount})`)}</button>
          <button type="button" class="icon-tab-btn" data-icon-tab="dyn">${t(`动态动作 (${dynCount})`, `Dynamic (${dynCount})`)}</button>
        </div>
      </div>
      <div class="page-filter-bar">
        <input type="search" data-icon-filter placeholder="${escAttr(t("搜索编号（如 44 / 1001 / 1531）或关键词（火、毒、SHOP、Shift、鼠标、确认…）", "Search ID (e.g. 44, 1001, 1531) or keyword (fire, poison, shop, shift, mouse…)"))}" />
        <span class="page-filter-count" data-icon-count>${totalVisual + dynCount} / ${totalVisual + dynCount}</span>
      </div>

      <section class="icon-cat-section" data-icon-cat-section="ui">
        <h2>${t("1. 道具、属性、状态与地图图标（&lt;I1&gt;–&lt;I440&gt;）", "1. Items, Elements, Status & Map Icons (&lt;I1&gt;–&lt;I440&gt;)")}</h2>
        ${uiSectionsHtml}
      </section>

      <section class="icon-cat-section" data-icon-cat-section="pad">
        <h2 data-anchor="pad-icons">${t("2. 手柄按键图标（&lt;I1000&gt;–&lt;I1054&gt;）", "2. Gamepad Button Icons (&lt;I1000&gt;–&lt;I1054&gt;)")}</h2>
        <p>${t(
          "脚本只需写同一个 <code>&lt;I1000&gt;</code>–<code>&lt;I1054&gt;</code> 编号，游戏运行时会自动按玩家当前手柄型号切换外观；当玩家使用键鼠时，也会自动映射为对应的键盘按键图标。可在下方切换预览 5 种手柄图样：",
          "Scripts use a single <code>&lt;I1000&gt;</code>–<code>&lt;I1054&gt;</code> code; the game automatically swaps the glyph to match the player's controller (or remaps to the bound keyboard key on KB/M). Preview all 5 controller styles below:"
        )}</p>
        <div class="icon-pad-bar">
          <span class="icon-pad-label">${t("预览手柄外观：", "Preview controller style:")}</span>
          <div class="icon-pad-switcher">${padStyleBtns}</div>
        </div>
        <div class="icon-group-block" data-icon-section="pad">
          <div class="icon-grid icon-grid-pad">${padCardsHtml}</div>
        </div>
      </section>

      <section class="icon-cat-section" data-icon-cat-section="kb">
        <h2>${t("3. 键盘与鼠标图标（&lt;I1100&gt;–&lt;I1359&gt;）", "3. Keyboard & Mouse Icons (&lt;I1100&gt;–&lt;I1359&gt;)")}</h2>
        ${kbSectionsHtml}
      </section>

      <section class="icon-cat-section" data-icon-cat-section="dyn">
        <h2>${t("4. 动态按键动作图标（&lt;I900&gt;–&lt;I919&gt; / &lt;I1500&gt;–&lt;I1605&gt;）", "4. Dynamic Action Prompt Icons (&lt;I900&gt;–&lt;I919&gt; / &lt;I1500&gt;–&lt;I1605&gt;)")}</h2>
        <p>${t(
          "教学与操作提示优先使用本组编号：它们不绑定死某个按键，而是按玩家当前的输入设备与自定义键位动态渲染出对应的手柄或键鼠图标。",
          "Prefer these IDs in tutorials and control hints: instead of hardcoding a physical key, they resolve dynamically to whatever gamepad or keyboard binding the player has configured."
        )}</p>
        ${dynSectionsHtml}
      </section>`;
  }

  function showCopyToast(text) {
    let toast = document.getElementById("icon-copy-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "icon-copy-toast";
      toast.className = "icon-toast";
      document.body.appendChild(toast);
    }
    toast.textContent = isEn ? `Copied ${text}` : `已复制 ${text}`;
    toast.hidden = false;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 1500);
  }

  function mountIconsPage(articleEl) {
    const IC = window.LUA_SDK_ICONS;
    if (!IC) return;

    const filterInput = articleEl.querySelector("[data-icon-filter]");
    const countEl = articleEl.querySelector("[data-icon-count]");
    const tabBtns = Array.from(articleEl.querySelectorAll("[data-icon-tab]"));
    const catSections = Array.from(articleEl.querySelectorAll("[data-icon-cat-section]"));
    const groupBlocks = Array.from(articleEl.querySelectorAll("[data-icon-section]"));
    const items = Array.from(articleEl.querySelectorAll("[data-icon-item]"));
    const padBtns = Array.from(articleEl.querySelectorAll("[data-pad-style]"));
    const padSprites = Array.from(articleEl.querySelectorAll("[data-pad-code]"));
    const total = items.length;
    let activeTab = "all";

    function applyFilter() {
      const tokens = (filterInput?.value || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      for (const item of items) {
        const cat = item.getAttribute("data-icon-cat");
        const hay = item.getAttribute("data-search") || "";
        const catOk = activeTab === "all" || cat === activeTab;
        const textOk = tokens.length === 0 || tokens.every((tk) => hay.includes(tk));
        const ok = catOk && textOk;
        item.hidden = !ok;
        if (ok) shown++;
      }
      for (const blk of groupBlocks) {
        const hasVisible = !!blk.querySelector("[data-icon-item]:not([hidden])");
        blk.hidden = !hasVisible;
      }
      for (const sec of catSections) {
        const cat = sec.getAttribute("data-icon-cat-section");
        const catOk = activeTab === "all" || cat === activeTab;
        const hasVisible = !!sec.querySelector("[data-icon-item]:not([hidden])");
        sec.hidden = !(catOk && hasVisible);
      }
      if (countEl) countEl.textContent = `${shown} / ${total}`;
    }

    filterInput?.addEventListener("input", applyFilter);
    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.getAttribute("data-icon-tab") || "all";
        tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
        applyFilter();
      });
    });

    padBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const styleId = btn.getAttribute("data-pad-style");
        const st = IC.padStyles.find((s) => s.id === styleId);
        if (!st) return;
        padBtns.forEach((b) => b.classList.toggle("active", b === btn));
        for (const sp of padSprites) {
          const code = Number(sp.getAttribute("data-pad-code"));
          const wideMode = Number(sp.getAttribute("data-pad-wide"));
          const cellIdx = (code - 1000) + st.offset;
          const col = cellIdx % IC.cols;
          const row = Math.floor(cellIdx / IC.cols);
          sp.style.backgroundPosition = `-${col * 36}px -${row * 36}px`;
          const isWide = wideMode === 1 || (wideMode === 2 && st.padType <= 1);
          sp.classList.toggle("icon-sprite-wide", isWide);
        }
      });
    });

    articleEl.addEventListener("click", (e) => {
      const target = e.target.closest("[data-copy]");
      if (!target) return;
      const text = target.getAttribute("data-copy");
      if (!text) return;
      navigator.clipboard?.writeText(text).catch(() => {});
      target.classList.add("copied");
      setTimeout(() => target.classList.remove("copied"), 900);
      showCopyToast(text);
    });
  }

  function renderBuiltinsPage() {
    const rows = D.builtins
      .map(
        (b) => `<tr>
          <td class="mono nowrap"><code>${esc(b.name)}</code></td>
          <td>${formatInline(isEn ? b.en : b.zh)}</td>
        </tr>`
      )
      .join("");

    return `<h1>${t("核心内置对象与函数", "Core Built-ins")}</h1>
      <p class="doc-lead">${t(
        "除 27 个命令组封装外，Lua 沙箱在全局 sora 表下直接提供以下底层桥接原语、引用对象、跨脚本调用与类型转换辅助。",
        "Beyond the 27 command group wrappers, the Lua sandbox exposes these core bridge primitives, reference objects, cross-script calls, and type helpers directly under the global sora table."
      )}</p>
      ${tableWrap(`<table class="tbl">
        <thead><tr>
          <th>${t("内置名称", "Built-in")}</th>
          <th>${t("说明", "Description")}</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>`)}
      <h2>${t("常用原语速览", "Quick Reference")}</h2>
      ${codeBlock(
        `-- 1. ${t("varout 引用对象", "varout reference objects")}\nlocal x, y, z = sora.ref(0.0), sora.ref(0.0), sora.ref(0.0)\nsora.chr.get_joint_pos(sora.chara.PLAYER, "head", x, y, z)\nprint("pos:", x.v, y.v, z.v)\n\n-- 2. ${t("直接调用原始命令号", "Direct raw command call by group/cmd ID")}\nsora.cmd(0, 1, 100)\n\n-- 3. ${t("跨脚本同步调用并接收返回值（兼容 #scp 与 Lua）", "Synchronous cross-script call with return value (Lua & #scp)")}\nlocal ok = sora.call("common", "CheckCommonFlag", 1)\n\n-- 4. ${t("Lua 5.4 原生整数与浮点字面量自动映射到 #scp Int / Float", "Lua 5.4 native int vs float subtypes map directly to #scp Int / Float")}\nlocal as_int = 1\nlocal as_float = 1.0\n\n-- 5. ${t("Lua 专属闭包并发任务（详见 开发指南 → 闭包与任务并发）", "Lua-exclusive closure tasks (see Guide → Closures & Tasks)")}\nlocal h = sora.task.spawn(sora.chara.ESTELLE, 1, function()\n    sora.chr.turn_to(sora.chara.ESTELLE, 90.0, 0.4)\nend)\nh:wait()`,
        "Lua"
      )}
      <p>${t(
        `完整的 <code>sora.task.*</code> 并发、句柄与清理钩子说明见 <a href="#/guide/tasks">开发指南 → 闭包与任务并发（<code>sora.task.*</code>）</a>。`,
        `See full <code>sora.task.*</code> concurrency, handle, and cleanup semantics in <a href="#/guide/tasks">Guide → Closures & Tasks (<code>sora.task.*</code>)</a>.`
      )}</p>`;
  }

  const charaSearchItems = D.chara.map((c) => ({
    title: `sora.chara.${c[0]}`,
    category: `chara · ${c[1]}`,
    sub: (isEn ? c[3] : c[2]) || "",
    href: "#/enums/chara",
    haystack: `sora.chara.${c[0]} ${c[0]} ${c[1]} ${c[2] || ""} ${c[3] || ""}`.toLowerCase(),
    priority: 3,
  }));

  const iconSearchItems = (() => {
    const IC = window.LUA_SDK_ICONS;
    if (!IC) return [];
    const list = [];
    for (const grp of IC.uiGroups) {
      for (const [id, zh, en] of grp.items) {
        list.push({
          title: `<I${id}> ${isEn ? en : zh}`,
          category: t("行内图标", "Icon"),
          sub: isEn ? grp.en : grp.zh,
          href: "#/enums/icons",
          haystack: `<i${id}> i${id} ${id} ${zh} ${en} ${grp.zh} ${grp.en} icon 图标`.toLowerCase(),
          priority: 3,
        });
      }
    }
    for (const [code, , zh, en] of IC.padIcons) {
      list.push({
        title: `<I${code}> ${isEn ? en : zh}`,
        category: t("手柄图标", "Pad Icon"),
        sub: t("手柄按键（5 种样式自动切换）", "Gamepad button (auto-styled)"),
        href: "#/enums/icons",
        haystack: `<i${code}> i${code} ${code} ${zh} ${en} gamepad pad controller 手柄 按键`.toLowerCase(),
        priority: 3,
      });
    }
    for (const grp of IC.kbGroups) {
      for (const [code, zh, en] of grp.items) {
        list.push({
          title: `<I${code}> ${isEn ? en : zh}`,
          category: t("键鼠图标", "KB/Mouse Icon"),
          sub: isEn ? grp.en : grp.zh,
          href: "#/enums/icons",
          haystack: `<i${code}> i${code} ${code} ${zh} ${en} ${grp.zh} ${grp.en} keyboard mouse 键盘 鼠标`.toLowerCase(),
          priority: 3,
        });
      }
    }
    for (const grp of IC.dynamicGroups) {
      for (const [code, zh, en] of grp.items) {
        list.push({
          title: `<I${code}> ${isEn ? en : zh}`,
          category: t("动态按键", "Action Icon"),
          sub: isEn ? grp.en : grp.zh,
          href: "#/enums/icons",
          haystack: `<i${code}> i${code} ${code} ${zh} ${en} ${grp.zh} ${grp.en} action dynamic 动态 按键`.toLowerCase(),
          priority: 3,
        });
      }
    }
    return list;
  })();

  const builtinSearchItems = D.builtins.map((b) => ({
    title: b.name,
    category: t("核心内置", "Built-in"),
    sub: (isEn ? b.en : b.zh) || "",
    href: "#/enums/builtins",
    haystack: `${b.name} ${b.zh || ""} ${b.en || ""}`.toLowerCase(),
    priority: 2,
  }));

  const groups = [
    {
      title: t("概览与常量表", "Overview & Constants"),
      pages: [
        {
          id: "index",
          title: t("枚举总览", "All Enums"),
          summary: t(`全部 ${D.stats.enums} 组引擎枚举与位掩码索引`, `Index of all ${D.stats.enums} engine enums and bitmasks`),
          keywords: "enums constants bitmask flags index",
          badge: D.stats.enums,
          render: renderEnumsIndex,
        },
        {
          id: "chara",
          title: "sora.chara",
          summary: t(`${D.chara.length} 个角色与特殊哨兵 ID 常量`, `${D.chara.length} actor and sentinel ID constants`),
          keywords: "chara actor owner player leader party estelle joshua",
          badge: D.chara.length,
          searchItems: charaSearchItems,
          render: renderCharaPage,
          mount: mountTableFilter,
        },
        {
          id: "id-tables",
          title: "sora.id.*",
          summary: t("item / skill / quest / chara / bgm 运行时只读查表", "Runtime read-only ID tables (item/skill/quest/chara/bgm)"),
          keywords: "sora.id item skill quest chara bgm lookup table readonly proxy",
          badge: 5,
          render: renderIdTablesPage,
        },
        {
          id: "icons",
          title: t("行内图标 <I编号>", "Inline Icons <Iid>"),
          summary: t("游戏原图对照图鉴：道具/属性/状态/地图、5 种手柄样式、键鼠与动态按键", "Visual game icon gallery: UI/elements/status/map, 5 controller styles, KB/mouse & dynamic actions"),
          keywords: "icon icons <I> 图标 行内图标 属性 道具 状态 地图 手柄 按键 键盘 鼠标 xbox ps5 ps4 switch steam deck",
          badge: iconSearchItems.length,
          searchItems: iconSearchItems,
          render: renderIconsPage,
          mount: mountIconsPage,
        },
        {
          id: "builtins",
          title: t("核心内置 API", "Core Built-ins"),
          summary: t("sora.cmd / ref / call / goto_script / task.* 与算术位运算辅助", "sora.cmd / ref / call / goto_script / task.* and runtime math/bit helpers"),
          keywords: "builtins cmd ref field_ref call goto_script task spawn all on_end run_as async event is_true b2i div mod land lor lnot band bor bnot",
          badge: D.builtins.length,
          searchItems: builtinSearchItems,
          render: renderBuiltinsPage,
        },
      ],
    },
  ];

  for (const tab of D.enumTabs) {
    const list = Object.values(D.enums)
      .filter((e) => e.tab === tab.id)
      .sort((a, b) => a.name.localeCompare(b.name));
    groups.push({
      title: isEn ? tab.en : tab.zh,
      pages: list.map((spec) => {
        const memberNames = spec.values.map((v) => v[0]).join(" ");
        const memberSearchItems = spec.values.map((v) => ({
          title: `sora.${spec.name}.${v[0]}`,
          category: `Enum · ${formatMemberVal(v[1], spec.flags)}`,
          sub: (isEn ? v[3] : v[2]) || (isEn ? spec.en : spec.zh) || "",
          href: enumHref(spec.name),
          haystack: `sora.${spec.name}.${v[0]} ${spec.name} ${v[0]} ${v[1]} ${v[2] || ""} ${v[3] || ""}`.toLowerCase(),
          priority: 3,
        }));
        return {
          id: spec.name,
          title: `sora.${spec.name}`,
          summary: isEn ? spec.en : spec.zh,
          keywords: `${spec.name} ${spec.zh} ${spec.en} ${memberNames}`,
          badge: spec.values.length,
          searchItems: memberSearchItems,
          render: () => renderEnumDetail(spec.name),
          mount: mountTableFilter,
        };
      }),
    });
  }

  return {
    id: "enums",
    navLabel: t("枚举与常量", "Enums & Constants"),
    defaultPage: "index",
    groups,
  };
});
