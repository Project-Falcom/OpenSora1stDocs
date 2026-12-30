"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, callout, tableWrap, cmdHref, enumHref } = SdkDocs;

  return {
    title: t("RPG 玩法与存档", "RPG Gameplay & Save"),
    pages: [
      {
        id: "sys-flags",
        title: t("系统标志位（Flag）与 GlobalWork", "System Flags & GlobalWork"),
        summary: t("持久化开关（flag/set/reset/reset_flag_range）与存档整数/字符串槽（global_work）", "Persistent boolean flags, range resets, and persistent GlobalWork slots"),
        keywords: "sys flag set_flag reset_flag reset_flag_range global_work set_global_work story bit save",
        render: () => `
          <h1>${t("系统标志位（Flag）与 GlobalWork", "System Flags & GlobalWork")}</h1>
          <p class="doc-lead">${t(
            `跨地图、跨读档持久保存的全局剧情状态分为两类：<strong>布尔位标志</strong>（<a href="${cmdHref("sys", "flag")}"><code>sora.sys.flag</code></a> 等）与<strong>多值存档工作变量</strong>（<a href="${cmdHref("sys", "global_work")}"><code>sora.sys.global_work</code></a>）。两者都会自动写入游戏存档，而脚本文件内的 <code>globals.*</code> 仅在当前脚本程序驻留期间有效。`,
            `Save-persistent story state comes in two forms: <strong>boolean flags</strong> (<a href="${cmdHref("sys", "flag")}"><code>sora.sys.flag</code></a>) and <strong>typed persistent slots</strong> (<a href="${cmdHref("sys", "global_work")}"><code>sora.sys.global_work</code></a>). Both persist across saves and map transitions, unlike script-local <code>globals.*</code> which reset when a script unloads.`
          )}</p>

          <h2>${t("1. 持久化状态读写 API 对比", "1. Persistent State APIs")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>API</th><th>${t("返回类型", "Return")}</th><th>${t("语义与使用建议", "Semantics & Best Practices")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><a href="${cmdHref("sys", "flag")}"><code>sora.sys.flag(flag_id)</code></a></td><td><code>boolean</code></td><td>${t("读取指定编号的系统标志位；返回原生 Lua <code>boolean</code>，可直接用于 <code>if sora.sys.flag(id) then</code>。", "Reads a global story flag as a native Lua <code>boolean</code>.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("sys", "set_flag")}"><code>set_flag(id)</code></a> / <a href="${cmdHref("sys", "reset_flag")}"><code>reset_flag(id)</code></a></td><td>—</td><td>${t("置位或清除单个标志位。修改影响 NPC 出现条件的标志后，记得调用 <code>sora.map.npc_arrange()</code> 立即刷新当前地图。", "Sets or clears a single flag. Call <code>sora.map.npc_arrange()</code> afterward if NPC spawn conditions depend on it.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("sys", "reset_flag_range")}"><code>reset_flag_range(first, last)</code></a></td><td>—</td><td>${t("批量清除闭区间 <code>[first, last]</code> 内的全部标志位，适合章末清理临时标志段或重置小游戏状态。", "Clears all flags in inclusive range <code>[first, last]</code> (great for chapter resets or minigames).")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("sys", "global_work")}"><code>global_work(work_id)</code></a> / <a href="${cmdHref("sys", "set_global_work")}"><code>set_global_work(work_id, val)</code></a></td><td><code>any</code></td><td>${t("读写存档级计数器/状态机变量（支持整数、浮点、字符串），适合保存多分支好感度、累计次数或章节阶段编号。", "Reads/writes persistent save-file work slots for counters, multi-stage state machines, or affinity scores.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：一次性剧情与多阶段计数状态机", "2. Full Example: One-Shot Trigger & Multi-Stage Counter")}</h2>
          ${codeBlock(`local FLAG_FIRST_GREET = 4200
local WORK_VISIT_COUNT = 80

if not sora.sys.flag(FLAG_FIRST_GREET) then
    sora.sys.set_flag(FLAG_FIRST_GREET)
    sora.sys.set_global_work(WORK_VISIT_COUNT, 1)
    -- ${t("首次触发的剧情与赠礼", "First-time dialogue and reward")}
else
    local visits = (sora.sys.global_work(WORK_VISIT_COUNT) or 0) + 1
    sora.sys.set_global_work(WORK_VISIT_COUNT, visits)
end

-- ${t("重置一整段临时小游戏标志（含首尾）", "Reset a contiguous range of temporary flags (inclusive)")}
sora.sys.reset_flag_range(4210, 4219)`, "Lua")}
        `,
      },
      {
        id: "party",
        title: t("队伍编成", "Party Roster"),
        summary: t("入队/离队/插队/换队长、多路分队槽位、party_flag 与 apply_charas 刷新实体", "Joining, leaving, leaders, multi-party slots, party_flag, and apply_charas rebuild"),
        keywords: "party join separate insert set_leader change copy clear is_join is_attacker is_leader apply_charas party_flag party_apply_flag",
        render: () => `
          <h1>${t("队伍编成", "Party Roster")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("party")}"><code>sora.party.*</code></a>（18 条命令）管理存档中的队伍名单、参战顺位、队长身份以及多路分队（<code>party_index</code>）。修改编成数据后，<strong>必须调用 <a href="${cmdHref("party", "apply_charas")}"><code>sora.party.apply_charas</code></a></strong> 才会重建地图上的跟随角色模型与界面头像。`,
            `<a href="${cmdHref("party")}"><code>sora.party.*</code></a> (18 commands) manages party rosters, leader assignment, member flags, and multi-party slots (<code>party_index</code>). After editing the roster, <strong>call <a href="${cmdHref("party", "apply_charas")}"><code>sora.party.apply_charas</code></a></strong> to rebuild field actors and battle HUD portraits.`
          )}</p>

          <h2>${t("1. 编成操作、查询与标志位速查", "1. Roster Operations, Queries & Flags")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("类别", "Category")}</th><th>${t("核心命令", "Key Commands")}</th><th>${t("关键参数与返回值", "Parameters & Return Values")}</th></tr></thead>
            <tbody>
              <tr><td>${t("增删与排序", "Add / Remove / Order")}</td><td class="mono"><code>join(id, party?, flags?)</code><br><code>insert(id, pos, party?, flags?)</code><br><code>separate(id, party?)</code> / <code>clear(party?)</code> / <code>sort(party?)</code></td><td>${t("<code>party_index</code> 默认 <code>-1</code>（当前活动队伍）；<code>flags</code> 见 <a href=\"" + enumHref("party_flag") + "\"><code>sora.party_flag</code></a>（如 <code>GUEST=1</code>、<code>COMPANION=2</code>、<code>ACCOMPANY=4</code>、<code>FORCED_ATTACKER=32</code>、<code>ESCORT=256</code>、<code>NON_COMBAT=1024</code>）。", "<code>party_index</code> defaults to <code>-1</code> (active party). <code>flags</code> uses <code>sora.party_flag</code> (<code>GUEST</code>, <code>COMPANION</code>, <code>FORCED_ATTACKER</code>, <code>NON_COMBAT</code>, etc.).")}</td></tr>
              <tr><td>${t("队长与多路分队", "Leader & Multi-Party")}</td><td class="mono"><code>set_leader(id, party?)</code><br><code>change(index)</code> / <code>copy(dst, src)</code></td><td>${t("支持多条剧情线各自保存独立队伍槽位，通过 <code>change(index)</code> 切换当前操控队伍；<code>separate</code> 移出队长时引擎会自动重选新队长。", "Supports separate party slots for split-route chapters via <code>change(index)</code> and <code>copy(dst, src)</code>.")}</td></tr>
              <tr><td>${t("状态查询", "Roster Queries")}</td><td class="mono"><code>is_join(id, party?) -&gt; boolean</code><br><code>is_attacker(id, party?) -&gt; boolean</code><br><code>is_leader(id, party?) -&gt; boolean</code><br><code>get_chr_count</code> / <code>get_chrid(i)</code> / <code>get_chr_index(id)</code></td><td>${t("<code>is_join</code> / <code>is_attacker</code> / <code>is_leader</code> 均返回原生 Lua <code>boolean</code>；<code>get_chrid</code> 越界返回 <code>65535</code>（<code>sora.chara.NONE</code>）；<code>get_chr_index</code> 不在队中返回 <code>-1</code>。", "<code>is_join</code>/<code>is_attacker</code>/<code>is_leader</code> return Lua <code>boolean</code>; <code>get_chrid</code> returns <code>65535</code> out of range; <code>get_chr_index</code> returns <code>-1</code> if absent.")}</td></tr>
              <tr><td>${t("同步到场景与标志", "Apply to Scene")}</td><td class="mono"><a href="${cmdHref("party", "apply_charas")}"><code>apply_charas(mode?)</code></a><br><a href="${cmdHref("party", "apply_party_out_gf")}"><code>apply_party_out_gf(party?)</code></a></td><td>${t("<code>mode</code> 为 <a href=\"" + enumHref("party_apply_flag") + "\"><code>sora.party_apply_flag</code></a>（如 <code>IF_CHANGED</code>、<code>WARP_FACE_LEADER</code>、<code>NO_WARP_ANIMATION</code>、<code>IMMEDIATE</code>）；<code>apply_party_out_gf</code> 同步更新离队全局标志位。", "<code>mode</code> uses <code>sora.party_apply_flag</code> to control actor rebuild and warp behavior; <code>apply_party_out_gf</code> syncs away-member global flags.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：客座入队、指定队长、遍历全队并刷新实体", "2. Full Example: Join Guest, Set Leader, Iterate & Rebuild")}</h2>
          ${codeBlock(`-- ${t("若雪拉扎德尚未入队，将其以客座/强制前排参战身份加入当前队伍", "Add Scherazard as a forced-attacker guest if not already in party")}
if not sora.party.is_join(sora.chara.SCHERA) then
    sora.party.join(
        sora.chara.SCHERA,
        -1,
        sora.party_flag.GUEST | sora.party_flag.FORCED_ATTACKER
    )
end

sora.party.set_leader(sora.chara.ESTELLE)
-- ${t("同步更新地图上的队伍角色实体与 HUD 头像", "Rebuild field party actors and HUD portraits")}
sora.party.apply_charas(sora.party_apply_flag.IF_CHANGED | sora.party_apply_flag.WARP_FACE_LEADER)
sora.party.apply_party_out_gf()

-- ${t("遍历当前全部队员的角色 ID", "Iterate over every active party member")}
local count = sora.party.get_chr_count()
for i = 0, count - 1 do
    local cid = sora.party.get_chrid(i)
    print("member", i, cid, "front:", sora.party.is_attacker(cid))
end`, "Lua")}
        `,
      },
      {
        id: "chrstatus",
        title: t("角色属性、装备与导力器", "Stats, Equipment & Orbment"),
        summary: t("20 种 chrstatus_kind 读写、战技/S-Break 管理、装备栏与结晶孔/回路配置", "All 20 chrstatus_kind stats, crafts/S-Break, equipment slots, and orbment quartz/slot levels"),
        keywords: "chrstatus set get add_craft full_craft clear_craft set_sbreak_craft set_equip reset_equip check_equip set_quartz set_quartz_slot_level check_arts chrstatus_kind equip_slot",
        render: () => `
          <h1>${t("角色属性、装备与导力器", "Stats, Equipment & Orbment")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("chrstatus")}"><code>sora.chrstatus.*</code></a>（16 条命令）直接操作存档中的角色养成数据：HP/EP/CP 与等级恢复调整、战技与默认 S-Break 配置、10 个装备与外观栏位（<a href="${enumHref("equip_slot")}"><code>sora.equip_slot</code></a>）以及战术导力器的结晶孔开封等级与结晶回路镶嵌。`,
            `<a href="${cmdHref("chrstatus")}"><code>sora.chrstatus.*</code></a> (16 commands) modifies save-persistent character progression: HP/EP/CP/levels, crafts and S-Breaks, all 10 gear/costume slots (<a href="${enumHref("equip_slot")}"><code>sora.equip_slot</code></a>), and tactical orbment slots & quartz.`
          )}</p>

          <h2>${t("1. 四大养成子模块速查", "1. Four Progression Subsystems")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("子模块", "Subsystem")}</th><th>${t("核心命令", "Key Commands")}</th><th>${t("要点说明", "Key Details")}</th></tr></thead>
            <tbody>
              <tr><td>${t("数值与等级", "Stats & Levels")}</td><td class="mono"><code>set(chr, kind, val?)</code><br><code>get(chr, kind) -&gt; int</code></td><td>${t("<code>kind</code> 选用 <a href=\"" + enumHref("chrstatus_kind") + "\"><code>sora.chrstatus_kind</code></a>：支持 <code>RESTORE_ALL</code> / <code>RESTORE_HP_EP</code> / <code>RESTORE_CP</code>、绝对/增量修改（<code>SET_HP</code> / <code>ADD_CP</code> / <code>SET_HP_PERCENT</code>）以及追赶等级（<code>LEVEL_UP_TO</code> 仅当低于目标等级时升级，不会降级）。<code>chr</code> 可传 <code>sora.chara.PLAYER_PARTY</code>（当前全队）或 <code>sora.chara.ALL_STATUS</code>（全部存档角色）批量生效！", "<code>kind</code> uses <code>sora.chrstatus_kind</code> (<code>RESTORE_ALL</code>, <code>SET_HP_PERCENT</code>, <code>ADD_CP</code>, <code>LEVEL_UP_TO</code>, etc.). Pass <code>sora.chara.PLAYER_PARTY</code> or <code>sora.chara.ALL_STATUS</code> to update multiple characters at once.")}</td></tr>
              <tr><td>${t("战技与 S-Break", "Crafts & S-Break")}</td><td class="mono"><code>add_craft(chr, skill_id) -&gt; boolean</code><br><code>full_craft(chr)</code> / <code>clear_craft(chr)</code><br><code>set_sbreak_craft(chr, skill_id)</code></td><td>${t("剧情习得新战技时用 <code>add_craft</code>（传 <code>sora.id.skill[...]</code>）；角色等级跳升后调用 <code>full_craft</code> 自动补齐该等级应习得的全部战技；同时可用 <code>set_sbreak_craft</code> 指定默认 S-Break 技能。", "Use <code>add_craft</code> for story unlocks, <code>full_craft</code> to backfill level-appropriate crafts, and <code>set_sbreak_craft</code> to assign the default S-Break.")}</td></tr>
              <tr><td>${t("装备与外观", "Gear & Costumes")}</td><td class="mono"><code>set_equip(chr, slot, item_id, free?)</code><br><code>reset_equip(chr, slot)</code><br><code>check_equip(chr, item_id) -&gt; boolean</code></td><td>${t("<code>slot</code> 见 <a href=\"" + enumHref("equip_slot") + "\"><code>sora.equip_slot</code></a>（<code>WEAPON</code>、<code>ARMOR</code>、<code>BOOTS</code>、<code>ACCESSORY_1/2</code>、<code>COSTUME</code>、<code>ATTACH_1..3</code>、<code>HAIR</code>）。<strong><code>free</code> 为整数 <code>1</code>（不扣背包库存）/ <code>0</code>（从背包扣除）</strong>。", "Covers all 10 <code>sora.equip_slot</code> slots including costumes/hair. <strong><code>free</code> is integer <code>1</code> (don't consume inventory) or <code>0</code> (consume)</strong>.")}</td></tr>
              <tr><td>${t("战术导力器", "Tactical Orbment")}</td><td class="mono"><code>set_quartz_slot_level(chr, slot, lv, force?)</code><br><code>set_quartz_slot_level_table(chr, force?)</code><br><code>set_quartz(chr, slot, item_id, free?)</code> / <code>reset_quartz</code><br><code>check_quartz</code> / <code>check_arts</code></td><td>${t("先开封结晶孔（<code>set_quartz_slot_level</code> 或按默认表 <code>set_quartz_slot_level_table</code>），再用 <code>set_quartz(..., free=1)</code> 镶嵌回路；<code>check_arts(chr, item_id)</code> 可检查当前回路配出的导力魔法是否可用。", "Open slots with <code>set_quartz_slot_level</code> / <code>_table</code> before calling <code>set_quartz</code>; verify unlocked arts with <code>check_arts</code>.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：旅馆全队恢复 + 新队友追赶等级与预设配装", "2. Full Example: Inn Full-Party Heal & New Recruit Setup")}</h2>
          ${codeBlock(`-- ${t("1. 旅馆/回复装置：一键恢复全队 HP/EP/CP", "1. Inn / healing device: restore entire party's HP/EP/CP")}
sora.chrstatus.set(sora.chara.PLAYER_PARTY, sora.chrstatus_kind.RESTORE_ALL)

-- ${t("2. 新队友入队初始化：等级追赶至 12 级、补全战技、免费配装并初始化导力器", "2. Initialize a newly joined ally: level floor 12, crafts, gear, and orbment")}
sora.chrstatus.set(sora.chara.ESTELLE, sora.chrstatus_kind.LEVEL_UP_TO, 12)
sora.chrstatus.full_craft(sora.chara.ESTELLE)
sora.chrstatus.add_craft(sora.chara.ESTELLE, sora.id.skill["旋风轮"] or 101)
sora.chrstatus.set_equip(sora.chara.ESTELLE, sora.equip_slot.WEAPON, 1001, 1)
sora.chrstatus.set_quartz_slot_level_table(sora.chara.ESTELLE, 0)
sora.chrstatus.set_quartz(sora.chara.ESTELLE, 0, 2001, 1)

-- ${t("查询当前 CP 与装备状态", "Query current CP and equipped item")}
local cp = sora.chrstatus.get(sora.chara.ESTELLE, sora.chrstatus_kind.SET_CP)
if sora.chrstatus.check_equip(sora.chara.ESTELLE, 1001) then
    print("Estelle CP:", cp)
end`, "Lua")}
        `,
      },
      {
        id: "items",
        title: t("道具与米拉", "Items & Mira"),
        summary: t("背包增减与提示弹窗、米拉校验扣除、图鉴记录（set_used）与料理判定", "Inventory add/sub with notifications, Mira checks, item book marking, and recipe queries"),
        keywords: "item add sub count_get gold_add gold_sub gold_get set_used is_eat is_food mira sora.id.item",
        render: () => `
          <h1>${t("道具与米拉", "Items & Mira")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("item")}"><code>sora.item.*</code></a>（9 条命令）负责玩家背包库存、米拉（金钱）收支、道具图鉴登记以及料理配方判定。所有道具 ID 推荐使用 <a href="#/guide/id-lookup"><code>sora.id.item["名称"]</code></a> 配合 <code>or</code> 数字兜底。`,
            `<a href="${cmdHref("item")}"><code>sora.item.*</code></a> (9 commands) handles inventory stock, Mira balances, item-log registration, and cooking recipe checks. Prefer <a href="#/guide/id-lookup"><code>sora.id.item["name"]</code></a> with a numeric fallback.`
          )}</p>

          <h2>${t("1. 全部 9 条命令速查", "1. All 9 Commands")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>API</th><th>${t("返回", "Return")}</th><th>${t("行为细节", "Behavior")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><a href="${cmdHref("item", "add")}"><code>sora.item.add(id, count?, notify?)</code></a></td><td>—</td><td>${t("向背包增加道具（默认 <code>count=1</code>）；<code>notify</code> 为整数（<code>1</code>=弹出屏幕侧边获得提示，<code>0</code>=静默入包）。", "Adds items (default <code>count=1</code>); <code>notify</code> is integer <code>1</code> (show toast) or <code>0</code> (silent).")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("item", "sub")}"><code>sora.item.sub(id, count?)</code></a> / <a href="${cmdHref("item", "count_get")}"><code>count_get(id)</code></a></td><td><code>int</code></td><td>${t("扣除道具前建议先用 <code>count_get(id)</code> 检查持有数是否足够（例如支线交纳任务物品）。", "Check stock with <code>count_get(id)</code> before calling <code>sub(id, count)</code> for fetch quests.")}</td></tr>
              <tr><td class="mono"><code>gold_add(amt)</code> / <code>gold_sub(amt)</code> / <code>gold_get()</code></td><td><code>int</code></td><td>${t("读写当前持有米拉；<code>gold_sub</code> 会自动保底不低于 0，做付费交互前须先检查 <code>gold_get() &gt;= price</code>。", "Adjusts or queries Mira; <code>gold_sub</code> clamps at 0, so check <code>gold_get() &gt;= price</code> before charging.")}</td></tr>
              <tr><td class="mono"><code>set_used(id)</code> / <code>is_food(id)</code> / <code>is_eat(id)</code></td><td><code>int</code></td><td>${t("<code>set_used</code> 在图鉴中标记道具为已获得；<code>is_food</code> 判断是否为料理配方；<code>is_eat</code> 检查玩家是否已品尝/习得该料理。", "<code>set_used</code> marks item-book discovery; <code>is_food</code> and <code>is_eat</code> check recipe status.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：NPC 付费购买与任务道具交付", "2. Full Example: Custom Paid Exchange & Fetch Quest Turn-In")}</h2>
          ${codeBlock(`local balm_id = sora.id.item["回复药"] or 100
local price = 500

if sora.item.gold_get() >= price then
    sora.item.gold_sub(price)
    -- ${t("notify = 1 弹出道具获得提示", "notify = 1 shows the item-obtained toast")}
    sora.item.add(balm_id, 3, 1)
    sora.item.set_used(balm_id)
else
    sora.mes.talk(sora.chara.OWNER, "${t("米拉似乎不够呢。", "Looks like you're short on Mira.")}")
    sora.mes.wait_prompt()
    sora.mes.close_wait()
end`, "Lua")}
        `,
      },
      {
        id: "quests",
        title: t("游击士委托与 BP", "Quests & BP"),
        summary: t("委托状态位掩码、阶段笔记推进、额外 BP 加成、协会告示板与汇报结算流程", "Quest state bitmasks, notebook steps, bonus BP, guild board, and report settlement"),
        keywords: "quest set_flag set_state check_state set_add_bp get_add_bp open_report report_wait_close check_open check_reportable end_management quest_state",
        render: () => `
          <h1>${t("游击士委托与 BP", "Quests & BP")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("quest")}"><code>sora.quest.*</code></a>（12 条命令）管理游击士手册中的主/支线委托生命周期：接取显示、阶段笔记条目推进、额外 BP（Bracer Point）加分、协会告示板以及游击士协会汇报结算。任务 ID 可经由 <a href="#/guide/id-lookup"><code>sora.id.quest</code></a> 反查。`,
            `<a href="${cmdHref("quest")}"><code>sora.quest.*</code></a> (12 commands) controls the Bracer Notebook quest lifecycle: visibility and acceptance, step logs, bonus BP awards, guild board UI, and guild report settlement. Look up IDs via <a href="#/guide/id-lookup"><code>sora.id.quest</code></a>.`
          )}</p>

          <h2>${t("1. 委托状态标志（sora.quest_state）与核心流程命令", "1. Quest State Flags & Core Commands")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("枚举 / API", "Enum / API")}</th><th>${t("说明", "Description")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><a href="${enumHref("quest_state")}"><code>sora.quest_state</code></a></td><td>${t("位掩码集合：<code>ACTIVE</code>(2，进行中)、<code>DONE</code>(4，已达成待汇报/已汇报)、<code>FAILED</code>(8，已过期失败)、<code>SHOWN</code>(16，已在手册/告示板列出)、<code>STARTED</code>(32，已接取)。可用按位或一次置位多个状态。", "Bitmask: <code>ACTIVE</code>(2), <code>DONE</code>(4), <code>FAILED</code>(8), <code>SHOWN</code>(16), <code>STARTED</code>(32). Combine with <code>|</code>.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("quest", "set_flag")}"><code>set_flag(qid, step)</code></a></td><td>${t("向手册中该委托追加一条编号为 <code>step</code> 的阶段记录文字（推动手册进度条与提示）。", "Appends step log entry <code>step</code> to the quest's notebook page.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("quest", "set_add_bp")}"><code>set_add_bp(qid, bp)</code></a> / <a href="${cmdHref("quest", "get_add_bp")}"><code>get_add_bp(qid)</code></a></td><td>${t("累加或查询玩家通过完美选项/隐藏条件赢得的额外 BP 加分（汇报时与基础 BP 一并结算）。", "Adds or reads bonus BP earned from optimal choices or hidden conditions.")}</td></tr>
              <tr><td class="mono"><code>check_open()</code> + <code>check_wait_close()</code></td><td>${t("打开协会委托告示板并挂起等待玩家关闭。", "Opens the Guild Notice Board UI and yields until closed.")}</td></tr>
              <tr><td class="mono"><code>check_reportable()</code> + <code>open_report(v, ...)</code> + <code>report_wait_close()</code></td><td>${t("检查是否有可汇报的已完成委托；调用 <code>open_report</code> 打开结算界面（不传变参时自动收集所有已完成委托，传变参时仅结算指定委托 ID），随后 <code>report_wait_close()</code> 阻塞并返回结算结果。", "Checks for reportable quests, opens settlement (auto-collects all completed quests if no varargs are passed), and blocks via <code>report_wait_close()</code>.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("quest", "end_management")}"><code>end_management()</code></a></td><td>${t("推进主线期限节点时调用，自动结算过期支线为 <code>FAILED</code> 并刷新手册状态。", "Updates quest deadlines at chapter transitions, expiring overdue sub-quests.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：完整委托接取 → 推进 → 加分 → 协会汇报", "2. Full Example: Accept, Advance, Award Bonus BP & Report")}</h2>
          ${codeBlock(`local qid = sora.id.quest["rolent_sub_01"] or 10

-- ${t("1. 接取委托并写入首条手册笔记", "1. Accept quest and record step 1 in the Bracer Notebook")}
if sora.quest.check_state(qid, sora.quest_state.STARTED) == 0 then
    sora.quest.set_state(qid, sora.quest_state.SHOWN | sora.quest_state.STARTED | sora.quest_state.ACTIVE)
    sora.quest.set_flag(qid, 1)
end

-- ${t("2. 达成条件后追加 BP 奖励并标记已完成", "2. Award bonus BP and mark quest complete")}
sora.quest.set_add_bp(qid, 2)
sora.quest.set_flag(qid, 2)
sora.quest.set_state(qid, sora.quest_state.DONE)

-- ${t("3. 协会柜台对话：存在可汇报任务时打开结算界面", "3. Guild counter: open report screen if any quest is reportable")}
if sora.quest.check_reportable() ~= 0 then
    sora.quest.open_report(0)
    local result = sora.quest.report_wait_close()
    print("report result:", result)
end`, "Lua")}
        `,
      },
      {
        id: "shop",
        title: t("商店界面", "Shops"),
        summary: t("NPC 入口 execute 与商店脚本内部 open/close/apply_camera/get_action 协作流程", "NPC entry execute vs shop-thread open/close/apply_camera/get_action workflow"),
        keywords: "shop execute open close wait_close apply_camera change_voice get_flag get_guest_chara get_action set_action",
        render: () => `
          <h1>${t("商店界面", "Shops")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("shop")}"><code>sora.shop.*</code></a>（10 条命令）采用<strong>双层协作架构</strong>：NPC 对话脚本通过 <code>sora.shop.execute</code> 启动指定商店线程，商店内部脚本再负责切换专有机位、打开菜单、检测玩家购买/改造行为以及播放对应告别语音。`,
            `<a href="${cmdHref("shop")}"><code>sora.shop.*</code></a> (10 commands) uses a two-layer flow: an NPC script launches the shop thread with <code>sora.shop.execute</code>, while the shop script handles camera staging, menu open/close, purchase action queries, and farewell voices.`
          )}</p>

          <h2>${t("1. 全部命令分工表", "1. Command Roles")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>API</th><th>${t("调用位置", "Called From")}</th><th>${t("说明", "Behavior")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><a href="${cmdHref("shop", "execute")}"><code>execute(shop_id, slot, use_layer4?)</code></a></td><td>${t("NPC 对话脚本", "NPC Talk Script")}</td><td>${t("以当前线程的 <code>OWNER</code> 作为店主，按商店表配置启动商店脚本流程（<code>slot</code> 区分道具/武器/工房/旅馆等子栏位）。", "Starts a shop flow using the current thread's <code>OWNER</code> as shopkeeper.")}</td></tr>
              <tr><td class="mono"><code>apply_camera(opt)</code></td><td>${t("商店脚本", "Shop Script")}</td><td>${t("关闭地图相机碰撞并立即切换到商店表预设的柜台机位。", "Disables map camera collision and snaps to the shop's configured counter camera.")}</td></tr>
              <tr><td class="mono"><code>open()</code> / <code>close()</code> / <code>wait_close()</code></td><td>${t("商店/NPC 脚本", "Shop / NPC Script")}</td><td>${t("<code>open()</code> 打开菜单并挂起至玩家请求退出；<code>close()</code> 收起菜单；<code>wait_close()</code> 阻塞直到收起动画完全结束。", "<code>open()</code> displays the menu until exit; <code>close()</code> and <code>wait_close()</code> finish dismissal.")}</td></tr>
              <tr><td class="mono"><code>get_action()</code> / <code>set_action(bits)</code> / <code>change_voice(opt, vid)</code></td><td>${t("商店脚本", "Shop Script")}</td><td>${t("通过 <code>get_action()</code> 检查玩家本次是否实际消费、出售或开孔改造（非 0 表示有交易），据此用 <code>change_voice</code> 切换“感谢惠顾”或“欢迎再来”告别语音。", "Inspects whether the player bought/sold/synthesized during the visit (<code>get_action() ~= 0</code>) to pick an appropriate farewell voice via <code>change_voice</code>.")}</td></tr>
              <tr><td class="mono"><code>get_flag(shop_id)</code> / <code>get_guest_chara()</code></td><td>${t("任意脚本", "Any Script")}</td><td>${t("读取商店表标志位或当前商店关联的客座角色 ID（无客座返回 <code>65535</code>）。", "Queries shop table flags or an optional guest clerk actor ID (<code>65535</code> if none).")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：从 NPC 对话唤起商店并按消费行为分流台词", "2. Full Example: Launching a Shop & Reacting to Purchases")}</h2>
          ${codeBlock(`-- ${t("在 NPC 对话脚本中启动商店 ID 12 并等待菜单完全关闭", "Launch shop ID 12 from an NPC script and wait for menu dismissal")}
sora.shop.execute(12, 0, 0)
sora.shop.wait_close()

-- ${t("根据本次是否发生消费输出不同台词", "Respond differently depending on whether the player completed a transaction")}
if sora.shop.get_action() ~= 0 then
    sora.mes.talk(sora.chara.OWNER, "${t("多谢惠顾！祝旅途顺利。", "Thank you for your patronage! Safe travels.")}")
else
    sora.mes.talk(sora.chara.OWNER, "${t("随时欢迎再来逛逛。", "Feel free to stop by anytime.")}")
end
sora.mes.wait_prompt()
sora.mes.close_wait()`, "Lua")}
        `,
      },
      {
        id: "savedata",
        title: t("存档系统", "Save System"),
        summary: t("后台静默自动存档、缩略图预捕获、手动存档菜单与章节节点备份存档", "Background autosave, thumbnail capture, manual save UI, and chapter backup saves"),
        keywords: "savedata auto_save open_menu capture_thumbnail auto_chapter_save save",
        render: () => `
          <h1>${t("存档系统", "Save System")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("savedata")}"><code>sora.savedata.*</code></a>（4 条命令）为剧情节点提供自动存档、手动存盘界面与章节备份存档能力。合理安排调用时机（尤其是黑屏前捕获缩略图）可以避免存出全黑封面图。`,
            `<a href="${cmdHref("savedata")}"><code>sora.savedata.*</code></a> (4 commands) provides autosaves, the manual save menu, thumbnail capture, and end-of-chapter backup saves. Capturing thumbnails before a black fade prevents black save previews.`
          )}</p>

          <h2>${t("1. 全部 4 条命令语义表", "1. All 4 Commands")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>API</th><th>${t("阻塞", "Blocking")}</th><th>${t("适用时机与注意事项", "When to Use & Caveats")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><a href="${cmdHref("savedata", "capture_thumbnail")}"><code>sora.savedata.capture_thumbnail()</code></a></td><td>${t("即时", "Instant")}</td><td>${t("抓取当前清晰画面缓存为存档缩略图。<strong>若准备先淡出黑屏再弹出手动存档菜单，务必在黑屏前调用一次</strong>。", "Caches the current frame as the save thumbnail. <strong>Call before fading to black</strong> if opening the save menu during a black screen.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("savedata", "auto_save")}"><code>sora.savedata.auto_save()</code></a></td><td>${t("非阻塞请求", "Async request")}</td><td>${t("在后台静默写入自动存档槽，适合大型 Boss 战前、刚进入新迷宫或重要分支前做无感兜底。", "Triggers a silent background autosave—ideal right before boss fights or new dungeons.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("savedata", "open_menu")}"><code>sora.savedata.open_menu(slot)</code></a></td><td>${t("阻塞", "Yields")}</td><td>${t("打开手动存档选择界面并挂起脚本，直到玩家保存完成或取消退出（<code>slot</code> 通常传 <code>0</code>）。", "Opens the manual save screen and yields until the player saves or cancels (typically <code>slot = 0</code>).")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("savedata", "auto_chapter_save")}"><code>sora.savedata.auto_chapter_save(chapter_id)</code></a></td><td>${t("阻塞至写完", "Yields until written")}</td><td>${t("写入章节通关/节点专用备份存档并等待 I/O 完成，确保跨章切图前数据落盘。", "Writes a dedicated chapter backup save and blocks until disk I/O finishes.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：章节收尾（抓封面 → 黑屏 → 章节备份 → 提示手动存档）", "2. Full Example: Chapter End Save Sequence")}</h2>
          ${codeBlock(`-- ${t("1. 画面仍然清晰时先截取存档封面缩略图", "1. Capture save thumbnail while the scene is still visible")}
sora.savedata.capture_thumbnail()

-- ${t("2. 淡出至黑屏并写入第 1 章自动备份存档", "2. Fade to black and write chapter 1 backup save")}
sora.fade.fade_in(0.8, sora.fade_mode.BLACK, 1.0)
sora.fade.fade_wait()
sora.savedata.auto_chapter_save(1)

-- ${t("3. 弹出手动存档界面供玩家自行保存通关进度", "3. Prompt the player with the manual save menu")}
sora.savedata.open_menu(0)`, "Lua")}
        `,
      },
    ],
  };
});
