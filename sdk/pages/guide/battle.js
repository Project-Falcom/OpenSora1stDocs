"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, cmdHref, enumHref } = SdkDocs;

  return {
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
            `魔兽与 Boss AI 脚本位于 <code>script_sc/btl/</code>，在初始化阶段通过 <a href="${cmdHref("btl", "ai_skill")}"><code>sora.btl.ai_skill</code></a> 与 <a href="${cmdHref("btl", "ai_algo")}"><code>sora.btl.ai_algo</code></a> 登记技能与行动权重，在回合逻辑中结合战况查询触发召唤或阶段切换。`,
            `Monster and boss AI scripts live under <code>script_sc/btl/</code>, registering skills via <a href="${cmdHref("btl", "ai_skill")}"><code>sora.btl.ai_skill</code></a> and decision weights via <a href="${cmdHref("btl", "ai_algo")}"><code>sora.btl.ai_algo</code></a>.`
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
  };
});
