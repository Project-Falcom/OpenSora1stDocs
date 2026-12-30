"use strict";

SdkDocs.registerSection((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const D = window.LUA_SDK_DATA;
  const { codeBlock, callout, tableWrap, cmdHref, enumHref } = SdkDocs;

  return {
    id: "guide",
    navLabel: t("开发指南", "SDK Guide"),
    defaultPage: "overview",
    groups: [
      /* ================================================================= */
      /* 1. Getting Started                                                */
      /* ================================================================= */
      {
        title: t("快速上手", "Getting Started"),
        pages: [
          {
            id: "overview",
            title: t("SDK 概览与架构", "Overview & Architecture"),
            summary: t("OpenSora1st Lua 5.4.7 引擎定位、核心能力与最小示例", "Engine overview, capabilities, and minimal runnable script"),
            keywords: "overview architecture lua 5.4 sandbox scp mod",
            render: () => `
              <h1>${t("SDK 概览与架构", "SDK Overview & Architecture")}</h1>
              <p class="doc-lead">${t(
                `OpenSora1st 内置一套完整的 Lua 5.4.7 沙箱脚本引擎，可与原版 <code>#scp</code> 字节码脚本无缝共存、双向互调，并配套 ${D.stats.commands} 条强类型 API、${D.stats.enums} 组引擎枚举、<code>sora.id.*</code> 查表、VS Code LuaLS 智能补全与实时热重载。`,
                `OpenSora1st embeds a sandboxed Lua 5.4.7 scripting engine that coexists seamlessly with vanilla <code>#scp</code> bytecode scripts, backed by ${D.stats.commands} typed APIs, ${D.stats.enums} engine enums, <code>sora.id.*</code> lookup tables, VS Code LuaLS completion, and live hot-reload.`
              )}</p>
              <h2>${t("核心特性一览", "Key Capabilities")}</h2>
              ${tableWrap(`<table class="tbl">
                <thead><tr><th>${t("模块", "Component")}</th><th>${t("能力说明", "Capability")}</th></tr></thead>
                <tbody>
                  <tr><td><strong>${t("运行时引擎", "Runtime")}</strong></td><td>${t("每个脚本线程使用独立 Lua 协程，按帧与引擎状态机协作调度；原生支持 <code>sora.sys.wait</code>、动画/镜头等待与异步加载。", "Each script thread runs in its own Lua coroutine cooperatively scheduled with engine state machines, supporting frame waits and async loads.")}</td></tr>
                  <tr><td><strong>${t("原生兼容 #scp", "Native #scp Interop")}</strong></td><td>${t("Mod 只需要写想改的单个 <code>.lua</code> 文件，其余未覆写脚本继续运行原版 <code>.dat</code>，两者之间 <code>sora.call</code>、<code>sora.goto_script</code> 与 <code>globals</code> 100% 互通。", "Override only the scripts you want in <code>.lua</code>; all untouched scripts stay on vanilla <code>.dat</code> with full <code>sora.call</code>, <code>sora.goto_script</code>, and <code>globals</code> interop.")}</td></tr>
                  <tr><td><strong>${t("完整强类型 SDK", "Typed SDK")}</strong></td><td>${t(`内置 <a href="#/api/overview">${D.stats.groups} 个命令组 / ${D.stats.commands} 条 API</a>、<a href="#/enums/index">${D.stats.enums} 组引擎枚举</a>、<a href="#/enums/chara">${D.stats.chara} 个 <code>sora.chara</code> 常量</a> 与 <a href="#/enums/id-tables">5 张 <code>sora.id.*</code> 名称查表</a>。`, `Includes <a href="#/api/overview">${D.stats.groups} command groups / ${D.stats.commands} APIs</a>, <a href="#/enums/index">${D.stats.enums} engine enums</a>, <a href="#/enums/chara">${D.stats.chara} <code>sora.chara</code> constants</a>, and <a href="#/enums/id-tables">5 <code>sora.id.*</code> lookup tables</a>.`)}</td></tr>
                  <tr><td><strong>${t("实时热重载", "Live Hot-Reload")}</strong></td><td>${t("游戏运行中保存 <code>.lua</code> 文件后 0.25 秒内自动重新编译并生效，无需重启游戏；ANI 动画脚本支持自动安全重启线程。", "Save any <code>.lua</code> file while playing and changes recompile within 0.25s without restarting; ANI threads safely restart automatically.")}</td></tr>
                  <tr><td><strong>${t("安全沙箱", "Hardened Sandbox")}</strong></td><td>${t("禁用文件系统/系统命令/字节码加载，强制每帧指令预算（100 万条）与内存上限（单 VM 16 MB / 全局 64 MB），确保异常脚本不会拖垮游戏进程。", "No filesystem/OS/bytecode access; enforces per-resume instruction budgets (1,000,000) and memory caps (16 MB/VM, 64 MB total).")}</td></tr>
                </tbody>
              </table>`)}
              <h2>${t("最小可运行示例", "Minimal Runnable Script")}</h2>
              ${codeBlock(`-- ${t("放在 sora_ext/mods/my_mod/script_sc/scena/mp0000.lua 中", "Place in sora_ext/mods/my_mod/script_sc/scena/mp0000.lua")}
-- ${t("保存文件即可在游戏内热重载生效", "Save to hot-reload directly inside the running game")}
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
            title: t("目录结构与 Mod 配置", "Directory Layout & Mod Config"),
            summary: t("sora_ext/ 目录结构、config.json 与 mods.json 优先级规则", "sora_ext/ layout, config.json, and mods.json priority"),
            keywords: "setup sora_ext config.json mods.json load order mod",
            render: () => `
              <h1>${t("目录结构与 Mod 配置", "Directory Layout & Mod Config")}</h1>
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
    ├── config.json                     # ${t("引擎总开关（Lua 与热重载）", "Master engine switches")}
    ├── runtime/
    │   ├── id/                         # item.lua / skill.lua / quest.lua / bgm.lua / se.lua
    │   └── meta/
    │       ├── zh-CN/sora.meta.lua     # ${t("中文 LuaLS 类型声明", "Chinese LuaLS type defs")}
    │       └── en/sora.meta.lua        # ${t("英文 LuaLS 类型声明", "English LuaLS type defs")}
    └── mods/
        ├── mods.json                   # ${t("Mod 启用状态与加载优先级", "Enabled mods & priority")}
        ├── vanilla_lua/                # ${t("反编译的 789 个原版脚本参考", "789 decompiled vanilla scripts")}
        └── my_mod/
            ├── .luarc.json             # ${t("VS Code LuaLS 配置", "VS Code LuaLS config")}
            └── script_sc/              # ${t("语言目录（script_sc / script_en / script_ja ...）", "Language folder")}
                ├── scena/              # ${t("剧情与地图脚本", "Scenario & map scripts")}
                ├── ani/                # ${t("角色/NPC 待机与演出脚本", "Actor ANI scripts")}
                ├── btl/                # ${t("战斗与魔兽 AI 脚本", "Battle & monster AI scripts")}
                └── system/             # ${t("系统/公共脚本", "System & common scripts")}`, "Directory", false)}
              <h2><code>sora_ext/config.json</code></h2>
              ${codeBlock(`{
  "lua_script_enabled": true,
  "lua_hot_reload": true
}`, "JSON", false)}
              <h2><code>sora_ext/mods/mods.json</code></h2>
              <p>${t(
                "列表靠前的 Mod 优先级更高：若 <code>my_mod</code> 与 <code>vanilla_lua</code> 同时存在同名 <code>.lua</code>，引擎优先加载靠前的 <code>my_mod</code>；未在任何 Mod 中找到 <code>.lua</code> 时自动回退到原版 <code>.dat</code>。",
                "Earlier entries take higher priority. If both <code>my_mod</code> and <code>vanilla_lua</code> define the same <code>.lua</code> path, <code>my_mod</code> wins. Missing scripts fall back to vanilla <code>.dat</code>."
              )}</p>
              ${codeBlock(`{
  "mods": [
    { "id": "my_mod", "enabled": true },
    { "id": "vanilla_lua", "enabled": false }
  ]
}`, "JSON", false)}
              ${callout("warn", t("路径安全限制", "Path Security Rules"), t(
                "Mod 根目录和脚本相对路径禁止 <code>..</code> 越权、符号链接逃逸与非 UTF-8 字节码（<code>0x1B</code> 头）。支持 UTF-8 BOM 自动剥离；单个 <code>.lua</code> 文件上限 4 MB，<code>mods.json</code> 上限 1 MB。",
                "Directory traversal (<code>..</code>), symlink escapes, and precompiled bytecode (<code>0x1B</code> header) are rejected. UTF-8 BOM is stripped automatically. Max file size: 4 MB per <code>.lua</code>, 1 MB for <code>mods.json</code>."
              ))}
            `,
          },
          {
            id: "luals",
            title: t("VS Code 与 LuaLS 智能补全", "VS Code & LuaLS IntelliSense"),
            summary: t("配置 sumneko.lua 获得全部 763 条 API、84 组枚举与双语悬停文档", "Configure sumneko.lua for full 763-API & 84-enum IntelliSense"),
            keywords: "vscode luals luarc.json sumneko completion meta sora.meta.lua",
            render: () => `
              <h1>${t("VS Code 与 LuaLS 智能补全", "VS Code & LuaLS IntelliSense")}</h1>
              <p class="doc-lead">${t(
                "安装 VS Code 官方 <code>Lua (sumneko.lua)</code> 扩展并在 Mod 目录放入 <code>.luarc.json</code>，即可获得全部 763 条命令、84 组枚举、参数默认值与中英双语悬停说明。",
                "Install the VS Code <code>Lua (sumneko.lua)</code> extension and add <code>.luarc.json</code> to get autocomplete, type checking, and hover docs for all 763 commands and 84 enums."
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
  "hint.enable": true,
  "hint.paramName": "All"
}`, "JSON", false)}
              ${callout("tip", t("切换英文悬停提示", "Switching to English Hover Docs"), t(
                "只需将 <code>workspace.library</code> 中的 <code>../../runtime/meta/zh-CN</code> 改为 <code>../../runtime/meta/en</code> 即可获得完整英文声明。",
                "Change <code>../../runtime/meta/zh-CN</code> to <code>../../runtime/meta/en</code> in <code>workspace.library</code> for full English type annotations."
              ))}
              <h2>${t("为什么禁用 lowercase-global？", "Why disable lowercase-global?")}</h2>
              <p>${t(
                "OpenSora1st 脚本入口函数（如 <code>Init</code>、<code>Talk_01</code>、<code>TK_Estelle</code>）与原版 <code>#scp</code> 约定一致，都是挂在模块环境上的顶层函数；同时 <code>globals</code> 声明的共享变量也在当前脚本环境中读写。",
                "Script entry functions (e.g., <code>Init</code>, <code>Talk_01</code>, <code>TK_Estelle</code>) live in the per-program script environment just like vanilla <code>#scp</code> functions."
              )}</p>
            `,
          },
          {
            id: "hot-reload",
            title: t("实时热更新工作流", "Live Hot-Reload Workflow"),
            summary: t("0.25 秒轮询、安全回滚、ANI 重启与热重载限制", "0.25s polling, atomic rollback, ANI restart, and reload rules"),
            keywords: "hot reload watch compile rollback ani thread restart",
            render: () => `
              <h1>${t("实时热更新工作流", "Live Hot-Reload Workflow")}</h1>
              <p class="doc-lead">${t(
                "在 <code>sora_ext/config.json</code> 中启用 <code>lua_hot_reload: true</code> 后，引擎每 <code>0.25</code> 秒检查已加载脚本和 <code>mods.json</code> 的时间戳变化，自动完成增量重编译。",
                "With <code>lua_hot_reload: true</code> in <code>sora_ext/config.json</code>, the engine polls loaded scripts and <code>mods.json</code> every <code>0.25s</code> and hot-recompiles changes automatically."
              )}</p>
              <h2>${t("热重载执行语义", "Hot-Reload Behavior")}</h2>
              ${tableWrap(`<table class="tbl">
                <thead><tr><th>${t("场景", "Scenario")}</th><th>${t("引擎行为", "Engine Behavior")}</th></tr></thead>
                <tbody>
                  <tr><td><strong>${t("编辑已加载的 .lua", "Editing a loaded .lua")}</strong></td><td>${t("重新解析函数签名与全局变量表并替换字节码块；已存在的 <code>globals.*</code> 运行时数值自动保留，新增全局变量按初值追加。", "Recompiles bytecode and updates synthetic metadata; existing <code>globals.*</code> live values are preserved while new globals are appended.")}</td></tr>
                  <tr><td><strong>${t("语法或编译错误", "Syntax / compile error")}</strong></td><td>${t("保留旧版本字节码继续运行，错误信息写入 <code>logs/sora_1str_*.log</code>，不会导致闪退。", "Previous compiled chunk stays active; error details are logged to <code>logs/sora_1str_*.log</code> without crashing.")}</td></tr>
                  <tr><td><strong>${t("正在执行的线程", "Running threads")}</strong></td><td>${t("普通剧情/系统线程等待当前调用结束或下次进入函数时使用新代码；ANI 动画线程会自动安全停止并按新脚本重启。", "Ordinary event/system threads pick up new code on next entry; ANI threads safely stop and restart with the new chunk.")}</td></tr>
                  <tr><td><strong>${t("修改 mods.json", "Editing mods.json")}</strong></td><td>${t("重新扫描全部启用 Mod 的优先级索引；若某脚本被移除或禁用，相关引用线程会被安全终止。", "Re-indexes enabled mods by priority; threads referencing newly unloaded Lua programs are terminated safely.")}</td></tr>
                  <tr><td><strong>${t("异步加载窗口期", "Async-loading threads")}</strong></td><td>${t("若后台线程正在执行异步任务（<code>disabled_ == true</code>），重载会延后至下一帧待异步完成后自动重试。", "If a referencing thread is busy in an async task, reload defers and retries automatically once it finishes.")}</td></tr>
                </tbody>
              </table>`)}
              ${callout("note", t("查看重载结果", "Verifying Reloads"), t(
                "每次热重载都会在 <code>logs/sora_1str_*.log</code> 打印 <code>[LuaHotReload]</code> 与 <code>[LuaProgram]</code> 日志，写 Mod 时建议用 <code>Get-Content -Wait</code> 或 <code>tail -f</code> 实时挂着看日志。",
                "Every reload logs under <code>[LuaHotReload]</code> and <code>[LuaProgram]</code> in <code>logs/sora_1str_*.log</code>. Tail the log file while iterating."
              ))}
            `,
          },
        ],
      },

      /* ================================================================= */
      /* 2. Runtime Model                                                  */
      /* ================================================================= */
      {
        title: t("运行时机制", "Runtime Model"),
        pages: [
          {
            id: "execution",
            title: t("协程执行与线程槽", "Coroutines & Thread Slots"),
            summary: t("引擎脚本线程如何映射为 Lua 协程、帧让出与多槽并发", "How engine script threads map to Lua coroutines, yields, and slots"),
            keywords: "coroutine thread slot yield resume wait async frames",
            render: () => `
              <h1>${t("协程执行与线程槽", "Coroutines & Thread Slots")}</h1>
              <p class="doc-lead">${t(
                "OpenSora1st 复用原版 <code>fdk::script::Thread</code> 调度器：每个活跃脚本线程在共享或独立 Lua VM 上创建一个协程（<code>lua_newthread</code>），遇到等待类命令时通过 <code>lua_yieldk</code> 让出控制权。",
                "OpenSora1st reuses the native <code>fdk::script::Thread</code> scheduler: each active script thread owns a Lua coroutine that yields via <code>lua_yieldk</code> whenever a command waits across frames."
              )}</p>
              <h2>${t("同步命令 vs 跨帧等待命令", "Immediate vs. Yielding Commands")}</h2>
              <ul>
                <li>${t("<strong>同步命令</strong>：例如 <code>sora.sys.flag</code>、<code>sora.chr.set_pos</code>、<code>sora.item.add</code>，在当前帧内立刻完成并返回结果，不发生协程切换。", "<strong>Immediate commands</strong> (e.g., <code>sora.sys.flag</code>, <code>sora.chr.set_pos</code>, <code>sora.item.add</code>) complete in the current frame without yielding.")}</li>
                <li>${t("<strong>等待类命令</strong>：例如 <code>sora.sys.wait</code>、<code>sora.mes.wait_prompt</code>、<code>sora.menu.wait</code>、<code>sora.camera.wait</code>，协程自动让出，待引擎条件满足后在后续帧恢复执行。", "<strong>Yielding commands</strong> (e.g., <code>sora.sys.wait</code>, <code>sora.mes.wait_prompt</code>, <code>sora.menu.wait</code>, <code>sora.camera.wait</code>) suspend the coroutine and resume on the frame the engine completes.")}</li>
              </ul>
              <h2>${t("多槽并发（线程槽）", "Concurrent Thread Slots")}</h2>
              <p>${t(
                "角色脚本支持在不同槽位并行运行多个函数（例如槽位 1 播放镜头运镜、槽位 2 播放角色动作，主线程等待两者完成）：",
                "Actor scripts can run functions concurrently across thread slots (e.g. slot 1 for motion, slot 2 for camera) and join them:"
              )}</p>
              ${codeBlock(`-- ${t("在角色槽位 1 上并行启动 MoveActor，主线程同时等待其结束", "Run MoveActor on slot 1 while main thread coordinates")}
sora.chr.play_anime(sora.chara.ESTELLE, 1, "MoveActor")
sora.sys.wait(0.2)
sora.sys.wait_terminate(sora.chara.ESTELLE, 1)`, "Lua")}
              ${callout("warn", t("轮询循环必须让出帧", "Polling Loops Must Yield"), t(
                "单次恢复执行的指令预算上限为 <code>1,000,000</code> 条。任何 <code>while true do ... end</code> 轮询循环都必须包含 <code>sora.sys.wait(0.0)</code> 或 <code>sora.sys.wait_f(1)</code>，否则会触发预算中止。",
                "Each resume has a hard budget of <code>1,000,000</code> VM instructions. Any polling loop must call <code>sora.sys.wait(0.0)</code> or <code>sora.sys.wait_f(1)</code> each iteration."
              ))}
            `,
          },
          {
            id: "globals-types",
            title: t("全局变量与 #scp 类型映射", "Globals & #scp Type Mapping"),
            summary: t("globals.* 持久化同步、30-bit 整数/浮点与默认参数发现规则", "globals.* sync, 30-bit int/float encoding, and default param discovery"),
            keywords: "globals types integer float string sora.float default params scp",
            render: () => `
              <h1>${t("全局变量与 #scp 类型映射", "Globals & #scp Type Mapping")}</h1>
              <p class="doc-lead">${t(
                "Lua 脚本通过 <code>globals.名称</code> 读写所属 <code>Program</code> 的原生 <code>#scp</code> 全局变量槽；加载脚本时引擎会通过发现模式自动构造与原版 <code>.dat</code> 等价的符号表与默认参数表。",
                "Lua scripts read and write native <code>#scp</code> program globals via <code>globals.name</code>. At load time, discovery mode extracts the synthetic global table and function default values."
              )}</p>
              <h2>${t("数值与类型映射", "Value & Type Mapping")}</h2>
              ${tableWrap(`<table class="tbl">
                <thead><tr><th>Lua</th><th>#scp</th><th>${t("注意事项", "Notes")}</th></tr></thead>
                <tbody>
                  <tr><td><code>integer</code></td><td><code>Int</code> (30-bit signed)</td><td>${t("原版 <code>#scp</code> 整数为 30 位有符号整数（高 2 位作类型标签）。", "Native <code>#scp</code> integers are 30-bit signed (top 2 bits store the type tag).")}</td></tr>
                  <tr><td><code>number</code> / <code>sora.float(x)</code></td><td><code>Float</code> (30-bit float)</td><td>${t("当接口需要显式区分 <code>Float(1.0)</code> 与 <code>Int(1)</code> 时，使用 <code>sora.float(1.0)</code>（或写 <code>1.0</code> 浮点字面量）。", "Use <code>sora.float(1.0)</code> or a float literal <code>1.0</code> when an API distinguishes float from integer.")}</td></tr>
                  <tr><td><code>boolean</code></td><td><code>Int(1 / 0)</code></td><td>${t("传给命令时 <code>true</code>→<code>1</code>、<code>false</code>→<code>0</code>。", "Encoded as <code>1</code> / <code>0</code> across the bridge.")}</td></tr>
                  <tr><td><code>string</code></td><td>${t("字符串池偏移 / 驻留串", "String pool / interned string")}</td><td>${t("写入 <code>globals.*</code> 的字符串自动驻留到全局只增不减的 StringPool。", "Strings written to <code>globals.*</code> are interned in the runtime StringPool.")}</td></tr>
                  <tr><td><code>nil</code></td><td><code>Int(0)</code></td><td>${t("读取未初始化全局槽返回 <code>0</code>。", "Uninitialized global slots default to <code>0</code>.")}</td></tr>
                </tbody>
              </table>`)}
              <h2>${t("声明全局变量与默认参数", "Declaring Globals & Default Parameters")}</h2>
              ${codeBlock(`-- ${t("在文件顶层初始化 globals.*，引擎会在编译发现阶段为其分配 #scp 槽位", "Initialize globals.* at top level so discovery allocates #scp slots")}
globals.talk_count = 0
globals.last_label = ""

-- ${t("标准默认参数写法：引擎会识别 if x == nil then x = 常量 end 并生成 #scp 默认参数表", "Standard default parameter guard recognized by #scp synthetic header builder")}
function Greet(actor, times)
    if actor == nil then actor = sora.chara.OWNER end
    if times == nil then times = 1 end
    globals.talk_count = globals.talk_count + times
end`, "Lua")}
              ${callout("tip", t("默认参数守卫识别规则", "Default Parameter Guard Rule"), t(
                "仅紧邻函数头的 <code>if param == nil then param = 常量 end</code>（且右侧为整数/十六进制整数/浮点/布尔/字符串常量）会被识别为 <code>#scp</code> 默认参数；赋值目标不是参数本身（如 <code>globals.flag = 1</code>）不会被误判。",
                "Only leading <code>if param == nil then param = literal end</code> guards where the LHS matches the parameter name are extracted as <code>#scp</code> defaults."
              ))}
            `,
          },
          {
            id: "varout",
            title: t("sora.ref 与 varout 回写参数", "sora.ref & varout Parameters"),
            summary: t("如何在 Lua 中接收引擎命令通过栈偏移回写的多个输出值", "Receiving out-parameters written back by engine commands"),
            keywords: "varout sora.ref sora.field_ref out param reference get_joint_pos",
            render: () => `
              <h1><code>sora.ref</code> ${t("与 varout 回写参数", "& varout Parameters")}</h1>
              <p class="doc-lead">${t(
                "在原版 <code>#scp</code> 中，部分引擎命令（如 <code>sora.chr.get_joint_pos</code>）通过“传入栈槽偏移”把多个结果写回调用方变量。Lua 无法直接按引用传普通局部变量，因此 SDK 提供 <code>sora.ref</code> 与 <code>sora.field_ref</code> 两种引用对象。",
                "Several engine commands write multiple output values back through stack-slot offsets (<code>varout</code>). Since Lua locals are passed by value, the SDK provides <code>sora.ref</code> and <code>sora.field_ref</code>."
              )}</p>
              <h2>${t("基础用法：sora.ref(初值)", "Basic Usage: sora.ref(initial)")}</h2>
              ${codeBlock(`-- ${t("读取玩家关节世界坐标", "Read a character's joint world position")}
local x = sora.ref(0.0)
local y = sora.ref(0.0)
local z = sora.ref(0.0)

sora.chr.get_joint_pos(sora.chara.PLAYER, "head", x, y, z)
print("head pos:", x.v, y.v, z.v)`, "Lua")}
              <h2>${t("直接回写表字段：sora.field_ref(table, key)", "Writing Back to a Table Field: sora.field_ref")}</h2>
              <p>${t(
                "若希望命令直接把输出写入 <code>globals</code> 或某个 Lua 表的指定字段，可使用 <code>sora.field_ref(tbl, key)</code>：",
                "To let a command write directly into <code>globals</code> or any Lua table field, use <code>sora.field_ref(tbl, key)</code>:"
              )}</p>
              ${codeBlock(`local pos = { x = 0.0, y = 0.0, z = 0.0 }
sora.chr.get_joint_pos(
    sora.chara.PLAYER,
    "root",
    sora.field_ref(pos, "x"),
    sora.field_ref(pos, "y"),
    sora.field_ref(pos, "z")
)
print(pos.x, pos.y, pos.z)`, "Lua")}
              ${callout("warn", t("常见错误", "Common Pitfall"), t(
                "在 API 文档中标有 <code>sora.ref / field_ref</code> 徽章的参数必须传入引用对象；直接传普通数字或字符串会抛出 <code>expected sora.ref</code> 运行时错误。",
                "Parameters tagged with <code>sora.ref / field_ref</code> in the API reference require a reference object; passing a plain number throws a runtime error."
              ))}
            `,
          },
          {
            id: "cross-call",
            title: t("跨脚本调用与混合执行", "Cross-Script Calls & Interop"),
            summary: t("sora.call / sora.call_return / sora.goto_script 与 #scp 双向互调", "sora.call, sora.call_return, sora.goto_script, and #scp interop"),
            keywords: "call call_return goto_script cross script interop common dat",
            render: () => `
              <h1>${t("跨脚本调用与混合执行", "Cross-Script Calls & Interop")}</h1>
              <p class="doc-lead">${t(
                "Lua 脚本与原版 <code>#scp</code> 字节码共享同一调用栈与程序注册表，支持 Lua → Lua、Lua → #scp、#scp → Lua 任意组合调用。",
                "Lua and vanilla <code>#scp</code> bytecode share the same call stack and program registry, enabling Lua → Lua, Lua → #scp, and #scp → Lua calls seamlessly."
              )}</p>
              <h2>${t("三种跨脚本调用原语", "Three Cross-Script Primitives")}</h2>
              ${tableWrap(`<table class="tbl">
                <thead><tr><th>API</th><th>${t("语义", "Semantics")}</th></tr></thead>
                <tbody>
                  <tr><td class="mono nowrap"><code>sora.call(script, fn, ...)</code></td><td>${t("调用目标脚本（如 <code>\"common\"</code> 或 <code>\"system\"</code>）中的函数并等待其返回，不接收返回值。", "Calls a function in another loaded script (Lua or <code>#scp</code>) and waits for completion.")}</td></tr>
                  <tr><td class="mono nowrap"><code>sora.call_return(script, fn, ...)</code></td><td>${t("与 <code>sora.call</code> 相同，但返回目标函数的返回值（支持 Lua 与 <code>#scp</code> 返回值）。", "Same as <code>sora.call</code>, returning the callee's result value.")}</td></tr>
                  <tr><td class="mono nowrap"><code>sora.goto_script(script, fn, ...)</code></td><td>${t("尾调用跳转到目标脚本函数，替换当前调用帧（常用于原版脚本的链式分发）。", "Tail-jumps into the target script function, replacing the current frame.")}</td></tr>
                </tbody>
              </table>`)}
              ${codeBlock(`-- ${t("调用原版 common 脚本中的公共函数（即使 common 仍是 .dat）", "Call a vanilla common script function even while common stays .dat")}
sora.call("common", "EV_CommonFadeIn")

-- ${t("调用带返回值的跨脚本辅助函数", "Call a cross-script helper and read its return value")}
local ok = sora.call_return("common", "CheckPartyCondition", sora.chara.ESTELLE)
if ok ~= 0 then
    sora.goto_script("scena/t0000", "AfterCheck")
end`, "Lua")}
              ${callout("note", t("脚本名解析", "Script Name Resolution"), t(
                "目标脚本必须已由游戏加载到 <code>ScriptManager</code> 中（例如 <code>common</code>、当前地图脚本、或角色自带脚本）；未加载的脚本名会记录警告并安全返回。",
                "The target script must already be loaded in <code>ScriptManager</code> (e.g., <code>common</code> or the active map/actor script)."
              ))}
            `,
          },
          {
            id: "sandbox",
            title: t("沙箱安全与资源配额", "Sandbox Security & Quotas"),
            summary: t("裁剪的标准库、只读冻结表、内存与指令预算配额明细", "Stripped libraries, frozen proxies, memory caps, and instruction budgets"),
            keywords: "sandbox security quota memory oom instruction budget readonly proxy",
            render: () => `
              <h1>${t("沙箱安全与资源配额", "Sandbox Security & Quotas")}</h1>
              <p class="doc-lead">${t(
                "Lua 5.4.7 运行时在 C++ 层与 <code>third_party/patches/lua54-security.patch</code> 双重加固，防止恶意或失控 Mod 访问宿主机、耗尽内存或卡死主线程。",
                "The Lua 5.4.7 runtime is hardened in both C++ and <code>lua54-security.patch</code> to prevent host access, memory exhaustion, and main-thread freezes."
              )}</p>
              <h2>${t("硬性资源配额（实测 C++ 常量）", "Hard Resource Quotas (C++ Constants)")}</h2>
              ${tableWrap(`<table class="tbl">
                <thead><tr><th>${t("限制项", "Quota")}</th><th>${t("阈值", "Limit")}</th><th>${t("触发后果", "On Violation")}</th></tr></thead>
                <tbody>
                  <tr><td>${t("单 VM 内存上限", "Per-VM memory cap")}</td><td class="mono">16 MB</td><td>${t("分配返回 <code>nullptr</code>，当前线程安全中止并回收 GC。", "Allocator returns <code>nullptr</code>; script aborts safely and runs GC.")}</td></tr>
                  <tr><td>${t("全局 Lua 总内存上限", "Global Lua memory cap")}</td><td class="mono">64 MB</td><td>${t("跨全部 VM 原子计数，防止多脚本叠加撑爆内存。", "Atomic cap across all VMs prevents cumulative OOM.")}</td></tr>
                  <tr><td>${t("单次恢复指令预算", "Per-resume instruction budget")}</td><td class="mono">1,000,000</td><td>${t("Lua count hook 中止当前脚本，避免死循环卡死游戏。", "Count hook aborts the script to prevent infinite-loop hangs.")}</td></tr>
                  <tr><td>${t("调用深度 / C 栈深度", "Call / proxy nesting cap")}</td><td class="mono">32 (${t("proxy 冻结", "proxy freeze")})</td><td>${t("防止循环表或超深嵌套触发 C++ 栈溢出。", "Prevents cyclic tables from overflowing the C++ stack.")}</td></tr>
                  <tr><td>${t("单文件源码大小", "Max script file size")}</td><td class="mono">4 MB</td><td>${t("拒绝加载并记错误日志。", "Rejected before compilation with an error log.")}</td></tr>
                </tbody>
              </table>`)}
              <h2>${t("禁用与只读对象", "Blocked & Read-Only Objects")}</h2>
              <ul>
                <li>${t("<strong>完全移除</strong>：<code>io</code>、<code>os</code>、<code>package</code>、<code>require</code>、<code>dofile</code>、<code>loadfile</code>、<code>load</code>、<code>debug</code>、<code>string.dump</code>、<code>string.pack</code>/<code>unpack</code>。", "<strong>Removed</strong>: <code>io</code>, <code>os</code>, <code>package</code>, <code>require</code>, <code>dofile</code>, <code>loadfile</code>, <code>load</code>, <code>debug</code>, <code>string.dump</code>, <code>string.pack</code>/<code>unpack</code>.")}</li>
                <li>${t("<strong>只读冻结</strong>：<code>sora.*</code>、<code>sora.id.*</code>、<code>math</code>、<code>string</code>、<code>table</code>、<code>utf8</code> 全部由不可变 userdata proxy 包装，且隐藏 <code>__metatable</code>，任何写入尝试都会抛出只读错误。", "<strong>Frozen read-only</strong>: <code>sora.*</code>, <code>sora.id.*</code>, <code>math</code>, <code>string</code>, <code>table</code>, and <code>utf8</code> are wrapped in immutable userdata proxies with protected metatables.")}</li>
              </ul>
            `,
          },
        ],
      },

      /* ================================================================= */
      /* 3. Narrative & UI                                                 */
      /* ================================================================= */
      {
        title: t("剧情与界面", "Narrative & UI"),
        pages: [
          {
            id: "events",
            title: t("剧情事件与跳过控制", "Events & Skip Control"),
            summary: t("sora.event.begin / end_、事件模式枚举与跳过开关", "sora.event.begin / end_, event_mode enum, and skip control"),
            keywords: "event begin end_ skip_enable event_mode talk cutscene",
            render: () => `
              <h1>${t("剧情事件与跳过控制", "Events & Skip Control")}</h1>
              <p class="doc-lead">${t(
                "所有需要锁定玩家操作、接管镜头或演出流程的剧情脚本都必须成对调用 <code>sora.event.begin</code> 与 <code>sora.event.end_</code>。",
                "Every cutscene or dialogue sequence that locks player input must pair <code>sora.event.begin</code> with <code>sora.event.end_</code>."
              )}</p>
              <h2>${t("事件模式（sora.event_mode）", "Event Modes (sora.event_mode)")}</h2>
              <p>${t(
                `常用模式见 <a href="${enumHref("event_mode")}"><code>sora.event_mode</code></a>：普通 NPC 交互用 <code>TALK</code> / <code>TALK_CAMERA</code>，完整过场演出用 <code>EVENT</code> 或 <code>EVENT_KEEP_PARTY</code>。`,
                `See <a href="${enumHref("event_mode")}"><code>sora.event_mode</code></a>: use <code>TALK</code> / <code>TALK_CAMERA</code> for NPC conversations and <code>EVENT</code> / <code>EVENT_KEEP_PARTY</code> for full cutscenes.`
              )}</p>
              ${codeBlock(`function EV_MeetFriend()
    sora.event.begin(sora.event_mode.EVENT)
    sora.event.skip_enable()

    -- ${t("在这里编排对话、镜头、移动与音效...", "Stage dialogue, camera, movement, and audio here...")}
    sora.mes.talk(sora.chara.ESTELLE, "${t("大家准备好了吗？", "Is everyone ready?")}")
    sora.mes.wait_prompt()
    sora.mes.close_wait()

    sora.event.end_(sora.event_mode.EVENT)
end`, "Lua")}
              ${callout("warn", t("注意保留字后缀 end_", "Reserved Keyword Suffix: end_"), t(
                "因为 <code>end</code> 是 Lua 关键字，原版 <code>event_end</code> 在 Lua 中命名为 <a href=\"" + cmdHref("event", "end_") + "\"><code>sora.event.end_</code></a>，切勿漏写下划线。",
                "Because <code>end</code> is a Lua keyword, <code>event_end</code> is exposed as <a href=\"" + cmdHref("event", "end_") + "\"><code>sora.event.end_</code></a>."
              ))}
            `,
          },
          {
            id: "dialogue",
            title: t("对话框、控制码与字幕", "Dialogue, Control Codes & Subtitles"),
            summary: t("sora.mes.talk、sora.mes_code 控制码、语音绑定与等待关闭", "sora.mes.talk, sora.mes_code control codes, voice tags, and close_wait"),
            keywords: "mes talk mes_code newline voice subtitle wait_prompt close_wait",
            render: () => `
              <h1>${t("对话框、控制码与字幕", "Dialogue, Control Codes & Subtitles")}</h1>
              <p class="doc-lead">${t(
                `<code>sora.mes.talk(speaker_id, ...)</code> 接受任意数量的字符串与 <a href="${enumHref("mes_code")}"><code>sora.mes_code</code></a> 控制码混合参数，一条调用即可完成换行、翻页、语音、边框样式等排版。`,
                `<code>sora.mes.talk(speaker_id, ...)</code> accepts a variadic mix of strings and <a href="${enumHref("mes_code")}"><code>sora.mes_code</code></a> control codes for line breaks, paging, voice clips, and box styles.`
              )}</p>
              <h2>${t("带控制码的多页对话范例", "Multi-Page Dialogue with Control Codes")}</h2>
              ${codeBlock(`sora.event.begin(sora.event_mode.TALK)

sora.mes.talk(
    sora.chara.JOSHUA,
    sora.mes_code.FRAME_DARK,
    "${t("第一行台词。", "First line of dialogue.")}",
    sora.mes_code.NEWLINE,
    "${t("第二行台词，按确认键翻页。", "Second line; press confirm to advance.")}"
)
sora.mes.wait_prompt()

sora.mes.talk(
    sora.chara.ESTELLE,
    "${t("收到！我们出发吧！", "Got it! Let's head out!")}"
)
sora.mes.wait_prompt()
sora.mes.close_wait()

sora.event.end_(sora.event_mode.TALK)`, "Lua")}
              <p>${t(
                `查阅全部 22 个控制码（含深色框 <code>FRAME_DARK</code>、灰底框 <code>FRAME_GRAY</code>、字幕白描边等）：<a href="${enumHref("mes_code")}"><code>sora.mes_code</code></a>；完整对话命令见 <a href="${cmdHref("mes")}"><code>sora.mes.*</code></a>。`,
                `Inspect all 22 codes (including <code>FRAME_DARK</code>, <code>FRAME_GRAY</code>, subtitles): <a href="${enumHref("mes_code")}"><code>sora.mes_code</code></a>; full API at <a href="${cmdHref("mes")}"><code>sora.mes.*</code></a>.`
              )}</p>
            `,
          },
          {
            id: "menus-choices",
            title: t("选项菜单与 BP 样式", "Choice Menus & BP Styles"),
            summary: t("menu.create / additem / open / wait 与 4 种 sora.menu_kind 外观", "menu.create / additem / open / wait and all 4 sora.menu_kind styles"),
            keywords: "menu create additem open wait close menu_kind window_light window_dark button button_bp",
            render: () => `
              <h1>${t("选项菜单与 BP 样式", "Choice Menus & BP Styles")}</h1>
              <p class="doc-lead">${t(
                `选项菜单由 <a href="${cmdHref("menu")}"><code>sora.menu.*</code></a> 驱动，支持 4 种经过 <code>window3.dds</code> 与源码实证的外观样式（<a href="${enumHref("menu_kind")}"><code>sora.menu_kind</code></a>）。`,
                `Choice menus are driven by <a href="${cmdHref("menu")}"><code>sora.menu.*</code></a> with 4 C++- and texture-verified visual styles (<a href="${enumHref("menu_kind")}"><code>sora.menu_kind</code></a>).`
              )}</p>
              <h2>${t("4 种菜单外观（sora.menu_kind）", "Menu Visual Kinds (sora.menu_kind)")}</h2>
              ${tableWrap(`<table class="tbl">
                <thead><tr><th>${t("枚举常量", "Constant")}</th><th class="num">${t("值", "Val")}</th><th>${t("实际外观", "Visual Appearance")}</th></tr></thead>
                <tbody>
                  <tr><td class="mono"><code>sora.menu_kind.WINDOW_LIGHT</code></td><td class="num">0</td><td>${t("浅色（米白底）列表窗口，配深灰文字", "Light parchment list window with dark text")}</td></tr>
                  <tr><td class="mono"><code>sora.menu_kind.WINDOW_DARK</code></td><td class="num">1</td><td>${t("深色（黑底半透明）列表窗口，配白色文字", "Dark translucent list window with white text")}</td></tr>
                  <tr><td class="mono"><code>sora.menu_kind.BUTTON</code></td><td class="num">2</td><td>${t("常规棕色选项按钮，选中金橙高亮", "Standard brown choice buttons with gold-orange highlight")}</td></tr>
                  <tr><td class="mono"><code>sora.menu_kind.BUTTON_BP</code></td><td class="num">3</td><td>${t("BP 加分专用红色选项按钮（左侧带 BP 徽章）", "Red BP-bonus choice buttons with BP emblem")}</td></tr>
                </tbody>
              </table>`)}
              <h2>${t("完整分支菜单范例", "Complete Branching Menu Example")}</h2>
              ${codeBlock(`local slot = 0
sora.menu.create(slot, sora.menu_kind.BUTTON_BP)
sora.menu.additem(slot, "${t("指出关键线索", "Point out the key clue")}", 1)
sora.menu.additem(slot, "${t("先静观其变", "Wait and observe")}", 2)
sora.menu.open(slot, 0, 0)

local choice = sora.menu.wait(slot)
local canceled = sora.menu.is_canceled(slot)
sora.menu.close(slot)

if canceled == 0 and choice == 1 then
    sora.quest.set_add_bp(10, 2)
end`, "Lua")}
            `,
          },
          {
            id: "portrait-fade",
            title: t("立绘、淡入淡出与画面后处理", "Portraits, Fades & Screen FX"),
            summary: t("sora.portrait.* 插图立绘、sora.fade.* 转场与 sora.screen.* 滤镜", "sora.portrait.* overlays, sora.fade.* transitions, and sora.screen.* filters"),
            keywords: "portrait fade fade_in fade_wait fade_mode screen blur monotone vignette",
            render: () => `
              <h1>${t("立绘、淡入淡出与画面后处理", "Portraits, Fades & Screen FX")}</h1>
              <p class="doc-lead">${t(
                "过场转场、2D 插图展示与径向模糊/单色滤镜分别由 <code>sora.fade.*</code>、<code>sora.portrait.*</code> 与 <code>sora.screen.*</code> 提供。",
                "Transitions, 2D portrait overlays, and post-processing filters are handled by <code>sora.fade.*</code>, <code>sora.portrait.*</code>, and <code>sora.screen.*</code>."
              )}</p>
              <h2>${t("黑屏/白屏淡入淡出（sora.fade.*）", "Screen Fades (sora.fade.*)")}</h2>
              ${codeBlock(`-- ${t("0.5 秒淡出至全黑，切换站位后再淡入", "Fade to black in 0.5s, reposition actors, then fade back in")}
sora.fade.fade_in(0.5, sora.fade_mode.BLACK, 1.0)
sora.fade.fade_wait()

sora.chr.set_pos(sora.chara.ESTELLE, 10.0, 0.0, -5.0, 180.0)

sora.fade.fade_in(0.5, sora.fade_mode.BLACK, 0.0)
sora.fade.fade_wait()`, "Lua")}
              <h2>${t("2D 立绘 / 插图叠加（sora.portrait.*）", "2D Portrait / Cut-in Overlay (sora.portrait.*)")}</h2>
              ${codeBlock(`sora.portrait.create(0, "visual/c_event01", 0.0, 0.0, 1920.0, 1080.0, true)
sora.portrait.set_alpha(0, 0.0, 0.0)
sora.portrait.show(0)
sora.portrait.set_alpha(0, 1.0, 0.4, sora.curve.EASE_OUT)
sora.sys.wait(2.0)
sora.portrait.set_alpha(0, 0.0, 0.4, sora.curve.EASE_IN)
sora.sys.wait(0.4)
sora.portrait.hide(0)
sora.portrait.release(0)`, "Lua")}
              <p>${t(
                `相关 API：<a href="${cmdHref("fade")}"><code>sora.fade.*</code></a>、<a href="${cmdHref("portrait")}"><code>sora.portrait.*</code></a>、<a href="${cmdHref("screen")}"><code>sora.screen.*</code></a> 与 <a href="${enumHref("fade_mode")}"><code>sora.fade_mode</code></a> / <a href="${enumHref("curve")}"><code>sora.curve</code></a>。`,
                `See <a href="${cmdHref("fade")}"><code>sora.fade.*</code></a>, <a href="${cmdHref("portrait")}"><code>sora.portrait.*</code></a>, <a href="${cmdHref("screen")}"><code>sora.screen.*</code></a>, and <a href="${enumHref("fade_mode")}"><code>sora.fade_mode</code></a>.`
              )}</p>
            `,
          },
        ],
      },

      /* ================================================================= */
      /* 4. Actors & Staging                                               */
      /* ================================================================= */
      {
        title: t("角色与演出", "Actors & Staging"),
        pages: [
          {
            id: "chara-move",
            title: t("角色移动、朝向与状态标志", "Actor Movement, Facing & Flags"),
            summary: t("set_pos / move_to / turn_to_chr 与 sora.chr_flag 位掩码控制", "set_pos, move_to, turn_to_chr, and sora.chr_flag bitmask control"),
            keywords: "chr set_pos move_to turn_to turn_to_chr chr_flag hidden no_collision gait",
            render: () => `
              <h1>${t("角色移动、朝向与状态标志", "Actor Movement, Facing & Flags")}</h1>
              <p class="doc-lead">${t(
                `角色空间定位、步行/奔跑寻路、平滑转向与显隐/碰撞位掩码均位于 <a href="${cmdHref("chr")}"><code>sora.chr.*</code></a>，角色编号使用 <a href="#/enums/chara"><code>sora.chara.*</code></a>。`,
                `Actor placement, walking/running, smooth turning, and visibility/collision bitmasks live under <a href="${cmdHref("chr")}"><code>sora.chr.*</code></a> using <a href="#/enums/chara"><code>sora.chara.*</code></a> IDs.`
              )}</p>
              <h2>${t("瞬移、步行与互相面向", "Teleport, Walk & Turn to Face")}</h2>
              ${codeBlock(`-- ${t("瞬移到指定坐标并朝向 90 度", "Place Estelle at (x, y, z) facing 90 degrees")}
sora.chr.set_pos(sora.chara.ESTELLE, 4.5, 0.0, -2.0, 90.0)

-- ${t("以速度 2.2 走到目标坐标", "Walk smoothly to target position at speed 2.2")}
sora.chr.move_to(sora.chara.ESTELLE, 8.0, 0.0, -2.0, 2.2)

-- ${t("让 NPC 转身面向艾丝蒂尔并等待转身完成", "Turn NPC to face Estelle and wait")}
sora.chr.turn_to_chr(sora.chara.OWNER, sora.chara.ESTELLE, 0.35)
sora.chr.wait_turn(sora.chara.OWNER)`, "Lua")}
              <h2>${t("组合角色位掩码（sora.chr_flag）", "Combining Actor Flags (sora.chr_flag)")}</h2>
              ${codeBlock(`-- ${t("隐藏角色并关闭碰撞，演出时再恢复", "Hide actor and disable collision, then restore later")}
local mask = sora.chr_flag.HIDDEN | sora.chr_flag.NO_COLLISION
sora.chr.set_flag(sora.chara.OWNER, mask)
sora.sys.wait(1.0)
sora.chr.reset_flag(sora.chara.OWNER, mask)`, "Lua")}
              <p>${t(
                `查看全部 25 个角色位掩码：<a href="${enumHref("chr_flag")}"><code>sora.chr_flag</code></a>。`,
                `Full list of 25 flags: <a href="${enumHref("chr_flag")}"><code>sora.chr_flag</code></a>.`
              )}</p>
            `,
          },
          {
            id: "chara-anime",
            title: t("角色动画、表情气泡与特效", "Animations, Emotes & Effects"),
            summary: t("play_animeclip / show_emotion 与 sora.effect.* 特效挂载", "play_animeclip, show_emotion, and sora.effect.* attachments"),
            keywords: "anime clip play_animeclip wait_animeclip show_emotion chr_emotion effect load play attach_chr",
            render: () => `
              <h1>${t("角色动画、表情气泡与特效", "Animations, Emotes & Effects")}</h1>
              <p class="doc-lead">${t(
                "过场演出中的动作片段、头顶表情气泡（感叹号、问号、汗滴、对话标记等）和粒子特效挂载由 <code>sora.chr.*</code> 与 <code>sora.effect.*</code> 协同完成。",
                "Action clips, overhead emotion icons, and particle attachments are driven by <code>sora.chr.*</code> and <code>sora.effect.*</code>."
              )}</p>
              <h2>${t("播放动作片段与头顶表情", "Playing Animation Clips & Emotions")}</h2>
              ${codeBlock(`-- ${t("播放惊喜表情气泡并等待结束", "Show an overhead emotion icon and wait")}
sora.chr.show_emotion(sora.chr_emotion.SURPRISE, sora.chara.ESTELLE)
sora.chr.wait_emotion(sora.chara.ESTELLE)

-- ${t("在默认层播一段带 0.15 秒混合的动画片段", "Play an animation clip with 0.15s blend time")}
sora.chr.play_animeclip(sora.chara.ESTELLE, "ANI_EV_TEBOSHI", 0.15, sora.anime_play_flag.RESTART)
sora.chr.wait_animeclip(sora.chara.ESTELLE)`, "Lua")}
              <h2>${t("加载并挂载粒子特效（sora.effect.*）", "Loading & Attaching Effects (sora.effect.*)")}</h2>
              ${codeBlock(`sora.effect.load(sora.chara.ESTELLE, 0, "ef_orb_shine", 0)
sora.effect.attach_chr(sora.chara.ESTELLE, 0, sora.chara.ESTELLE, 0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, "root")
sora.effect.play(sora.chara.ESTELLE, 0, 0)
sora.sys.wait(1.5)
sora.effect.stop(sora.chara.ESTELLE, 0, sora.effect_stop_mode.ALL, 0.2)`, "Lua")}
              <p>${t(
                `相关枚举：<a href="${enumHref("chr_emotion")}"><code>sora.chr_emotion</code></a>、<a href="${enumHref("anime_play_flag")}"><code>sora.anime_play_flag</code></a>、<a href="${enumHref("effect_stop_mode")}"><code>sora.effect_stop_mode</code></a>；完整特效 API 见 <a href="${cmdHref("effect")}"><code>sora.effect.*</code></a>。`,
                `Related enums: <a href="${enumHref("chr_emotion")}"><code>sora.chr_emotion</code></a>, <a href="${enumHref("anime_play_flag")}"><code>sora.anime_play_flag</code></a>, <a href="${enumHref("effect_stop_mode")}"><code>sora.effect_stop_mode</code></a>; full API at <a href="${cmdHref("effect")}"><code>sora.effect.*</code></a>.`
              )}</p>
            `,
          },
          {
            id: "camera",
            title: t("镜头运镜与景深聚焦", "Camera Staging & Depth of Field"),
            summary: t("lookat / eye / distance / fov 缓动曲线与 sora.screen.dof_* 景深", "lookat, eye, distance, fov easing curves, and DoF focus"),
            keywords: "camera lookat lookat_chr eye distance fov wait curve dof screen",
            render: () => `
              <h1>${t("镜头运镜与景深聚焦", "Camera Staging & Depth of Field")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("camera")}"><code>sora.camera.*</code></a> 支持注视点（<code>lookat</code> / <code>lookat_chr</code>）、机位（<code>eye</code>）、距离（<code>distance</code>）、旋转与 FOV 独立通道插值，配合 <a href="${enumHref("curve")}"><code>sora.curve</code></a> 实现电影级缓动。`,
                `<a href="${cmdHref("camera")}"><code>sora.camera.*</code></a> animates look-at, eye position, distance, rotation, and FOV independently using <a href="${enumHref("curve")}"><code>sora.curve</code></a> easing curves.`
              )}</p>
              <h2>${t("运镜与景深联动范例", "Camera Move + Depth-of-Field Focus")}</h2>
              ${codeBlock(`-- ${t("平滑推进镜头聚焦到艾丝蒂尔头部，同时开启浅景深", "Smoothly focus on Estelle's head with shallow depth of field")}
sora.camera.lookat_chr(sora.chara.ESTELLE, "head", 0.0, 0.0, 0.0, 0.8, sora.curve.SINE_IN_OUT)
sora.camera.distance(3.2, 0.8, sora.curve.SINE_IN_OUT)
sora.camera.fov(38.0, 0.8, sora.curve.SINE_IN_OUT)

sora.screen.dof_set_enable(true)
sora.screen.dof_set_focus_chr(sora.chara.ESTELLE, "head", 0.0, 0.0, 0.0, true, 0.5, sora.curve.EASE_OUT)
sora.screen.dof_set_blur_level(0.6, 0.5, sora.curve.EASE_OUT)

sora.camera.wait()
sora.sys.wait(1.0)

-- ${t("关闭景深", "Disable DoF when done")}
sora.screen.dof_set_enable(false)`, "Lua")}
            `,
          },
        ],
      },

      /* ================================================================= */
      /* 5. World & Audio                                                  */
      /* ================================================================= */
      {
        title: t("世界与影音", "World & Audio"),
        pages: [
          {
            id: "map-world",
            title: t("地图物件、门禁与区域传送", "Map Objects, Doors & Fast Travel"),
            summary: t("sora.map.* 物件动画/门禁/环境光与 sora.mapjump.* 快速移动", "sora.map.* object anims, doors, lighting, and sora.mapjump.* spots"),
            keywords: "map obj door map_door_state map_obj_flag warp mapjump spot",
            render: () => `
              <h1>${t("地图物件、门禁与区域传送", "Map Objects, Doors & Fast Travel")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("map")}"><code>sora.map.*</code></a> 管理地图动态物件动画、门禁开关、宝箱重置、天气与环境光；<a href="${cmdHref("mapjump")}"><code>sora.mapjump.*</code></a> 管理大地图快速移动传点。`,
                `<a href="${cmdHref("map")}"><code>sora.map.*</code></a> controls map object animations, doors, treasure chests, weather, and lighting; <a href="${cmdHref("mapjump")}"><code>sora.mapjump.*</code></a> manages fast-travel spots.`
              )}</p>
              <h2>${t("开关门禁与播放地图物件动画", "Doors & Map Object Animations")}</h2>
              ${codeBlock(`-- ${t("朝前打开指定地图门", "Open a map door toward the front")}
sora.map.obj_set_door_state("door_guild_01", sora.map_door_state.OPEN_FRONT)

-- ${t("播放地图机关动画并等待结束", "Play a map object clip and wait")}
sora.map.obj_play_animeclip("bridge_lever_01", "open", 0.1)
sora.map.obj_wait_animeclip("bridge_lever_01")`, "Lua")}
              <h2>${t("调整环境氛围与快速移动传点", "Atmosphere & Fast-Travel Spots")}</h2>
              ${codeBlock(`-- ${t("黄昏色调与雾效过渡", "Transition map tint toward dusk")}
sora.map.set_color(1.0, 0.85, 0.72, 1.0, 2.0, sora.curve.LINEAR)

-- ${t("解锁某区域的快速移动传点", "Register fast-travel spots for a region")}
sora.mapjump.register_spot_by_region(101)`, "Lua")}
              <p>${t(
                `相关枚举：<a href="${enumHref("map_door_state")}"><code>sora.map_door_state</code></a>、<a href="${enumHref("map_obj_flag")}"><code>sora.map_obj_flag</code></a>。`,
                `Related enums: <a href="${enumHref("map_door_state")}"><code>sora.map_door_state</code></a>, <a href="${enumHref("map_obj_flag")}"><code>sora.map_obj_flag</code></a>.`
              )}</p>
            `,
          },
          {
            id: "audio-voice",
            title: t("BGM、3D 音效与 Active Voice", "BGM, 3D SE & Active Voice"),
            summary: t("sora.sound.* 音乐/音效播放与 sora.avoice.* 场景语音", "sora.sound.* BGM/SE playback and sora.avoice.* field chatter"),
            keywords: "sound bgm se play_bgm play_se play_se3D avoice active voice sora.id.bgm sora.id.se",
            render: () => `
              <h1>${t("BGM、3D 音效与 Active Voice", "BGM, 3D SE & Active Voice")}</h1>
              <p class="doc-lead">${t(
                `音乐与音效统一由 <a href="${cmdHref("sound")}"><code>sora.sound.*</code></a> 控制，探索时的实时小对话（Active Voice）由 <a href="${cmdHref("avoice")}"><code>sora.avoice.*</code></a> 控制，曲目与音效 ID 可直接通过 <a href="#/enums/id-tables"><code>sora.id.bgm</code> / <code>sora.id.se</code></a> 反查。`,
                `Music and sound effects use <a href="${cmdHref("sound")}"><code>sora.sound.*</code></a>, while field chatter uses <a href="${cmdHref("avoice")}"><code>sora.avoice.*</code></a>. Track/SE IDs can be looked up via <a href="#/enums/id-tables"><code>sora.id.bgm</code> / <code>sora.id.se</code></a>.`
              )}</p>
              <h2>${t("BGM 淡切与 2D / 3D 音效", "BGM Crossfade & 2D / 3D SE")}</h2>
              ${codeBlock(`-- ${t("播放指定 BGM（0.5 秒淡入）", "Play BGM with 0.5s fade-in")}
sora.sound.play_bgm(sora.id.bgm["ed6_001"] or 1, 0.5)

-- ${t("播放 UI/普通音效与绑定到角色的 3D 空间音效", "Play 2D SE and character-attached 3D spatial SE")}
sora.sound.play_se(sora.id.se["se_decide"] or 10)
sora.sound.play_se3D(sora.id.se["se_door_open"] or 100, sora.chara.OWNER)

-- ${t("淡出停止当前 BGM", "Fade out and stop BGM")}
sora.sound.stop_bgm(1.0)
sora.sound.wait_stop_bgm()`, "Lua")}
              <h2>${t("触发场景 Active Voice", "Triggering Active Voice")}</h2>
              ${codeBlock(`sora.avoice.play(10025)
sora.avoice.wait(10025)`, "Lua")}
            `,
          },
        ],
      },

      /* ================================================================= */
      /* 6. Gameplay Systems                                               */
      /* ================================================================= */
      {
        title: t("游戏玩法系统", "Gameplay Systems"),
        pages: [
          {
            id: "battle-ai",
            title: t("战斗触发与自定义魔兽 AI", "Battles & Custom Monster AI"),
            summary: t("sora.btl.start、AI 技能登记（ai_skill / ai_algo）与战况查询", "sora.btl.start, AI skill/algo registration, and battle queries"),
            keywords: "btl battle start ai_skill ai_algo btl_skill_kind btl_chr_info monster",
            render: () => `
              <h1>${t("战斗触发与自定义魔兽 AI", "Battles & Custom Monster AI")}</h1>
              <p class="doc-lead">${t(
                `剧情遇敌和魔兽 AI 脚本共享 <a href="${cmdHref("btl")}"><code>sora.btl.*</code></a>（105 条命令）及 21 组战斗枚举，可在 <code>script_sc/btl/</code> 中用纯 Lua 编写完整 Boss 行动逻辑。`,
                `Scripted encounters and monster AI scripts use <a href="${cmdHref("btl")}"><code>sora.btl.*</code></a> (105 commands) and 21 battle enums to author full boss logic in pure Lua under <code>script_sc/btl/</code>.`
              )}</p>
              <h2>${t("从剧情脚本触发战斗", "Starting a Battle from a Scenario Script")}</h2>
              ${codeBlock(`-- ${t("触发指定编成战斗（btl 表名）", "Launch a scripted battle formation by table ID")}
sora.btl.start("btl_rolent_boss")`, "Lua")}
              <h2>${t("魔兽 AI 技能与行动查询", "Monster AI Skill & Battle State Queries")}</h2>
              ${codeBlock(`-- ${t("在 AI 脚本中查询自身 HP 百分比决定阶段切换", "Inspect self HP% in an AI script for phase transitions")}
local hp_ratio = sora.btl.get_chr_info(sora.chara.OWNER, sora.btl_chr_info.HP_PERCENT)
if hp_ratio <= 50 then
    sora.btl.ai_summon(0, "m0010", 0, 0)
end`, "Lua")}
              <p>${t(
                `查阅全部战斗相关枚举：<a href="${enumHref("btl_skill_kind")}"><code>sora.btl_skill_kind</code></a>、<a href="${enumHref("btl_chr_info")}"><code>sora.btl_chr_info</code></a>、<a href="${enumHref("btl_ai_cond")}"><code>sora.btl_ai_cond</code></a>、<a href="${enumHref("btl_ai_target")}"><code>sora.btl_ai_target</code></a>。`,
                `Inspect battle enums: <a href="${enumHref("btl_skill_kind")}"><code>sora.btl_skill_kind</code></a>, <a href="${enumHref("btl_chr_info")}"><code>sora.btl_chr_info</code></a>, <a href="${enumHref("btl_ai_cond")}"><code>sora.btl_ai_cond</code></a>, <a href="${enumHref("btl_ai_target")}"><code>sora.btl_ai_target</code></a>.`
              )}</p>
            `,
          },
          {
            id: "party-items",
            title: t("队伍编成、道具与 sora.id.*", "Party, Items, Mira & sora.id.*"),
            summary: t("sora.party.* 入队查询、sora.item.* 道具/米拉增减与名称查表", "sora.party.* membership, sora.item.* inventory/mira, and sora.id.* lookups"),
            keywords: "party join is_join item add sub count_get gold_add mira sora.id.item",
            render: () => `
              <h1>${t("队伍编成、道具与 sora.id.*", "Party, Items, Mira & sora.id.*")}</h1>
              <p class="doc-lead">${t(
                `队员入离队由 <a href="${cmdHref("party")}"><code>sora.party.*</code></a> 控制，道具与米拉（金钱）由 <a href="${cmdHref("item")}"><code>sora.item.*</code></a> 控制；配合只读 <a href="#/enums/id-tables"><code>sora.id.*</code></a> 表可避免硬编码数字 ID。`,
                `Party roster is controlled by <a href="${cmdHref("party")}"><code>sora.party.*</code></a> and inventory/mira by <a href="${cmdHref("item")}"><code>sora.item.*</code></a>; combine with frozen <a href="#/enums/id-tables"><code>sora.id.*</code></a> tables to avoid magic IDs.`
              )}</p>
              ${codeBlock(`-- ${t("检查约书亚是否在队中；若不在则加入队伍", "Check if Joshua is in party; join if not")}
if sora.party.is_join(sora.chara.JOSHUA) == 0 then
    sora.party.join(sora.chara.JOSHUA)
end

-- ${t("使用 sora.id.item 名称查表发放道具并增加米拉", "Grant items using sora.id.item and award Mira")}
local tear_balm = sora.id.item["回复药"] or 100
sora.item.add(tear_balm, 5, true)
sora.item.gold_add(1500)

-- ${t("扣除任务道具前先检查持有数量", "Check inventory count before consuming an item")}
if sora.item.count_get(tear_balm) >= 1 then
    sora.item.sub(tear_balm, 1)
end`, "Lua")}
            `,
          },
          {
            id: "quests-flags",
            title: t("任务状态、BP 汇报与系统标志位", "Quests, BP & System Flags"),
            summary: t("sora.quest.* 游击士委托、BP 奖励与 sora.sys.flag 全局剧情旗标", "sora.quest.* bracer quests, BP awards, and sora.sys.flag story flags"),
            keywords: "quest set_flag set_state set_add_bp quest_state sys flag set_flag reset_flag",
            render: () => `
              <h1>${t("任务状态、BP 汇报与系统标志位", "Quests, BP & System Flags")}</h1>
              <p class="doc-lead">${t(
                `全局剧情进度旗标由 <a href="${cmdHref("sys")}"><code>sora.sys.flag / set_flag / reset_flag</code></a> 读写，游击士协会委托与 BP 结算由 <a href="${cmdHref("quest")}"><code>sora.quest.*</code></a> 与 <a href="${enumHref("quest_state")}"><code>sora.quest_state</code></a> 控制。`,
                `Global story flags use <a href="${cmdHref("sys")}"><code>sora.sys.flag / set_flag / reset_flag</code></a>, while Bracer Guild quests and BP use <a href="${cmdHref("quest")}"><code>sora.quest.*</code></a> and <a href="${enumHref("quest_state")}"><code>sora.quest_state</code></a>.`
              )}</p>
              <h2>${t("剧情标志位（System Flags）", "Story Flags (sora.sys.flag)")}</h2>
              ${codeBlock(`local FLAG_TALKED_TO_NPC = 4200
if not sora.sys.flag(FLAG_TALKED_TO_NPC) then
    sora.sys.set_flag(FLAG_TALKED_TO_NPC)
    -- ${t("首次对话触发奖励...", "First-time conversation reward...")}
end`, "Lua")}
              <h2>${t("委托推进与 BP 加分（sora.quest.*）", "Quest Progression & Bonus BP")}</h2>
              ${codeBlock(`local qid = sora.id.quest["rolent_sub_01"] or 10

-- ${t("开始委托并点亮步骤 1", "Start quest and mark step 1")}
sora.quest.set_state(qid, sora.quest_state.STARTED | sora.quest_state.SHOWN)
sora.quest.set_flag(qid, 1)

-- ${t("完成委托并附加额外 BP", "Complete quest and award bonus BP")}
sora.quest.set_add_bp(qid, 2)
sora.quest.set_state(qid, sora.quest_state.DONE)`, "Lua")}
            `,
          },
          {
            id: "shop-save",
            title: t("商店交互与存档系统", "Shops & Save System"),
            summary: t("sora.shop.* 打开商店菜单与 sora.savedata.* 自动/手动存档", "Opening shops with sora.shop.* and saving via sora.savedata.*"),
            keywords: "shop execute open close wait_close savedata auto_save open_menu chapter_save",
            render: () => `
              <h1>${t("商店交互与存档系统", "Shops & Save System")}</h1>
              <p class="doc-lead">${t(
                `武器/道具/工房等商店流程由 <a href="${cmdHref("shop")}"><code>sora.shop.*</code></a> 驱动，自动存档与手动存档界面由 <a href="${cmdHref("savedata")}"><code>sora.savedata.*</code></a> 触发。`,
                `Shops and orbment workshops are driven by <a href="${cmdHref("shop")}"><code>sora.shop.*</code></a>, and save menus / autosaves are triggered via <a href="${cmdHref("savedata")}"><code>sora.savedata.*</code></a>.`
              )}</p>
              <h2>${t("打开商店并等待玩家关闭", "Opening a Shop & Waiting for Close")}</h2>
              ${codeBlock(`-- ${t("执行商店 ID 12（槽位 0）并等待玩家退出商店界面", "Run shop ID 12 on slot 0 and wait until closed")}
sora.shop.execute(12, 0)
sora.shop.wait_close()`, "Lua")}
              <h2>${t("自动存档与章节存档提示", "Autosave & Chapter Save Menu")}</h2>
              ${codeBlock(`-- ${t("关键剧情后后台静默自动存档", "Trigger silent autosave after an important scene")}
sora.savedata.auto_save()

-- ${t("或在章节结束时弹出手动存档界面", "Or open the manual save menu at chapter end")}
sora.savedata.open_menu(0)`, "Lua")}
            `,
          },
        ],
      },

      /* ================================================================= */
      /* 7. Toolchain & Debug                                              */
      /* ================================================================= */
      {
        title: t("工具链与调试", "Toolchain & Debug"),
        pages: [
          {
            id: "scp2lua",
            title: t("scp2lua 反编译与元数据同步", "scp2lua Decompiler & Metadata"),
            summary: t("批量反编译原版 .dat、生成双语 sora.meta.lua 与同步文档数据", "Batch decompiling vanilla .dat, generating sora.meta.lua, and syncing docs"),
            keywords: "scp2lua batch decompile gen-meta build_i18n build_lua_sdk_data",
            render: () => `
              <h1><code>scp2lua</code> ${t("反编译与元数据同步", "Decompiler & Metadata Toolchain")}</h1>
              <p class="doc-lead">${t(
                "<code>tools/scp2lua</code> 是 OpenSora1st 的官方反编译与元数据工具链，负责将游戏原版 <code>.dat</code>（<code>#scp</code>）批量反编译为带强类型枚举的 <code>.lua</code>，并生成 <code>sora_runtime.lua</code> 与双语 <code>sora.meta.lua</code>。",
                "<code>tools/scp2lua</code> decompiles vanilla <code>.dat</code> (<code>#scp</code>) scripts into typed Lua with enum constants and generates <code>sora_runtime.lua</code> plus bilingual <code>sora.meta.lua</code>."
              )}</p>
              <h2>${t("常用命令行", "Common Commands")}</h2>
              ${codeBlock(`# 1. ${t("批量反编译全部原版 789 个 .dat 脚本到 vanilla_lua", "Batch-decompile all 789 vanilla .dat scripts")}
PYTHONPATH=tools python3 -m scp2lua batch --game sora1st --game-dir "<GameDir>" -o "<GameDir>/sora_ext/mods/vanilla_lua"

# 2. ${t("更新签名或枚举后重新生成双语 i18n、sora_runtime.lua 与 sora.meta.lua", "Regenerate i18n, sora_runtime.lua, and bilingual sora.meta.lua")}
PYTHONPATH=tools python3 tools/scp2lua/games/sora1st/builders/build_i18n.py
PYTHONPATH=tools python3 -m scp2lua gen-meta --game sora1st --default-lang zh-CN --validate

# 3. ${t("同步更新本 SDK 文档站的数据文件", "Refresh this SDK documentation site's data bundle")}
python3 docs/scripts/build_lua_sdk_data.py`, "Bash", false)}
            `,
          },
          {
            id: "troubleshooting",
            title: t("常见问题与排错清单", "Troubleshooting Checklist"),
            summary: t("常见报错现象、根因定位与解决方法速查表", "Quick diagnosis table for common runtime, reload, and sandbox errors"),
            keywords: "troubleshooting error nil instruction limit varout readonly hot reload log",
            render: () => `
              <h1>${t("常见问题与排错清单", "Troubleshooting Checklist")}</h1>
              <p class="doc-lead">${t(
                "所有编译报错、Lua 运行堆栈与热重载状态都会写入 <code>&lt;游戏目录&gt;/logs/sora_1str_*.log</code>，按标签 <code>[LuaRuntime]</code> / <code>[LuaProgram]</code> / <code>[LuaThread]</code> / <code>[LuaHotReload]</code> 检索即可定位。",
                "All compile errors, Lua tracebacks, and reload events are written to <code>&lt;GameDir&gt;/logs/sora_1str_*.log</code> under <code>[LuaRuntime]</code>, <code>[LuaProgram]</code>, <code>[LuaThread]</code>, and <code>[LuaHotReload]</code>."
              )}</p>
              <h2>${t("高频排错对照表", "Common Errors & Fixes")}</h2>
              ${tableWrap(`<table class="tbl">
                <thead><tr><th>${t("报错现象", "Symptom")}</th><th>${t("根因", "Root Cause")}</th><th>${t("解决方法", "Fix")}</th></tr></thead>
                <tbody>
                  <tr>
                    <td><code>attempt to index a nil value (field 'menu_kind' / 'anime_play_flag' ...)</code></td>
                    <td>${t("当前运行的是旧版 <code>sora_1str.exe</code>，内嵌 <code>sora_runtime.lua</code> 尚未包含新版枚举，而磁盘热重载了新反编译脚本。", "Running an older <code>sora_1str.exe</code> whose embedded <code>sora_runtime.lua</code> predates newly added enums.")}</td>
                    <td>${t("关闭旧进程并重启最新版 <code>sora_1str.exe</code>。", "Restart with the latest built <code>sora_1str.exe</code>.")}</td>
                  </tr>
                  <tr>
                    <td><code>script aborted: instruction limit exceeded</code></td>
                    <td>${t("单次恢复执行超过 1,000,000 条指令（常见于 <code>while true</code> 循环内漏写等待）。", "Exceeded 1,000,000 instructions in a single resume (usually an unyielding loop).")}</td>
                    <td>${t("在轮询循环内加入 <code>sora.sys.wait(0.0)</code>（每帧让出一次）。", "Add <code>sora.sys.wait(0.0)</code> inside the polling loop.")}</td>
                  </tr>
                  <tr>
                    <td><code>sora.cmd(..., varout) expected sora.ref</code></td>
                    <td>${t("向 <code>varout</code> 参数直接传入了普通数字/变量而非 <code>sora.ref</code>。", "Passed a plain value instead of a <code>sora.ref</code> to a <code>varout</code> parameter.")}</td>
                    <td>${t("改用 <code>local x = sora.ref(0.0)</code> 并在调用后读取 <code>x.v</code>。", "Pass <code>local x = sora.ref(0.0)</code> and read <code>x.v</code> afterward.")}</td>
                  </tr>
                  <tr>
                    <td><code>attempt to modify read-only table</code></td>
                    <td>${t("尝试改写 <code>sora.*</code>、<code>sora.id.*</code> 或 <code>math/string/table</code> 等冻结只读表。", "Attempted to mutate a frozen proxy (<code>sora.*</code>, <code>sora.id.*</code>, or stdlib).")}</td>
                    <td>${t("将可变状态存入 <code>local</code> 变量或 <code>globals.*</code>。", "Store mutable state in locals or <code>globals.*</code>.")}</td>
                  </tr>
                  <tr>
                    <td>${t("保存 .lua 后没有热重载", "Saving .lua does not trigger reload")}</td>
                    <td>${t("1) <code>config.json</code> 未开启 <code>lua_hot_reload</code>；2) 该脚本尚未被加载；3) 语法错误被回滚。", "1) <code>lua_hot_reload</code> is false; 2) script is not currently loaded; 3) syntax error rolled back.")}</td>
                    <td>${t("在日志中搜索 <code>[LuaHotReload]</code> 与 <code>[LuaProgram]</code> 确认编译状态。", "Check <code>[LuaHotReload]</code> and <code>[LuaProgram]</code> lines in the log.")}</td>
                  </tr>
                </tbody>
              </table>`)}
            `,
          },
        ],
      },
    ],
  };
});
