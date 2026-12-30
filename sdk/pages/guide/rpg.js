"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, cmdHref, enumHref } = SdkDocs;

  return {
    title: t("RPG 玩法与存档", "RPG Gameplay & Save"),
    pages: [
      {
        id: "sys-flags",
        title: t("系统标志位（Flag）", "System Flags"),
        summary: t("sora.sys.flag / set_flag / reset_flag 全局剧情开关读写", "Reading and toggling global story flags via sora.sys.*"),
        keywords: "sys flag set_flag reset_flag story bit",
        render: () => `
          <h1>${t("系统标志位（Flag）", "System Flags")}</h1>
          <p class="doc-lead">${t(
            `游戏全局剧情进度与一次性事件状态保存在存档持久化的系统标志位数组中，通过 <a href="${cmdHref("sys", "flag")}"><code>sora.sys.flag</code></a>、<a href="${cmdHref("sys", "set_flag")}"><code>sora.sys.set_flag</code></a> 与 <a href="${cmdHref("sys", "reset_flag")}"><code>sora.sys.reset_flag</code></a> 读写。`,
            `Persistent story progression and one-shot triggers live in global system flags via <a href="${cmdHref("sys", "flag")}"><code>sora.sys.flag</code></a>, <a href="${cmdHref("sys", "set_flag")}"><code>sora.sys.set_flag</code></a>, and <a href="${cmdHref("sys", "reset_flag")}"><code>sora.sys.reset_flag</code></a>.`
          )}</p>
          ${codeBlock(`local FLAG_FIRST_GREET = 4200

if not sora.sys.flag(FLAG_FIRST_GREET) then
    sora.sys.set_flag(FLAG_FIRST_GREET)
    -- ${t("仅首次触发的剧情或奖励", "First-time dialogue or reward")}
end

sora.sys.reset_flag(FLAG_FIRST_GREET)`, "Lua")}
        `,
      },
      {
        id: "party",
        title: t("队伍编成", "Party Roster"),
        summary: t("sora.party.* 队员入队、查询在队状态与人数统计", "Managing party membership and roster queries via sora.party.*"),
        keywords: "party join is_join get_chr_count roster member party_flag",
        render: () => `
          <h1>${t("队伍编成", "Party Roster")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("party")}"><code>sora.party.*</code></a>（18 条命令）管理队员加入、离队、在队判定与人数查询，标志枚举见 <a href="${enumHref("party_flag")}"><code>sora.party_flag</code></a>。`,
            `<a href="${cmdHref("party")}"><code>sora.party.*</code></a> (18 commands) controls joining, leaving, membership checks, and party counts (<a href="${enumHref("party_flag")}"><code>sora.party_flag</code></a>).`
          )}</p>
          ${codeBlock(`if sora.party.is_join(sora.chara.JOSHUA) == 0 then
    sora.party.join(sora.chara.JOSHUA)
end

local member_count = sora.party.get_chr_count()
print("party size:", member_count)`, "Lua")}
        `,
      },
      {
        id: "chrstatus",
        title: t("角色属性、装备与导力器", "Stats, Equipment & Orbment"),
        summary: t("sora.chrstatus.* 修改 HP/EP/CP、习得战技、穿戴装备与镶嵌结晶回路", "Modifying stats, crafts, gear, and quartz via sora.chrstatus.*"),
        keywords: "chrstatus hp ep cp craft equip quartz sbreak chrstatus_kind equip_slot",
        render: () => `
          <h1>${t("角色属性、装备与导力器", "Stats, Equipment & Orbment")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("chrstatus")}"><code>sora.chrstatus.*</code></a>（16 条命令）用于脚本中恢复全队状态、习得战技/S 战技、强制穿戴装备以及配置导力器结晶孔与回路。`,
            `<a href="${cmdHref("chrstatus")}"><code>sora.chrstatus.*</code></a> (16 commands) restores HP/EP/CP, teaches crafts/S-Crafts, equips gear, and configures orbment quartz & slots.`
          )}</p>
          <h2>${t("恢复状态与习得战技", "Restoring Stats & Teaching Crafts")}</h2>
          ${codeBlock(`-- ${t("恢复艾丝蒂尔全部 HP/EP/CP 并习得新战技", "Fully restore Estelle and teach a craft")}
sora.chrstatus.set(sora.chara.ESTELLE, sora.chrstatus_kind.RESTORE_ALL)
sora.chrstatus.add_craft(sora.chara.ESTELLE, sora.id.skill["旋风轮"] or 101)`, "Lua")}
          <h2>${t("穿戴装备与镶嵌结晶回路", "Equipping Gear & Quartz")}</h2>
          ${codeBlock(`-- ${t("为武器栏装配道具（free=true 不扣背包）并设置 0 号结晶孔回路", "Equip weapon without consuming inventory and set quartz slot 0")}
sora.chrstatus.set_equip(sora.chara.ESTELLE, sora.equip_slot.WEAPON, 1001, true)
sora.chrstatus.set_quartz(sora.chara.ESTELLE, 0, 2001, true)`, "Lua")}
          <p>${t(
            `相关枚举：<a href="${enumHref("chrstatus_kind")}"><code>sora.chrstatus_kind</code></a>、<a href="${enumHref("equip_slot")}"><code>sora.equip_slot</code></a>。`,
            `Related enums: <a href="${enumHref("chrstatus_kind")}"><code>sora.chrstatus_kind</code></a>, <a href="${enumHref("equip_slot")}"><code>sora.equip_slot</code></a>.`
          )}</p>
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
            `<a href="${cmdHref("item")}"><code>sora.item.*</code></a> 负责背包道具增减、持有量查询以及米拉（金钱）增减。道具编号可通过 <a href="#/guide/id-lookup"><code>sora.id.item</code></a> 反查。`,
            `<a href="${cmdHref("item")}"><code>sora.item.*</code></a> handles inventory additions, removals, counts, and Mira adjustments. Look up item IDs via <a href="#/guide/id-lookup"><code>sora.id.item</code></a>.`
          )}</p>
          ${codeBlock(`local tear_balm = sora.id.item["回复药"] or 100

sora.item.add(tear_balm, 5, true)
sora.item.gold_add(1500)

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

sora.quest.set_state(qid, sora.quest_state.STARTED | sora.quest_state.SHOWN)
sora.quest.set_flag(qid, 1)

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
          ${codeBlock(`sora.savedata.auto_save()
sora.savedata.open_menu(0)`, "Lua")}
        `,
      },
    ],
  };
});
