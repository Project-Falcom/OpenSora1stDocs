"use strict";

(() => {
  const UI = window.LuaSdkUi;
  const C = UI.codeBlock;
  const N = UI.callout;

  function buildChapters(lang) {
    const en = lang === "en";
    const t = (zhText, enText) => (en ? enText : zhText);

    return [
      // ==================== CHAPTER 1: QUICKSTART ====================
      {
        id: "start",
        label: "QUICKSTART",
        tab: t("快速上手", "Quickstart"),
        topics: [
          {
            id: "overview",
            title: t("SDK 概览与架构", "SDK Overview & Architecture"),
            keywords: "lua 5.4 sdk architecture scp interop overview sora_runtime mod",
            html: `
              <div class="caption">
                <p>${t(
                  "OpenSora1st 内置一套完整的 <em>Lua 5.4.7</em> 沙箱脚本引擎，可与原版 <code>#scp</code> 字节码脚本无缝共存、双向互调，并配套 <em>763</em> 条强类型 API、<em>84</em> 组引擎枚举、<em>sora.id.*</em> 查表、VS Code LuaLS 智能补全与实时热重载。",
                  "OpenSora1st embeds a sandboxed <em>Lua 5.4.7</em> scripting engine that coexists seamlessly with vanilla <code>#scp</code> bytecode, offering <em>763</em> typed engine APIs, <em>84</em> verified enums/bitmasks, <em>sora.id.*</em> lookup tables, full VS Code LuaLS IntelliSense, and live hot-reload.",
                )}</p>
              </div>
              <div class="text">
                <h3>${t("核心特性一览", "Key Capabilities")}</h3>
                <table class="tbl">
                  <tr><th>${t("模块", "Layer")}</th><th>${t("能力说明", "Capabilities")}</th></tr>
                  <tr><td class="nowrap"><b>${t("运行时引擎", "Lua 5.4.7 VM")}</b></td><td>${t("每个脚本线程使用独立 Lua 协程，按帧与引擎状态机协作调度；支持 <code>sora.sys.wait</code>、动画/镜头等待与异步加载。", "Each script thread runs in a dedicated Lua coroutine scheduled frame-by-frame with the engine; full support for blocking waits and async commands.")}</td></tr>
                  <tr><td class="nowrap"><b>${t("原生兼容 #scp", "#scp Interop")}</b></td><td>${t("Mod 只需覆写想改的单个 <code>.lua</code> 文件，其余未覆写脚本继续运行原版 <code>.dat</code>，两者之间 <code>sora.call</code>、<code>sora.goto_script</code> 与 <code>globals</code> 100% 互通。", "Mods only override the specific <code>.lua</code> scripts they change. Unmodified scripts keep running vanilla <code>.dat</code>, with full bidirectional <code>sora.call</code>, <code>sora.goto_script</code>, and <code>globals</code> interop.")}</td></tr>
                  <tr><td class="nowrap"><b>${t("完整标准库", "Typed SDK")}</b></td><td>${t("内置 <a href='#/lua-api/core/overview'>27 个命令组 / 763 条 API</a>、<a href='#/lua-enums/overview/index'>84 组引擎枚举</a>、<a href='#/lua-enums/overview/chara'>66 个 <code>sora.chara</code> 常量</a> 与 <a href='#/lua-enums/overview/id-tables'>5 张 <code>sora.id.*</code> 名称查表</a>。", "Ships with <a href='#/lua-api/core/overview'>27 command groups / 763 APIs</a>, <a href='#/lua-enums/overview/index'>84 engine enums</a>, <a href='#/lua-enums/overview/chara'>66 <code>sora.chara</code> constants</a>, and <a href='#/lua-enums/overview/id-tables'>5 <code>sora.id.*</code> lookup tables</a>.")}</td></tr>
                  <tr><td class="nowrap"><b>${t("实时热重载", "Hot Reload")}</b></td><td>${t("游戏运行中保存 <code>.lua</code> 文件后 0.25 秒内自动重新编译并生效，无需重启游戏；ANI 动画脚本支持自动安全重启线程。", "Save a <code>.lua</code> file while the game is running and it recompiles and activates within 0.25s without restarting; ANI threads restart safely automatically.")}</td></tr>
                  <tr><td class="nowrap"><b>${t("安全沙箱", "Hardened Sandbox")}</b></td><td>${t("禁用文件系统/系统命令/字节码加载，强制每帧指令预算（100 万条）与内存上限（单 VM 16 MB / 全局 64 MB），确保异常脚本不会拖垮游戏进程。", "No filesystem/OS/bytecode access, strict per-resume instruction budget (1,000,000) and memory caps (16 MB/VM, 64 MB global), isolating script bugs safely.")}</td></tr>
                </table>

                <h3>${t("最小可运行示例", "Minimal Working Example")}</h3>
                ${C(
                  t(
                    `-- 放在 sora_ext/mods/my_mod/script_sc/scena/mp0000.lua 中\n-- 保存文件即可在游戏内热重载生效\nfunction MyCustomTalk()\n    sora.event.begin(sora.event_mode.TALK)\n    sora.mes.talk(\n        sora.chara.OWNER,\n        "欢迎体验 OpenSora1st Lua SDK！",\n        sora.mes_code.NEWLINE,\n        "送你 3 个回复药：",\n        sora.mes_code.ITEM, sora.id.item["回复药"]\n    )\n    sora.mes.close_wait(sora.chara.OWNER)\n    sora.item.add(sora.id.item["回复药"], 3)\n    sora.event.end_(sora.event_mode.TALK)\nend`,
                    `-- Place in sora_ext/mods/my_mod/script_sc/scena/mp0000.lua\n-- Save the file to hot-reload live in-game\nfunction MyCustomTalk()\n    sora.event.begin(sora.event_mode.TALK)\n    sora.mes.talk(\n        sora.chara.OWNER,\n        "Welcome to the OpenSora1st Lua SDK!",\n        sora.mes_code.NEWLINE,\n        "Take 3 Tear Balms: ",\n        sora.mes_code.ITEM, sora.id.item["Tear Balm"]\n    )\n    sora.mes.close_wait(sora.chara.OWNER)\n    sora.item.add(sora.id.item["Tear Balm"], 3)\n    sora.event.end_(sora.event_mode.TALK)\nend`,
                  ),
                  "Lua",
                )}
              </div>`,
          },
          {
            id: "setup",
            title: t("目录结构与 Mod 配置", "Directory Layout & Mod Setup"),
            keywords: "sora_ext config.json mods.json mod.json script_sc priority override",
            html: `
              <div class="caption">
                <p>${t(
                  "所有 Lua 脚本 Mod 与配置文件均位于游戏根目录下的 <code>sora_ext/</code>，不修改原版 PAC 文件，可随时通过开关零侵入回退。",
                  "All Lua mods and configuration live under <code>&lt;GAME_DIR&gt;/sora_ext/</code> without touching vanilla PAC archives, and can be toggled off cleanly at any time.",
                )}</p>
              </div>
              <div class="text">
                <h3>${t("标准目录结构", "Standard Folder Layout")}</h3>
                ${C(
                  `Sora No Kiseki the 1st/
├── sora_1str.exe
└── sora_ext/
    ├── config.json                 # ${t("引擎扩展与 Lua 开关配置", "Engine & Lua runtime switches")}
    ├── .luarc.json                 # ${t("VS Code LuaLS 补全配置", "VS Code LuaLS workspace config")}
    ├── runtime/
    │   ├── id/                     # ${t("sora.id.* 运行时查表 (item/skill/quest/chara/bgm.lua)", "sora.id.* runtime lookup tables")}
    │   └── meta/
    │       ├── zh-CN/              # sora.meta.lua + tables.meta.lua
    │       └── en/                 # sora.meta.lua + tables.meta.lua
    └── mods/
        ├── mods.json               # ${t("Mod 启用清单与覆盖优先级", "Mod load order & enable manifest")}
        ├── vanilla_lua/            # ${t("可选：全量反编译原版参考脚本", "Optional: decompiled vanilla reference scripts")}
        └── my_first_mod/           # ${t("你的 Mod 目录", "Your mod folder")}
            ├── mod.json            # ${t("可选元信息（名称/版本/说明）", "Optional metadata (name/version/description)")}
            └── script_sc/          # ${t("对应语言脚本目录（简中 script_sc / 繁中 script_tc / 韩文 script_kr）", "Language script dir (script_sc / script_tc / script_kr)")}
                ├── scena/          # ${t("地图与剧情事件脚本（如 mp0000.lua, system.lua）", "Map & story event scripts")}
                ├── ani/            # ${t("角色/魔兽动作脚本（如 chr5000.lua, common.lua）", "Character/monster animation scripts")}
                ├── ai/             # ${t("战斗 AI 脚本（如 ai_chr5114.lua）", "Battle AI scripts")}
                ├── battle/         # ${t("战斗通用脚本（如 btlcom.lua）", "Battle common scripts")}
                ├── obj/            # ${t("地图机关物体脚本（如 tbox.lua, door.lua）", "Map object behavior scripts")}
                └── minigame/       # ${t("小游戏脚本", "Minigame scripts")}`,
                  "Directory",
                  false,
                )}

                <h3>${t("1. 启用 Lua 引擎（sora_ext/config.json）", "1. Enable the Lua Engine (sora_ext/config.json)")}</h3>
                ${C(
                  `{
    "lua_script_enabled": true,
    "lua_hot_reload": true,
    "lua_hot_reload_restart_ani": true
}`,
                  "JSON",
                  false,
                )}
                <ul>
                  <li><code>lua_script_enabled</code>：${t("Lua 脚本引擎总开关。设为 <code>false</code> 时引擎彻底跳过 Lua 挂载，100% 运行原版 <code>#scp</code>。", "Master switch. When <code>false</code>, the engine runs 100% vanilla <code>#scp</code> with zero Lua overhead.")}</li>
                  <li><code>lua_hot_reload</code>：${t("是否启用运行期文件变更轮询（默认 0.25 秒检查一次）。", "Enable live file-change polling (checks every 0.25s).")}</li>
                  <li><code>lua_hot_reload_restart_ani</code>：${t("热重载 <code>ani/*</code> 脚本后是否自动重启受影响角色的 ANI 动画线程。", "Automatically restart affected characters' ANI threads after hot-reloading an <code>ani/*</code> script.")}</li>
                </ul>

                <h3>${t("2. 登记 Mod 与覆盖顺序（sora_ext/mods/mods.json）", "2. Register Mods & Override Priority (sora_ext/mods/mods.json)")}</h3>
                ${C(
                  `{
    "mods": [
        { "id": "vanilla_lua", "enabled": true },
        { "id": "my_first_mod", "enabled": true }
    ]
}`,
                  "JSON",
                  false,
                )}
                ${N(
                  "tip",
                  t("覆盖优先级规则", "Override Priority Rule"),
                  t(
                    "<code>mods</code> 数组按顺序加载，<b>靠后的 Mod 覆盖靠前的 Mod</b>。例如上例中若 <code>my_first_mod</code> 与 <code>vanilla_lua</code> 都包含 <code>script_sc/scena/mp0000.lua</code>，游戏将加载 <code>my_first_mod</code> 的版本。未提供 <code>.lua</code> 的脚本自动回落到原版 PAC 内的 <code>.dat</code>。",
                    "Entries in <code>mods</code> load in order — <b>later mods override earlier mods</b>. In the example above, <code>my_first_mod/script_sc/scena/mp0000.lua</code> wins over <code>vanilla_lua</code>. Any script without a <code>.lua</code> override falls back seamlessly to the vanilla <code>.dat</code> in PAC.",
                  ),
                )}
                <p>${t(
                  "安全限制：<code>mod.id</code> 最长 64 字符且禁止路径穿越（<code>..</code>、绝对路径、符号链接逃逸均会被拒绝）；单个 <code>.lua</code> 文件上限 <b>8 MB</b>，且支持 UTF-8 BOM（自动剥离），但严格禁止加载 Lua 预编译字节码（<code>0x1B Lua</code>）。",
                  "Security constraints: <code>mod.id</code> max length is 64 chars with path traversal/symlink escapes blocked; single <code>.lua</code> files are capped at <b>8 MB</b>; UTF-8 BOM is stripped automatically, and precompiled Lua bytecode (<code>0x1B Lua</code>) is strictly rejected.",
                )}</p>
              </div>`,
          },
          {
            id: "luals",
            title: t("VS Code 与 LuaLS 智能补全", "VS Code & LuaLS Setup"),
            keywords: "vscode luals .luarc.json sora.meta.lua tables.meta.lua autocomplete intellisense",
            html: `
              <div class="caption">
                <p>${t(
                  "安装 VS Code 的 <b>Lua (sumneko.lua)</b> 扩展并打开 <code>sora_ext/</code> 目录，即可获得接近 Falcom 原厂 SDK 的实时补全、参数悬停文档、枚举提示与 <code>sora.id.*</code> 中文/英文键名联想。",
                  "Install the <b>Lua (sumneko.lua)</b> extension in VS Code and open the <code>sora_ext/</code> folder to get full IntelliSense: hover docs, parameter types, enum suggestions, and localized <code>sora.id.*</code> key completion.",
                )}</p>
              </div>
              <div class="text">
                <h3>${t("推荐 .luarc.json 配置", "Recommended .luarc.json")}</h3>
                ${C(
                  `{
  "$schema": "https://raw.githubusercontent.com/LuaLS/vscode-lua/master/setting/schema.json",
  "runtime.version": "Lua 5.4",
  "diagnostics.globals": ["sora", "globals"],
  "workspace.ignoreDir": [".vscode", "runtime/meta", "mods/vanilla_lua"],
  "workspace.library": ["runtime/meta/zh-CN"],
  "workspace.preloadFileSize": 2000,
  "workspace.maxPreload": 2000,
  "workspace.checkThirdParty": false,
  "completion.callSnippet": "Replace",
  "completion.maxSuggestCount": 5000
}`,
                  "JSON (.luarc.json)",
                  false,
                )}
                <h3>${t("关键配置项说明", "Important Settings")}</h3>
                <ul>
                  <li><code>workspace.library</code>：${t("中文文档填 <code>runtime/meta/zh-CN</code>，英文文档切换为 <code>runtime/meta/en</code>。<b>必须</b>把父目录 <code>runtime/meta</code> 放进 <code>workspace.ignoreDir</code>，防止同时加载两份语言造成重复定义。", "Use <code>runtime/meta/zh-CN</code> for Chinese or <code>runtime/meta/en</code> for English docs. Keep the parent <code>runtime/meta</code> in <code>workspace.ignoreDir</code> so LuaLS does not load both locales at once.")}</li>
                  <li><code>completion.maxSuggestCount: 5000</code>：${t("<code>sora.id.item</code> / <code>skill</code> / <code>chara</code> 包含数千条多语言键名，提高上限后输入单个汉字即可精准联想全部道具与角色名。", "<code>sora.id.item</code> / <code>skill</code> / <code>chara</code> contain thousands of multi-locale keys; setting 5000 ensures single-character CJK prefix lookup never truncates.")}</li>
                  <li><code>workspace.preloadFileSize: 2000</code>：${t("<code>sora.meta.lua</code>（~380 KB）与 <code>tables.meta.lua</code>（~650 KB）超过 LuaLS 默认 500 KB 预加载阈值，设为 2000 KB 可确保完整索引。", "<code>sora.meta.lua</code> (~380 KB) and <code>tables.meta.lua</code> (~650 KB) exceed LuaLS's default 500 KB preload limit; 2000 KB guarantees full indexing.")}</li>
                  <li><code>mods/vanilla_lua</code>：${t("若解压了全部 789 份原版参考脚本，将其加入 <code>workspace.ignoreDir</code> 可避免全量扫描拖慢补全，但依然可以用 VS Code 全局文本搜索参考原版写法。", "If you extracted all 789 vanilla reference scripts, ignore <code>mods/vanilla_lua</code> in LuaLS so editing stays snappy while still searchable via VS Code text search.")}</li>
                </ul>
              </div>`,
          },
          {
            id: "hot-reload",
            title: t("实时热更新工作流", "Live Hot-Reload Workflow"),
            keywords: "hot reload LuaHotReload poll interval ani thread async debounce",
            html: `
              <div class="caption">
                <p>${t(
                  "开启 <code>lua_hot_reload: true</code> 后，引擎主循环每 <b>0.25 秒</b> 扫描一次已加载脚本的修改时间（mtime），支持边玩边改脚本、立即看到效果。",
                  "With <code>lua_hot_reload: true</code>, the main loop polls loaded scripts' modification timestamps every <b>0.25s</b> so you can iterate live without restarting the game.",
                )}</p>
              </div>
              <div class="text">
                <h3>${t("热重载内部流程", "How Hot-Reload Works")}</h3>
                <ol>
                  <li>${t("<b>变更检测与防抖</b>：检测到 <code>.lua</code> 文件大小或时间戳变化后，若编辑器尚未写完或读取失败，引擎会在 <b>0.10 秒</b>后自动防抖重试。", "<b>Detection & Debounce</b>: When a tracked <code>.lua</code> file's mtime/size changes, partial writes or locked files automatically retry after <b>0.10s</b>.")}</li>
                  <li>${t("<b>异步安全等待</b>：如果当前有异步脚本线程（<code>disabled_ == true</code>）正在使用该程序，热重载会自动推迟到异步回调结束并回到主线程后立即执行，避免竞态崩溃。", "<b>Async Safety</b>: If an async script thread (<code>disabled_ == true</code>) is executing the target program, reload is deferred until async completion resumes on the main thread.")}</li>
                  <li>${t("<b>原子编译与全局变量保留</b>：新源码在隔离发现态编译并重建合成函数表；若语法出错，<b>保留旧版本继续运行</b>并在日志输出具体行号与错误栈。成功后保留已有 <code>globals.*</code> 的实时值，并为新增全局变量填入初始值。", "<b>Atomic Swap & State Preservation</b>: The new source compiles in isolation first. Syntax/compile errors log the line number and <b>keep the previous version running</b>. On success, live <code>globals.*</code> values are preserved and newly added globals are appended.")}</li>
                  <li>${t("<b>线程清理与 ANI 重启</b>：正在引用旧版本的活动线程会被安全中止，若开启 <code>lua_hot_reload_restart_ani</code>，角色 ANI 线程会自动重启到默认待机函数。", "<b>Thread Reset & ANI Restart</b>: Active threads referencing the old chunk stop cleanly; with <code>lua_hot_reload_restart_ani</code>, character ANI threads restart cleanly.")}</li>
                </ol>
                ${N(
                  "warn",
                  t("注意：新增脚本文件 vs 修改已加载脚本", "Note: Editing Loaded Scripts vs Adding New Files"),
                  t(
                    "热重载监视的是<b>当前已加载到内存中的脚本</b>。如果你修改了地图脚本（如 <code>mp0000.lua</code>），保存后立即可重新触发对话或过场；如果你在 <code>mods.json</code> 中新增了一个之前从未加载过的 Mod 覆写，需要切图重新加载该脚本，或重启游戏刷新 Mod 索引。",
                    "Hot-reload tracks <b>currently loaded programs</b>. Edits to an active map/ANI/AI script take effect immediately on next trigger; adding a brand-new override file or editing <code>mods.json</code> requires reloading the map or restarting the game.",
                  ),
                )}
              </div>`,
          },
        ],
      },

      // ==================== CHAPTER 2: RUNTIME & SANDBOX ====================
      {
        id: "runtime",
        label: "RUNTIME",
        tab: t("运行时与沙箱", "Runtime & Sandbox"),
        topics: [
          {
            id: "execution",
            title: t("执行模型、协程与线程槽", "Execution Model, Coroutines & Thread Slots"),
            keywords: "coroutine yield wait thread slot async frame scheduling",
            html: `
              <div class="caption">
                <p>${t(
                  "OpenSora1st 的 Lua 脚本不是每帧重跑的回调，而是与原版 <code>#scp</code> 虚拟机完全等价的<b>协作式协程</b>：你可以像写同步代码一样线性编排镜头、移动与等待。",
                  "Scripts in OpenSora1st are <b>cooperative coroutines</b> identical in lifecycle to vanilla <code>#scp</code> threads — write linear sequential logic with blocking waits and the engine suspends/resumes automatically per frame.",
                )}</p>
              </div>
              <div class="text">
                <h3>${t("阻塞等待与协程让出", "Blocking Waits & Yielding")}</h3>
                <p>${t(
                  "当你调用任何耗时命令（如 <code>sora.sys.wait(1.0)</code>、<code>sora.mes.close_wait</code>、<code>sora.chr.wait_move</code>、<code>sora.camera.wait</code>、<code>sora.menu.wait</code>）时，C++ 桥接层会检测到引擎线程进入等待态，自动 <code>lua_yield</code> 挂起当前协程；待条件满足的下一帧再从断点无感恢复。",
                  "Whenever you call a blocking engine command (e.g. <code>sora.sys.wait(1.0)</code>, <code>sora.mes.close_wait</code>, <code>sora.chr.wait_move</code>, <code>sora.camera.wait</code>, <code>sora.menu.wait</code>), the C++ bridge detects the engine wait flag and automatically yields the Lua coroutine, resuming seamlessly once ready.",
                )}</p>
                ${C(
                  t(
                    `function CutsceneDemo()\n    -- 非阻塞启动移动 + 镜头推进，然后并行等待两者完成\n    sora.chr.move_to(sora.chara.PLAYER, 10.0, 0.0, 5.0, 3.0, sora.chr_gait.RUN, 0)\n    sora.camera.set_distance(7.5, 1.2, sora.curve.COSINE_IN_OUT)\n\n    sora.chr.wait_move(sora.chara.PLAYER)\n    sora.camera.wait(sora.camera_part.DISTANCE)\n    sora.sys.wait(0.3)\nend`,
                    `function CutsceneDemo()\n    -- Kick off movement + camera zoom in parallel, then wait for both\n    sora.chr.move_to(sora.chara.PLAYER, 10.0, 0.0, 5.0, 3.0, sora.chr_gait.RUN, 0)\n    sora.camera.set_distance(7.5, 1.2, sora.curve.COSINE_IN_OUT)\n\n    sora.chr.wait_move(sora.chara.PLAYER)\n    sora.camera.wait(sora.camera_part.DISTANCE)\n    sora.sys.wait(0.3)\nend`,
                  ),
                  "Lua",
                )}
                <h3>${t("并发线程槽（sora.sys.call_thread / sora.chr.play_anime）", "Concurrent Thread Slots")}</h3>
                <p>${t(
                  "需要多个角色同时演戏时，使用 <code>sora.sys.call_thread(chara_id, slot, func_name, ...)</code> 在独立线程槽并发启动子脚本；再用 <code>sora.sys.wait_thread(chara_id, slot)</code> 汇合等待。",
                  "To animate multiple characters concurrently, spawn parallel threads via <code>sora.sys.call_thread(chara_id, slot, func_name, ...)</code> and join them with <code>sora.sys.wait_thread(chara_id, slot)</code>.",
                )}</p>
                <table class="tbl">
                  <tr><th>${t("限制项", "Limit")}</th><th>${t("数值", "Value")}</th><th>${t("说明", "Notes")}</th></tr>
                  <tr><td><code>MaxFrameDepth</code></td><td class="mono">32</td><td>${t("单线程最大 Lua/SCP 混合嵌套调用深度", "Max nested Lua/SCP call frame depth per thread")}</td></tr>
                  <tr><td><code>MaxCommandArguments</code></td><td class="mono">64</td><td>${t("单条 <code>sora.cmd</code> 最大实参个数", "Max arguments per <code>sora.cmd</code> invocation")}</td></tr>
                </table>
              </div>`,
          },
          {
            id: "globals-types",
            title: t("全局变量、类型映射与 varout", "Globals, Value Encoding & varout"),
            keywords: "globals sora.ref sora.field_ref varout int float string bool intern",
            html: `
              <div class="caption">
                <p>${t(
                  "引擎底层使用 32 位带标签的 <code>#scp</code> 值（整数/浮点/驻留字符串）与原生脚本通信；Lua 层自动完成类型编解码，并通过 <code>globals</code> 与 <code>sora.ref</code> 实现零门槛互操作。",
                  "Under the hood the engine communicates via 32-bit tagged <code>#scp</code> values (Int/Float/Interned String). The Lua bridge handles encoding transparently and exposes <code>globals</code> and <code>sora.ref</code>.",
                )}</p>
              </div>
              <div class="text">
                <h3>${t("1. 脚本级持久化变量：globals.*", "1. Program Globals: globals.*")}</h3>
                <p>${t(
                  "原版 <code>#scp</code> 脚本的全局变量会映射到当前脚本环境的 <code>globals</code> 代理表（<code>sora.GlobalsProxy</code>）。读写 <code>globals.foo</code> 会直接同步到 <code>fdk::script::Program::values_</code>，因此在热重载、跨函数调用甚至原版 <code>#scp</code> 读取时状态完全共享。",
                  "Vanilla <code>#scp</code> globals are exposed via the <code>globals</code> proxy table (<code>sora.GlobalsProxy</code>). Reading/writing <code>globals.foo</code> maps directly onto <code>fdk::script::Program::values_</code>, surviving hot-reloads and sharing state with <code>#scp</code>.",
                )}</p>
                ${C(
                  t(
                    `-- 在文件顶层声明初始值（引擎加载时自动发现并分配全局槽位）\nglobals.visitCount = 0\n\nfunction OnTalk()\n    globals.visitCount = globals.visitCount + 1\n    if globals.visitCount == 1 then\n        sora.mes.talk(sora.chara.OWNER, "初次见面！")\n    else\n        sora.mes.talk(sora.chara.OWNER, "又见面啦，这是第 ", sora.mes_code.NUMBER, globals.visitCount, " 次。")\n    end\n    sora.mes.close_wait(sora.chara.OWNER)\nend`,
                    `-- Declare initial value at top level (auto-discovered at compile time)\nglobals.visitCount = 0\n\nfunction OnTalk()\n    globals.visitCount = globals.visitCount + 1\n    if globals.visitCount == 1 then\n        sora.mes.talk(sora.chara.OWNER, "Nice to meet you!")\n    else\n        sora.mes.talk(sora.chara.OWNER, "Welcome back! Visit #", sora.mes_code.NUMBER, globals.visitCount)\n    end\n    sora.mes.close_wait(sora.chara.OWNER)\nend`,
                  ),
                  "Lua",
                )}

                <h3>${t("2. 输出参数（varout）：sora.ref 与 sora.field_ref", "2. Output Parameters (varout): sora.ref & sora.field_ref")}</h3>
                <p>${t(
                  "部分引擎命令（如 <code>sora.chr.get_pos</code>、<code>sora.chr.get_joint_pos</code>、<code>sora.effect.get_transform</code>）会通过引用参数写回多个返回值（如 <code>x, y, z</code>）。Lua 数值是值传递，必须用 <code>sora.ref(init)</code> 包装，调用完成后通过 <code>.v</code> 读取写回结果；若要直接写回表字段或 <code>globals</code>，可使用 <code>sora.field_ref(tbl, key)</code>。",
                  "Some engine commands (such as <code>sora.chr.get_pos</code>, <code>sora.chr.get_joint_pos</code>, <code>sora.effect.get_transform</code>) write back output values through reference parameters. Wrap outputs in <code>sora.ref(init)</code> and read <code>.v</code> afterward, or use <code>sora.field_ref(tbl, key)</code> to write back into a table/<code>globals</code> field.",
                )}</p>
                ${C(
                  t(
                    `local x, y, z = sora.ref(0.0), sora.ref(0.0), sora.ref(0.0)\nsora.chr.get_pos(sora.chara.PLAYER, x, y, z)\nprint("玩家坐标:", x.v, y.v, z.v)\n\n-- 也可以直接写回 globals 字段\nsora.chr.get_pos(\n    sora.chara.PLAYER,\n    sora.field_ref(globals, "savedX"),\n    sora.field_ref(globals, "savedY"),\n    sora.field_ref(globals, "savedZ")\n)`,
                    `local x, y, z = sora.ref(0.0), sora.ref(0.0), sora.ref(0.0)\nsora.chr.get_pos(sora.chara.PLAYER, x, y, z)\nprint("Player pos:", x.v, y.v, z.v)\n\n-- Or write directly into globals fields\nsora.chr.get_pos(\n    sora.chara.PLAYER,\n    sora.field_ref(globals, "savedX"),\n    sora.field_ref(globals, "savedY"),\n    sora.field_ref(globals, "savedZ")\n)`,
                  ),
                  "Lua",
                )}

                <h3>${t("3. Lua ↔ #scp 类型与默认参数", "3. Lua ↔ #scp Types & Default Parameters")}</h3>
                <ul>
                  <li>${t("<b>整数 vs 浮点</b>：Lua 5.4 严格区分整数子类型（<code>1</code> → 30 位有符号 <code>#scp Int</code>）与浮点子类型（<code>1.0</code> → <code>#scp Float</code>）。需要传浮点给引擎时请写 <code>1.0</code> 或带小数点。", "<b>Int vs Float</b>: Lua 5.4 distinguishes integer (<code>1</code> → 30-bit signed <code>#scp Int</code>) from float (<code>1.0</code> → <code>#scp Float</code>). Write explicit decimals when a float is expected.")}</li>
                  <li>${t("<b>布尔与 nil</b>：<code>true/false</code> 编码为 <code>1/0</code>；<code>nil</code> 编码为整数 <code>0</code>。", "<b>Bool & nil</b>: <code>true/false</code> encode as <code>1/0</code>; <code>nil</code> encodes as integer <code>0</code>.")}</li>
                  <li>${t("<b>默认参数发现</b>：在函数体开头写 <code>if x == nil then x = 10 end</code>（支持整数、十六进制、浮点与字符串字面量），引擎编译期会自动写入合成函数头，使原版 <code>#scp</code> 缺省参数调用你的 Lua 函数时也能正确填入默认值。", "<b>Default Parameter Discovery</b>: Writing <code>if x == nil then x = 10 end</code> at the top of a function is automatically parsed into the synthetic function header so vanilla <code>#scp</code> callers omitting arguments receive the exact defaults.")}</li>
                </ul>
              </div>`,
          },
          {
            id: "cross-call",
            title: t("跨脚本调用与混合执行", "Cross-Script Calls & Hybrid Execution"),
            keywords: "sora.call sora.goto_script system btlcom common scp interop",
            html: `
              <div class="caption">
                <p>${t(
                  "无论是 Lua 调原版 <code>#scp</code>、原版 <code>#scp</code> 调 Lua，还是 Lua 调另一份 Lua 脚本，都统一通过 <code>sora.call</code> 和 <code>sora.goto_script</code> 完成。",
                  "Calling from Lua into vanilla <code>#scp</code>, from <code>#scp</code> into Lua, or between Lua files uses the exact same <code>sora.call</code> and <code>sora.goto_script</code> primitives.",
                )}</p>
              </div>
              <div class="text">
                <h3>${t("sora.call vs sora.goto_script", "sora.call vs sora.goto_script")}</h3>
                <table class="tbl">
                  <tr><th>${t("接口", "API")}</th><th>${t("语义", "Semantics")}</th><th>${t("返回值与栈行为", "Return & Stack Behavior")}</th></tr>
                  <tr><td class="mono nowrap"><b>sora.call(script, func, ...)</b></td><td>${t("子程序调用：执行目标脚本的 <code>func</code>，完成后返回当前断点继续执行。", "Subroutine call: invokes <code>func</code> in target script and returns control to the caller.")}</td><td>${t("支持返回值；压入新的调用栈帧（受 <code>MaxFrameDepth = 32</code> 限制）。", "Returns target function's result; pushes a call frame (up to <code>MaxFrameDepth = 32</code>).")}</td></tr>
                  <tr><td class="mono nowrap"><b>sora.goto_script(script, func, ...)</b></td><td>${t("尾跳转：将当前线程直接切换至目标脚本函数，<b>不会返回</b>原函数。", "Tail jump: transfers the current thread directly to target script/function and <b>never returns</b>.")}</td><td>${t("替换当前执行帧（常用于剧情状态机切换、商店/系统入口跳转）。", "Replaces current execution frame (used for state transitions and system/shop entries).")}</td></tr>
                </table>
                ${C(
                  t(
                    `-- 调用公共系统脚本（即使 system 仍是原版 .dat 也完全兼容）\nsora.call("system", "OnMapReinit")\nsora.call("system", "OnEventBegin", 0)\n\n-- 尾跳转到另一个脚本的入口函数\nsora.goto_script("shop", "ShopOpen", 101)`,
                    `-- Invoke common system library (works identically whether system is .dat or .lua)\nsora.call("system", "OnMapReinit")\nsora.call("system", "OnEventBegin", 0)\n\n-- Tail-jump into another script entry point\nsora.goto_script("shop", "ShopOpen", 101)`,
                  ),
                  "Lua",
                )}
                <h3>${t("常用公共脚本库", "Frequently Used Common Script Libraries")}</h3>
                <ul>
                  <li><code>system</code>（<code>script_sc/scena/system.lua</code>）：${t("地图初始化 <code>OnMapReinit</code>、事件前后置 <code>OnEventBegin</code>/<code>OnEventReset</code>、通用回复装置、宝箱与商店封装。", "Map reinit <code>OnMapReinit</code>, event hooks <code>OnEventBegin</code>/<code>OnEventReset</code>, healing stations, chests, and shop wrappers.")}</li>
                  <li><code>sys_event</code>（<code>script_sc/scena/sys_event.lua</code>）：${t("通用选择对话框、确认弹窗、系统提示等复用事件。", "Reusable system dialogs, confirmation menus, and notices.")}</li>
                  <li><code>btlcom</code>（<code>script_sc/battle/btlcom.lua</code>）：${t("战斗命中 <code>OnAttackHit</code>、暴击演出 <code>AttackCritical</code>、支援/连携通用流程。", "Battle hit handlers <code>OnAttackHit</code>, <code>AttackCritical</code>, and link/support routines.")}</li>
                  <li><code>common</code>（<code>script_sc/ani/common.lua</code>）：${t("所有角色共享的基础动作（<code>AniWait</code>、<code>AniWalk</code>、<code>AniTurnL/R</code>、剧情动作等）。", "Shared character animations (<code>AniWait</code>, <code>AniWalk</code>, <code>AniTurnL/R</code>, event gestures).")}</li>
                </ul>
              </div>`,
          },
          {
            id: "sandbox",
            title: t("沙箱安全与资源配额", "Sandbox Security & Resource Quotas"),
            keywords: "sandbox security memory limit instruction budget oom print throttle bytecode",
            html: `
              <div class="caption">
                <p>${t(
                  "为确保社区 Mod 安全可靠，Lua 5.4.7 运行时经过源码级安全加固，并实施严格的内存、指令、打印与只读隔离。",
                  "To keep community mods safe, the embedded Lua 5.4.7 runtime applies source-level security hardening with strict memory, instruction, print, and read-only isolation.",
                )}</p>
              </div>
              <div class="text">
                <h3>${t("资源限额表（直接对应 C++ 常量）", "Hard Resource Quotas (C++ Verified)")}</h3>
                <table class="tbl">
                  <tr><th>${t("配额项", "Quota")}</th><th>${t("上限", "Limit")}</th><th>${t("触发行为", "On Exceed")}</th></tr>
                  <tr><td>${t("单 VM 内存上限", "Per-VM memory cap")}</td><td class="mono">16 MB</td><td>${t("拒绝分配并中止当前协程，自动触发 GC 回收", "Allocation denied, current coroutine aborted, GC triggered")}</td></tr>
                  <tr><td>${t("全局 Lua 内存上限", "Global Lua memory cap")}</td><td class="mono">64 MB</td><td>${t("跨全部 VM 原子计数，防止多脚本叠加 OOM", "Atomic total across all VMs prevents host OOM")}</td></tr>
                  <tr><td>${t("单次恢复指令预算", "Per-resume instruction budget")}</td><td class="mono">1,000,000</td><td>${t("防死循环挂死；强制中止并打印错误堆栈（无法被 <code>pcall</code> 吞掉）", "Aborts infinite loops immediately with traceback (uncatchable by <code>pcall</code>)")}</td></tr>
                  <tr><td>${t("字符串驻留池上限", "String intern pool")}</td><td class="mono">131,072 条 / 16 MB / 单串 16 KB</td><td>${t("80% 水位告警，超限安全报错", "Warns at 80% high-water mark, fails cleanly when full")}</td></tr>
                  <tr><td><code>print()</code> ${t("限流", "throttle")}</td><td class="mono">64 行/帧，512 字节/行</td><td>${t("超出部分静默丢弃，防止日志刷屏卡顿", "Excess lines dropped silently per frame")}</td></tr>
                  <tr><td>${t("文件体积上限", "File size limits")}</td><td class="mono">脚本 8 MB / 清单与查表 4 MB</td><td>${t("拒绝读取并记录错误日志", "Rejected with error log")}</td></tr>
                  <tr><td>${t("标准库算法上限", "Stdlib safety caps")}</td><td class="mono">table 跨度 65,536；pattern 100,000 步 / 256 长度 / 65,536 目标</td><td>${t("抛出 Lua 错误，阻断 ReDoS 与大表移动卡死", "Raises Lua error to block ReDoS and huge table stalls")}</td></tr>
                </table>

                <h3>${t("允许与禁用的 Lua 特性", "Allowed vs Disabled Lua Features")}</h3>
                <ul>
                  <li><b>${t("可用标准库", "Available Stdlibs")}</b>：${t("基础函数（<code>assert</code>、<code>error</code>、<code>ipairs</code>、<code>pairs</code>、<code>next</code>、<code>pcall</code>、<code>xpcall</code>、<code>print</code>、<code>select</code>、<code>tonumber</code>、<code>tostring</code>、<code>type</code>、<code>rawget/rawset/rawequal/rawlen</code>）以及只读冻结的 <code>math</code>、<code>string</code>、<code>table</code>、<code>utf8</code>。", "Safe base functions plus read-only frozen <code>math</code>, <code>string</code>, <code>table</code>, and <code>utf8</code>.")}</li>
                  <li><b>${t("已禁用特性", "Disabled Features")}</b>：${t("<code>io</code>、<code>os</code>、<code>package</code>、<code>debug</code>、<code>dofile</code>、<code>loadfile</code>、<code>load</code>、<code>string.dump/pack/unpack/packsize</code>、<code>string.format('%p')</code>、表 <code>__gc</code> 终结器、<code>&lt;close&gt;</code> 待关闭变量，以及一切 <code>0x1B Lua</code> 预编译字节码。", "<code>io</code>, <code>os</code>, <code>package</code>, <code>debug</code>, <code>dofile</code>, <code>loadfile</code>, <code>load</code>, <code>string.dump/pack/unpack/packsize</code>, <code>string.format('%p')</code>, table <code>__gc</code> finalizers, <code>&lt;close&gt;</code> variables, and precompiled bytecode.")}</li>
                  <li><b>${t("不可捕获的强制中止", "Uncatchable Aborts")}</b>：${t("指令超限、内存超限与热重载强制终止在 <code>pcall</code>/<code>xpcall</code> 中会立即向上传播，不允许脚本用 <code>pcall</code> 抵抗中止。", "Instruction limit, OOM, and hot-reload abort errors propagate straight through <code>pcall</code>/<code>xpcall</code>.")}</li>
                </ul>
              </div>`,
          },
        ],
      },

      // ==================== CHAPTER 3: PRACTICAL RECIPES ====================
      {
        id: "recipes",
        label: "RECIPES",
        tab: t("实战专题范例", "Practical Recipes"),
        topics: [
          {
            id: "events-dialogue",
            title: t("剧情事件、对话与表情气泡", "Events, Dialogue & Emotions"),
            keywords: "event.begin mes.talk mes.message mes.popup mes_code chr.show_emotion",
            html: `
              <div class="caption">
                <p>${t(
                  "掌握事件生命周期（<code>sora.event.begin/end_</code>）、对话框内嵌控制码（<a href='#/lua-enums/ui-enums/mes_code'><code>sora.mes_code.*</code></a>）与头顶表情气泡（<a href='#/lua-enums/chr-enums/chr_emotion'><code>sora.chr_emotion.*</code></a>），即可写出与原版别无二致的剧情演出。",
                  "Combine <code>sora.event.begin/end_</code>, inline <a href='#/lua-enums/ui-enums/mes_code'><code>sora.mes_code.*</code></a> formatting codes, and <a href='#/lua-enums/chr-enums/chr_emotion'><code>sora.chr_emotion.*</code></a> balloons for native-quality cutscenes.",
                )}</p>
              </div>
              <div class="text">
                <h3>${t("完整 NPC 对话与表情演出范例", "Complete NPC Talk & Emotion Example")}</h3>
                ${C(
                  t(
                    `function TalkShopkeeper()\n    -- 1. 进入对话事件模式，聚拢队伍并面向 NPC\n    sora.event.begin(sora.event_mode.TALK)\n    sora.event.party_charas_ready_to_talk(sora.chara.OWNER, sora.event_gather_mode.NORMAL, 0)\n\n    -- 2. 头顶弹出“！”惊讶表情\n    sora.chr.show_emotion(\n        sora.chr_emotion.BIKKURI,\n        sora.chara.OWNER,\n        0.0, 0.0, 0.0, 1.0,\n        sora.chr_emotion_flag.FOLLOW\n    )\n    sora.sys.wait(0.35)\n\n    -- 3. 带语音、换行、道具图标的富文本对话\n    sora.mes.talk(\n        sora.chara.OWNER,\n        "哎呀，是游击士协会的朋友！",\n        sora.mes_code.NEWLINE,\n        "这批 ", sora.mes_code.ITEM, sora.id.item["回复药"], " 刚到货，拿去应急吧。"\n    )\n    sora.mes.close_wait(sora.chara.OWNER)\n\n    -- 4. 深色黑底系统提示框（与 menu_kind.WINDOW_DARK 同框）\n    sora.mes.message(\n        sora.chara.NONE,\n        sora.mes_code.FRAME_DARK,\n        sora.mes_code.CENTERED,\n        "获得了 ", sora.mes_code.ITEM, sora.id.item["回复药"], " × ", sora.mes_code.NUMBER, 2\n    )\n    sora.mes.close_wait(sora.chara.NONE)\n\n    sora.item.add(sora.id.item["回复药"], 2)\n    sora.event.end_(sora.event_mode.TALK)\nend`,
                    `function TalkShopkeeper()\n    -- 1. Enter talk event mode and gather party facing NPC\n    sora.event.begin(sora.event_mode.TALK)\n    sora.event.party_charas_ready_to_talk(sora.chara.OWNER, sora.event_gather_mode.NORMAL, 0)\n\n    -- 2. Show exclamation balloon above NPC\n    sora.chr.show_emotion(\n        sora.chr_emotion.BIKKURI,\n        sora.chara.OWNER,\n        0.0, 0.0, 0.0, 1.0,\n        sora.chr_emotion_flag.FOLLOW\n    )\n    sora.sys.wait(0.35)\n\n    -- 3. Rich dialogue with newline and inline item icon\n    sora.mes.talk(\n        sora.chara.OWNER,\n        "Oh, Bracers! Perfect timing.",\n        sora.mes_code.NEWLINE,\n        "Take these ", sora.mes_code.ITEM, sora.id.item["Tear Balm"], " for the road."\n    )\n    sora.mes.close_wait(sora.chara.OWNER)\n\n    -- 4. Dark translucent centered system banner\n    sora.mes.message(\n        sora.chara.NONE,\n        sora.mes_code.FRAME_DARK,\n        sora.mes_code.CENTERED,\n        "Received ", sora.mes_code.ITEM, sora.id.item["Tear Balm"], " x ", sora.mes_code.NUMBER, 2\n    )\n    sora.mes.close_wait(sora.chara.NONE)\n\n    sora.item.add(sora.id.item["Tear Balm"], 2)\n    sora.event.end_(sora.event_mode.TALK)\nend`,
                  ),
                  "Lua",
                )}
              </div>`,
          },
          {
            id: "menus-choices",
            title: t("选项菜单与 BP 分支样式", "Choice Menus & BP Branches"),
            keywords: "menu.create menu.open menu_kind menu_mode WINDOW_LIGHT WINDOW_DARK BUTTON BUTTON_BP",
            html: `
              <div class="caption">
                <p>${t(
                  "<code>sora.menu.create</code> 提供 <b>4 种视觉样式</b>（均已核对 <code>window3.dds</code> 实图与布局），配合 <code>sora.menu_mode.*</code> 标志位即可构建楼层表、终端机列表、普通对话选项与 BP 加分关键抉择。",
                  "<code>sora.menu.create</code> provides <b>4 visual styles</b> (verified directly against <code>window3.dds</code> and layouts), combined with <code>sora.menu_mode.*</code> flags for list windows, terminals, standard choices, and BP branches.",
                )}</p>
              </div>
              <div class="text">
                <h3>${t("4 种 menu_kind 外观对照表", "The 4 Visual menu_kind Styles")}</h3>
                <table class="tbl">
                  <tr><th>${t("枚举常量", "Enum Constant")}</th><th class="num">${t("值", "Val")}</th><th>${t("视觉样式（window3.dds 实测）", "Visual Appearance (Verified)")}</th><th>${t("典型用途", "Typical Use")}</th></tr>
                  <tr><td class="mono nowrap"><a href="#/lua-enums/ui-enums/menu_kind"><code>sora.menu_kind.WINDOW_LIGHT</code></a></td><td class="num mono">0</td><td>${t("浅米白底 + 四角铆钉金属边框，深炭灰文字", "Light cream fill + riveted corners, dark charcoal text")}</td><td>${t("电梯楼层列表、保存/继续等常规列表窗", "Elevator floors, Save/Continue lists")}</td></tr>
                  <tr><td class="mono nowrap"><a href="#/lua-enums/ui-enums/menu_kind"><code>sora.menu_kind.WINDOW_DARK</code></a></td><td class="num mono">1</td><td>${t("深黑半透明底 + 四角铆钉金属边框，纯白文字配黑影", "Dark translucent fill + riveted corners, white text")}</td><td>${t("蔡斯导力终端机 / 卡佩尔屏幕菜单", "Zeiss orbment terminals / Capel console")}</td></tr>
                  <tr><td class="mono nowrap"><a href="#/lua-enums/ui-enums/menu_kind"><code>sora.menu_kind.BUTTON</code></a></td><td class="num mono">2</td><td>${t("棕色拉丝横条按钮，选中时金橙色高亮", "Brown brushed bar button, golden-amber highlight")}</td><td>${t("常规剧情与 NPC 对话分支选项", "Standard dialogue & story choices")}</td></tr>
                  <tr><td class="mono nowrap"><a href="#/lua-enums/ui-enums/menu_kind"><code>sora.menu_kind.BUTTON_BP</code></a></td><td class="num mono">3</td><td>${t("暗红/绯红色横条按钮，左侧带专属 <b>BP</b> 徽章", "Crimson bar button with left <b>BP</b> emblem")}</td><td>${t("影响游击士 BP 加分的关键问答选项（常配 <code>LOG_HELP</code>）", "BP-bonus story choices (typically with <code>LOG_HELP</code>)")}</td></tr>
                </table>

                <h3>${t("实战范例：带对话履历提示的 BP 分支选择", "Example: BP Choice Menu with Log Help")}</h3>
                ${C(
                  t(
                    `function AskBpQuestion()\n    sora.menu.create(0, sora.menu_kind.BUTTON_BP, 0, 28)\n    sora.menu.additem(0, "表面的小颗粒都变红的草莓", 10)\n    sora.menu.additem(0, "果蒂下垂的草莓", 20)\n    sora.menu.open(0, -1, -1, sora.menu_mode.LOG_HELP, "")\n    local choice = sora.menu.wait(0)\n    sora.menu.close(0)\n    sora.menu.release(0)\n\n    if choice == 10 then\n        -- 回答正确：给予任务额外 BP\n        sora.quest.set_add_bp(12, 2)\n    end\nend`,
                    `function AskBpQuestion()\n    sora.menu.create(0, sora.menu_kind.BUTTON_BP, 0, 28)\n    sora.menu.additem(0, "Strawberries with red seeds", 10)\n    sora.menu.additem(0, "Strawberries with drooping stems", 20)\n    sora.menu.open(0, -1, -1, sora.menu_mode.LOG_HELP, "")\n    local choice = sora.menu.wait(0)\n    sora.menu.close(0)\n    sora.menu.release(0)\n\n    if choice == 10 then\n        -- Correct answer: award bonus quest BP\n        sora.quest.set_add_bp(12, 2)\n    end\nend`,
                  ),
                  "Lua",
                )}
                ${N(
                  "tip",
                  t("取消返回值与资源释放", "Cancel Value & Cleanup"),
                  t(
                    "当 <code>menu.open</code> 传入 <code>sora.menu_mode.CANCELABLE</code> 且玩家按取消键时，<code>sora.menu.wait(slot)</code> 返回 <code>-1</code>。菜单用完后务必调用 <code>sora.menu.close(slot)</code> 与 <code>sora.menu.release(slot)</code> 释放布局对象。",
                    "When <code>sora.menu_mode.CANCELABLE</code> is set and the player cancels, <code>sora.menu.wait(slot)</code> returns <code>-1</code>. Always call <code>sora.menu.close(slot)</code> and <code>sora.menu.release(slot)</code> when finished.",
                  ),
                )}
              </div>`,
          },
          {
            id: "chara-camera",
            title: t("角色移动、动画与镜头编排", "Characters, Animation & Camera"),
            keywords: "chr.move_to chr.play_animeclip camera push_status pop_status curve chr_move_flag",
            html: `
              <div class="caption">
                <p>${t(
                  "使用 <code>sora.camera.push_status</code> / <code>pop_status</code> 无损接管镜头，搭配 <code>sora.chr_move_flag.*</code> 与 <code>sora.anime_play_flag.*</code> 精确控制角色走位与姿态。",
                  "Take over the camera safely with <code>sora.camera.push_status</code> / <code>pop_status</code>, and choreograph actors using <code>sora.chr_move_flag.*</code> and <code>sora.anime_play_flag.*</code>.",
                )}</p>
              </div>
              <div class="text">
                ${C(
                  t(
                    `function DramaticZoom(actorId)\n    -- 保存当前镜头全部通道\n    sora.camera.push_status(0)\n\n    -- 角色转身朝向玩家并播放循环动画\n    sora.chr.turn_to_chr(actorId, sora.chara.PLAYER, 0.35, 0, sora.curve.EASE_OUT)\n    sora.chr.play_animeclip(actorId, "btl_wait", 0.2, sora.anime_play_flag.LOOP | sora.anime_play_flag.RESTART, 0)\n\n    -- 镜头平滑拉近 + 轻微震动\n    sora.camera.set_distance(5.2, 0.8, sora.curve.COSINE_IN_OUT)\n    sora.camera.vibrate(0.08, 0.08, 0.0, 0.05, 0.4, 0.2, sora.camera_shake_flag.TARGET_ONLY, 0.04, 0)\n    sora.camera.wait(sora.camera_part.DISTANCE)\n\n    sora.sys.wait(0.8)\n\n    -- 1.0 秒平滑恢复原镜头全部通道\n    sora.camera.pop_status(0, 1.0, sora.curve.COSINE_IN_OUT, sora.camera_part.ALL)\n    sora.camera.wait(sora.camera_part.ALL)\nend`,
                    `function DramaticZoom(actorId)\n    -- Snapshot all camera channels\n    sora.camera.push_status(0)\n\n    -- Turn actor toward player and play looping battle idle\n    sora.chr.turn_to_chr(actorId, sora.chara.PLAYER, 0.35, 0, sora.curve.EASE_OUT)\n    sora.chr.play_animeclip(actorId, "btl_wait", 0.2, sora.anime_play_flag.LOOP | sora.anime_play_flag.RESTART, 0)\n\n    -- Smooth dolly-in + target shake\n    sora.camera.set_distance(5.2, 0.8, sora.curve.COSINE_IN_OUT)\n    sora.camera.vibrate(0.08, 0.08, 0.0, 0.05, 0.4, 0.2, sora.camera_shake_flag.TARGET_ONLY, 0.04, 0)\n    sora.camera.wait(sora.camera_part.DISTANCE)\n\n    sora.sys.wait(0.8)\n\n    -- Smoothly restore all camera channels over 1.0s\n    sora.camera.pop_status(0, 1.0, sora.curve.COSINE_IN_OUT, sora.camera_part.ALL)\n    sora.camera.wait(sora.camera_part.ALL)\nend`,
                  ),
                  "Lua",
                )}
              </div>`,
          },
          {
            id: "battle-ai",
            title: t("战斗触发与自定义魔兽 AI", "Event Battles & Custom Monster AI"),
            keywords: "btl.start btl.ai_skill btl.ai_algo btl.ai_summon btl_flag btl_ai_cond btl_ai_target",
            html: `
              <div class="caption">
                <p>${t(
                  "通过 <code>sora.btl.start</code> 可定制剧情战规则（先制、禁止逃跑、无结算画面、剧情败北等），在 <code>script_sc/ai/*.lua</code> 中则可用可读枚举编写 Boss 阶段与智能 AI。",
                  "Configure story encounters with <code>sora.btl.start</code> flags and author readable Boss phases and AI routines in <code>script_sc/ai/*.lua</code>.",
                )}</p>
              </div>
              <div class="text">
                <h3>${t("1. 触发剧情战斗并判定胜负", "1. Launching a Story Battle")}</h3>
                ${C(
                  t(
                    `function StartBossFight()\n    local flags = sora.btl_flag.EVENT_BATTLE | sora.btl_flag.ALLOW_CONTINUE | sora.btl_flag.SHOW_RESULT\n    sora.btl.start("btl_boss_area", "mp0000_btl", flags)\n    sora.btl.wait_end()\n    if sora.btl.get_sys_info(sora.btl_sys_info.TURN_FLOW_RESULT) == sora.btl_result_mode.VICTORY then\n        sora.sys.set_flag(1200)\n    end\nend`,
                    `function StartBossFight()\n    local flags = sora.btl_flag.EVENT_BATTLE | sora.btl_flag.ALLOW_CONTINUE | sora.btl_flag.SHOW_RESULT\n    sora.btl.start("btl_boss_area", "mp0000_btl", flags)\n    sora.btl.wait_end()\n    if sora.btl.get_sys_info(sora.btl_sys_info.TURN_FLOW_RESULT) == sora.btl_result_mode.VICTORY then\n        sora.sys.set_flag(1200)\n    end\nend`,
                  ),
                  "Lua",
                )}
                <h3>${t("2. 自定义 AI 行动规则（Routine00）", "2. Custom AI Routine (Routine00)")}</h3>
                ${C(
                  t(
                    `function Routine00()\n    -- HP <= 50% 时优先对咏唱中的目标释放强力打断技（最多 2 次）\n    sora.btl.ai_algo(\n        1002, "E", 100, 2,\n        sora.btl_ai_cond.HP, 50, 0,\n        sora.btl_ai_target.ARIA, 0, 0\n    )\n    -- 常规 40% 概率选取范围内命中人数最多的落点放范围技\n    sora.btl.ai_algo(\n        1001, "", 40, 255,\n        sora.btl_ai_cond.RANDOM, 0, 0,\n        sora.btl_ai_target.MANY, 0, 0\n    )\n    -- 兜底普攻最近目标\n    sora.btl.ai_algo(\n        1000, "", 100, 255,\n        sora.btl_ai_cond.RANDOM, 0, 0,\n        sora.btl_ai_target.NEAR, 0, 0\n    )\nend`,
                    `function Routine00()\n    -- Below 50% HP, interrupt casting targets up to 2 times\n    sora.btl.ai_algo(\n        1002, "E", 100, 2,\n        sora.btl_ai_cond.HP, 50, 0,\n        sora.btl_ai_target.ARIA, 0, 0\n    )\n    -- 40% chance to cast AoE on position hitting the most allies\n    sora.btl.ai_algo(\n        1001, "", 40, 255,\n        sora.btl_ai_cond.RANDOM, 0, 0,\n        sora.btl_ai_target.MANY, 0, 0\n    )\n    -- Fallback basic attack on nearest target\n    sora.btl.ai_algo(\n        1000, "", 100, 255,\n        sora.btl_ai_cond.RANDOM, 0, 0,\n        sora.btl_ai_target.NEAR, 0, 0\n    )\nend`,
                  ),
                  "Lua",
                )}
              </div>`,
          },
          {
            id: "items-quests",
            title: t("队伍、装备、委托与 sora.id.* 查表", "Party, Equipment, Quests & sora.id.*"),
            keywords: "party.join chrstatus.set_equip equip_slot quest.set_state sora.id.item sora.id.chara",
            html: `
              <div class="caption">
                <p>${t(
                  "结合 <code>sora.id.*</code> 与 <code>party_flag</code> / <code>equip_slot</code> / <code>quest_state</code> 枚举，可彻底告别晦涩的数字 ID。",
                  "Combine <code>sora.id.*</code> with <code>party_flag</code>, <code>equip_slot</code>, and <code>quest_state</code> to write completely self-documenting gameplay logic.",
                )}</p>
              </div>
              <div class="text">
                ${C(
                  t(
                    `function SetupGuestAndReward()\n    local guest = sora.id.chara["雪拉扎德"]\n    -- 以临时客座身份入队并立即应用队伍模型\n    sora.party.join(guest, -1, sora.party_flag.GUEST)\n    sora.party.apply_charas(sora.party_apply_flag.IMMEDIATE)\n\n    -- 为艾丝蒂尔装备饰品并全回复状态\n    local estelle = sora.id.chara["艾丝蒂尔"]\n    sora.chrstatus.set_equip(estelle, sora.equip_slot.ACCESSORY_1, sora.id.item["绿色坠饰"])\n    sora.chrstatus.set(estelle, sora.chrstatus_kind.RESTORE_ALL, 0)\n\n    -- 推进并完成委托任务\n    local qid = 12\n    sora.quest.set_flag(qid, 3)\n    sora.quest.set_state(qid, sora.quest_state.DONE)\nend`,
                    `function SetupGuestAndReward()\n    local guest = sora.id.chara["Scherazard"] or sora.id.chara["雪拉扎德"]\n    -- Add as temporary guest and immediately rebuild field actors\n    sora.party.join(guest, -1, sora.party_flag.GUEST)\n    sora.party.apply_charas(sora.party_apply_flag.IMMEDIATE)\n\n    -- Equip accessory on Estelle and restore HP/EP/CP\n    local estelle = sora.id.chara["Estelle"] or sora.id.chara["艾丝蒂尔"]\n    sora.chrstatus.set_equip(estelle, sora.equip_slot.ACCESSORY_1, sora.id.item["Proxy Puppet"] or sora.id.item["替身傀儡"])\n    sora.chrstatus.set(estelle, sora.chrstatus_kind.RESTORE_ALL, 0)\n\n    -- Advance step and mark quest complete\n    local qid = 12\n    sora.quest.set_flag(qid, 3)\n    sora.quest.set_state(qid, sora.quest_state.DONE)\nend`,
                  ),
                  "Lua",
                )}
              </div>`,
          },
        ],
      },

      // ==================== CHAPTER 4: TOOLCHAIN & TROUBLESHOOTING ====================
      {
        id: "tools",
        label: "TOOLS & DEBUG",
        tab: t("工具链与排错", "Toolchain & Debug"),
        topics: [
          {
            id: "scp2lua",
            title: t("scp2lua 反编译与元数据工具链", "scp2lua Decompiler & Meta Toolchain"),
            keywords: "scp2lua convert batch gen-meta gen-tables cli decompile",
            html: `
              <div class="caption">
                <p>${t(
                  "配套的 <code>scp2lua</code> 工具链可直接从游戏 PAC 解包反编译全部 789 份原版脚本，并重新生成 <code>sora.meta.lua</code> 与本地 <code>sora.id.*</code> 查表。",
                  "The companion <code>scp2lua</code> toolchain decompiles all 789 vanilla scripts directly from game PACs and regenerates <code>sora.meta.lua</code> and local <code>sora.id.*</code> tables.",
                )}</p>
              </div>
              <div class="text">
                <h3>${t("常用命令速查", "CLI Cheat Sheet")}</h3>
                ${C(
                  `# 1. ${t("批量反编译游戏内全部 789 份原版脚本作为参考", "Batch-decompile all 789 vanilla scripts from game PACs")}
python3 -m scp2lua batch --game sora1st --game-dir "<GAME_DIR>" -o "<GAME_DIR>/sora_ext/mods/vanilla_lua"

# 2. ${t("反编译单个 .dat 脚本", "Decompile a single .dat script")}
python3 -m scp2lua convert --game sora1st path/to/mp0000.dat -o mp0000.lua

# 3. ${t("从游戏数据表生成 sora.id.* 查表与 tables.meta.lua", "Generate sora.id.* tables & tables.meta.lua from game PACs")}
python3 -m scp2lua gen-tables --game sora1st --game-dir "<GAME_DIR>" --runtime-dir "<GAME_DIR>/sora_ext/runtime"

# 4. ${t("重新生成 sora_runtime.lua 与双语 sora.meta.lua", "Regenerate sora_runtime.lua and bilingual sora.meta.lua")}
python3 -m scp2lua gen-meta --game sora1st --default-lang zh-CN --validate`,
                  "Shell",
                  false,
                )}
              </div>`,
          },
          {
            id: "troubleshooting",
            title: t("常见问题与排错清单", "Troubleshooting & FAQ"),
            keywords: "debug logs error attempt to index nil instruction limit varout hot reload",
            html: `
              <div class="caption">
                <p>${t(
                  "脚本运行错误不会静默吞掉：所有编译报错、运行堆栈与热重载状态都会写入 <code>&lt;游戏目录&gt;/logs/sora_1str_*.log</code>，按标签 <code>[LuaRuntime]</code> / <code>[LuaProgram]</code> / <code>[LuaThread]</code> / <code>[LuaHotReload]</code> 检索即可秒定位。",
                  "Script errors are never swallowed silently: compile errors, Lua stack tracebacks, and hot-reload status are logged to <code>&lt;GAME_DIR&gt;/logs/sora_1str_*.log</code> under <code>[LuaRuntime]</code> / <code>[LuaProgram]</code> / <code>[LuaThread]</code> / <code>[LuaHotReload]</code>.",
                )}</p>
              </div>
              <div class="text">
                <h3>${t("高频排错对照表", "Common Errors & Fixes")}</h3>
                <table class="tbl">
                  <tr><th>${t("报错现象", "Symptom")}</th><th>${t("根因", "Cause")}</th><th>${t("解决方法", "Fix")}</th></tr>
                  <tr><td class="mono">attempt to index a nil value (field 'menu_kind' / 'anime_play_flag' ...)</td><td>${t("当前运行的是旧版 <code>sora_1str.exe</code>，其内嵌的 <code>sora_runtime.lua</code> 尚未包含新版枚举表，而磁盘上热重载了新反编译的脚本。", "Running an older <code>sora_1str.exe</code> whose embedded <code>sora_runtime.lua</code> predates newly added enums.")}</td><td>${t("关闭旧进程并重启最新版 <code>sora_1str.exe</code>。", "Close the old game process and launch the latest <code>sora_1str.exe</code>.")}</td></tr>
                  <tr><td class="mono">script aborted: instruction limit exceeded</td><td>${t("单次恢复执行超过 1,000,000 条 Lua 指令（常见于 <code>while true</code> 循环内漏写 <code>sora.sys.wait</code>）。", "Exceeded 1,000,000 Lua instructions in a single resume (usually a <code>while true</code> loop without yielding).")}</td><td>${t("在轮询循环内加入 <code>sora.sys.wait(0.0)</code>（每帧让出一次）。", "Add <code>sora.sys.wait(0.0)</code> inside polling loops to yield each frame.")}</td></tr>
                  <tr><td class="mono">sora.cmd(..., varout) expected sora.ref</td><td>${t("向带有 <code>varout</code> 标记的参数直接传入了普通数字/变量而非 <code>sora.ref(...)</code>。", "Passed a plain number/variable to a <code>varout</code> parameter instead of <code>sora.ref(...)</code>.")}</td><td>${t("改用 <code>local x = sora.ref(0.0)</code> 并在调用后读取 <code>x.v</code>。", "Wrap with <code>local x = sora.ref(0.0)</code> and read <code>x.v</code> after the call.")}</td></tr>
                  <tr><td class="mono">attempt to modify read-only table</td><td>${t("尝试改写 <code>sora.*</code>、<code>sora.id.*</code> 或 <code>math/string/table</code> 等受冻结只读表。", "Attempted to mutate frozen read-only tables like <code>sora.*</code>, <code>sora.id.*</code>, or stdlib tables.")}</td><td>${t("将自定义状态存入 <code>local</code> 变量或 <code>globals.*</code>。", "Store mutable state in <code>local</code> variables or <code>globals.*</code>.")}</td></tr>
                  <tr><td>${t("保存 .lua 后没有热重载", "File saved but did not hot-reload")}</td><td>${t("1) <code>config.json</code> 未开启 <code>lua_hot_reload</code>；2) 该脚本当前未被游戏加载；3) 存在语法错误被回滚（见日志）。", "1) <code>lua_hot_reload</code> is false; 2) script is not currently loaded; 3) syntax error rolled back (check log).")}</td><td>${t("在日志中搜索 <code>[LuaHotReload]</code> 与 <code>[LuaProgram]</code> 确认编译状态。", "Search the log for <code>[LuaHotReload]</code> and <code>[LuaProgram]</code>.")}</td></tr>
                </table>
              </div>`,
          },
        ],
      },
    ];
  }

  Manual.registerFactory((lang) => {
    const en = lang === "en";
    return {
      id: "lua-guide",
      group: en ? "LUA SCRIPT SDK" : "LUA 脚本 SDK",
      title: en ? "Lua Script SDK Guide" : "Lua 脚本开发指南",
      summary: en
        ? "Quickstart, Mod layout, VS Code LuaLS setup, hot-reload, Lua 5.4 runtime & sandbox rules, practical recipes, and troubleshooting."
        : "从零上手 OpenSora1st Lua 5.4 脚本开发：目录配置、LuaLS 补全、热重载、运行时/沙箱规则、实战范例与排错指南。",
      chapters: buildChapters(lang).map((ch) => ({
        ...ch,
        topics: ch.topics.map((tp) => ({
          ...tp,
          mount: (body) => UI.bindCopyButtons(body, lang),
        })),
      })),
    };
  });
})();
