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
        summary: t("scena / ani / ai / battle / obj / minigame 六类目录与引擎约定的入口函数", "All 6 script_sc/ folders and canonical engine-invoked entry functions"),
        keywords: "script types scena ani ai battle obj minigame init reinit entry point lifecycle SkillTable BattleStart",
        render: () => `
          <h1>${t("脚本类型与入口函数", "Script Types & Entry Points")}</h1>
          <p class="doc-lead">${t(
            "游戏脚本位于语言目录（如 <code>script_sc/</code>）下的六大子目录。引擎在加载地图、生成角色、交互物件、切入战斗或推进 AI 时，会按约定的全局函数名自动调度入口。",
            "Game scripts live in six subdirectories under the language folder (e.g., <code>script_sc/</code>). The engine invokes conventional top-level global functions on map load, actor spawn, object interaction, and battle events."
          )}</p>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("目录", "Folder")}</th><th>${t("职责与代表文件", "Responsibility & Key Files")}</th><th>${t("典型入口函数", "Typical Entry Points")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>scena/</code></td><td>${t("地图剧情、NPC 对话、事件盒触发器以及全局公共脚本 <code>system.lua</code>", "Map scenarios, NPC talks, triggers, plus shared <code>system.lua</code>")}</td><td><code>Init</code>, <code>Reinit</code>, <code>TK_*</code>, <code>EV_*</code>, <code>LP_*</code></td></tr>
              <tr><td class="mono"><code>ani/</code></td><td>${t("角色/NPC 动作编排、通用战技与魔法演出（<code>btlcom.lua</code>、<code>btlmagic.lua</code>、<code>chr*.lua</code>）", "Actor choreography, battle common helpers (<code>btlcom.lua</code>, <code>btlmagic.lua</code>)")}</td><td><code>Ani*</code>, <code>AniBtl*</code>, <code>Init</code></td></tr>
              <tr><td class="mono"><code>ai/</code></td><td>${t("魔兽与 Boss AI（<code>ai_mon*.lua</code>、<code>ai_chr*.lua</code>）", "Monster and boss AI scripts (<code>ai_mon*.lua</code>, <code>ai_chr*.lua</code>)")}</td><td><code>SkillTable</code>, <code>SummonTable</code>, <code>Routine00</code>, <code>CheckAlgoUse</code></td></tr>
              <tr><td class="mono"><code>battle/</code></td><td>${t("战斗系统公共流程（<code>btlsys.lua</code>）与剧情战中事件脚本（<code>btl_ev_*.lua</code>）", "Battle system hooks (<code>btlsys.lua</code>) and scripted battle events (<code>btl_ev_*.lua</code>)")}</td><td><code>BattleInit</code>, <code>BattleSetting</code>, <code>BattleStart</code>, <code>BattleCommandBegin</code></td></tr>
              <tr><td class="mono"><code>obj/</code></td><td>${t("门、宝箱、开关、回复装置等地图交互物件（如 <code>door.lua</code>）", "Interactive map props such as doors, chests, and levers (e.g., <code>door.lua</code>)")}</td><td><code>Init</code>, <code>Action</code>, <code>Open</code></td></tr>
              <tr><td class="mono"><code>minigame/</code></td><td>${t("钓鱼等小游戏专用控制脚本", "Dedicated minigame scripts (e.g., fishing)")}</td><td>${t("各小游戏自定义入口", "Minigame-specific entries")}</td></tr>
            </tbody>
          </table>`)}
          ${codeBlock(`-- ${t("典型 scena 地图脚本骨架（所有供引擎调用的入口必须是顶层全局函数）", "Typical scena map script skeleton (engine entry points must be top-level globals)")}
function Init()
    -- ${t("地图首次加载时运行（摆放 NPC、设置初始门禁与标志）", "Runs once on map load (NPC tables, initial doors/flags)")}
end

function Reinit()
    -- ${t("从战斗、菜单或过场返回地图时运行（刷新场景状态）", "Runs when returning to the map from battle or menus")}
end

function TK_GuildReceptionist()
    sora.task.event(sora.event_mode.TALK, function()
        sora.mes.talk(sora.chara.OWNER, "${t("欢迎来到游击士协会！", "Welcome to the Bracer Guild!")}")
        sora.mes.wait_prompt()
        sora.mes.close_wait()
    end)
end`, "Lua")}
        `,
      },
      {
        id: "execution",
        title: t("协程与线程槽", "Coroutines & Thread Slots"),
        summary: t("Lua 协程映射、4 种等待时间标尺、角色槽（0..3）vs 管理器槽（0xF0..0xFF）与并发选择", "Coroutine mapping, 4 wait-time scales, actor vs manager slots, and concurrency choices"),
        keywords: "coroutine thread slot yield resume wait wait_f wait_t wait_i async frames manager slot",
        render: () => `
          <h1>${t("协程与线程槽", "Coroutines & Thread Slots")}</h1>
          <p class="doc-lead">${t(
            "OpenSora1st 复用原版 <code>fdk::script::Thread</code> 调度器：每个活跃脚本线程在共享 Lua VM 上拥有独立协程（<code>lua_newthread</code>），遇到等待类命令时通过 <code>lua_yieldk</code> 让出控制权，并在条件就绪的后续帧恢复执行。",
            "OpenSora1st reuses <code>fdk::script::Thread</code>: each active script thread owns a Lua coroutine on the shared VM, yielding via <code>lua_yieldk</code> on multi-frame commands and resuming on later frames."
          )}</p>
          <h2>${t("1. 四种等待命令的时间标尺对比", "1. Four Wait Commands & Time Scales")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>API</th><th>${t("单位", "Unit")}</th><th>${t("受高速倍速影响？", "Turbo Scaled?")}</th><th>${t("适用场景", "Best For")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>sora.sys.wait(seconds)</code></td><td>${t("秒", "Seconds")}</td><td>${t("是", "Yes")}</td><td>${t("绝大多数剧情停顿、动画衔接与节拍控制（传入 <code>0.0</code> 让出 1 帧）。", "Standard cutscene pauses and pacing (pass <code>0.0</code> to yield 1 frame).")}</td></tr>
              <tr><td class="mono"><code>sora.sys.wait_f(frames)</code></td><td>${t("30 FPS 帧", "30 FPS frames")}</td><td>${t("是", "Yes")}</td><td>${t("与 30 FPS 骨骼动画帧数精确对齐的等待。", "Syncing precisely with 30 FPS skeletal animation frame counts.")}</td></tr>
              <tr><td class="mono"><code>sora.sys.wait_t(seconds)</code></td><td>${t("真实秒", "Real seconds")}</td><td>${t("否", "No")}</td><td>${t("即使玩家开启高速模式也需保持真实时长的演出或 UI 停留。", "Timings that must stay real-time even in Turbo mode.")}</td></tr>
              <tr><td class="mono"><code>sora.sys.wait_i(frames)</code></td><td>${t("真实 30 FPS 帧", "Real 30 FPS frames")}</td><td>${t("否", "No")}</td><td>${t("按真实时间流逝计数的精确帧等待。", "Real-time frame-counted waits unaffected by game speed.")}</td></tr>
            </tbody>
          </table>`)}
          <h2>${t("2. 线程槽位编号规则与并发写法", "2. Thread Slot Numbers & Concurrency")}</h2>
          <ul>
            <li>${t("<strong>角色线程槽（<code>0..3</code>）</strong>：每个 <code>sora::chara::Actor</code> 自带 4 个独立线程槽，适合驱动该角色的并行走位、表情与动画。", "<strong>Actor thread slots (<code>0..3</code>)</strong>: Each actor owns 4 independent thread slots for parallel movement, expressions, and clips.")}</li>
            <li>${t("<strong>全局管理器槽位（<code>0xF0..0xFF</code> / <code>240..255</code>）</strong>：属于 <code>sora::script::Manager</code> 的 16 个全局线程槽（通常搭配 <code>sora.chara.NONE</code>），用于不依附于特定角色的场景监控或通用异步任务。", "<strong>Manager global slots (<code>0xF0..0xFF</code> / <code>240..255</code>)</strong>: 16 global threads owned by <code>sora::script::Manager</code> (paired with <code>sora.chara.NONE</code>).")}</li>
          </ul>
          ${codeBlock(`-- ${t("方式 A（兼容原版 #scp）：在槽位 1 启动顶层全局函数 MoveActor", "Style A (#scp-compatible): run global function MoveActor on slot 1")}
sora.chr.play_anime(sora.chara.ESTELLE, 1, "MoveActor")
sora.sys.wait(0.2)
sora.sys.wait_terminate(sora.chara.ESTELLE, 1)

-- ${t("方式 B（Lua 专属扩展）：直接用内联闭包与句柄控制（支持 upvalue 与 ABA 防护）", "Style B (Lua-exclusive): inline closure with ABA-safe TaskHandle")}
local h = sora.task.spawn(sora.chara.ESTELLE, 1, function()
    sora.chr.turn_to(sora.chara.ESTELLE, 180.0, 0.3)
    sora.chr.wait_turn(sora.chara.ESTELLE)
end)
h:wait()`, "Lua")}
          ${callout("warn", t("轮询循环必须让出帧", "Polling Loops Must Yield"), t(
            "单次恢复指令预算上限为 <code>1,000,000</code> 条。任何 <code>while true</code> 循环必须包含 <code>sora.sys.wait(0.0)</code> 或 <code>sora.sys.wait_f(1)</code>；如需编写复杂并发编排，请查阅 <a href=\"#/guide/tasks\">闭包与任务并发（<code>sora.task.*</code>）</a>。",
            "Each resume has a hard cap of <code>1,000,000</code> instructions. Polling loops must call <code>sora.sys.wait(0.0)</code> or <code>sora.sys.wait_f(1)</code>. See <a href=\"#/guide/tasks\">Closures & Tasks (<code>sora.task.*</code>)</a> for rich closure concurrency."
          ))}
        `,
      },
      {
        id: "globals",
        title: t("全局变量（globals.*）", "Program Globals (globals.*)"),
        summary: t("顶层 globals = { ... } 声明语法、热重载值保留，以及与存档 Flag / local 的作用域区分", "Top-level globals = { ... } syntax, hot-reload retention, and scope vs save flags / locals"),
        keywords: "globals program global slot persistence hot reload scope",
        render: () => `
          <h1>${t("全局变量（globals.*）", "Program Globals (globals.*)")}</h1>
          <p class="doc-lead">${t(
            "每个脚本程序（<code>fdk::script::Program</code>）拥有独立的原生 <code>#scp</code> 全局槽数组。Lua 脚本通过在文件顶层声明 <code>globals = { ... }</code> 注册槽位，在函数内经由 <code>globals.名称</code> 读写，且与原版 <code>#scp</code> 脚本完全互通。",
            "Each script program owns a native <code>#scp</code> global slot array. Declare slots at the top of a Lua file with <code>globals = { ... }</code>, then read/write them via <code>globals.name</code> with full <code>#scp</code> interop."
          )}</p>
          <h2>${t("1. 三种变量作用域对比", "1. Three Variable Scopes Compared")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("机制", "Mechanism")}</th><th>${t("生命周期", "Lifetime")}</th><th>${t("写入存档？", "Saved?")}</th><th>${t("适用场景", "Best For")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>local x = ...</code></td><td>${t("单次函数调用（或闭包 upvalue）", "Single call / closure upvalue")}</td><td>${t("否", "No")}</td><td>${t("临时计算值、循环变量、任务句柄。", "Temporary calculations, loop counters, task handles.")}</td></tr>
              <tr><td class="mono"><code>globals = { ... }</code></td><td>${t("当前地图/脚本驻留期间（热重载保留实时值）", "While program stays loaded (preserved on hot-reload)")}</td><td>${t("否", "No")}</td><td>${t("同一地图/战斗脚本内多个函数或线程之间共享的临时状态。", "Shared state across functions/threads within the same loaded map or battle script.")}</td></tr>
              <tr><td class="mono"><code>sora.sys.flag</code> / <code>global_work</code></td><td>${t("跨地图、跨读档永久保留", "Across maps & save/load")}</td><td>${t("是", "Yes")}</td><td>${t("主线/支线进度、一次性事件、长期累计计数。", "Persistent story progression, one-shot events, and long-term counters.")}</td></tr>
            </tbody>
          </table>`)}
          <h2>${t("2. 正确声明与读写写法", "2. Correct Declaration & Usage")}</h2>
          ${codeBlock(`-- ${t("必须在文件顶层通过表字面量声明 globals（不要在顶层直接写 globals.x = 0）", "Declare globals as a top-level table literal (not globals.x = 0 at top level)")}
globals = {
    talk_count = 0,
    last_speaker = "",
}

function Talk_01()
    globals.talk_count = globals.talk_count + 1
    globals.last_speaker = "Estelle"
end`, "Lua")}
          ${callout("note", t("与热重载的配合", "Behavior During Hot-Reload"), t(
            "热重载同一个脚本时，已声明的 <code>globals.*</code> 会保留当前游戏中的实时数值，新增加的字段会按新初值追加到槽位表末尾。",
            "During hot-reload, existing <code>globals.*</code> preserve their live runtime values while newly declared fields are appended with their initializers."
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
        id: "tasks",
        title: t("闭包与任务并发（sora.task.*）", "Closures & Tasks (sora.task.*)"),
        summary: t("用 Lua 闭包替代字符串函数名：spawn、all、on_end、run_as、async、event", "Replace string-named thread callbacks with Lua closures: spawn, all, on_end, run_as, async, event"),
        keywords: "sora.task spawn all on_end run_as async event closure TaskHandle EndHookHandle wait stop is_running cancel thread",
        render: () => `
          <h1>${t("闭包与任务并发（<code>sora.task.*</code>）", "Closures & Tasks (<code>sora.task.*</code>)")}</h1>
          <p class="doc-lead">${t(
            "<code>sora.task.*</code> 是 Lua 脚本引擎专属的扩展接口：所有脚本线程共享同一个 Lua VM，因此可以直接把内联闭包（含完整 upvalue 捕获）派发到角色/全局脚本线程槽位、并行等待多任务、注册 LIFO 结束清理钩子、临时切换线程 <code>owner_</code>，以及安全配对 <code>async</code>/<code>event</code> 块。",
            "<code>sora.task.*</code> is a Lua-exclusive extension layer. Because all script threads share one Lua VM, you can dispatch inline closures (with full upvalue capture) to actor/manager thread slots, join parallel tasks, register LIFO cleanup hooks, temporarily override thread <code>owner_</code>, and scope paired <code>async</code>/<code>event</code> blocks."
          )}</p>
          <h2>${t("核心 API 一览", "API Overview")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>API</th><th>${t("说明", "Description")}</th></tr></thead>
            <tbody>
              <tr><td class="mono nowrap"><code>sora.task.spawn(chara_id, slot, fn, ...)</code></td><td>${t("在指定角色（<code>slot 0..3</code>）或全局管理器线程槽位（<code>0x10..0x1F</code>）启动闭包 <code>fn</code>，返回 ABA/UAF 安全的 <code>TaskHandle</code>（支持 <code>:wait()</code> / <code>:stop()</code> / <code>:is_running()</code>）。", "Starts closure <code>fn</code> on an actor thread slot (<code>0..3</code>) or manager slot (<code>0x10..0x1F</code>), returning an ABA/UAF-safe <code>TaskHandle</code> (<code>:wait()</code>, <code>:stop()</code>, <code>:is_running()</code>).")}</td></tr>
              <tr><td class="mono nowrap"><code>sora.task.all(specs)</code></td><td>${t("先原子校验全部 <code>{ chara_id, slot, fn, ... }</code> 槽位（最多 16 项、禁止重复槽位与自槽位），全部有效后并行启动并依次等待完成；若任一项启动出错则自动回滚停止已启动任务。", "Atomically validates all <code>{ chara_id, slot, fn, ... }</code> specs (up to 16, no duplicate or self-slot), launches them in parallel, waits for all to finish, and rolls back started tasks on error.")}</td></tr>
              <tr><td class="mono nowrap"><code>sora.task.on_end(fn)</code></td><td>${t("为当前线程注册同步结束清理闭包（LIFO 逆序执行，每线程上限 16 个，单个 10 万条指令预算）；正常结束、运行时报错或外部强制停止都会触发，返回可 <code>:cancel()</code> 的 <code>EndHookHandle</code>。", "Registers a synchronous cleanup closure on the current thread (LIFO order, max 16 per thread, 100k instruction budget each). Fires on normal exit, error, or forced stop; returns an <code>EndHookHandle</code> with <code>:cancel()</code>.")}</td></tr>
              <tr><td class="mono nowrap"><code>sora.task.run_as(chara_id, fn, ...)</code></td><td>${t("临时将当前线程的 <code>owner_</code> 切换为目标角色（<code>sora.chara.NONE</code> 表示清空）并调用 <code>fn(...)</code>；无论正常返回、yield 后恢复、抛出错误还是被强停，C++ 保护栈均保证原样恢复 <code>owner_</code>。", "Temporarily switches the current thread's <code>owner_</code> to the target actor (or clears it for <code>sora.chara.NONE</code>) while running <code>fn(...)</code>; C++ guard stack restores <code>owner_</code> across yields, errors, and forced stops.")}</td></tr>
              <tr><td class="mono nowrap"><code>sora.task.async(mode, fn, ...)</code></td><td>${t("自动配对 <code>sora.sys.begin_async(mode)</code> 与 <code>sora.sys.end_async()</code> 执行 <code>fn(...)</code>，异常时依然保证调用 <code>end_async()</code> 并原样抛出错误。", "Wraps <code>fn(...)</code> with paired <code>sora.sys.begin_async(mode)</code> and <code>sora.sys.end_async()</code>, guaranteeing cleanup even on error.")}</td></tr>
              <tr><td class="mono nowrap"><code>sora.task.event(flags, fn, ...)</code></td><td>${t("自动配对 <code>sora.event.begin(flags)</code> 与 <code>sora.event.end_(flags)</code> 执行 <code>fn(...)</code>，异常时依然保证退出事件态。", "Wraps <code>fn(...)</code> with paired <code>sora.event.begin(flags)</code> and <code>sora.event.end_(flags)</code>, guaranteeing event cleanup on error.")}</td></tr>
            </tbody>
          </table>`)}
          <h2>${t("综合示例：多角色并行演出 + 自动清理", "Complete Example: Parallel Choreography + Auto Cleanup")}</h2>
          ${codeBlock(`function MyCutscene()
    -- ${t("外层 event 块自动配对 begin / end_", "Scoped event block guarantees paired begin / end_")}
    sora.task.event(0, function()
        -- ${t("无论中途报错或被强停，都自动恢复隐藏状态", "Cleanup runs in LIFO order even on error or forced stop")}
        local hook = sora.task.on_end(function()
            sora.chr.reset_flags(sora.chara.ESTELLE, sora.chr_flag.HIDDEN)
        end)

        local walk_speed = 2.5

        -- ${t("并行在两名角色的 1 号线程槽位执行闭包（可直接捕获局部变量）", "Run inline closures in parallel on two actors' thread slot 1")}
        sora.task.all({
            { sora.chara.ESTELLE, 1, function()
                sora.chr.move_to(sora.chara.ESTELLE, 10.0, 0.0, 5.0, walk_speed)
            end },
            { sora.chara.JOSHUA, 1, function()
                sora.chr.move_to(sora.chara.JOSHUA, 12.0, 0.0, 5.0, walk_speed)
            end },
        })

        -- ${t("以约修亚作为线程 owner_ 执行一段逻辑，结束后自动还原", "Temporarily run with Joshua as thread owner_")}
        sora.task.run_as(sora.chara.JOSHUA, function()
            sora.chr.turn_to(sora.chara.OWNER, 180.0, 0.3)
        end)

        -- ${t("若已手动还原，可提前取消清理钩子", "Cancel cleanup hook early if no longer needed")}
        hook:cancel()
    end)
end`, "Lua")}
          <h2>${t("关键边界与安全语义", "Key Rules & Safety Semantics")}</h2>
          <ul>
            <li>${t("<strong>与原版按名回调命令的区别</strong>：原版引擎命令（如 <code>sora.chr.play_anime(chara, slot, \"MoveActor\")</code>、<code>sora.sys.call_thread</code> 等）通过 <code>#scp</code> 函数名表解析入口，因此<strong>必须传入顶层全局导出函数名</strong>（不能是 <code>local function</code>）；需要用内联闭包与局部变量捕获时，请使用 <code>sora.task.spawn</code> / <code>sora.task.all</code>。", "<strong>String-named engine commands vs. closures</strong>: Vanilla commands like <code>sora.chr.play_anime(chara, slot, \"MoveActor\")</code> or <code>sora.sys.call_thread</code> resolve exported top-level global functions (never <code>local function</code>). Use <code>sora.task.spawn</code> / <code>sora.task.all</code> whenever you want inline closures and upvalues.")}</li>
            <li>${t("<strong>ABA 与 UAF 防护</strong>：每个 <code>TaskHandle</code> 绑定目标线程唯一 ID 与运行代次（<code>runGeneration</code>）。即使目标槽位被新任务或原版 <code>#scp</code> 复用，旧句柄的 <code>:stop()</code> 绝不会误杀新任务，<code>:wait()</code> 也会立刻返回 <code>false</code>。", "<strong>ABA & UAF safety</strong>: Each <code>TaskHandle</code> tracks <code>(threadUid, runGeneration)</code>. If the slot is reused by another Lua task or vanilla <code>#scp</code>, stale handles never stop the new task and <code>:wait()</code> immediately returns <code>false</code>.")}</li>
            <li>${t("<strong>异步工作线程（<code>disabled_</code>）与清理钩子内禁止重入</strong>：在 <code>begin_async</code> 后台工作线程或 <code>on_end</code> 钩子内调用 <code>spawn</code> / <code>all</code> / <code>run_as</code> / <code>:wait()</code> / <code>:stop()</code> 会立即 fail-closed 报错；<code>on_end</code> 钩子在脚本卸载或引擎关停时自动跳过，避免访问已分离的脚本环境。", "<strong>Fail-closed in async workers & end hooks</strong>: Calling <code>spawn</code>, <code>all</code>, <code>run_as</code>, <code>:wait()</code>, or <code>:stop()</code> inside an async worker block or <code>on_end</code> hook fails closed with an error. Script unload/shutdown skips pending <code>on_end</code> hooks to avoid accessing detached programs.")}</li>
            <li>${t("<strong>热重载行为</strong>：闭包帧不对应具名导出函数；触发脚本热重载时，运行中的闭包帧会被安全中止（并执行 <code>on_end</code>），不会尝试按旧函数名重放。", "<strong>Hot reload</strong>: Closure frames have no exported symbol name; on hot reload they stop cleanly (running <code>on_end</code>) instead of replaying a stale function index.")}</li>
          </ul>
          <p>${t(
            `全部内置签名速查见 <a href="#/enums/builtins">枚举与常量 → 核心内置 API</a>。`,
            `Full built-in signatures are listed under <a href="#/enums/builtins">Enums & Constants → Core Built-ins</a>.`
          )}</p>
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
