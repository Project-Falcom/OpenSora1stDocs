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
            title: t("SDK 概览", "SDK Overview"),
            summary: t("OpenSora1st Lua 5.4.7 引擎定位、核心能力与最小示例", "Engine overview, capabilities, and minimal runnable script"),
            keywords: "overview architecture lua 5.4 sandbox scp mod",
            render: () => `
              <h1>${t("SDK 概览", "SDK Overview")}</h1>
              <p class="doc-lead">${t(
                `OpenSora1st 内置一套完整的 Lua 5.4.7 沙箱脚本引擎，可与原版 <code>#scp</code> 字节码脚本无缝共存、双向互调，并配套 ${D.stats.commands} 条强类型 API、${D.stats.enums} 组引擎枚举、<code>sora.id.*</code> 查表、VS Code LuaLS 智能补全与实时热重载。`,
                `OpenSora1st embeds a sandboxed Lua 5.4.7 scripting engine that coexists seamlessly with vanilla <code>#scp</code> bytecode scripts, backed by ${D.stats.commands} typed APIs, ${D.stats.enums} engine enums, <code>sora.id.*</code> lookup tables, VS Code LuaLS completion, and live hot-reload.`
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
            summary: t("sora_ext/ 目录结构、config.json 与 mods.json 优先级规则", "sora_ext/ layout, config.json, and mods.json priority"),
            keywords: "setup sora_ext config.json mods.json load order mod",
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
  "hint.enable": true,
  "hint.paramName": "All"
}`, "JSON", false)}
              ${callout("tip", t("切换英文悬停提示", "Switching to English Hover Docs"), t(
                "将 <code>workspace.library</code> 中的 <code>../../runtime/meta/zh-CN</code> 改为 <code>../../runtime/meta/en</code> 即可切换为完整英文声明。",
                "Change <code>../../runtime/meta/zh-CN</code> to <code>../../runtime/meta/en</code> in <code>workspace.library</code> for English annotations."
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
                  <tr><td><strong>${t("正在执行的线程", "Running threads")}</strong></td><td>${t("普通剧情/系统线程在下次进入函数时使用新代码；ANI 动画线程自动安全停止并按新脚本重启。", "Event/system threads use new code on next entry; ANI threads safely stop and restart.")}</td></tr>
                  <tr><td><strong>${t("修改 mods.json", "Editing mods.json")}</strong></td><td>${t("重新扫描全部启用 Mod 优先级；若某脚本被卸载或禁用，引用它的线程会被安全终止。", "Re-indexes enabled mods; threads referencing removed Lua programs are terminated safely.")}</td></tr>
                  <tr><td><strong>${t("异步加载窗口期", "Async-loading threads")}</strong></td><td>${t("若后台线程正在执行异步任务（<code>disabled_ == true</code>），重载延后至异步完成后自动重试。", "Defers reload while any referencing thread is busy asynchronously, retrying automatically once done.")}</td></tr>
                </tbody>
              </table>`)}
            `,
          },
        ],
      },

      /* ================================================================= */
      /* 2. Runtime & Data                                                 */
      /* ================================================================= */
      {
        title: t("运行时与数据", "Runtime & Data"),
        pages: [
          {
            id: "execution",
            title: t("协程与线程槽", "Coroutines & Thread Slots"),
            summary: t("引擎脚本线程如何映射为 Lua 协程、帧让出与多槽并发", "How script threads map to Lua coroutines, yields, and concurrent slots"),
            keywords: "coroutine thread slot yield resume wait async frames",
            render: () => `
              <h1>${t("协程与线程槽", "Coroutines & Thread Slots")}</h1>
              <p class="doc-lead">${t(
                "OpenSora1st 复用原版 <code>fdk::script::Thread</code> 调度器：每个活跃脚本线程在 Lua VM 上拥有独立协程（<code>lua_newthread</code>），遇到等待类命令时通过 <code>lua_yieldk</code> 让出控制权。",
                "OpenSora1st reuses <code>fdk::script::Thread</code>: each active script thread owns a Lua coroutine that yields via <code>lua_yieldk</code> on multi-frame commands."
              )}</p>
              <h2>${t("同步命令 vs 跨帧等待命令", "Immediate vs. Yielding Commands")}</h2>
              <ul>
                <li>${t("<strong>同步命令</strong>（如 <code>sora.sys.flag</code>、<code>sora.chr.set_pos</code>、<code>sora.item.add</code>）：在当前帧内立刻完成，不发生协程挂起。", "<strong>Immediate commands</strong> (e.g., <code>sora.sys.flag</code>, <code>sora.chr.set_pos</code>, <code>sora.item.add</code>) complete within the current frame.")}</li>
                <li>${t("<strong>等待类命令</strong>（如 <code>sora.sys.wait</code>、<code>sora.mes.wait_prompt</code>、<code>sora.menu.wait</code>、<code>sora.camera.wait</code>）：自动挂起协程，待引擎条件满足后在后续帧恢复。", "<strong>Yielding commands</strong> (e.g., <code>sora.sys.wait</code>, <code>sora.mes.wait_prompt</code>, <code>sora.menu.wait</code>, <code>sora.camera.wait</code>) suspend and resume when the engine finishes.")}</li>
              </ul>
              <h2>${t("多槽并发", "Concurrent Thread Slots")}</h2>
              ${codeBlock(`-- ${t("在角色槽位 1 上并行启动 MoveActor，主线程等待其结束", "Run MoveActor on slot 1 while main thread waits")}
sora.chr.play_anime(sora.chara.ESTELLE, 1, "MoveActor")
sora.sys.wait(0.2)
sora.sys.wait_terminate(sora.chara.ESTELLE, 1)`, "Lua")}
              ${callout("warn", t("轮询循环必须让出帧", "Polling Loops Must Yield"), t(
                "单次恢复指令预算上限为 <code>1,000,000</code> 条。任何 <code>while true</code> 循环必须包含 <code>sora.sys.wait(0.0)</code> 或 <code>sora.sys.wait_f(1)</code>。",
                "Each resume has a hard cap of <code>1,000,000</code> instructions. Polling loops must call <code>sora.sys.wait(0.0)</code> or <code>sora.sys.wait_f(1)</code>."
              ))}
            `,
          },
          {
            id: "globals",
            title: t("全局变量（globals.*）", "Program Globals (globals.*)"),
            summary: t("通过 globals.* 读写原生 #scp 全局槽位与热重载值保留", "Reading/writing native #scp program globals via globals.*"),
            keywords: "globals program global slot persistence hot reload",
            render: () => `
              <h1>${t("全局变量（globals.*）", "Program Globals (globals.*)")}</h1>
              <p class="doc-lead">${t(
                "每个脚本程序（<code>fdk::script::Program</code>）拥有独立的全局槽数组。Lua 通过 <code>globals.名称</code> 直接读写这些原生槽位，并能与原版 <code>#scp</code> 共享同一份数据。",
                "Each script program owns a native <code>#scp</code> global slot array. Lua reads and writes these slots via <code>globals.name</code> with full <code>#scp</code> compatibility."
              )}</p>
              <h2>${t("声明与读写", "Declaring & Using Globals")}</h2>
              ${codeBlock(`-- ${t("在文件顶层初始化 globals.*，引擎会在加载发现阶段分配 #scp 槽位", "Initialize globals.* at top level so discovery allocates #scp slots")}
globals.talk_count = 0
globals.last_speaker = ""

function Talk_01()
    globals.talk_count = globals.talk_count + 1
    globals.last_speaker = "Estelle"
end`, "Lua")}
              ${callout("note", t("与热重载的配合", "Behavior During Hot-Reload"), t(
                "热重载同一个脚本时，已声明的 <code>globals.*</code> 会保留当前游戏中的实时数值，新增加的全局变量会按新初值追加到槽位表末尾。",
                "During hot-reload, existing <code>globals.*</code> preserve their live runtime values while newly declared globals are appended with their initializers."
              ))}
            `,
          },
          {
            id: "types",
            title: t("数据类型与 #scp 映射", "Types & #scp Encoding"),
            summary: t("30-bit 整数/浮点编码、sora.float、字符串池与默认参数识别", "30-bit int/float encoding, sora.float, StringPool, and default param guards"),
            keywords: "types integer float string sora.float default params scp",
            render: () => `
              <h1>${t("数据类型与 #scp 映射", "Types & #scp Encoding")}</h1>
              <p class="doc-lead">${t(
                "Lua 5.4 值在跨桥传入 C++ 命令或写入 <code>globals.*</code> 时会按原版 <code>#scp</code> 32 位标记值格式编码。",
                "Lua 5.4 values are encoded into native 32-bit tagged <code>#scp</code> values whenever crossing into C++ commands or <code>globals.*</code>."
              )}</p>
              <h2>${t("类型映射表", "Value Mapping")}</h2>
              ${tableWrap(`<table class="tbl">
                <thead><tr><th>Lua</th><th>#scp</th><th>${t("说明", "Notes")}</th></tr></thead>
                <tbody>
                  <tr><td><code>integer</code></td><td><code>Int</code> (30-bit signed)</td><td>${t("原版 <code>#scp</code> 整数为 30 位有符号整数（高 2 位作类型标签）。", "30-bit signed integer (top 2 bits store the type tag).")}</td></tr>
                  <tr><td><code>number</code> / <code>sora.float(x)</code></td><td><code>Float</code> (30-bit float)</td><td>${t("当接口需要显式区分 <code>Float(1.0)</code> 与 <code>Int(1)</code> 时，写浮点字面量 <code>1.0</code> 或 <code>sora.float(1.0)</code>。", "Use float literals <code>1.0</code> or <code>sora.float(1.0)</code> when an API distinguishes float from int.")}</td></tr>
                  <tr><td><code>boolean</code></td><td><code>Int(1 / 0)</code></td><td>${t("<code>true</code>→<code>1</code>，<code>false</code>→<code>0</code>。", "Encoded as <code>1</code> / <code>0</code>.")}</td></tr>
                  <tr><td><code>string</code></td><td>${t("字符串池 / 驻留串", "StringPool / interned")}</td><td>${t("长生命周期字符串自动驻留到全局 <code>StringPool</code>。", "Persistent strings are interned in the runtime <code>StringPool</code>.")}</td></tr>
                  <tr><td><code>nil</code></td><td><code>Int(0)</code></td><td>${t("未初始化槽位读出为 <code>0</code>。", "Uninitialized slots read back as <code>0</code>.")}</td></tr>
                </tbody>
              </table>`)}
              <h2>${t("函数默认参数声明", "Function Default Parameters")}</h2>
              ${codeBlock(`-- ${t("引擎识别紧邻函数头的 if param == nil then param = 常量 end 生成 #scp 默认参数表", "Leading if param == nil then param = literal end guards populate #scp defaults")}
function Greet(actor, times)
    if actor == nil then actor = sora.chara.OWNER end
    if times == nil then times = 1 end
    print(actor, times)
end`, "Lua")}
            `,
          },
          {
            id: "varout",
            title: t("varout 回写（sora.ref）", "varout Refs (sora.ref)"),
            summary: t("使用 sora.ref 与 sora.field_ref 接收命令回写的多个输出值", "Receiving out-parameters via sora.ref and sora.field_ref"),
            keywords: "varout sora.ref sora.field_ref out param reference get_joint_pos",
            render: () => `
              <h1><code>varout</code> ${t("回写（sora.ref）", "Refs (sora.ref)")}</h1>
              <p class="doc-lead">${t(
                "部分引擎命令（如 <code>sora.chr.get_joint_pos</code>）通过栈槽偏移把结果写回调用方。Lua 局部变量按值传递，因此 SDK 提供 <code>sora.ref</code> 与 <code>sora.field_ref</code> 两种引用包装。",
                "Some commands write multiple output values back through stack-slot offsets (<code>varout</code>). Use <code>sora.ref</code> or <code>sora.field_ref</code> to receive them in Lua."
              )}</p>
              <h2><code>sora.ref(initial)</code></h2>
              ${codeBlock(`local x = sora.ref(0.0)
local y = sora.ref(0.0)
local z = sora.ref(0.0)

sora.chr.get_joint_pos(sora.chara.PLAYER, "head", x, y, z)
print("head pos:", x.v, y.v, z.v)`, "Lua")}
              <h2><code>sora.field_ref(table, key)</code></h2>
              ${codeBlock(`local pos = { x = 0.0, y = 0.0, z = 0.0 }
sora.chr.get_joint_pos(
    sora.chara.PLAYER,
    "root",
    sora.field_ref(pos, "x"),
    sora.field_ref(pos, "y"),
    sora.field_ref(pos, "z")
)
print(pos.x, pos.y, pos.z)`, "Lua")}
              ${callout("warn", t("类型校验", "Type Check"), t(
                "API 文档中标有 <code>sora.ref / field_ref</code> 的参数必须传引用对象，传普通数字会抛出 <code>expected sora.ref</code>。",
                "Parameters tagged <code>sora.ref / field_ref</code> require a reference object; plain numbers raise a runtime error."
              ))}
            `,
          },
          {
            id: "id-lookup",
            title: t("sora.id.* 名称查表", "sora.id.* Lookup Tables"),
            summary: t("item / skill / quest / bgm / se 五张只读名称反查表用法与隔离机制", "Using frozen item/skill/quest/bgm/se lookup tables"),
            keywords: "sora.id item skill quest bgm se lookup table readonly proxy",
            render: () => `
              <h1><code>sora.id.*</code> ${t("名称查表", "Lookup Tables")}</h1>
              <p class="doc-lead">${t(
                "为了避免在脚本中硬编码道具、战技、委托、BGM、SE 的数字编号，引擎在创建 Lua VM 时会从 <code>sora_ext/runtime/id/*.lua</code> 加载 5 张查表并冻结为只读 proxy。",
                "To avoid hardcoding numeric IDs for items, skills, quests, BGM, and SE, the engine loads 5 lookup tables from <code>sora_ext/runtime/id/*.lua</code> and freezes them as read-only proxies."
              )}</p>
              <h2>${t("5 张运行时查表", "The 5 Runtime Tables")}</h2>
              ${tableWrap(`<table class="tbl">
                <thead><tr><th>${t("表名", "Table")}</th><th>${t("数据文件", "File")}</th><th>${t("适用场景", "Used With")}</th></tr></thead>
                <tbody>
                  <tr><td class="mono"><code>sora.id.item</code></td><td class="mono"><code>runtime/id/item.lua</code></td><td><code>sora.item.*</code></td></tr>
                  <tr><td class="mono"><code>sora.id.skill</code></td><td class="mono"><code>runtime/id/skill.lua</code></td><td><code>sora.btl.*</code></td></tr>
                  <tr><td class="mono"><code>sora.id.quest</code></td><td class="mono"><code>runtime/id/quest.lua</code></td><td><code>sora.quest.*</code></td></tr>
                  <tr><td class="mono"><code>sora.id.bgm</code></td><td class="mono"><code>runtime/id/bgm.lua</code></td><td><code>sora.sound.play_bgm</code></td></tr>
                  <tr><td class="mono"><code>sora.id.se</code></td><td class="mono"><code>runtime/id/se.lua</code></td><td><code>sora.sound.play_se*</code></td></tr>
                </tbody>
              </table>`)}
              ${codeBlock(`-- ${t("配合 or 兜底，键不存在时依然安全", "Use 'or' fallback for defensive lookups")}
local heal_id = sora.id.item["回复药"] or 100
local bgm_id = sora.id.bgm["ed6_001"] or 1`, "Lua")}
              <p>${t(
                `完整说明与沙箱冻结规则见 <a href="#/enums/id-tables">枚举与常量 → <code>sora.id.*</code></a>。`,
                `See full details and freezing semantics at <a href="#/enums/id-tables">Enums & Constants → <code>sora.id.*</code></a>.`
              )}</p>
            `,
          },
          {
            id: "cross-call",
            title: t("跨脚本调用", "Cross-Script Calls"),
            summary: t("sora.call / sora.call_return / sora.goto_script 与 #scp 双向互调", "sora.call, sora.call_return, sora.goto_script, and #scp interop"),
            keywords: "call call_return goto_script cross script interop common dat",
            render: () => `
              <h1>${t("跨脚本调用", "Cross-Script Calls")}</h1>
              <p class="doc-lead">${t(
                "Lua 脚本与原版 <code>#scp</code> 字节码共享同一调用栈，支持 Lua → Lua、Lua → #scp、#scp → Lua 任意组合调用。",
                "Lua and vanilla <code>#scp</code> bytecode share the same call stack, supporting Lua → Lua, Lua → #scp, and #scp → Lua calls seamlessly."
              )}</p>
              ${tableWrap(`<table class="tbl">
                <thead><tr><th>API</th><th>${t("语义", "Semantics")}</th></tr></thead>
                <tbody>
                  <tr><td class="mono nowrap"><code>sora.call(script, fn, ...)</code></td><td>${t("同步调用另一个已加载脚本中的函数并等待返回。", "Calls a function in another loaded script and waits for completion.")}</td></tr>
                  <tr><td class="mono nowrap"><code>sora.call_return(script, fn, ...)</code></td><td>${t("调用并返回目标函数的返回值。", "Calls and returns the callee's result value.")}</td></tr>
                  <tr><td class="mono nowrap"><code>sora.goto_script(script, fn, ...)</code></td><td>${t("尾调用跳转，替换当前调用帧。", "Tail-jumps into the target function, replacing the current frame.")}</td></tr>
                </tbody>
              </table>`)}
              ${codeBlock(`sora.call("common", "EV_CommonFadeIn")

local ok = sora.call_return("common", "CheckPartyCondition", sora.chara.ESTELLE)
if ok ~= 0 then
    sora.goto_script("scena/t0000", "AfterCheck")
end`, "Lua")}
            `,
          },
          {
            id: "sandbox",
            title: t("沙箱安全与配额", "Sandbox & Quotas"),
            summary: t("裁剪的标准库、只读冻结表、内存与指令预算配额", "Stripped libraries, frozen proxies, memory caps, and instruction budgets"),
            keywords: "sandbox security quota memory oom instruction budget readonly proxy",
            render: () => `
              <h1>${t("沙箱安全与配额", "Sandbox & Quotas")}</h1>
              <p class="doc-lead">${t(
                "Lua 5.4.7 运行时在 C++ 层与 <code>lua54-security.patch</code> 双重加固，防止失控或恶意 Mod 访问宿主机、耗尽内存或卡死游戏线程。",
                "The Lua 5.4.7 runtime is hardened in both C++ and <code>lua54-security.patch</code> to prevent host access, memory exhaustion, and hangs."
              )}</p>
              ${tableWrap(`<table class="tbl">
                <thead><tr><th>${t("限制项", "Quota")}</th><th>${t("阈值", "Limit")}</th><th>${t("触发后果", "On Violation")}</th></tr></thead>
                <tbody>
                  <tr><td>${t("单 VM 内存上限", "Per-VM memory cap")}</td><td class="mono">16 MB</td><td>${t("分配返回 <code>nullptr</code>，脚本安全中止并触发 GC。", "Returns <code>nullptr</code>; script aborts safely and runs GC.")}</td></tr>
                  <tr><td>${t("全局 Lua 总内存上限", "Global Lua memory cap")}</td><td class="mono">64 MB</td><td>${t("跨全部 VM 原子计数，防止叠加 OOM。", "Atomic cap across all VMs.")}</td></tr>
                  <tr><td>${t("单次恢复指令预算", "Per-resume budget")}</td><td class="mono">1,000,000</td><td>${t("Lua count hook 中止当前脚本。", "Count hook aborts infinite loops.")}</td></tr>
                  <tr><td>${t("只读 proxy 嵌套上限", "Proxy nesting cap")}</td><td class="mono">32</td><td>${t("拦截循环表/超深表，防止 C++ 栈溢出。", "Rejects cyclic or excessively deep tables.")}</td></tr>
                  <tr><td>${t("单文件源码上限", "Max script size")}</td><td class="mono">4 MB</td><td>${t("加载前拒绝并记日志。", "Rejected before compilation.")}</td></tr>
                </tbody>
              </table>`)}
              <ul>
                <li>${t("<strong>已移除</strong>：<code>io</code>、<code>os</code>、<code>package</code>、<code>require</code>、<code>dofile</code>、<code>loadfile</code>、<code>load</code>、<code>debug</code>、<code>string.dump</code>、<code>string.pack</code>/<code>unpack</code>。", "<strong>Removed</strong>: <code>io</code>, <code>os</code>, <code>package</code>, <code>require</code>, <code>dofile</code>, <code>loadfile</code>, <code>load</code>, <code>debug</code>, <code>string.dump</code>, <code>string.pack</code>/<code>unpack</code>.")}</li>
                <li>${t("<strong>只读冻结</strong>：<code>sora.*</code>、<code>sora.id.*</code>、<code>math</code>、<code>string</code>、<code>table</code>、<code>utf8</code> 全部不可写且隐藏元表。", "<strong>Frozen</strong>: <code>sora.*</code>, <code>sora.id.*</code>, <code>math</code>, <code>string</code>, <code>table</code>, and <code>utf8</code> are immutable proxies.")}</li>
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
            title: t("剧情事件", "Story Events"),
            summary: t("sora.event.begin / end_、事件模式与跳过控制", "sora.event.begin / end_, event_mode enum, and skip control"),
            keywords: "event begin end_ skip_enable event_mode talk cutscene",
            render: () => `
              <h1>${t("剧情事件", "Story Events")}</h1>
              <p class="doc-lead">${t(
                `所有锁定玩家输入或接管镜头/演出流程的剧情都应成对调用 <a href="${cmdHref("event", "begin")}"><code>sora.event.begin</code></a> 与 <a href="${cmdHref("event", "end_")}"><code>sora.event.end_</code></a>。`,
                `Cutscenes and interactive talks must pair <a href="${cmdHref("event", "begin")}"><code>sora.event.begin</code></a> with <a href="${cmdHref("event", "end_")}"><code>sora.event.end_</code></a>.`
              )}</p>
              ${codeBlock(`function EV_MeetFriend()
    sora.event.begin(sora.event_mode.EVENT)
    sora.event.skip_enable()

    -- ${t("剧情演出内容...", "Cutscene body...")}
    sora.sys.wait(0.5)

    sora.event.end_(sora.event_mode.EVENT)
end`, "Lua")}
              ${callout("warn", t("保留字后缀 end_", "Reserved Keyword: end_"), t(
                "<code>end</code> 是 Lua 关键字，因此原版 <code>event_end</code> 命名为 <code>sora.event.end_</code>；全部事件模式见 <a href=\"" + enumHref("event_mode") + "\"><code>sora.event_mode</code></a>。",
                "Because <code>end</code> is a Lua keyword, <code>event_end</code> is named <code>sora.event.end_</code>. See all modes in <a href=\"" + enumHref("event_mode") + "\"><code>sora.event_mode</code></a>."
              ))}
            `,
          },
          {
            id: "dialogue",
            title: t("对话框与控制码", "Dialogue & Control Codes"),
            summary: t("sora.mes.talk、sora.mes_code 控制码、翻页与等待关闭", "sora.mes.talk, sora.mes_code codes, paging, and close_wait"),
            keywords: "mes talk mes_code newline voice subtitle wait_prompt close_wait",
            render: () => `
              <h1>${t("对话框与控制码", "Dialogue & Control Codes")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("mes", "talk")}"><code>sora.mes.talk(speaker_id, ...)</code></a> 支持将文本与 <a href="${enumHref("mes_code")}"><code>sora.mes_code</code></a> 控制码任意混排，实现换行、框体样式、字幕描边与语音同步。`,
                `<a href="${cmdHref("mes", "talk")}"><code>sora.mes.talk(speaker_id, ...)</code></a> mixes text strings with <a href="${enumHref("mes_code")}"><code>sora.mes_code</code></a> control codes for line breaks, box themes, subtitles, and voice.`
              )}</p>
              ${codeBlock(`sora.event.begin(sora.event_mode.TALK)

sora.mes.talk(
    sora.chara.JOSHUA,
    sora.mes_code.FRAME_DARK,
    "${t("第一行台词。", "First line of dialogue.")}",
    sora.mes_code.NEWLINE,
    "${t("第二行台词，按确认键继续。", "Second line; press confirm to continue.")}"
)
sora.mes.wait_prompt()
sora.mes.close_wait()

sora.event.end_(sora.event_mode.TALK)`, "Lua")}
              <p>${t(
                `全部 22 个控制码：<a href="${enumHref("mes_code")}"><code>sora.mes_code</code></a>；完整对话 API：<a href="${cmdHref("mes")}"><code>sora.mes.*</code></a>。`,
                `All 22 control codes: <a href="${enumHref("mes_code")}"><code>sora.mes_code</code></a>; full API: <a href="${cmdHref("mes")}"><code>sora.mes.*</code></a>.`
              )}</p>
            `,
          },
          {
            id: "menus-choices",
            title: t("选项菜单", "Choice Menus"),
            summary: t("menu.create / additem / open / wait 与 4 种 sora.menu_kind 外观", "menu.create / additem / open / wait and all 4 sora.menu_kind styles"),
            keywords: "menu create additem open wait close menu_kind window_light window_dark button button_bp",
            render: () => `
              <h1>${t("选项菜单", "Choice Menus")}</h1>
              <p class="doc-lead">${t(
                `选项菜单由 <a href="${cmdHref("menu")}"><code>sora.menu.*</code></a> 驱动，支持 4 种经过贴图与 C++ 源码实证的外观样式（<a href="${enumHref("menu_kind")}"><code>sora.menu_kind</code></a>）。`,
                `Choice menus use <a href="${cmdHref("menu")}"><code>sora.menu.*</code></a> with 4 C++- and texture-verified styles (<a href="${enumHref("menu_kind")}"><code>sora.menu_kind</code></a>).`
              )}</p>
              ${tableWrap(`<table class="tbl">
                <thead><tr><th>${t("枚举常量", "Constant")}</th><th class="num">${t("值", "Val")}</th><th>${t("外观样式", "Appearance")}</th></tr></thead>
                <tbody>
                  <tr><td class="mono"><code>sora.menu_kind.WINDOW_LIGHT</code></td><td class="num">0</td><td>${t("浅色（米白底）列表窗口，配深灰文字", "Light parchment list window with dark text")}</td></tr>
                  <tr><td class="mono"><code>sora.menu_kind.WINDOW_DARK</code></td><td class="num">1</td><td>${t("深色（黑底半透明）列表窗口，配白色文字", "Dark translucent list window with white text")}</td></tr>
                  <tr><td class="mono"><code>sora.menu_kind.BUTTON</code></td><td class="num">2</td><td>${t("常规棕色选项按钮，选中金橙高亮", "Standard brown choice buttons with gold highlight")}</td></tr>
                  <tr><td class="mono"><code>sora.menu_kind.BUTTON_BP</code></td><td class="num">3</td><td>${t("BP 加分专用红色选项按钮（左侧带 BP 徽章）", "Red BP-bonus choice buttons with BP emblem")}</td></tr>
                </tbody>
              </table>`)}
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
            id: "portrait",
            title: t("2D 立绘与插图", "2D Portraits & Cut-ins"),
            summary: t("sora.portrait.* 创建、淡入、位移缩放与释放 2D 插图", "Creating, fading, animating, and releasing 2D overlays via sora.portrait.*"),
            keywords: "portrait create show hide alpha pos scale release portrait_layer",
            render: () => `
              <h1>${t("2D 立绘与插图", "2D Portraits & Cut-ins")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("portrait")}"><code>sora.portrait.*</code></a> 用于在屏幕上叠加剧情插图、物品特写或 2D 立绘，支持坐标、缩放、染色、透明度曲线与渲染层级（<a href="${enumHref("portrait_layer")}"><code>sora.portrait_layer</code></a>）。`,
                `<a href="${cmdHref("portrait")}"><code>sora.portrait.*</code></a> displays 2D event illustrations and portrait cut-ins with animated position, scale, tint, alpha, and render layers (<a href="${enumHref("portrait_layer")}"><code>sora.portrait_layer</code></a>).`
              )}</p>
              ${codeBlock(`sora.portrait.create(0, "visual/c_event01", 0.0, 0.0, 1920.0, 1080.0, true)
sora.portrait.set_alpha(0, 0.0, 0.0)
sora.portrait.show(0)

-- ${t("0.4 秒缓出淡入显示", "Fade in over 0.4s with ease-out")}
sora.portrait.set_alpha(0, 1.0, 0.4, sora.curve.EASE_OUT)
sora.sys.wait(2.0)

-- ${t("淡出并释放资源", "Fade out and release")}
sora.portrait.set_alpha(0, 0.0, 0.4, sora.curve.EASE_IN)
sora.sys.wait(0.4)
sora.portrait.hide(0)
sora.portrait.release(0)`, "Lua")}
            `,
          },
          {
            id: "fade",
            title: t("画面淡入淡出", "Screen Fades"),
            summary: t("sora.fade.fade_in / fade_wait 与黑白转场模式", "Black/white screen transitions via sora.fade.*"),
            keywords: "fade fade_in fade_wait fade_mode black white transition",
            render: () => `
              <h1>${t("画面淡入淡出", "Screen Fades")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("fade")}"><code>sora.fade.*</code></a> 负责全屏黑幕、白幕与截屏转场，模式枚举见 <a href="${enumHref("fade_mode")}"><code>sora.fade_mode</code></a>。`,
                `<a href="${cmdHref("fade")}"><code>sora.fade.*</code></a> drives full-screen black, white, and capture transitions (<a href="${enumHref("fade_mode")}"><code>sora.fade_mode</code></a>).`
              )}</p>
              ${codeBlock(`-- ${t("0.5 秒淡出至全黑（alpha = 1.0）", "Fade out to solid black (alpha = 1.0) in 0.5s")}
sora.fade.fade_in(0.5, sora.fade_mode.BLACK, 1.0)
sora.fade.fade_wait()

-- ${t("黑屏期间调整角色站位", "Reposition actors while screen is black")}
sora.chr.set_pos(sora.chara.ESTELLE, 10.0, 0.0, -5.0, 180.0)

-- ${t("0.5 秒恢复画面（alpha = 0.0）", "Fade back to clear (alpha = 0.0)")}
sora.fade.fade_in(0.5, sora.fade_mode.BLACK, 0.0)
sora.fade.fade_wait()`, "Lua")}
            `,
          },
          {
            id: "screen-fx",
            title: t("画面滤镜与景深", "Screen Filters & DoF"),
            summary: t("sora.screen.* 景深聚焦（DoF）、径向模糊与单色回忆滤镜", "Depth of Field, radial blur, and monotone filters via sora.screen.*"),
            keywords: "screen dof blur radial monotone filter postprocess",
            render: () => `
              <h1>${t("画面滤镜与景深", "Screen Filters & DoF")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("screen")}"><code>sora.screen.*</code></a> 控制全屏后处理，包括景深（DoF）自动追焦角色、相机/径向动态模糊与回忆单色调色。`,
                `<a href="${cmdHref("screen")}"><code>sora.screen.*</code></a> controls full-screen post-processing: actor-tracking Depth of Field, radial/camera blur, and monotone flashback grading.`
              )}</p>
              <h2>${t("角色追焦景深（DoF）", "Actor-Tracking Depth of Field")}</h2>
              ${codeBlock(`sora.screen.dof_set_enable(true)
sora.screen.dof_set_focus_chr(sora.chara.ESTELLE, "head", 0.0, 0.0, 0.0, true, 0.5, sora.curve.EASE_OUT)
sora.screen.dof_set_blur_level(0.6, 0.5, sora.curve.EASE_OUT)

sora.sys.wait(2.0)
sora.screen.dof_set_enable(false)`, "Lua")}
              <h2>${t("单色回忆色调", "Monotone Flashback Tint")}</h2>
              ${codeBlock(`sora.screen.monotone_set_mul_color(0.95, 0.88, 0.72)
sora.screen.monotone_set_add_color(0.05, 0.03, 0.0)`, "Lua")}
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
            title: t("角色定位与移动", "Actor Placement & Movement"),
            summary: t("set_pos / move_to / turn_to / turn_to_chr 坐标与朝向控制", "Positioning, walking, and turning actors via sora.chr.*"),
            keywords: "chr set_pos move_to turn_to turn_to_chr wait_turn gait",
            render: () => `
              <h1>${t("角色定位与移动", "Actor Placement & Movement")}</h1>
              <p class="doc-lead">${t(
                `角色瞬移、步行/奔跑移动与平滑转身位于 <a href="${cmdHref("chr")}"><code>sora.chr.*</code></a>，角色标识使用 <a href="#/enums/chara"><code>sora.chara.*</code></a>。`,
                `Teleporting, walking/running, and turning live under <a href="${cmdHref("chr")}"><code>sora.chr.*</code></a> using <a href="#/enums/chara"><code>sora.chara.*</code></a> IDs.`
              )}</p>
              ${codeBlock(`-- ${t("瞬移到坐标并朝向 90 度", "Place actor at (x, y, z) facing 90 degrees")}
sora.chr.set_pos(sora.chara.ESTELLE, 4.5, 0.0, -2.0, 90.0)

-- ${t("以速度 2.2 走到目标位置", "Walk smoothly to target coordinates")}
sora.chr.move_to(sora.chara.ESTELLE, 8.0, 0.0, -2.0, 2.2)

-- ${t("让 NPC 转身面向艾丝蒂尔并等待转身结束", "Turn NPC to face Estelle and wait")}
sora.chr.turn_to_chr(sora.chara.OWNER, sora.chara.ESTELLE, 0.35)
sora.chr.wait_turn(sora.chara.OWNER)`, "Lua")}
            `,
          },
          {
            id: "chara-flags",
            title: t("角色状态标志", "Actor State Flags"),
            summary: t("使用 sora.chr.set_flag / reset_flag 与 sora.chr_flag 位掩码", "Toggling visibility, collision, and shadows with sora.chr_flag"),
            keywords: "chr set_flag reset_flag chr_flag hidden no_collision no_shadow",
            render: () => `
              <h1>${t("角色状态标志", "Actor State Flags")}</h1>
              <p class="doc-lead">${t(
                `角色显隐、碰撞开关、阴影、距离淡隐等状态通过 <a href="${cmdHref("chr", "set_flag")}"><code>sora.chr.set_flag</code></a> / <a href="${cmdHref("chr", "reset_flag")}"><code>sora.chr.reset_flag</code></a> 与 <a href="${enumHref("chr_flag")}"><code>sora.chr_flag</code></a> 位掩码组合控制。`,
                `Visibility, collision, shadows, and distance fade are controlled via <a href="${cmdHref("chr", "set_flag")}"><code>sora.chr.set_flag</code></a> / <a href="${cmdHref("chr", "reset_flag")}"><code>sora.chr.reset_flag</code></a> and <a href="${enumHref("chr_flag")}"><code>sora.chr_flag</code></a>.`
              )}</p>
              ${codeBlock(`-- ${t("使用 Lua 5.4 按位或组合多个标志", "Combine multiple bitmask flags with Lua 5.4 bitwise OR")}
local mask = sora.chr_flag.HIDDEN | sora.chr_flag.NO_COLLISION
sora.chr.set_flag(sora.chara.OWNER, mask)

sora.sys.wait(1.0)
sora.chr.reset_flag(sora.chara.OWNER, mask)`, "Lua")}
              <p>${t(
                `查看全部 25 个位掩码：<a href="${enumHref("chr_flag")}"><code>sora.chr_flag</code></a>。`,
                `Full list of 25 bitmask flags: <a href="${enumHref("chr_flag")}"><code>sora.chr_flag</code></a>.`
              )}</p>
            `,
          },
          {
            id: "chara-anime",
            title: t("角色动画片段", "Actor Animation Clips"),
            summary: t("play_animeclip / wait_animeclip 与 anime_play_flag 播放选项", "Playing and waiting on animation clips with sora.anime_play_flag"),
            keywords: "chr play_animeclip wait_animeclip anime_play_flag layer blend",
            render: () => `
              <h1>${t("角色动画片段", "Actor Animation Clips")}</h1>
              <p class="doc-lead">${t(
                `过场角色动作片段通过 <a href="${cmdHref("chr", "play_animeclip")}"><code>sora.chr.play_animeclip</code></a> 播放，配合 <a href="${enumHref("anime_play_flag")}"><code>sora.anime_play_flag</code></a> 控制循环、重播与分层混合。`,
                `Actor animation clips are played via <a href="${cmdHref("chr", "play_animeclip")}"><code>sora.chr.play_animeclip</code></a> with <a href="${enumHref("anime_play_flag")}"><code>sora.anime_play_flag</code></a> options.`
              )}</p>
              ${codeBlock(`-- ${t("以 0.15 秒混合时长从头播放动作片段并等待播完", "Play clip from start with 0.15s blend and wait")}
sora.chr.play_animeclip(sora.chara.ESTELLE, "ANI_EV_TEBOSHI", 0.15, sora.anime_play_flag.RESTART)
sora.chr.wait_animeclip(sora.chara.ESTELLE)

-- ${t("循环播放待机动作", "Play a looping clip")}
sora.chr.play_animeclip(sora.chara.ESTELLE, "ANI_EV_UDKUMI", 0.2, sora.anime_play_flag.LOOP)`, "Lua")}
            `,
          },
          {
            id: "chara-emotion",
            title: t("头顶表情气泡", "Overhead Emotions"),
            summary: t("sora.chr.show_emotion / wait_emotion / stop_emotion 与 31 种表情", "Overhead emotion bubbles via sora.chr.show_emotion and sora.chr_emotion"),
            keywords: "chr show_emotion wait_emotion stop_emotion chr_emotion surprise question",
            render: () => `
              <h1>${t("头顶表情气泡", "Overhead Emotions")}</h1>
              <p class="doc-lead">${t(
                `角色头顶的感叹号、问号、汗滴、对话/商店/任务标记等图标由 <a href="${cmdHref("chr", "show_emotion")}"><code>sora.chr.show_emotion</code></a> 触发，全部 31 种编号定义在 <a href="${enumHref("chr_emotion")}"><code>sora.chr_emotion</code></a>。`,
                `Overhead icons (surprise, question, sweat, talk/shop/quest markers) are triggered with <a href="${cmdHref("chr", "show_emotion")}"><code>sora.chr.show_emotion</code></a> and <a href="${enumHref("chr_emotion")}"><code>sora.chr_emotion</code></a>.`
              )}</p>
              ${codeBlock(`-- ${t("弹出惊讶表情并等待动画结束", "Pop a surprise emotion and wait")}
sora.chr.show_emotion(sora.chr_emotion.SURPRISE, sora.chara.ESTELLE)
sora.chr.wait_emotion(sora.chara.ESTELLE)

-- ${t("循环类气泡（如省略号/睡眠）可随时手动关闭", "Looping emotions can be dismissed explicitly")}
sora.chr.stop_emotion(sora.chara.ESTELLE)`, "Lua")}
            `,
          },
          {
            id: "effects",
            title: t("粒子特效挂载", "Particle Effects"),
            summary: t("sora.effect.load / attach_chr / play / stop 特效生命周期", "Loading, attaching, playing, and stopping effects via sora.effect.*"),
            keywords: "effect load play stop attach_chr attach_equip effect_stop_mode",
            render: () => `
              <h1>${t("粒子特效挂载", "Particle Effects")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("effect")}"><code>sora.effect.*</code></a> 管理粒子特效的预加载、骨骼节点挂载、播放与按模式停止（<a href="${enumHref("effect_stop_mode")}"><code>sora.effect_stop_mode</code></a>）。`,
                `<a href="${cmdHref("effect")}"><code>sora.effect.*</code></a> manages particle effect preloading, bone attachment, playback, and stop modes (<a href="${enumHref("effect_stop_mode")}"><code>sora.effect_stop_mode</code></a>).`
              )}</p>
              ${codeBlock(`-- ${t("预加载特效资源并挂到角色 root 骨骼上方 1.0 米", "Load effect and attach 1m above actor's root bone")}
sora.effect.load(sora.chara.ESTELLE, 0, "ef_orb_shine", 0)
sora.effect.attach_chr(
    sora.chara.ESTELLE, 0, sora.chara.ESTELLE,
    0.0, 1.0, 0.0,
    0.0, 0.0, 0.0,
    1.0, 1.0, 1.0,
    "root"
)
sora.effect.play(sora.chara.ESTELLE, 0, 0)

sora.sys.wait(1.5)
sora.effect.stop(sora.chara.ESTELLE, 0, sora.effect_stop_mode.ALL, 0.2)`, "Lua")}
            `,
          },
          {
            id: "camera",
            title: t("镜头运镜", "Camera Staging"),
            summary: t("lookat / lookat_chr / eye / distance / fov 与 sora.curve 缓动", "Camera lookat, eye, distance, fov, and sora.curve easing"),
            keywords: "camera lookat lookat_chr eye distance fov wait curve rotate",
            render: () => `
              <h1>${t("镜头运镜", "Camera Staging")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("camera")}"><code>sora.camera.*</code></a> 支持注视点、机位、距离、旋转与 FOV 多通道独立插值，配合 <a href="${enumHref("curve")}"><code>sora.curve</code></a> 实现平滑运镜。`,
                `<a href="${cmdHref("camera")}"><code>sora.camera.*</code></a> interpolates look-at, eye, distance, rotation, and FOV independently using <a href="${enumHref("curve")}"><code>sora.curve</code></a> curves.`
              )}</p>
              ${codeBlock(`-- ${t("0.8 秒平滑推进聚焦到艾丝蒂尔头部", "Smoothly push in on Estelle's head over 0.8s")}
sora.camera.lookat_chr(sora.chara.ESTELLE, "head", 0.0, 0.0, 0.0, 0.8, sora.curve.SINE_IN_OUT)
sora.camera.distance(3.2, 0.8, sora.curve.SINE_IN_OUT)
sora.camera.fov(38.0, 0.8, sora.curve.SINE_IN_OUT)

-- ${t("等待所有相机通道插值结束", "Wait until camera interpolation finishes")}
sora.camera.wait()`, "Lua")}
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
            id: "map-objects",
            title: t("地图物件与门禁", "Map Objects & Doors"),
            summary: t("sora.map.* 开关门、机关动画、宝箱与地图光照氛围", "Map doors, object animations, lighting, and atmosphere via sora.map.*"),
            keywords: "map obj door map_door_state map_obj_flag set_color animeclip",
            render: () => `
              <h1>${t("地图物件与门禁", "Map Objects & Doors")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("map")}"><code>sora.map.*</code></a> 控制场景门禁开关、动态物件动画、宝箱、天气粒子与地图整体色调。`,
                `<a href="${cmdHref("map")}"><code>sora.map.*</code></a> controls scene doors, animated map props, chests, weather, and map tinting.`
              )}</p>
              ${codeBlock(`-- ${t("朝前打开指定地图门", "Open a map door forward")}
sora.map.obj_set_door_state("door_guild_01", sora.map_door_state.OPEN_FRONT)

-- ${t("播放地图机关动画并等待结束", "Play a map prop animation and wait")}
sora.map.obj_play_animeclip("bridge_lever_01", "open", 0.1)
sora.map.obj_wait_animeclip("bridge_lever_01")

-- ${t("2 秒过渡到黄昏色调", "Tint map atmosphere toward dusk over 2s")}
sora.map.set_color(1.0, 0.85, 0.72, 1.0, 2.0, sora.curve.LINEAR)`, "Lua")}
              <p>${t(
                `相关枚举：<a href="${enumHref("map_door_state")}"><code>sora.map_door_state</code></a>、<a href="${enumHref("map_obj_flag")}"><code>sora.map_obj_flag</code></a>。`,
                `Related enums: <a href="${enumHref("map_door_state")}"><code>sora.map_door_state</code></a>, <a href="${enumHref("map_obj_flag")}"><code>sora.map_obj_flag</code></a>.`
              )}</p>
            `,
          },
          {
            id: "mapjump",
            title: t("区域快传点", "Fast-Travel Spots"),
            summary: t("sora.mapjump.* 注册、注销与置灰快速移动传点", "Registering, graying out, and selecting fast-travel spots"),
            keywords: "mapjump spot region grayout select_map fast travel",
            render: () => `
              <h1>${t("区域快传点", "Fast-Travel Spots")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("mapjump")}"><code>sora.mapjump.*</code></a> 管理大地图快速移动传点的解锁、置灰锁定（剧情期间禁止传送）与状态重置。`,
                `<a href="${cmdHref("mapjump")}"><code>sora.mapjump.*</code></a> manages unlocking, graying out, and resetting fast-travel spots.`
              )}</p>
              ${codeBlock(`-- ${t("解锁某区域的快速移动传点并提示玩家", "Register fast-travel spots for a region and notify")}
sora.mapjump.register_spot_by_region(101)
sora.mapjump.register_notify()

-- ${t("剧情锁区时置灰指定传点，剧情结束后解除", "Disable a spot during a locked event, then restore")}
sora.mapjump.set_grayout(10101)
sora.mapjump.reset_grayout(10101)`, "Lua")}
            `,
          },
          {
            id: "sound",
            title: t("BGM 与音效", "BGM & Sound Effects"),
            summary: t("sora.sound.* 音乐淡切、2D/3D 音效与 sora.id.bgm / se", "BGM crossfades and 2D/3D SE playback via sora.sound.*"),
            keywords: "sound bgm se play_bgm stop_bgm play_se play_se3D sora.id.bgm sora.id.se",
            render: () => `
              <h1>${t("BGM 与音效", "BGM & Sound Effects")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("sound")}"><code>sora.sound.*</code></a> 负责背景音乐淡入淡出、2D 界面音效以及绑定角色/地图物件的 3D 空间音效，ID 可通过 <a href="#/guide/id-lookup"><code>sora.id.bgm</code> / <code>sora.id.se</code></a> 反查。`,
                `<a href="${cmdHref("sound")}"><code>sora.sound.*</code></a> plays BGM with crossfades, 2D UI sounds, and actor/object-attached 3D SE using <a href="#/guide/id-lookup"><code>sora.id.bgm</code> / <code>sora.id.se</code></a>.`
              )}</p>
              ${codeBlock(`-- ${t("0.5 秒淡入播放 BGM", "Play BGM with 0.5s fade-in")}
sora.sound.play_bgm(sora.id.bgm["ed6_001"] or 1, 0.5)

-- ${t("播放 2D 音效与绑定到角色的 3D 音效", "Play 2D SE and actor-attached 3D SE")}
sora.sound.play_se(sora.id.se["se_decide"] or 10)
sora.sound.play_se3D(sora.id.se["se_door_open"] or 100, sora.chara.OWNER)

-- ${t("1.0 秒淡出并等待停止", "Fade out BGM over 1.0s and wait")}
sora.sound.stop_bgm(1.0)
sora.sound.wait_stop_bgm()`, "Lua")}
            `,
          },
          {
            id: "avoice",
            title: t("场景语音（Active Voice）", "Active Voice"),
            summary: t("sora.avoice.* 探索中非阻塞小对话播放与等待", "Non-blocking field chatter via sora.avoice.*"),
            keywords: "avoice active voice play wait is_play general",
            render: () => `
              <h1>${t("场景语音（Active Voice）", "Active Voice")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("avoice")}"><code>sora.avoice.*</code></a> 用于在玩家自由移动或触发区域时播放屏幕边缘的实时角色语音（Active Voice），不打断探索节奏。`,
                `<a href="${cmdHref("avoice")}"><code>sora.avoice.*</code></a> plays real-time side-banner character chatter during exploration without halting movement.`
              )}</p>
              ${codeBlock(`-- ${t("播放指定 Active Voice 条目并按需等待播完", "Play an Active Voice entry and optionally wait")}
sora.avoice.play(10025)
if sora.avoice.is_play(10025) ~= 0 then
    sora.avoice.wait(10025)
end`, "Lua")}
            `,
          },
        ],
      },

      /* ================================================================= */
      /* 6. Gameplay Systems                                               */
      /* ================================================================= */
      {
        title: t("游戏系统", "Gameplay Systems"),
        pages: [
          {
            id: "sys-flags",
            title: t("系统标志位（Flag）", "System Flags"),
            summary: t("sora.sys.flag / set_flag / reset_flag 全局剧情开关读写", "Reading and toggling global story flags via sora.sys.*"),
            keywords: "sys flag set_flag reset_flag story bit",
            render: () => `
              <h1>${t("系统标志位（Flag）", "System Flags")}</h1>
              <p class="doc-lead">${t(
                `游戏全局剧情进度与事件是否已触发，统一保存在存档持久化的系统标志位数组中，通过 <a href="${cmdHref("sys", "flag")}"><code>sora.sys.flag</code></a>、<a href="${cmdHref("sys", "set_flag")}"><code>sora.sys.set_flag</code></a> 与 <a href="${cmdHref("sys", "reset_flag")}"><code>sora.sys.reset_flag</code></a> 操作。`,
                `Persistent story progression and one-shot event triggers are stored in global system flags accessed via <a href="${cmdHref("sys", "flag")}"><code>sora.sys.flag</code></a>, <a href="${cmdHref("sys", "set_flag")}"><code>sora.sys.set_flag</code></a>, and <a href="${cmdHref("sys", "reset_flag")}"><code>sora.sys.reset_flag</code></a>.`
              )}</p>
              ${codeBlock(`local FLAG_FIRST_GREET = 4200

if not sora.sys.flag(FLAG_FIRST_GREET) then
    sora.sys.set_flag(FLAG_FIRST_GREET)
    -- ${t("仅首次触发的剧情或奖励", "First-time dialogue or reward")}
end

-- ${t("需要重播或重置状态时清除标志位", "Clear flag if state should reset")}
sora.sys.reset_flag(FLAG_FIRST_GREET)`, "Lua")}
            `,
          },
          {
            id: "party",
            title: t("队伍编成", "Party Roster"),
            summary: t("sora.party.* 队员入队、查询在队状态与人数统计", "Managing party membership and roster queries via sora.party.*"),
            keywords: "party join is_join get_chr_count roster member",
            render: () => `
              <h1>${t("队伍编成", "Party Roster")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("party")}"><code>sora.party.*</code></a>（18 条命令）管理队员加入、离队、在队判定与当前队伍人数查询。`,
                `<a href="${cmdHref("party")}"><code>sora.party.*</code></a> (18 commands) controls joining, leaving, membership checks, and party count queries.`
              )}</p>
              ${codeBlock(`-- ${t("若约书亚尚未入队，则将其加入当前队伍", "Add Joshua to the active party if not already joined")}
if sora.party.is_join(sora.chara.JOSHUA) == 0 then
    sora.party.join(sora.chara.JOSHUA)
end

local member_count = sora.party.get_chr_count()
print("party size:", member_count)`, "Lua")}
            `,
          },
          {
            id: "items",
            title: t("道具与米拉", "Items & Mira"),
            summary: t("sora.item.add / sub / count_get 与 sora.item.gold_add", "Inventory management and Mira via sora.item.*"),
            keywords: "item add sub count_get gold_add mira inventory",
            render: () => `
              <h1>${t("道具与米拉", "Items & Mira")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("item")}"><code>sora.item.*</code></a> 负责背包道具增减、持有量查询以及米拉（金钱）增减。道具编号建议通过 <a href="#/guide/id-lookup"><code>sora.id.item</code></a> 反查。`,
                `<a href="${cmdHref("item")}"><code>sora.item.*</code></a> handles inventory additions, removals, counts, and Mira adjustments. Look up item IDs via <a href="#/guide/id-lookup"><code>sora.id.item</code></a>.`
              )}</p>
              ${codeBlock(`local tear_balm = sora.id.item["回复药"] or 100

-- ${t("发放 5 个道具并弹出获得提示，同时增加 1500 米拉", "Grant 5 items with pickup toast and add 1500 Mira")}
sora.item.add(tear_balm, 5, true)
sora.item.gold_add(1500)

-- ${t("扣除任务道具前先检查背包余量", "Check inventory count before consuming")}
if sora.item.count_get(tear_balm) >= 1 then
    sora.item.sub(tear_balm, 1)
end`, "Lua")}
            `,
          },
          {
            id: "quests",
            title: t("游击士委托与 BP", "Quests & BP"),
            summary: t("sora.quest.* 委托状态、步骤推进、额外 BP 与汇报界面", "Bracer quests, steps, bonus BP, and guild reporting via sora.quest.*"),
            keywords: "quest set_flag set_state set_add_bp quest_state open_report bp",
            render: () => `
              <h1>${t("游击士委托与 BP", "Quests & BP")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("quest")}"><code>sora.quest.*</code></a> 与 <a href="${enumHref("quest_state")}"><code>sora.quest_state</code></a> 负责游击士手册中的委托接取、步骤标志、BP 加分与协会汇报流程。`,
                `<a href="${cmdHref("quest")}"><code>sora.quest.*</code></a> and <a href="${enumHref("quest_state")}"><code>sora.quest_state</code></a> control Bracer Notebook quests, steps, bonus BP, and guild reports.`
              )}</p>
              ${codeBlock(`local qid = sora.id.quest["rolent_sub_01"] or 10

-- ${t("登记委托并显示在手册中，点亮步骤 1", "Start quest, reveal it in notebook, and set step 1")}
sora.quest.set_state(qid, sora.quest_state.STARTED | sora.quest_state.SHOWN)
sora.quest.set_flag(qid, 1)

-- ${t("完成委托并附加 2 点额外 BP", "Complete quest with +2 bonus BP")}
sora.quest.set_add_bp(qid, 2)
sora.quest.set_state(qid, sora.quest_state.DONE)`, "Lua")}
            `,
          },
          {
            id: "shop",
            title: t("商店界面", "Shops"),
            summary: t("sora.shop.execute / wait_close 打开商店与工房交互", "Opening shops and orbment workshops via sora.shop.*"),
            keywords: "shop execute open close wait_close guest action",
            render: () => `
              <h1>${t("商店界面", "Shops")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("shop")}"><code>sora.shop.*</code></a>（10 条命令）用于从 NPC 对话或柜台触发道具店、武器店与导力工房菜单并等待玩家退出。`,
                `<a href="${cmdHref("shop")}"><code>sora.shop.*</code></a> (10 commands) launches item shops, weapon shops, and orbment workshops from NPC scripts.`
              )}</p>
              ${codeBlock(`-- ${t("打开商店 ID 12（槽位 0）并等待玩家关闭界面", "Launch shop ID 12 on slot 0 and wait until closed")}
sora.shop.execute(12, 0)
sora.shop.wait_close()`, "Lua")}
            `,
          },
          {
            id: "savedata",
            title: t("存档系统", "Save System"),
            summary: t("sora.savedata.auto_save / open_menu / auto_chapter_save", "Autosave, manual save menu, and chapter saves via sora.savedata.*"),
            keywords: "savedata auto_save open_menu capture_thumbnail auto_chapter_save",
            render: () => `
              <h1>${t("存档系统", "Save System")}</h1>
              <p class="doc-lead">${t(
                `<a href="${cmdHref("savedata")}"><code>sora.savedata.*</code></a> 提供静默自动存档、手动存档界面以及章节结算自动存档。`,
                `<a href="${cmdHref("savedata")}"><code>sora.savedata.*</code></a> provides silent autosaves, the manual save menu, and end-of-chapter autosaves.`
              )}</p>
              ${codeBlock(`-- ${t("关键事件结束后触发静默自动存档", "Trigger a silent autosave after an important scene")}
sora.savedata.auto_save()

-- ${t("弹出手动存档界面（槽位 0）", "Open the manual save menu")}
sora.savedata.open_menu(0)`, "Lua")}
            `,
          },
        ],
      },

      /* ================================================================= */
      /* 7. Battle                                                         */
      /* ================================================================= */
      {
        title: t("战斗系统", "Battle"),
        pages: [
          {
            id: "battle-trigger",
            title: t("剧情战斗触发", "Scripted Battles"),
            summary: t("sora.btl.start 触发指定编成战斗与战斗标志", "Launching scripted encounters via sora.btl.start"),
            keywords: "btl battle start encounter table script_name",
            render: () => `
              <h1>${t("剧情战斗触发", "Scripted Battles")}</h1>
              <p class="doc-lead">${t(
                `剧情脚本通过 <a href="${cmdHref("btl", "start")}"><code>sora.btl.start</code></a> 启动指定编成表的战斗，并在战斗结束后自动恢复当前剧情协程继续执行。`,
                `Scenario scripts launch encounters via <a href="${cmdHref("btl", "start")}"><code>sora.btl.start</code></a> and automatically resume once the battle finishes.`
              )}</p>
              ${codeBlock(`-- ${t("按战斗编成名启动剧情战", "Start a scripted battle by formation ID")}
sora.btl.start("btl_rolent_boss")`, "Lua")}
            `,
          },
          {
            id: "battle-ai",
            title: t("魔兽 AI 编写", "Monster AI Scripting"),
            summary: t("ai_skill / ai_algo / ai_summon 与战况查询（btl_chr_info）", "Registering enemy skills, AI weights, summons, and state queries"),
            keywords: "btl ai_skill ai_algo ai_summon get_chr_info btl_skill_kind btl_chr_info btl_ai_cond",
            render: () => `
              <h1>${t("魔兽 AI 编写", "Monster AI Scripting")}</h1>
              <p class="doc-lead">${t(
                `魔兽与 Boss AI 脚本位于 <code>script_sc/btl/</code>，通过 <a href="${cmdHref("btl")}"><code>sora.btl.*</code></a> 登记技能（<code>ai_skill</code>）、行动权重（<code>ai_algo</code>）、召唤增援与实时战况判定。`,
                `Monster and boss AI scripts live under <code>script_sc/btl/</code>, registering skills (<code>ai_skill</code>), decision rules (<code>ai_algo</code>), summons, and battle state checks.`
              )}</p>
              ${codeBlock(`-- ${t("查询自身 HP 百分比触发二阶段召唤", "Check self HP% for a phase-2 summon")}
local hp_ratio = sora.btl.get_chr_info(sora.chara.OWNER, sora.btl_chr_info.HP_PERCENT)
if hp_ratio <= 50 then
    sora.btl.ai_summon(0, "m0010", 0, 0)
end`, "Lua")}
              <p>${t(
                `常用战斗枚举：<a href="${enumHref("btl_skill_kind")}"><code>sora.btl_skill_kind</code></a>、<a href="${enumHref("btl_chr_info")}"><code>sora.btl_chr_info</code></a>、<a href="${enumHref("btl_ai_cond")}"><code>sora.btl_ai_cond</code></a>、<a href="${enumHref("btl_ai_target")}"><code>sora.btl_ai_target</code></a>。`,
                `Key battle enums: <a href="${enumHref("btl_skill_kind")}"><code>sora.btl_skill_kind</code></a>, <a href="${enumHref("btl_chr_info")}"><code>sora.btl_chr_info</code></a>, <a href="${enumHref("btl_ai_cond")}"><code>sora.btl_ai_cond</code></a>, <a href="${enumHref("btl_ai_target")}"><code>sora.btl_ai_target</code></a>.`
              )}</p>
            `,
          },
        ],
      },

      /* ================================================================= */
      /* 8. Toolchain & Debug                                              */
      /* ================================================================= */
      {
        title: t("工具链与调试", "Toolchain & Debug"),
        pages: [
          {
            id: "scp2lua",
            title: t("scp2lua 工具链", "scp2lua Toolchain"),
            summary: t("批量反编译原版 .dat、生成双语 sora.meta.lua 与同步文档数据", "Batch decompiling vanilla .dat, generating sora.meta.lua, and syncing docs"),
            keywords: "scp2lua batch decompile gen-meta build_i18n build_lua_sdk_data",
            render: () => `
              <h1><code>scp2lua</code> ${t("工具链", "Toolchain")}</h1>
              <p class="doc-lead">${t(
                "<code>tools/scp2lua</code> 负责将原版 <code>.dat</code>（<code>#scp</code>）批量反编译为强类型 <code>.lua</code>，并生成 <code>sora_runtime.lua</code> 与双语 <code>sora.meta.lua</code>。",
                "<code>tools/scp2lua</code> batch-decompiles vanilla <code>.dat</code> scripts into typed Lua and generates <code>sora_runtime.lua</code> plus bilingual <code>sora.meta.lua</code>."
              )}</p>
              ${codeBlock(`# 1. ${t("批量反编译全部原版 789 个 .dat 脚本", "Batch-decompile all 789 vanilla .dat scripts")}
PYTHONPATH=tools python3 -m scp2lua batch --game sora1st --game-dir "<GameDir>" -o "<GameDir>/sora_ext/mods/vanilla_lua"

# 2. ${t("重新生成双语 i18n、sora_runtime.lua 与 sora.meta.lua", "Regenerate i18n, sora_runtime.lua, and bilingual sora.meta.lua")}
PYTHONPATH=tools python3 tools/scp2lua/games/sora1st/builders/build_i18n.py
PYTHONPATH=tools python3 -m scp2lua gen-meta --game sora1st --default-lang zh-CN --validate

# 3. ${t("同步更新本 SDK 文档站数据", "Refresh this SDK documentation site's data bundle")}
python3 docs/scripts/build_lua_sdk_data.py`, "Bash", false)}
            `,
          },
          {
            id: "troubleshooting",
            title: t("常见问题排错", "Troubleshooting"),
            summary: t("常见报错现象、根因定位与解决方法速查表", "Quick diagnosis table for common runtime, reload, and sandbox errors"),
            keywords: "troubleshooting error nil instruction limit varout readonly hot reload log",
            render: () => `
              <h1>${t("常见问题排错", "Troubleshooting")}</h1>
              <p class="doc-lead">${t(
                "所有编译报错、Lua 运行堆栈与热重载状态均记录在 <code>&lt;游戏目录&gt;/logs/sora_1str_*.log</code>，按 <code>[LuaRuntime]</code> / <code>[LuaProgram]</code> / <code>[LuaThread]</code> / <code>[LuaHotReload]</code> 检索即可定位。",
                "Compile errors, Lua tracebacks, and reload events are logged in <code>&lt;GameDir&gt;/logs/sora_1str_*.log</code> under <code>[LuaRuntime]</code>, <code>[LuaProgram]</code>, <code>[LuaThread]</code>, and <code>[LuaHotReload]</code>."
              )}</p>
              ${tableWrap(`<table class="tbl">
                <thead><tr><th>${t("报错现象", "Symptom")}</th><th>${t("根因", "Root Cause")}</th><th>${t("解决方法", "Fix")}</th></tr></thead>
                <tbody>
                  <tr>
                    <td><code>attempt to index a nil value (field 'menu_kind' / ...)</code></td>
                    <td>${t("运行的旧版 <code>sora_1str.exe</code> 内嵌 <code>sora_runtime.lua</code> 尚未包含新枚举，却热重载了新脚本。", "Older <code>sora_1str.exe</code> predates newly added enums in embedded <code>sora_runtime.lua</code>.")}</td>
                    <td>${t("关闭旧进程并重启最新版 <code>sora_1str.exe</code>。", "Restart with the latest <code>sora_1str.exe</code>.")}</td>
                  </tr>
                  <tr>
                    <td><code>script aborted: instruction limit exceeded</code></td>
                    <td>${t("单次恢复执行超过 1,000,000 条指令（常见于死循环漏写等待）。", "Exceeded 1,000,000 instructions in one resume (unyielding loop).")}</td>
                    <td>${t("在循环中加入 <code>sora.sys.wait(0.0)</code>。", "Add <code>sora.sys.wait(0.0)</code> inside the loop.")}</td>
                  </tr>
                  <tr>
                    <td><code>sora.cmd(..., varout) expected sora.ref</code></td>
                    <td>${t("向 <code>varout</code> 参数直接传入了普通变量而非 <code>sora.ref</code>。", "Passed a plain value instead of <code>sora.ref</code>.")}</td>
                    <td>${t("改用 <code>local x = sora.ref(0.0)</code> 并读取 <code>x.v</code>。", "Use <code>local x = sora.ref(0.0)</code> and read <code>x.v</code>.")}</td>
                  </tr>
                  <tr>
                    <td><code>attempt to modify read-only table</code></td>
                    <td>${t("尝试改写 <code>sora.*</code>、<code>sora.id.*</code> 或标准库只读表。", "Attempted to mutate a frozen read-only proxy.")}</td>
                    <td>${t("将可变状态存入 <code>local</code> 或 <code>globals.*</code>。", "Store mutable state in locals or <code>globals.*</code>.")}</td>
                  </tr>
                  <tr>
                    <td>${t("保存 .lua 后没有热重载", "Saving .lua does not reload")}</td>
                    <td>${t("1) <code>config.json</code> 未开启 <code>lua_hot_reload</code>；2) 脚本未加载；3) 语法错误被回滚。", "1) <code>lua_hot_reload</code> disabled; 2) script not loaded; 3) syntax error rolled back.")}</td>
                    <td>${t("在日志中查看 <code>[LuaHotReload]</code> 与 <code>[LuaProgram]</code>。", "Inspect <code>[LuaHotReload]</code> and <code>[LuaProgram]</code> in the log.")}</td>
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
