"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, callout, tableWrap, cmdHref, enumHref } = SdkDocs;

  return {
    title: t("剧情与对话", "Events & Dialogue"),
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
    ],
  };
});
