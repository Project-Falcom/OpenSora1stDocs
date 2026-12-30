"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, callout, tableWrap } = SdkDocs;

  return {
    title: t("运行时与数据", "Runtime & Data"),
    pages: [
      {
        id: "script-types",
        title: t("脚本类型与入口函数", "Script Types & Entry Points"),
        summary: t("scena / ani / btl / system 四类脚本职责与 Init / Reinit 生命周期", "Roles of scena, ani, btl, system scripts and Init/Reinit hooks"),
        keywords: "script types scena ani btl system init reinit entry point lifecycle",
        render: () => `
          <h1>${t("脚本类型与入口函数", "Script Types & Entry Points")}</h1>
          <p class="doc-lead">${t(
            "游戏脚本按职责划分为四大目录，引擎在切换地图、加载角色、进入战斗或系统启动时按约定入口函数名自动调度。",
            "Scripts are organized into four folders by role; the engine invokes conventional entry functions on map load, actor spawn, battle start, and system startup."
          )}</p>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("目录", "Folder")}</th><th>${t("职责", "Responsibility")}</th><th>${t("典型入口函数", "Typical Entry Points")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>scena/</code></td><td>${t("地图剧情、NPC 对话、机关事件与地图初始化", "Map scenarios, NPC talks, triggers, and map init")}</td><td><code>Init</code>, <code>Reinit</code>, <code>TK_*</code>, <code>EV_*</code>, <code>LP_*</code></td></tr>
              <tr><td class="mono"><code>ani/</code></td><td>${t("角色/NPC 的动作演出、待机循环与自定义移动", "Character/NPC action choreography & idle loops")}</td><td><code>ANI_*</code>, <code>Init</code></td></tr>
              <tr><td class="mono"><code>btl/</code></td><td>${t("魔兽与 Boss AI、技能注册与战斗演出事件", "Monster/boss AI, skill definitions, battle cutscenes")}</td><td><code>Init</code>, <code>AI_*</code>, <code>BT_*</code></td></tr>
              <tr><td class="mono"><code>system/</code></td><td>${t("全游戏共享的公共脚本（如 <code>common</code>、商店、钓鱼等）", "Shared game-wide helpers (<code>common</code>, shop, fishing)")}</td><td><code>EV_*</code>, <code>SYS_*</code></td></tr>
            </tbody>
          </table>`)}
          ${codeBlock(`-- ${t("典型 scena 地图脚本骨架", "Typical scena map script skeleton")}
function Init()
    -- ${t("地图首次加载时运行（摆放 NPC、加载表等）", "Runs once on map load (spawn tables, initial state)")}
end

function Reinit()
    -- ${t("从战斗或菜单返回地图时运行（刷新状态/门禁）", "Runs when returning from battle/menu")}
end

function TK_GuildReceptionist()
    sora.event.begin(sora.event_mode.TALK)
    sora.mes.talk(sora.chara.OWNER, "${t("欢迎来到游击士协会！", "Welcome to the Bracer Guild!")}")
    sora.mes.wait_prompt()
    sora.mes.close_wait()
    sora.event.end_(sora.event_mode.TALK)
end`, "Lua")}
        `,
      },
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
        summary: t("30-bit 整数/浮点编码、Lua 5.4 原生数值子类型与默认参数发现", "30-bit int/float encoding, Lua 5.4 numeric subtypes, and default param guards"),
        keywords: "types integer float string default params scp lua_isinteger",
        render: () => `
          <h1>${t("数据类型与 #scp 映射", "Types & #scp Encoding")}</h1>
          <p class="doc-lead">${t(
            "Lua 5.4 值在跨桥传入 C++ 命令或写入 <code>globals.*</code> 时，会按原版 <code>#scp</code> 32 位标记值格式编码；整数与浮点直接通过 Lua 5.4 原生子类型（<code>lua_isinteger</code>）区分。",
            "Lua 5.4 values are encoded into native 32-bit tagged <code>#scp</code> values across the C++ bridge; integers vs. floats use Lua 5.4's native numeric subtype (<code>lua_isinteger</code>)."
          )}</p>
          <h2>${t("类型映射表", "Value Mapping")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>Lua 5.4</th><th>#scp</th><th>${t("说明", "Notes")}</th></tr></thead>
            <tbody>
              <tr><td><code>integer</code> (e.g. <code>1</code>, <code>0xFF</code>)</td><td><code>Int</code> (30-bit signed)</td><td>${t("原版 <code>#scp</code> 整数为 30 位有符号整数（高 2 位作类型标签）。", "30-bit signed integer (top 2 bits store the type tag).")}</td></tr>
              <tr><td><code>float</code> (e.g. <code>1.0</code>, <code>x + 0.0</code>)</td><td><code>Float</code> (30-bit float)</td><td>${t("当接口需要显式区分 <code>Float(1.0)</code> 与 <code>Int(1)</code> 时，直接写浮点字面量 <code>1.0</code> 或 <code>x + 0.0</code>（无需额外包装函数）。", "Use float literals <code>1.0</code> or <code>x + 0.0</code> when an API distinguishes float from int.")}</td></tr>
              <tr><td><code>boolean</code></td><td><code>Int(1 / 0)</code></td><td>${t("<code>true</code>→<code>1</code>，<code>false</code>→<code>0</code>。", "Encoded as <code>1</code> / <code>0</code>.")}</td></tr>
              <tr><td><code>string</code></td><td>${t("字符串池 / 驻留串", "StringPool / interned")}</td><td>${t("长生命周期字符串自动驻留到全局 <code>LuaStringPool</code>（上限 16 MB / 131,072 条）。", "Persistent strings are interned in <code>LuaStringPool</code> (up to 16 MB / 131,072 entries).")}</td></tr>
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
        summary: t("item / skill / quest / chara / bgm 五张只读名称反查表与冻结机制", "Using frozen item/skill/quest/chara/bgm lookup tables"),
        keywords: "sora.id item skill quest chara bgm lookup table readonly proxy",
        render: () => `
          <h1><code>sora.id.*</code> ${t("名称查表", "Lookup Tables")}</h1>
          <p class="doc-lead">${t(
            "为了避免在脚本中硬编码道具、战技、委托、角色与 BGM 的数字编号，引擎在创建 Lua VM 时会从 <code>sora_ext/runtime/id/*.lua</code> 加载 5 张查表并逐表冻结为只读 proxy。",
            "To avoid hardcoding numeric IDs for items, skills, quests, actors, and BGM, the engine loads 5 lookup tables from <code>sora_ext/runtime/id/*.lua</code> and freezes each as a read-only proxy."
          )}</p>
          <h2>${t("5 张运行时查表（对应 C++ kIdTableNames）", "The 5 Runtime Tables (C++ kIdTableNames)")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("表名", "Table")}</th><th>${t("数据文件", "File")}</th><th>${t("适用场景", "Used With")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>sora.id.item</code></td><td class="mono"><code>runtime/id/item.lua</code></td><td><code>sora.item.*</code> / <code>sora.chrstatus.*</code></td></tr>
              <tr><td class="mono"><code>sora.id.skill</code></td><td class="mono"><code>runtime/id/skill.lua</code></td><td><code>sora.btl.*</code> / <code>sora.chrstatus.*</code></td></tr>
              <tr><td class="mono"><code>sora.id.quest</code></td><td class="mono"><code>runtime/id/quest.lua</code></td><td><code>sora.quest.*</code></td></tr>
              <tr><td class="mono"><code>sora.id.chara</code></td><td class="mono"><code>runtime/id/chara.lua</code></td><td><code>sora.chr.*</code> / <code>sora.party.*</code></td></tr>
              <tr><td class="mono"><code>sora.id.bgm</code></td><td class="mono"><code>runtime/id/bgm.lua</code></td><td><code>sora.sound.play_bgm*</code></td></tr>
            </tbody>
          </table>`)}
          ${codeBlock(`-- ${t("配合 or 兜底，键不存在时依然安全", "Use 'or' fallback for defensive lookups")}
local heal_id = sora.id.item["回复药"] or 100
local bgm_id = sora.id.bgm["ed6_001"] or 1`, "Lua")}
          <p>${t(
            `完整冻结隔离规则见 <a href="#/enums/id-tables">枚举与常量 → <code>sora.id.*</code></a>。`,
            `See freezing isolation rules at <a href="#/enums/id-tables">Enums & Constants → <code>sora.id.*</code></a>.`
          )}</p>
        `,
      },
      {
        id: "cross-call",
        title: t("跨脚本调用", "Cross-Script Calls"),
        summary: t("sora.call（含返回值）与 sora.goto_script 四向 #scp 混合互调", "sora.call (with return value), sora.goto_script, and 4-way #scp interop"),
        keywords: "call goto_script cross script interop common dat return value",
        render: () => `
          <h1>${t("跨脚本调用", "Cross-Script Calls")}</h1>
          <p class="doc-lead">${t(
            "Lua 脚本与原版 <code>#scp</code> 字节码共享同一多帧执行栈（<code>frames_</code>），原生支持 Lua → Lua、Lua → #scp、#scp → Lua、#scp → #scp 四向互调。",
            "Lua and vanilla <code>#scp</code> bytecode share one multi-frame execution stack (<code>frames_</code>), supporting all 4 call directions seamlessly."
          )}</p>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>API</th><th>${t("语义", "Semantics")}</th></tr></thead>
            <tbody>
              <tr><td class="mono nowrap"><code>sora.call(script, fn, ...)</code></td><td>${t("调用另一个已加载脚本中的函数并等待完成，<strong>直接返回被调函数的返回值</strong>（由 <code>ResultRegister</code> 解码回 Lua）。", "Calls a function in another loaded script, waits for completion, and <strong>directly returns its result value</strong>.")}</td></tr>
              <tr><td class="mono nowrap"><code>sora.goto_script(script, fn, ...)</code></td><td>${t("尾调用跳转，替换当前调用帧（不会增加帧深度，常用于链式脚本分发）。", "Tail-jumps into the target function, replacing the current frame.")}</td></tr>
            </tbody>
          </table>`)}
          ${codeBlock(`-- ${t("无返回值调用原版 common 脚本", "Call a vanilla common script helper")}
sora.call("common", "EV_CommonFadeIn")

-- ${t("接收跨脚本返回值（无论目标脚本是 Lua 还是 #scp .dat）", "Capture return value from either a Lua or #scp callee")}
local ok = sora.call("common", "CheckPartyCondition", sora.chara.ESTELLE)
if ok ~= 0 then
    sora.goto_script("scena/t0000", "AfterCheck")
end`, "Lua")}
        `,
      },
      {
        id: "sandbox",
        title: t("沙箱安全与配额", "Sandbox & Quotas"),
        summary: t("裁剪的标准库、只读冻结表、内存与指令预算配额", "Stripped libraries, frozen proxies, memory caps, and instruction budgets"),
        keywords: "sandbox security quota memory oom instruction budget readonly proxy print",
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
              <tr><td>${t("每帧 print 限流", "Per-frame print limit")}</td><td class="mono">64 行 / 512 B</td><td>${t("超出限额的日志行静默截断，避免日志洪泛。", "Excess lines are capped to prevent log flooding.")}</td></tr>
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
  };
});
