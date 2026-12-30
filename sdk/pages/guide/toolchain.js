"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, callout, tableWrap } = SdkDocs;

  return {
    title: t("工具链与调试", "Toolchain & Debug"),
    pages: [
      {
        id: "scp2lua",
        title: t("scp2lua 工具链", "scp2lua Toolchain"),
        summary: t("单文件/全量反编译、i18n 与双语 sora.meta.lua 生成、语义一致性 diff 验证与文档同步", "Single/batch decompilation, bilingual meta generation, semantic diff verification, and docs sync"),
        keywords: "scp2lua batch decompile gen-meta build_i18n build_lua_sdk_data run_cpp_lua_diff unittest",
        render: () => `
          <h1><code>scp2lua</code> ${t("工具链", "Toolchain")}</h1>
          <p class="doc-lead">${t(
            "<code>tools/scp2lua</code> 是面向《空之轨迹 the 1st》构建的完整反编译与 SDK 元数据工具链：它能将游戏全部 789 个原版 <code>#scp</code>（<code>.dat</code>）脚本精确反编译为可读性强类型 Lua 5.4 代码，并从同一套单一真相源文件自动生成 <code>sora_runtime.lua</code>、双语 <code>sora.meta.lua</code> 以及本 SDK 文档站的数据包。",
            "<code>tools/scp2lua</code> is the complete decompiler and SDK metadata pipeline for Trails in the Sky the 1st: it decompiles all 789 vanilla <code>#scp</code> (<code>.dat</code>) scripts into typed Lua 5.4 and generates <code>sora_runtime.lua</code>, bilingual <code>sora.meta.lua</code>, and this SDK site's data bundle from a single source of truth."
          )}</p>

          <h2>${t("1. 常用工作流命令", "1. Standard CLI Workflows")}</h2>
          ${codeBlock(`# 1. ${t("全量反编译游戏目录内全部 789 个原版 .dat 脚本到 vanilla_lua", "Batch-decompile all 789 vanilla .dat scripts into vanilla_lua")}
PYTHONPATH=tools python3 -u -m scp2lua batch --game sora1st --game-dir "<GameDir>" -o "<GameDir>/sora_ext/mods/vanilla_lua"

# 2. ${t("单独反编译某一个 .dat 脚本进行快速查看或对照", "Decompile a single .dat file for quick inspection")}
PYTHONPATH=tools python3 -m scp2lua decompile --game sora1st "<path/to/t0000.dat>" -o out.lua

# 3. ${t("重新构建双语 i18n、sora_runtime.lua 与 en/zh-CN sora.meta.lua（并校验语法）", "Rebuild bilingual i18n, sora_runtime.lua, and en/zh-CN sora.meta.lua")}
PYTHONPATH=tools python3 tools/scp2lua/games/sora1st/builders/build_i18n.py
PYTHONPATH=tools python3 -m scp2lua gen-meta --game sora1st --default-lang zh-CN --validate

# 4. ${t("同步复制最新 sora.meta.lua 到游戏运行目录（供 VS Code LuaLS 使用）", "Deploy updated sora.meta.lua to the game directory for VS Code LuaLS")}
cp tools/scp2lua/games/sora1st/runtime/meta/zh-CN/sora.meta.lua "<GameDir>/sora_ext/runtime/meta/zh-CN/sora.meta.lua"
cp tools/scp2lua/games/sora1st/runtime/meta/en/sora.meta.lua "<GameDir>/sora_ext/runtime/meta/en/sora.meta.lua"

# 5. ${t("同步刷新本 SDK 文档站的 lua-sdk-data.js（内置 Fail-Closed 完整性校验）", "Refresh this SDK site's lua-sdk-data.js (with fail-closed completeness checks)")}
python3 docs/scripts/build_lua_sdk_data.py`, "Bash", false)}

          <h2>${t("2. 自动化回归与 789 脚本语义等价验证", "2. Automated Testing & 789-Script Semantic Diff")}</h2>
          <p>${t(
            "修改反编译器或 Lua 引擎后，可以运行单元测试与全量 C++ <code>#scp</code> vs 引擎 Lua 5.4 双跑 diff（覆盖 789 个文件、26,004 个函数、53,843 次调用轨迹与 133 万+ 命令事件），确认 <code>mismatches=0</code>：",
            "After changing the decompiler or Lua engine, run unit tests and the full C++ <code>#scp</code> vs Lua 5.4 differential harness (789 files, 26,004 functions, 1.33M+ trace events) to confirm <code>mismatches=0</code>:"
          )}</p>
          ${codeBlock(`# ${t("运行 scp2lua 单元测试套件", "Run scp2lua unit test suite")}
PYTHONPATH=tools python3 -m unittest discover -s tools/scp2lua/tests -t tools -v

# ${t("运行 789 份原版脚本全量 C++ vs 引擎 Lua 语义 diff", "Run full 789-script C++ vs engine-Lua semantic diff")}
PYTHONPATH=. python3 -u tools/cpp_lua_diff/run_cpp_lua_diff.py --engine-lua --lua-dir "<GameDir>/sora_ext/mods/vanilla_lua"`, "Bash", false)}

          <h2>${t("3. 单一真相元数据文件结构", "3. Single Source of Truth Metadata Files")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("文件路径", "File")}</th><th>${t("职责说明", "Role")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>games/sora1st/commands.json</code></td><td>${t("全部 27 个命令组、763 条命令的组号/命令号、参数类型、默认值、<code>varout</code> 与枚举映射。", "Canonical command IDs, parameter types, defaults, <code>varout</code> flags, and enum bindings.")}</td></tr>
              <tr><td class="mono"><code>games/sora1st/enums.json</code></td><td>${t("84 组经 C++ 源码核对的枚举与位掩码常量定义。", "All 84 C++-verified engine enums and bitmasks.")}</td></tr>
              <tr><td class="mono"><code>games/sora1st/builders/build_i18n.py</code></td><td>${t("维护中英双语命令/参数/枚举/内置函数文档，生成 <code>i18n/{en,zh-CN}.json</code>。", "Generates bilingual <code>i18n/{en,zh-CN}.json</code> for commands, params, enums, and built-ins.")}</td></tr>
              <tr><td class="mono"><code>games/sora1st/runtime/sora_runtime.lua</code></td><td>${t("构建期由 CMake 自动内嵌至 <code>sora_1str.exe</code> 的运行时命令封装与枚举表。", "Auto-embedded into <code>sora_1str.exe</code> at CMake build time.")}</td></tr>
            </tbody>
          </table>`)}
        `,
      },
      {
        id: "troubleshooting",
        title: t("常见问题排错", "Troubleshooting"),
        summary: t("日志标签定位法、热重载/沙箱/varout/闭包任务常见报错与根因速查表", "Log tags, plus root-cause diagnosis for hot-reload, sandbox, varout, and sora.task.* errors"),
        keywords: "troubleshooting error nil instruction limit varout readonly hot reload log async worker play_anime end_hook",
        render: () => `
          <h1>${t("常见问题排错", "Troubleshooting")}</h1>
          <p class="doc-lead">${t(
            "所有编译报错、Lua 调用栈、沙箱拦截与热重载事件都会写入 <code>&lt;游戏目录&gt;/logs/sora_1str_YYYYMMDD_HHMMSS.log</code>。排错时直接按四个核心日志标签检索即可迅速定位问题源头。",
            "All compile errors, Lua stack tracebacks, sandbox rejections, and reload events are logged in <code>&lt;GameDir&gt;/logs/sora_1str_YYYYMMDD_HHMMSS.log</code>. Filter by the four core tags below to pinpoint issues quickly."
          )}</p>

          <h2>${t("1. 日志标签速查", "1. Core Log Tags")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("日志标签", "Log Tag")}</th><th>${t("记录内容", "What It Logs")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>[LuaMods]</code></td><td>${t("<code>mods.json</code> 解析、启用 Mod 列表、脚本索引数量、不安全路径或超大文件拒载原因。", "<code>mods.json</code> parsing, enabled mod priority, script indexing, and unsafe-path rejections.")}</td></tr>
              <tr><td class="mono"><code>[LuaRuntime]</code></td><td>${t("共享 Lua VM 初始化、5 张 <code>sora.id.*</code> 表加载与冻结状态、内存配额告警。", "Shared VM startup, <code>sora.id.*</code> loading/freezing, and memory cap warnings.")}</td></tr>
              <tr><td class="mono"><code>[LuaProgram]</code></td><td>${t("<code>.lua</code> 语法/编译错误（含精确文件名与行号）、全局变量发现、合成程序头构建与热重载替换结果。", "Syntax/compile errors (file + line), global discovery, synthetic header build, and reload outcomes.")}</td></tr>
              <tr><td class="mono"><code>[LuaThread]</code> / <code>[LuaHotReload]</code></td><td>${t("运行时 Lua 错误堆栈、指令预算超限、<code>sora.task.*</code> fail-closed 拦截、文件变更检测与异步窗口延迟重试。", "Runtime tracebacks, instruction-cap aborts, <code>sora.task.*</code> rejections, file-change detection, and async-defer retries.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 高频报错根因与修复速查表", "2. Common Errors & Fixes")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("报错现象", "Symptom")}</th><th>${t("根因", "Root Cause")}</th><th>${t("解决方法", "Fix")}</th></tr></thead>
            <tbody>
              <tr>
                <td><code>attempt to index a nil value (field 'menu_kind' / 'task' / ...)</code></td>
                <td>${t("正在运行的旧版 <code>sora_1str.exe</code> 内嵌的 <code>sora_runtime.lua</code> 尚未包含新增枚举或 <code>sora.task</code>，却加载了新版脚本。", "Running an older <code>sora_1str.exe</code> whose embedded <code>sora_runtime.lua</code> predates newly added enums or <code>sora.task</code>.")}</td>
                <td>${t("完全关闭旧游戏进程并重启最新构建的 <code>sora_1str.exe</code>。", "Exit the old process and relaunch the latest <code>sora_1str.exe</code>.")}</td>
              </tr>
              <tr>
                <td><code>script aborted: instruction limit exceeded</code></td>
                <td>${t("单次恢复执行超过 <code>1,000,000</code> 条 Lua 指令（常见于 <code>while true</code> 循环忘记让出帧）。", "Exceeded <code>1,000,000</code> instructions in one resume (unyielding loop).")}</td>
                <td>${t("在循环体中加入 <code>sora.sys.wait(0.0)</code>（或帧等待命令）让出控制权。", "Add <code>sora.sys.wait(0.0)</code> inside the loop to yield each frame.")}</td>
              </tr>
              <tr>
                <td><code>sora.cmd(..., varout) expected sora.ref</code></td>
                <td>${t("向 <code>varout</code> 输出参数直接传入了普通数字/变量而非 <code>sora.ref(...)</code>。", "Passed a plain value instead of <code>sora.ref(...)</code> to a <code>varout</code> parameter.")}</td>
                <td>${t("改用 <code>local x = sora.ref(0.0)</code> 传参，调用后读取 <code>x.v</code>。", "Create <code>local x = sora.ref(0.0)</code>, pass <code>x</code>, and read <code>x.v</code>.")}</td>
              </tr>
              <tr>
                <td><code>attempt to modify read-only sandbox table</code></td>
                <td>${t("尝试写入 <code>sora.*</code>、<code>sora.id.*</code> 或 <code>math</code>/<code>string</code>/<code>table</code>/<code>utf8</code> 只读代理表，或误写了 <code>sora.globals = ...</code>。", "Tried to mutate a frozen proxy table (or wrote <code>sora.globals = ...</code> instead of top-level <code>globals = ...</code>).")}</td>
                <td>${t("临时状态存 <code>local</code>，脚本级全局变量在文件顶层写 <code>globals = { ... }</code> 并通过 <code>globals.key</code> 读写。", "Use <code>local</code> variables or top-level <code>globals = { ... }</code>.")}</td>
              </tr>
              <tr>
                <td><code>cannot be called inside an async worker block</code></td>
                <td>${t("在 <code>sora.sys.begin_async</code> / <code>sora.task.async</code> 后台工作线程（<code>disabled_ == true</code>）内调用了 <code>sora.task.spawn</code> / <code>all</code> / <code>run_as</code> / <code>:wait()</code> / <code>:stop()</code>。", "Invoked thread-control <code>sora.task.*</code> primitives inside an async worker block.")}</td>
                <td>${t("在 <code>async</code> 块之外派发或等待任务，<code>async</code> 块内只做后台加载类操作。", "Move task spawning/waiting outside the <code>async</code> block.")}</td>
              </tr>
              <tr>
                <td>${t("<code>play_anime</code> / <code>call_thread</code> 报找不到函数", "<code>play_anime</code> / <code>call_thread</code> cannot find function")}</td>
                <td>${t("将目标函数定义成了 <code>local function</code>，未进入脚本导出的 <code>#scp</code> 函数表。", "Target function was declared <code>local function</code> and thus not exported.")}</td>
                <td>${t("改为顶层全局 <code>function Name(...)</code>，或直接改用 <code>sora.task.spawn</code> 传入内联闭包。", "Declare it as a global <code>function Name(...)</code>, or use <code>sora.task.spawn</code> with a closure.")}</td>
              </tr>
              <tr>
                <td>${t("保存 .lua 后没有热重载", "Saving .lua does not hot-reload")}</td>
                <td>${t("1) <code>config.json</code> 未开启 <code>lua_hot_reload</code>；2) 该脚本尚未被游戏加载到内存；3) 存在语法错误已自动回滚保留旧版。", "1) <code>lua_hot_reload</code> is false; 2) script is not currently loaded; 3) syntax error caused automatic rollback.")}</td>
                <td>${t("核对 <code>config.json</code> 并在日志中搜索 <code>[LuaHotReload]</code> 与 <code>[LuaProgram]</code>。", "Verify <code>config.json</code> and check <code>[LuaHotReload]</code> / <code>[LuaProgram]</code> in the log.")}</td>
              </tr>
            </tbody>
          </table>`)}

          ${callout("tip", t("实时日志调试技巧", "Live Debugging Tip"), t(
            "Lua 中的 <code>print(...)</code> 会直接写入游戏日志（受每帧 64 行 / 512 字节限流保护，不会刷爆磁盘），配合 <code>tail -f</code> 或日志查看器以及热重载，可实现保存即看输出的秒级迭代。",
            "<code>print(...)</code> writes straight to the game log (rate-limited to 64 lines / 512 B per frame), making save-and-inspect iteration instantaneous alongside hot-reload."
          ))}
        `,
      },
    ],
  };
});
