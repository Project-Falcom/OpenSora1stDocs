"use strict";

// Backward-compatible redirects for deprecated/split guide URLs
SdkDocs.registerRouteAliases({
  "guide/globals-types": "guide/globals",
  "guide/events-dialogue": "guide/events",
  "guide/portrait-fade": "guide/portrait",
  "guide/chara-camera": "guide/chara-move",
  "guide/map-world": "guide/map-objects",
  "guide/audio-voice": "guide/sound",
  "guide/party-items": "guide/party",
  "guide/items-quests": "guide/items",
  "guide/quests-flags": "guide/quests",
  "guide/shop-save": "guide/shop",
});

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const D = window.LUA_SDK_DATA;
  const { codeBlock, callout, tableWrap } = SdkDocs;

  return {
    title: t("快速上手", "Getting Started"),
    pages: [
      {
        id: "overview",
        title: t("SDK 概览", "SDK Overview"),
        summary: t("OpenSora1st Lua 5.4.7 引擎定位、核心能力与最小示例", "Engine overview, capabilities, and minimal runnable script"),
        keywords: "overview architecture lua 5.4 sandbox scp mod",
        render: () => `
          <h1>${t("SDK 概览", "SDK Overview")}</h1>
          <p class="doc-lead">${t(
            `OpenSora1st 内置一套完整的 Lua 5.4.7 沙箱脚本引擎，可与原版 <code>#scp</code> 字节码脚本无缝共存、双向互调，并配套 ${D.stats.commands} 条强类型 API、${D.stats.enums} 组引擎枚举、5 张 <code>sora.id.*</code> 查表、VS Code LuaLS 智能补全与实时热重载。`,
            `OpenSora1st embeds a sandboxed Lua 5.4.7 scripting engine that coexists seamlessly with vanilla <code>#scp</code> bytecode scripts, backed by ${D.stats.commands} typed APIs, ${D.stats.enums} engine enums, 5 <code>sora.id.*</code> lookup tables, VS Code LuaLS completion, and live hot-reload.`
          )}</p>
          <h2>${t("核心特性一览", "Key Capabilities")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("模块", "Component")}</th><th>${t("能力说明", "Capability")}</th></tr></thead>
            <tbody>
              <tr><td><strong>${t("运行时引擎", "Runtime")}</strong></td><td>${t("每个脚本线程使用独立 Lua 协程，按帧与引擎状态机协作调度；原生支持帧等待与异步加载。", "Each script thread runs in its own Lua coroutine cooperatively scheduled with engine state machines.")}</td></tr>
              <tr><td><strong>${t("原生兼容 #scp", "Native #scp Interop")}</strong></td><td>${t("Mod 只需要覆写想改的单个 <code>.lua</code> 文件，其余未覆写脚本继续运行原版 <code>.dat</code>，两者之间 <code>sora.call</code>、<code>sora.goto_script</code> 与 <code>globals</code> 100% 互通。", "Override only the scripts you want in <code>.lua</code>; untouched scripts stay on vanilla <code>.dat</code> with full call and global interop.")}</td></tr>
              <tr><td><strong>${t("完整强类型 SDK", "Typed SDK")}</strong></td><td>${t(`内置 <a href="#/api/overview">${D.stats.groups} 个命令组 / ${D.stats.commands} 条 API</a>、<a href="#/enums/index">${D.stats.enums} 组引擎枚举</a>、<a href="#/enums/chara">${D.stats.chara} 个 <code>sora.chara</code> 常量</a> 与 <a href="#/enums/id-tables">5 张 <code>sora.id.*</code> 查表</a>。`, `Includes <a href="#/api/overview">${D.stats.groups} command groups / ${D.stats.commands} APIs</a>, <a href="#/enums/index">${D.stats.enums} engine enums</a>, <a href="#/enums/chara">${D.stats.chara} <code>sora.chara</code> constants</a>, and <a href="#/enums/id-tables">5 <code>sora.id.*</code> lookup tables</a>.`)}</td></tr>
              <tr><td><strong>${t("实时热重载", "Live Hot-Reload")}</strong></td><td>${t("游戏运行中保存 <code>.lua</code> 文件后 0.25 秒内自动重新编译并生效，无需重启游戏。", "Save any <code>.lua</code> file while playing and changes recompile within 0.25s without restarting.")}</td></tr>
              <tr><td><strong>${t("安全沙箱", "Hardened Sandbox")}</strong></td><td>${t("禁用文件系统/系统命令/字节码加载，强制指令预算（100 万条/次）与内存上限（单 VM 16 MB / 全局 64 MB）。", "No filesystem/OS/bytecode access; enforces per-resume instruction budgets (1,000,000) and memory caps (16 MB/VM, 64 MB total).")}</td></tr>
            </tbody>
          </table>`)}
          <h2>${t("最小可运行示例", "Minimal Runnable Script")}</h2>
          ${codeBlock(`-- ${t("放在 sora_ext/mods/my_mod/script_sc/scena/mp0000.lua 中", "Place in sora_ext/mods/my_mod/script_sc/scena/mp0000.lua")}
function MyCustomTalk()
    sora.event.begin(sora.event_mode.TALK)
    sora.mes.talk(
        sora.chara.OWNER,
        "${t("欢迎体验 OpenSora1st Lua SDK！", "Welcome to the OpenSora1st Lua SDK!")}",
        sora.mes_code.NEWLINE,
        "${t("按任意键继续。", "Press any button to continue.")}"
    )
    sora.mes.wait_prompt()
    sora.mes.close_wait()
    sora.event.end_(sora.event_mode.TALK)
end`, "Lua")}
        `,
      },
      {
        id: "setup",
        title: t("目录与 Mod 配置", "Directory & Mod Config"),
        summary: t("sora_ext/ 目录结构、config.json 三项开关与 mods.json 优先级", "sora_ext/ layout, config.json switches, and mods.json priority"),
        keywords: "setup sora_ext config.json mods.json lua_script_enabled lua_hot_reload lua_hot_reload_restart_ani",
        render: () => `
          <h1>${t("目录与 Mod 配置", "Directory & Mod Config")}</h1>
          <p class="doc-lead">${t(
            "所有 Lua Mod、运行时 ID 表与 IDE 类型声明均位于游戏根目录的 <code>sora_ext/</code> 下，不会覆盖原版游戏文件。",
            "All Lua mods, runtime ID tables, and IDE annotations live under <code>sora_ext/</code> in the game directory, leaving vanilla archives untouched."
          )}</p>
          <h2>${t("标准目录结构", "Standard Directory Layout")}</h2>
          ${codeBlock(`<GameDir>/
├── sora_1str.exe
├── logs/
│   └── sora_1str_YYYYMMDD_HHMMSS.log   # ${t("Lua 编译/运行/热重载日志", "Lua compile/runtime/hot-reload logs")}
└── sora_ext/
    ├── config.json                     # ${t("引擎运行期开关", "Runtime engine switches")}
    ├── runtime/
    │   ├── id/                         # item.lua / skill.lua / quest.lua / chara.lua / bgm.lua
    │   └── meta/
    │       ├── zh-CN/sora.meta.lua     # ${t("中文 LuaLS 类型声明", "Chinese LuaLS type defs")}
    │       └── en/sora.meta.lua        # ${t("英文 LuaLS 类型声明", "English LuaLS type defs")}
    └── mods/
        ├── mods.json                   # ${t("Mod 启用状态与加载优先级", "Enabled mods & priority")}
        ├── vanilla_lua/                # ${t("反编译的 789 个原版脚本参考", "789 decompiled vanilla scripts")}
        └── my_mod/
            ├── .luarc.json             # ${t("VS Code LuaLS 配置", "VS Code LuaLS config")}
            └── script_sc/              # ${t("语言目录（script_sc / script_en / script_ja ...）", "Language folder")}
                ├── scena/              # ${t("地图剧情、NPC 对话与公共 system.lua", "Map scenarios, NPC talks & system.lua")}
                ├── ani/                # ${t("角色/战技/魔法动作演出脚本（含 btlcom/btlmagic）", "Actor, craft & magic ANI scripts")}
                ├── ai/                 # ${t("魔兽与 Boss AI（SkillTable / Routine00 / SummonTable）", "Monster & boss AI scripts")}
                ├── battle/             # ${t("战斗流程与战中事件（btlsys / btl_ev_*）", "Battle system & battle-event scripts")}
                ├── obj/                # ${t("门、宝箱、机关等地图物件脚本", "Interactive map object scripts")}
                └── minigame/           # ${t("小游戏专用脚本", "Minigame scripts")}`, "Directory", false)}
          <h2><code>sora_ext/config.json</code></h2>
          ${codeBlock(`{
  "lua_script_enabled": true,
  "lua_hot_reload": true,
  "lua_hot_reload_restart_ani": true
}`, "JSON", false)}
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("配置键", "Key")}</th><th>${t("说明", "Description")}</th></tr></thead>
            <tbody>
              <tr><td class="mono nowrap"><code>lua_script_enabled</code></td><td>${t("启用 Lua Mod 解析；关闭时全部回退至原版 <code>.dat</code>。", "Enables Lua mod resolution; when false, all scripts run vanilla <code>.dat</code>.")}</td></tr>
              <tr><td class="mono nowrap"><code>lua_hot_reload</code></td><td>${t("启用 0.25 秒轮询热重载（默认关闭，开发期手动开启）。", "Enables 0.25s polling hot-reload (off by default; enable during mod development).")}</td></tr>
              <tr><td class="mono nowrap"><code>lua_hot_reload_restart_ani</code></td><td>${t("热重载 ANI 脚本时是否自动安全停止并重启相关动画线程。", "Controls whether ANI script reloads automatically stop and restart active actor threads.")}</td></tr>
            </tbody>
          </table>`)}
          <h2><code>sora_ext/mods/mods.json</code></h2>
          <p>${t(
            "列表靠前的 Mod 优先级更高；未在任何启用 Mod 中找到同名 <code>.lua</code> 时自动回退到原版 <code>.dat</code>。",
            "Earlier entries take higher priority. Scripts absent from enabled mods automatically fall back to vanilla <code>.dat</code>."
          )}</p>
          ${codeBlock(`{
  "mods": [
    { "id": "my_mod", "enabled": true },
    { "id": "vanilla_lua", "enabled": false }
  ]
}`, "JSON", false)}
          ${callout("warn", t("路径安全限制", "Path Security Rules"), t(
            "禁止 <code>..</code> 越权、符号链接逃逸与预编译字节码（<code>0x1B</code> 头）。支持 UTF-8 BOM 自动剥离；单文件上限 4 MB（<code>mods.json</code> 上限 1 MB）。",
            "Directory traversal (<code>..</code>), symlink escapes, and precompiled bytecode (<code>0x1B</code> header) are rejected. UTF-8 BOM is stripped automatically. Limits: 4 MB per <code>.lua</code>, 1 MB for <code>mods.json</code>."
          ))}
        `,
      },
      {
        id: "luals",
        title: t("VS Code LuaLS 补全", "VS Code LuaLS Setup"),
        summary: t("配置 sumneko.lua 获得全部 763 条 API 与 84 组枚举补全", "Configure sumneko.lua for 763 APIs and 84 enums"),
        keywords: "vscode luals luarc.json sumneko completion meta sora.meta.lua",
        render: () => `
          <h1>${t("VS Code LuaLS 补全", "VS Code LuaLS Setup")}</h1>
          <p class="doc-lead">${t(
            "安装 VS Code 官方 <code>Lua (sumneko.lua)</code> 扩展并在 Mod 目录放入 <code>.luarc.json</code>，即可获得全部 763 条命令、84 组枚举、参数默认值与中英双语悬停文档。",
            "Install the VS Code <code>Lua (sumneko.lua)</code> extension and add <code>.luarc.json</code> for autocomplete, type checking, and bilingual hover docs."
          )}</p>
          <h2>${t("推荐配置（.luarc.json）", "Recommended .luarc.json")}</h2>
          ${codeBlock(`{
  "$schema": "https://raw.githubusercontent.com/LuaLS/vscode-lua/master/setting/schema.json",
  "runtime.version": "Lua 5.4",
  "workspace.library": [
    "../../runtime/meta/zh-CN"
  ],
  "diagnostics.globals": ["sora", "globals"],
  "diagnostics.disable": ["lowercase-global", "unused-local"],
  "completion.maxSuggestCount": 5000,
  "hint.enable": true,
  "hint.paramName": "All"
}`, "JSON", false)}
          ${callout("tip", t("切换英文悬停提示与大表补全", "English Hover Docs & Large ID Tables"), t(
            "<ul><li>将 <code>workspace.library</code> 中的 <code>../../runtime/meta/zh-CN</code> 改为 <code>../../runtime/meta/en</code> 即可切换为完整英文声明。</li><li><code>completion.maxSuggestCount: 5000</code> 用于让 <code>sora.id.item</code> / <code>sora.id.skill</code> 等包含上千条中文键的查表完整弹出智能补全。</li></ul>",
            "<ul><li>Change <code>../../runtime/meta/zh-CN</code> to <code>../../runtime/meta/en</code> in <code>workspace.library</code> for English annotations.</li><li><code>completion.maxSuggestCount: 5000</code> ensures large lookup tables like <code>sora.id.item</code> and <code>sora.id.skill</code> show full autocomplete results.</li></ul>"
          ))}
        `,
      },
      {
        id: "hot-reload",
        title: t("实时热重载", "Live Hot-Reload"),
        summary: t("0.25 秒轮询、语法错误回滚、ANI 重启与异步窗口保护", "0.25s polling, error rollback, ANI restart, and async defer"),
        keywords: "hot reload watch compile rollback ani thread restart",
        render: () => `
          <h1>${t("实时热重载", "Live Hot-Reload")}</h1>
          <p class="doc-lead">${t(
            "在 <code>sora_ext/config.json</code> 中启用 <code>lua_hot_reload: true</code> 后，引擎每 <code>0.25</code> 秒检测已加载脚本与 <code>mods.json</code> 的时间戳变化并增量重编译。",
            "With <code>lua_hot_reload: true</code> in <code>sora_ext/config.json</code>, the engine polls loaded scripts and <code>mods.json</code> every <code>0.25s</code> and hot-recompiles changes."
          )}</p>
          <h2>${t("热重载执行语义", "Hot-Reload Behavior")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("场景", "Scenario")}</th><th>${t("引擎行为", "Engine Behavior")}</th></tr></thead>
            <tbody>
              <tr><td><strong>${t("编辑已加载的 .lua", "Editing a loaded .lua")}</strong></td><td>${t("重编译字节码并更新元数据；已存在的 <code>globals.*</code> 运行时数值自动保留，新增全局变量按初值追加。", "Recompiles bytecode; live <code>globals.*</code> values are preserved while new globals are appended.")}</td></tr>
              <tr><td><strong>${t("语法或编译错误", "Syntax / compile error")}</strong></td><td>${t("自动保留旧版本继续运行，错误写入 <code>logs/sora_1str_*.log</code>，不会导致游戏崩溃。", "Keeps the previous chunk active and logs the error to <code>logs/sora_1str_*.log</code> without crashing.")}</td></tr>
              <tr><td><strong>${t("正在执行的线程", "Running threads")}</strong></td><td>${t("普通剧情/系统线程在下次进入函数时使用新代码；开启 <code>lua_hot_reload_restart_ani</code> 时 ANI 线程会自动安全停止并按新脚本重启。", "Event/system threads use new code on next entry; with <code>lua_hot_reload_restart_ani</code>, ANI threads safely stop and restart.")}</td></tr>
              <tr><td><strong>${t("修改 mods.json", "Editing mods.json")}</strong></td><td>${t("重新扫描全部启用 Mod 优先级；若某脚本被卸载或禁用，引用它的线程会被安全终止。", "Re-indexes enabled mods; threads referencing removed Lua programs are terminated safely.")}</td></tr>
              <tr><td><strong>${t("异步加载窗口期", "Async-loading threads")}</strong></td><td>${t("若后台线程正在执行异步任务（<code>disabled_ == true</code>），重载延后至异步完成后自动重试。", "Defers reload while any referencing thread is busy asynchronously, retrying automatically once done.")}</td></tr>
            </tbody>
          </table>`)}
        `,
      },
    ],
  };
});
