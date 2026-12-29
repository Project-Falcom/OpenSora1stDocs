"use strict";

(() => {
  const UI = window.LuaSdkUi;

  function formatValueCell(val, isFlags) {
    if (isFlags && val > 0) {
      return `<code>0x${val.toString(16).toUpperCase()}</code> <span class="sdk-muted">(${val})</span>`;
    }
    if (val >= 16) {
      return `<code>${val}</code> <span class="sdk-muted">(0x${val.toString(16).toUpperCase()})</span>`;
    }
    return `<code>${val}</code>`;
  }

  function renderEnumDetail(ename, lang) {
    const data = window.LUA_SDK_DATA;
    const isEn = lang === "en";
    const spec = data.enums[ename];
    const doc = isEn ? spec.en : spec.zh;
    const kindLabel = spec.flags
      ? isEn
        ? "Bitmask (combinable with |)"
        : "位掩码（支持按位或 | 组合）"
      : isEn
        ? "Closed Enum (single value)"
        : "封闭枚举（单值）";

    const rows = spec.values
      .map(([mname, mval, mzh, men]) => {
        const mdoc = isEn ? men : mzh;
        const kw = `sora.${ename}.${mname} ${mname} ${mval} 0x${mval.toString(16)} ${mzh} ${men}`;
        return `<tr data-search="${UI.escAttr(kw)}">
          <td class="mono nowrap"><b>sora.${UI.esc(ename)}.${UI.esc(mname)}</b></td>
          <td class="mono nowrap">${formatValueCell(mval, spec.flags)}</td>
          <td>${UI.formatInlineDoc(mdoc)}</td>
        </tr>`;
      })
      .join("");

    // Sample usage snippet
    let snippet = "";
    if (spec.values.length > 0) {
      const first = `sora.${ename}.${spec.values[0][0]}`;
      if (spec.flags && spec.values.length >= 2) {
        const second = `sora.${ename}.${spec.values[1][0]}`;
        snippet = `local flags = ${first} | ${second}`;
      } else {
        snippet = `local val = ${first}`;
      }
      if (spec.used.length > 0) {
        const [, , firstFn, firstParam] = spec.used[0];
        snippet = `-- ${isEn ? "Used by" : "示例"}: ${firstFn} (${firstParam})\n${snippet}`;
      }
    }

    let usedHtml = "";
    if (spec.used.length > 0) {
      const items = spec.used
        .map(([tab, gname, fullName, pname]) => {
          const method = fullName.split(".").pop();
          return `<li><a href="#/lua-api/${tab}/${gname}/${method}"><code>${UI.esc(fullName)}</code></a> <span class="sdk-muted">(${isEn ? "param" : "参数"}: <code>${UI.esc(pname)}</code>)</span></li>`;
        })
        .join("");
      usedHtml = `<h3>${isEn ? `Used By (${spec.used.length} API slots)` : `使用此枚举的命令（${spec.used.length} 处）`}</h3><ul class="sdk-used-list">${items}</ul>`;
    }

    return `
      <div class="caption">
        <p><code>sora.${UI.esc(ename)}</code> — <em>${kindLabel}</em>，${isEn ? `<em>${spec.values.length}</em> members.` : `共 <em>${spec.values.length}</em> 个成员。`}</p>
        <p>${UI.formatInlineDoc(doc)}</p>
      </div>
      <div class="text">
        <h3>${isEn ? "Members" : "枚举成员"}</h3>
        <table class="tbl" data-filterable="true">
          <tr>
            <th>${isEn ? "Symbol" : "常量名"}</th>
            <th>${isEn ? "Value" : "数值"}</th>
            <th>${isEn ? "Description" : "说明"}</th>
          </tr>
          ${rows}
        </table>
        ${snippet ? `<h3>${isEn ? "Usage Example" : "用法示例"}</h3>${UI.codeBlock(snippet, "Lua", true)}` : ""}
        ${usedHtml}
      </div>`;
  }

  function renderEnumIndex(lang) {
    const data = window.LUA_SDK_DATA;
    const isEn = lang === "en";
    const rows = Object.values(data.enums)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((spec) => {
        const doc = isEn ? spec.en : spec.zh;
        const badge = spec.flags
          ? `<span class="sdk-badge sdk-badge-var">bitmask</span>`
          : `<span class="sdk-badge sdk-badge-ro">enum</span>`;
        const kw = `sora.${spec.name} ${spec.name} ${spec.flags ? "bitmask flags" : "enum"} ${spec.zh} ${spec.en} ${spec.values.map((v) => v[0]).join(" ")}`;
        return `<tr data-search="${UI.escAttr(kw)}">
          <td class="mono nowrap"><a href="${UI.enumHref(spec.name)}"><b>sora.${UI.esc(spec.name)}</b></a></td>
          <td class="nowrap">${badge}</td>
          <td class="num mono">${spec.values.length}</td>
          <td class="num mono">${spec.used.length}</td>
          <td>${UI.formatInlineDoc(doc)}</td>
        </tr>`;
      })
      .join("");

    return `
      <div class="caption">
        <p>${
          isEn
            ? `All <em>${data.stats.enums}</em> verified engine enums and bitmasks exposed on the read-only <code>sora.*</code> table, plus <em>${data.stats.chara}</em> <code>sora.chara.*</code> constants and <em>5</em> <code>sora.id.*</code> localized lookup tables.`
            : `全部 <em>${data.stats.enums}</em> 组经 C++ 引擎源码与美术资源双重验证的枚举与位掩码常量，另含 <em>${data.stats.chara}</em> 个 <code>sora.chara.*</code> 角色目标常量与 <em>5</em> 张 <code>sora.id.*</code> 本地化查表。`
        }</p>
        <p>${
          isEn
            ? `Every enum table is frozen as a read-only proxy at runtime (mutating fields raises a Lua error).`
            : `所有枚举表在运行时均以只读代理（<code>ReadOnlyProxy</code>）冻结，脚本中不可篡改。`
        }</p>
      </div>
      <div class="text">
        <h3>${isEn ? "All 84 Engine Enums & Bitmasks" : "全部 84 组引擎枚举与标志位"}</h3>
        <table class="tbl" data-filterable="true">
          <tr>
            <th>${isEn ? "Enum Table" : "枚举表"}</th>
            <th>${isEn ? "Kind" : "类型"}</th>
            <th class="num">${isEn ? "Members" : "成员数"}</th>
            <th class="num">${isEn ? "APIs" : "关联 API"}</th>
            <th>${isEn ? "Description" : "用途说明"}</th>
          </tr>
          ${rows}
        </table>
      </div>`;
  }

  function renderCharaPage(lang) {
    const data = window.LUA_SDK_DATA;
    const isEn = lang === "en";
    const rows = data.chara
      .map(([name, val, zhDoc, enDoc]) => {
        const doc = isEn ? enDoc : zhDoc;
        const kw = `sora.chara.${name} ${name} ${val} 0x${val.toString(16)} ${zhDoc} ${enDoc}`;
        return `<tr data-search="${UI.escAttr(kw)}">
          <td class="mono nowrap"><b>sora.chara.${UI.esc(name)}</b></td>
          <td class="mono nowrap"><code>${val}</code> <span class="sdk-muted">(0x${val.toString(16).toUpperCase()})</span></td>
          <td>${UI.formatInlineDoc(doc)}</td>
        </tr>`;
      })
      .join("");

    return `
      <div class="caption">
        <p>${
          isEn
            ? `<code>sora.chara</code> defines <em>${data.chara.length}</em> special engine character IDs, battle target transforms, party/enemy slots, and script-owned actor slots.`
            : `<code>sora.chara</code> 定义了 <em>${data.chara.length}</em> 个引擎内置特殊角色编号、战斗目标变换槽、我方/敌方槽位及脚本角色槽位。`
        }</p>
        <p>${
          isEn
            ? `For named story characters (Estelle, Joshua, NPCs, etc.), use <a href="#/lua-enums/overview/id-tables"><code>sora.id.chara["name"]</code></a> instead of raw numeric IDs.`
            : `具名剧情角色（艾丝蒂尔、约书亚及各 NPC）请优先使用 <a href="#/lua-enums/overview/id-tables"><code>sora.id.chara["角色名"]</code></a> 查表。`
        }</p>
      </div>
      <div class="text">
        <table class="tbl" data-filterable="true">
          <tr>
            <th>${isEn ? "Constant" : "常量"}</th>
            <th>${isEn ? "Value" : "数值"}</th>
            <th>${isEn ? "Description" : "说明"}</th>
          </tr>
          ${rows}
        </table>
      </div>`;
  }

  function renderIdTablesPage(lang) {
    const isEn = lang === "en";
    const tables = [
      ["sora.id.item", "t_item.tbl", "runtime/id/item.lua", isEn ? 'sora.id.item["Tear Balm"] / sora.id.item["回复药"]' : 'sora.id.item["回复药"] / sora.id.item["Tear Balm"]', isEn ? "Items, consumables, equipment, quartz, key items" : "道具、回复品、装备、结晶回路与重要物品"],
      ["sora.id.skill", "t_skill.tbl", "runtime/id/skill.lua", isEn ? 'sora.id.skill["Hurricane"] / sora.id.skill["旋风轮"]' : 'sora.id.skill["旋风轮"] / sora.id.skill["Hurricane"]', isEn ? "Crafts, S-Crafts, Arts, enemy skills" : "战技、S 战技、导力魔法与魔兽技能"],
      ["sora.id.quest", "t_quest.tbl", "runtime/id/quest.lua", isEn ? 'sora.id.quest["Perzel Farm Monster"]' : 'sora.id.quest["通缉魔兽"]', isEn ? "Bracer guild quests and main story quests" : "游击士协会委托与主线任务"],
      ["sora.id.chara", "t_name.tbl", "runtime/id/chara.lua", isEn ? 'sora.id.chara["Estelle"] / sora.id.chara["艾丝蒂尔"]' : 'sora.id.chara["艾丝蒂尔"] / sora.id.chara["Estelle"]', isEn ? "Named party members and NPCs (excludes special sora.chara.* IDs)" : "具名队员与 NPC 角色 ID（不含 sora.chara.* 特殊保留值）"],
      ["sora.id.bgm", "t_bgm.tbl", "runtime/id/bgm.lua", isEn ? 'sora.id.bgm["ed6001"]' : 'sora.id.bgm["ed6001"]', isEn ? "BGM track IDs by asset/track name" : "BGM 曲目编号"],
    ];
    const rows = tables
      .map(
        ([tbl, src, file, ex, desc]) =>
          `<tr><td class="mono nowrap"><b>${tbl}</b></td><td class="mono nowrap">${src}</td><td class="mono nowrap">${file}</td><td class="mono">${UI.esc(ex)}</td><td>${desc}</td></tr>`,
      )
      .join("");

    const sample = isEn
      ? `-- Multi-locale keys are merged into the same read-only table!\n-- Always nil-check or use a fallback if a name could be absent.\nlocal tearBalm = sora.id.item["Tear Balm"] or sora.id.item["回复药"]\nif tearBalm then\n    sora.item.add(tearBalm, 3)\nend\n\nlocal estelle = sora.id.chara["艾丝蒂尔"]\nsora.chr.show_emotion(sora.chr_emotion.KIRA, estelle, 0, 0, 0, 1.0, 0)`
      : `-- 简体中文、繁体中文、日文、韩文、英文等所有本地化名称均合并在同一张只读表中！\n-- 任意键名都可直接映射为对应的游戏内部数字 ID。\nlocal heal = sora.id.item["回复药"]\nif heal then\n    sora.item.add(heal, 3)\nend\n\nlocal estelle = sora.id.chara["艾丝蒂尔"]\nsora.chr.show_emotion(sora.chr_emotion.KIRA, estelle, 0, 0, 0, 1.0, 0)`;

    return `
      <div class="caption">
        <p>${
          isEn
            ? `<code>sora.id.*</code> provides read-only name-to-ID lookup tables loaded at VM creation from <code>sora_ext/runtime/id/*.lua</code>.`
            : `<code>sora.id.*</code> 是在 Lua VM 初始化时从 <code>sora_ext/runtime/id/*.lua</code> 加载的只读名称→ID 映射表，省去查阅与硬编码数据表魔数。`
        }</p>
      </div>
      <div class="text">
        <h3>${isEn ? "Available Lookup Tables" : "内置查表清单"}</h3>
        <table class="tbl">
          <tr>
            <th>${isEn ? "Table" : "表名"}</th>
            <th>${isEn ? "Game Table" : "来源数据表"}</th>
            <th>${isEn ? "Runtime File" : "运行时文件"}</th>
            <th>${isEn ? "Example" : "写法示例"}</th>
            <th>${isEn ? "Scope" : "覆盖范围"}</th>
          </tr>
          ${rows}
        </table>
        <h3>${isEn ? "Security & Sandbox Rules" : "加载与安全隔离规则"}</h3>
        <ul>
          <li>${isEn ? "Each file is capped at <b>4 MB</b>, evaluated in an isolated empty environment under the standard instruction budget, and wrapped in a deep read-only proxy (max nesting depth <b>32</b>)." : "每个查表文件大小上限 <b>4 MB</b>，在完全隔离的空环境与指令预算下执行，并递归封装为只读代理（最大嵌套深度 <b>32</b>，防止循环表栈溢出）。"}</li>
          <li>${isEn ? "Any malformed or missing <code>id/*.lua</code> file degrades gracefully to an empty read-only table without breaking other tables or VM initialization." : "单个查表文件缺失或出错会被安全隔离并回退为空只读表，不影响其他查表与游戏启动。"}</li>
          <li>${isEn ? "Generate or refresh all 5 tables + LuaLS <code>tables.meta.lua</code> from your local game PACs with <code>python3 -m scp2lua gen-tables --game sora1st --game-dir &lt;GAME_DIR&gt;</code>." : "可通过 <code>python3 -m scp2lua gen-tables --game sora1st --game-dir &lt;游戏目录&gt;</code> 从本地游戏 PAC 一键重新生成 5 张查表与 LuaLS <code>tables.meta.lua</code>。"}</li>
        </ul>
        <h3>${isEn ? "Usage Example" : "使用示例"}</h3>
        ${UI.codeBlock(sample, "Lua", true)}
      </div>`;
  }

  function renderBuiltinsPage(lang) {
    const data = window.LUA_SDK_DATA;
    const isEn = lang === "en";
    const rows = data.builtins
      .map((b) => {
        const doc = isEn ? b.en : b.zh;
        return `<tr data-search="${UI.escAttr(`${b.name} ${b.zh} ${b.en}`)}">
          <td class="mono nowrap"><b>${UI.esc(b.name)}</b></td>
          <td>${UI.formatInlineDoc(doc)}</td>
        </tr>`;
      })
      .join("");

    return `
      <div class="caption">
        <p>${
          isEn
            ? `Low-level C bridge primitives and <code>#scp</code>-compatible integer/boolean helpers exposed directly on <code>sora</code>.`
            : `直接挂载在 <code>sora</code> 顶层的 C++ 引擎桥接原语与 <code>#scp</code> 语义兼容辅助函数。`
        }</p>
      </div>
      <div class="text">
        <table class="tbl" data-filterable="true">
          <tr>
            <th>${isEn ? "Function" : "函数"}</th>
            <th>${isEn ? "Description" : "功能说明"}</th>
          </tr>
          ${rows}
        </table>
      </div>`;
  }

  Manual.registerFactory((lang) => {
    const data = window.LUA_SDK_DATA;
    const isEn = lang === "en";

    const overviewChapter = {
      id: "overview",
      label: "OVERVIEW",
      tab: isEn ? "Overview & Core" : "总览与常量",
      topics: [
        {
          id: "index",
          title: isEn ? `All ${data.stats.enums} Enums Index` : `全部 ${data.stats.enums} 组枚举总览`,
          keywords: "enums bitmask flags index " + Object.keys(data.enums).join(" "),
          html: renderEnumIndex(lang),
        },
        {
          id: "chara",
          title: isEn ? `sora.chara (${data.stats.chara})` : `sora.chara 角色常量 (${data.stats.chara})`,
          keywords: "sora.chara OWNER PLAYER NONE ALL " + data.chara.map((c) => `${c[0]} ${c[1]} ${c[2]} ${c[3]}`).join(" "),
          html: renderCharaPage(lang),
        },
        {
          id: "id-tables",
          title: isEn ? "sora.id.* Lookup Tables" : "sora.id.* 数据查表",
          keywords: "sora.id item skill quest chara bgm lookup tables.meta.lua",
          html: renderIdTablesPage(lang),
          mount: (body) => UI.bindCopyButtons(body, lang),
        },
        {
          id: "builtins",
          title: isEn ? "Core sora.* Builtins" : "核心桥接原语 sora.*",
          keywords: "sora.cmd sora.call sora.goto_script sora.ref sora.field_ref " + data.builtins.map((b) => b.name).join(" "),
          html: renderBuiltinsPage(lang),
        },
      ],
    };

    const groupedChapters = data.enumTabs.map((tab) => {
      const enames = Object.keys(data.enums)
        .filter((k) => data.enums[k].tab === tab.id)
        .sort();
      const topics = enames.map((ename) => {
        const spec = data.enums[ename];
        const kw = [
          `sora.${ename}`,
          ename,
          spec.zh,
          spec.en,
          ...spec.values.map((v) => `${v[0]} ${v[1]} ${v[2]} ${v[3]}`),
        ].join(" ");
        return {
          id: ename,
          title: `sora.${ename}`,
          keywords: kw,
          html: renderEnumDetail(ename, lang),
          mount: (body) => UI.bindCopyButtons(body, lang),
        };
      });
      return {
        id: tab.id,
        label: tab.label,
        tab: isEn ? tab.en : tab.zh,
        topics,
      };
    });

    return {
      id: "lua-enums",
      group: isEn ? "LUA SCRIPT SDK" : "LUA 脚本 SDK",
      title: isEn ? "Lua Enums & Constants" : "Lua 引擎枚举与常量",
      summary: isEn
        ? `All ${data.stats.enums} verified enums/bitmasks, ${data.stats.chara} sora.chara constants, sora.id.* tables, and reverse API cross-references.`
        : `完整收录 ${data.stats.enums} 组引擎枚举与位掩码、${data.stats.chara} 个 sora.chara 常量、sora.id.* 查表与反向 API 引用索引。`,
      chapters: [overviewChapter, ...groupedChapters],
    };
  });
})();
