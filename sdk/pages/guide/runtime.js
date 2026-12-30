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
            <li>${t("<strong>与原版按名回调命令的区别</strong>：原版引擎命令（如 <code>sora.chr.play_anime(chara, slot, \"MoveActor\")</code>、<code>sora.sys.exec_script_function</code> 等）通过 <code>#scp</code> 函数名表解析入口，因此<strong>必须传入顶层全局导出函数名</strong>（不能是 <code>local function</code>）；需要用内联闭包与局部变量捕获时，请使用 <code>sora.task.spawn</code> / <code>sora.task.all</code>。", "<strong>String-named engine commands vs. closures</strong>: Vanilla commands like <code>sora.chr.play_anime(chara, slot, \"MoveActor\")</code> resolve exported top-level global functions (never <code>local function</code>). Use <code>sora.task.spawn</code> / <code>sora.task.all</code> whenever you want inline closures and upvalues.")}</li>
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
