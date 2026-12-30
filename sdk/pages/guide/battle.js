"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, callout, tableWrap, cmdHref, enumHref } = SdkDocs;

  return {
    title: t("战斗系统", "Battle"),
    pages: [
      {
        id: "battle-trigger",
        title: t("剧情战斗触发与战中事件", "Scripted Battles & Battle Events"),
        summary: t("sora.btl.start、btl_flag 标志、战后衔接与 script_sc/battle/ 战中回调脚本", "Launching battles with sora.btl.start, btl_flag, post-battle chaining, and script_sc/battle/ hooks"),
        keywords: "btl battle start wait btl_flag btl_result_mode btl_sys_info register_hp_stopper_ratio force_end high_light_ui BattleStart BattleSetting",
        render: () => `
          <h1>${t("剧情战斗触发与战中事件", "Scripted Battles & Battle Events")}</h1>
          <p class="doc-lead">${t(
            `剧情战斗由两部分协作完成：场景脚本（<code>script_sc/scena/</code>）调用 <a href="${cmdHref("btl", "start")}"><code>sora.btl.start(area_name, script_name?, flags?)</code></a> 切入指令战斗，并可挂载一份位于 <code>script_sc/battle/</code> 的战中流程脚本来控制开战初始化、锁血阈值（HP Stopper）、教学高亮与强制结算。`,
            `Scripted encounters pair a scenario trigger (<a href="${cmdHref("btl", "start")}"><code>sora.btl.start(area_name, script_name?, flags?)</code></a> in <code>script_sc/scena/</code>) with an optional battle-event script under <code>script_sc/battle/</code> that hooks setup, HP Stoppers, tutorial highlights, and scripted endings.`
          )}</p>

          <h2>${t("1. 启动战斗与常用 sora.btl_flag 位掩码", "1. Starting Battles & Common sora.btl_flag Masks")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("枚举 / API", "Enum / API")}</th><th>${t("作用说明", "Description")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><a href="${cmdHref("btl", "start")}"><code>sora.btl.start(area_name, script_name?, flags?)</code></a></td><td>${t("按地图魔兽区域名/编成名启动指令战斗；<code>script_name</code> 指定 <code>script_sc/battle/</code> 下的战中流程脚本名（空字符串则使用默认战斗逻辑）。", "Starts a turn-based battle for the named encounter area; <code>script_name</code> attaches a custom script under <code>script_sc/battle/</code>.")}</td></tr>
              <tr><td class="mono"><code>EVENT_BATTLE</code> (8) / <code>ALLOW_ESCAPE</code> (16)</td><td>${t("标记为剧情战（禁止常规逃跑，除非额外叠加 <code>ALLOW_ESCAPE</code>）。", "Marks a story encounter (disables fleeing unless <code>ALLOW_ESCAPE</code> is also set).")}</td></tr>
              <tr><td class="mono"><code>KEEP_ALLY_POSITIONS</code> (64) / <code>KEEP_ENEMY_POSITIONS</code> (128)</td><td>${t("沿用当前地图上角色站位无缝开战，不按默认阵型瞬移重排。", "Preserves current field actor positions seamlessly instead of snapping to default formations.")}</td></tr>
              <tr><td class="mono"><code>NO_RESULT</code> (512) / <code>NO_END_FADE</code> (1048576)</td><td>${t("跳过经验/战利品结算画面，或取消战后黑屏淡出以无缝切回后续过场剧情。", "Skips the victory result screen or suppresses the post-battle fade for seamless cutscene transitions.")}</td></tr>
              <tr><td class="mono"><code>ALLOW_CONTINUE</code> (8192) / <code>FIRST_STRIKE</code> (1) / <code>AMBUSH</code> (32)</td><td>${t("允许战败不 Game Over 继续推进剧情，或强制我方奇袭优势 / 敌方偷袭劣势开局。", "Allows story progression on defeat, or forces a First Strike / Ambush opening.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("btl", "wait")}"><code>sora.btl.wait()</code></a> / <a href="${cmdHref("btl", "result_wait_close")}"><code>result_wait_close()</code></a></td><td>${t("在需要同一函数内等待战斗结束时挂起等待；原版剧情也常搭配 <code>sora.event.set_que(next_event_id, opt)</code> 预约战后自动触发下一剧情事件。", "Suspends until the battle finishes; scenario scripts may also queue a follow-up event via <code>sora.event.set_que</code>.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 场景脚本启动剧情战示例", "2. Launching a Scripted Battle from a Scenario Script")}</h2>
          ${codeBlock(`function StartBossEncounter()
    -- ${t("可选：读取地图魔兽区中心坐标并先将主角摆放到开战点", "Optional: query encounter area center and position player")}
    local ax, ay, az, ayaw = sora.ref(0.0), sora.ref(0.0), sora.ref(0.0), sora.ref(0.0)
    sora.btl.get_area_pos("btl_rolent_boss", ax, ay, az, ayaw)
    sora.chr.set_pos(sora.chara.PLAYER, ax.v, ay.v, az.v, ayaw.v)

    -- ${t("启动剧情战并挂载战中脚本 btl_ev_boss01，禁止逃跑、无缝衔接战后剧情", "Launch scripted battle with script_sc/battle/btl_ev_boss01.lua")}
    local flags = sora.btl_flag.EVENT_BATTLE | sora.btl_flag.NO_END_FADE
    sora.btl.start("btl_rolent_boss", "btl_ev_boss01", flags)
    sora.btl.wait()

    -- ${t("查询本场战斗结算结果与敌方校验", "Inspect battle outcome after return")}
    local flow = sora.btl.get_sys_info(sora.btl_sys_info.TURN_FLOW_RESULT)
    if flow == sora.btl_result_mode.VICTORY then
        sora.sys.set_flag(4800)
    end
end`, "Lua")}

          <h2>${t("3. 战中事件脚本（script_sc/battle/*.lua）常用回调与控制", "3. Battle-Event Script Hooks (script_sc/battle/*.lua)")}</h2>
          <p>${t(
            "挂载给 <code>sora.btl.start</code> 的战中脚本会在战斗生命周期节点自动被引擎回调（全部须定义为顶层全局函数）：<code>BattleInit()</code>、<code>BattleSetting(is_retry)</code>、<code>BattleStart()</code>、<code>BattleCommandBegin()</code> 等。常见战中控制能力包括：",
            "Battle scripts passed to <code>sora.btl.start</code> expose top-level lifecycle hooks invoked by the battle engine: <code>BattleInit()</code>, <code>BattleSetting(is_retry)</code>, <code>BattleStart()</code>, <code>BattleCommandBegin()</code>, etc. Common mid-battle controls:"
          )}</p>
          ${codeBlock(`-- ${t("位于 script_sc/battle/btl_ev_boss01.lua", "Placed in script_sc/battle/btl_ev_boss01.lua")}
function BattleSetting(is_retry)
    -- ${t("确保重试或开战时队员至少有基础 EP", "Guarantee baseline EP on initial start or retry")}
    if sora.chrstatus.get(sora.chara.ESTELLE, sora.chrstatus_kind.SET_EP) < 30 then
        sora.chrstatus.set(sora.chara.ESTELLE, sora.chrstatus_kind.SET_EP, 30)
    end
end

function BattleStart()
    -- ${t("为 Boss 设置 50% 锁血下限（触发时自动置位系统标志 4810）", "Lock boss HP at 50% and auto-set flag 4810 when hit")}
    sora.btl.register_hp_stopper_ratio(sora.chara.BATTLE_TARGET, 50, 4810)
    sora.btl.set_brave_gauge(300)
    sora.btl.give_at_bonus(sora.chara.ESTELLE, 0, 0)
    sora.call("btlsys", "BattleStart")
end

function BattleCommandBegin()
    -- ${t("一旦触发 50% 锁血，播放中场对话并解除锁血或直接强制胜利结束战斗", "React when HP stopper triggers: dialogue, release stopper, or force end")}
    if sora.sys.flag(4810) and not sora.sys.flag(4811) then
        sora.sys.set_flag(4811)
        sora.btl.clear_hp_stopper(sora.chara.BATTLE_TARGET)
        -- ${t("如需半血剧情撤退收尾，可调用 sora.btl.force_end(sora.btl_result_mode.VICTORY)", "To end mid-battle as a scripted win, call sora.btl.force_end(sora.btl_result_mode.VICTORY)")}
    end
end`, "Lua")}
        `,
      },
      {
        id: "battle-ai",
        title: t("魔兽 AI 编写", "Monster AI Scripting"),
        summary: t("script_sc/ai/ 四大入口（SkillTable / SummonTable / Routine00 / CheckAlgoUse）与状态查询", "script_sc/ai/ entry points (SkillTable, SummonTable, Routine00, CheckAlgoUse) and combat queries"),
        keywords: "btl ai ai_skill ai_algo ai_summon SkillTable SummonTable Routine00 CheckAlgoUse btl_skill_kind btl_element btl_ai_cond btl_ai_target btl_summon_flag chr_info",
        render: () => `
          <h1>${t("魔兽 AI 编写", "Monster AI Scripting")}</h1>
          <p class="doc-lead">${t(
            `全部魔兽与 Boss 的 AI 脚本位于 <code>script_sc/ai/</code>（例如 <code>ai_mon5103.lua</code>）。引擎按固定函数名调用四大声明式/回调式入口：<strong><code>SkillTable()</code></strong> 定义技能池，<strong><code>SummonTable()</code></strong> 登记可召唤增援，<strong><code>Routine00()</code></strong>（及多阶段 <code>Routine02()</code> / <code>Routine03()</code>）定义自上而下的决策规则表，<strong><code>CheckAlgoUse()</code></strong> 处理自定义脚本条件。`,
            `All monster and boss AI scripts live under <code>script_sc/ai/</code> (e.g., <code>ai_mon5103.lua</code>). The battle engine invokes four canonical global functions: <strong><code>SkillTable()</code></strong> (custom skills), <strong><code>SummonTable()</code></strong> (summonable reinforcements), <strong><code>Routine00()</code></strong> / <code>Routine02()</code> (top-to-bottom decision tables), and <strong><code>CheckAlgoUse()</code></strong> (custom predicates).`
          )}</p>

          <h2>${t("1. AI 脚本四大入口与核心命令", "1. Four Canonical AI Entry Points")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("函数 / 命令", "Function / Command")}</th><th>${t("职责与关键参数", "Role & Key Parameters")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>SkillTable()</code><br><a href="${cmdHref("btl", "ai_skill")}"><code>sora.btl.ai_skill(...)</code></a></td><td>${t("登记每条敌人技能（<code>skill_id</code> 如 <code>1000..1099</code>）：包含种类（<a href=\"" + enumHref("btl_skill_kind") + "\"><code>sora.btl_skill_kind</code></a>：<code>CRAFT</code>/<code>ARTS</code>/<code>SCRAFT</code>/<code>ORBMENT</code>）、属性（<a href=\"" + enumHref("btl_element") + "\"><code>sora.btl_element</code></a>）、射程与范围半径、最多 5 组效果四元组、晕眩值、驱动时间、AT 延迟、动作函数名（如 <code>\"AniBtlCraft03\"</code> 或 <code>\"btlmagic.AniBtlArtsWater00\"</code>）及技能名。", "Registers enemy skills (typically IDs <code>1000+</code>): kind (<code>sora.btl_skill_kind</code>), element (<code>sora.btl_element</code>), range/radius, up to 5 effect tuples, stun, cast time, AT delay, animation entry, and display name.")}</td></tr>
              <tr><td class="mono"><code>SummonTable()</code><br><a href="${cmdHref("btl", "ai_summon")}"><code>sora.btl.ai_summon(kind, mon, unk, flags)</code></a></td><td>${t("登记增援魔兽表项（由 <code>SkillTable</code> 中召唤类效果按 <code>kind</code> 索引触发）；<code>flags</code> 使用 <a href=\"" + enumHref("btl_summon_flag") + "\"><code>sora.btl_summon_flag</code></a>（<code>DIE_WITH_SUMMONER=1</code> 召唤者阵亡时一同退场、<code>KEEP_ACTOR=2</code>）。", "Registers summonable monsters referenced by summon skills; <code>flags</code> uses <code>sora.btl_summon_flag</code> (<code>DIE_WITH_SUMMONER</code>, <code>KEEP_ACTOR</code>).")}</td></tr>
              <tr><td class="mono"><code>Routine00()</code> ...<br><a href="${cmdHref("btl", "ai_algo")}"><code>sora.btl.ai_algo(action_id, flags, prob, max_uses, cond, p0, p1, target, tp, unk)</code></a></td><td>${t("按登记顺序从高优先级到低优先级评估：命中 <code>cond</code>（<a href=\"" + enumHref("btl_ai_cond") + "\"><code>sora.btl_ai_cond</code></a>：<code>HP</code>、<code>TURN</code>、<code>AFTER_DAMAGE</code>、<code>CHECK_FUNCTION</code>、<code>SCRIPT_FLAG</code>、<code>TURN_END_HP_SLIP</code>、<code>RANDOM</code> 等）且在 <code>max_uses</code> 次数限制内时，按概率 <code>prob</code>（0~100）向 <code>target</code>（<a href=\"" + enumHref("btl_ai_target") + "\"><code>sora.btl_ai_target</code></a>：<code>RAND</code>、<code>NEAR</code>、<code>ARIA</code>、<code>MANY</code>、<code>SELF</code>、<code>LEAST_HP</code> 等）施放 <code>action_id</code>。末尾常放一条 100% <code>RANDOM</code> 兜底规则。", "Evaluated top-to-bottom: checks <code>sora.btl_ai_cond</code> and <code>max_uses</code>, rolls <code>prob</code> (0..100), and picks targets via <code>sora.btl_ai_target</code>. End with a 100% <code>RANDOM</code> fallback.")}</td></tr>
              <tr><td class="mono"><code>CheckAlgoUse(skill_id, param, value)</code></td><td>${t("当 <code>ai_algo</code> 使用 <code>sora.btl_ai_cond.CHECK_FUNCTION</code> 时由引擎回调，返回 <code>1</code> 允许选用该技能、返回 <code>0</code> 跳过。内部可自由组合 <code>sora.chr.info</code>、<code>sora.btl.get_sys_info</code> 与 <code>sora.btl.check_condition</code> 编写任意复杂逻辑。", "Invoked for <code>sora.btl_ai_cond.CHECK_FUNCTION</code> rules; return <code>1</code> to allow or <code>0</code> to skip.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 战况查询：区分 chr.info、btl.get_chr_info 与 btl.get_sys_info", "2. Combat Queries: chr.info vs btl.get_chr_info vs btl.get_sys_info")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>API</th><th>${t("枚举类型", "Enum")}</th><th>${t("查什么", "What It Queries")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><a href="${cmdHref("chr", "info")}"><code>sora.chr.info(id, kind)</code></a></td><td class="mono"><a href="${enumHref("chr_info")}"><code>sora.chr_info</code></a></td><td>${t("角色通用与血量/眩晕状态：<code>HP_RATIO</code>（生命百分比）、<code>IS_STUNNED</code>、<code>IS_KNOCKED_DOWN</code>、<code>IS_INCAPACITATED</code>、<code>IS_ALLY</code>/<code>IS_ENEMY</code>。", "HP percentage (<code>HP_RATIO</code>), stun/knockdown/KO state, faction flags, and coordinates.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("btl", "get_chr_info")}"><code>sora.btl.get_chr_info(id, kind)</code></a></td><td class="mono"><a href="${enumHref("btl_chr_info")}"><code>sora.btl_chr_info</code></a></td><td>${t("当前正在执行的技能上下文：<code>SKILL_ID</code>、<code>SKILL_KIND</code>、<code>SKILL_TYPE</code>、<code>SKILL_ATTRIBUTE</code>、<code>SUMMONER</code>、<code>IN_SBREAK</code>。", "Active skill context: <code>SKILL_ID</code>, <code>SKILL_KIND</code>, <code>SKILL_ATTRIBUTE</code>, <code>SUMMONER</code>, <code>IN_SBREAK</code>.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("btl", "get_sys_info")}"><code>sora.btl.get_sys_info(kind)</code></a></td><td class="mono"><a href="${enumHref("btl_sys_info")}"><code>sora.btl_sys_info</code></a></td><td>${t("全局战局信息：<code>ACTION_TURN_COUNT</code>（已行动回合数）、<code>DEFEATED_ENEMY_COUNT</code>、<code>CURRENT_CHARA</code>、<code>TURN_FLOW_RESULT</code>。", "Global battle state: <code>ACTION_TURN_COUNT</code>, <code>DEFEATED_ENEMY_COUNT</code>, <code>CURRENT_CHARA</code>, <code>TURN_FLOW_RESULT</code>.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("3. 完整 Boss AI 骨架示例（script_sc/ai/ai_custom_boss.lua）", "3. Complete Boss AI Skeleton (script_sc/ai/ai_custom_boss.lua)")}</h2>
          ${codeBlock(`-- ${t("自定义条件回调：当自身 HP <= 50% 且已过第 3 回合时允许释放强化技 1002", "Custom predicate: allow skill 1002 once HP <= 50% and turn >= 3")}
function CheckAlgoUse(skill_id, param, value)
    if skill_id == 1002 then
        local hp_ratio = sora.chr.info(sora.chara.OWNER, sora.chr_info.HP_RATIO)
        local turns = sora.btl.get_sys_info(sora.btl_sys_info.ACTION_TURN_COUNT)
        if hp_ratio <= 50 and turns >= 3 then
            return 1
        end
        return 0
    end
    return 0
end

function Routine00()
    -- ${t("优先：HP <= 50% 时召唤一次增援（最多 1 次）", "Priority 1: Summon reinforcements once below 50% HP")}
    sora.btl.ai_algo(1004, "", 100, 1, sora.btl_ai_cond.HP, 50, 0, sora.btl_ai_target.SELF, 0, 0)
    -- ${t("其次：经 CheckAlgoUse 判定触发强力范围技", "Priority 2: Heavy AoE gated by CheckAlgoUse")}
    sora.btl.ai_algo(1002, "", 100, 255, sora.btl_ai_cond.CHECK_FUNCTION, 0, 0, sora.btl_ai_target.MANY, 0, 0)
    -- ${t("若我方正在咏唱魔法，50% 概率优先打断咏唱目标", "50% chance to interrupt a casting player")}
    sora.btl.ai_algo(1001, "", 50, 255, sora.btl_ai_cond.RANDOM, 0, 0, sora.btl_ai_target.ARIA, 0, 0)
    -- ${t("保底普通攻击", "100% fallback basic attack")}
    sora.btl.ai_algo(1000, "", 100, 255, sora.btl_ai_cond.RANDOM, 0, 0, sora.btl_ai_target.RAND, 0, 0)
end

function SkillTable()
    sora.btl.ai_skill(1000, "BE", sora.btl_skill_kind.CRAFT, sora.btl_element.NONE, "C", 265, 2, 1, 0, 12, 100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 100, 0, "AniBtlAttack", "${t("普通攻击", "Attack")}", "")
    sora.btl.ai_skill(1001, "BEC", sora.btl_skill_kind.ARTS, sora.btl_element.WIND, "C", 293, 99, 3, 0, 15, 140, 0, 0, 47, 100, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 15, 0, 100, 0, "AniBtlCraft01", "${t("驱动解除冲击", "Impede Blast")}", "")
    sora.btl.ai_skill(1002, "BECI", sora.btl_skill_kind.ARTS, sora.btl_element.FIRE, "C", 278, 99, 5, 0, 15, 220, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 25, 40, 110, 0, "AniBtlCraft02", "${t("烈焰狂潮", "Crimson Surge")}", "")
    sora.btl.ai_skill(1004, "BSCI", sora.btl_skill_kind.ARTS, sora.btl_element.NONE, "C", 293, 0, 3, 0, 135, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10, 0, "AniBtlCraft06", "${t("召集增援", "Call Reinforcements")}", "")
end

function SummonTable()
    -- ${t("召唤表槽位 1：与召唤者共存亡（DIE_WITH_SUMMONER）", "Summon slot 1: despawns when summoner falls")}
    sora.btl.ai_summon(1, "mon5104", 0, sora.btl_summon_flag.DIE_WITH_SUMMONER)
end`, "Lua")}
        `,
      },
    ],
  };
});
