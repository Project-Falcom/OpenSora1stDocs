"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, tableWrap } = SdkDocs;

  return {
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
  };
});
