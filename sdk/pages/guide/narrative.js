"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, callout, tableWrap, cmdHref, enumHref } = SdkDocs;

  function iconPreviewPill(sheet, cellIdx, code, label, wide) {
    const col = cellIdx % 21;
    const row = Math.floor(cellIdx / 21);
    const cls = `icon-sprite icon-sprite-sm icon-sprite-${sheet}${wide ? " icon-sprite-wide" : ""}`;
    const pos = `background-position:-${col * 24}px -${row * 24}px`;
    return `<button type="button" class="icon-preview-pill" data-copy="&lt;I${code}&gt;" title="${t("点击复制", "Click to copy")} &lt;I${code}&gt;"><span class="icon-swatch-sm"><span class="${cls}" style="${pos}"></span></span><code>&lt;I${code}&gt;</code><span>${label}</span></button>`;
  }

  return {
    title: t("剧情与对话", "Events & Dialogue"),
    pages: [
      {
        id: "events",
        title: t("剧情事件", "Story Events"),
        summary: t("事件模式、角色编组入场、跳过/衔接流程、Maya 过场与成对收尾", "Event modes, actor staging, skip/chaining flow, Maya scenes, and lifecycle cleanup"),
        keywords: "event begin end_ skip_enable reset_allskip event_mode entry_chr talk_entry party_charas_ready_to_talk maya_scene finalize pre_end pre_next",
        render: () => `
          <h1>${t("剧情事件", "Story Events")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("event")}"><code>sora.event.*</code></a>（39 条命令）是所有 NPC 交谈、过场剧情与 Maya 演出场景的总控状态机。引擎通过 <a href="${cmdHref("event", "begin")}"><code>sora.event.begin</code></a> 接管输入、镜头与角色调度，并要求在流程结束时以匹配的模式调用 <a href="${cmdHref("event", "end_")}"><code>sora.event.end_</code></a> 归还控制权。`,
            `<a href="${cmdHref("event")}"><code>sora.event.*</code></a> (39 commands) drives the engine's cutscene, NPC talk, and Maya scene state machine. Call <a href="${cmdHref("event", "begin")}"><code>sora.event.begin</code></a> to acquire input/camera control and pair it with a matching <a href="${cmdHref("event", "end_")}"><code>sora.event.end_</code></a> to restore normal gameplay.`
          )}</p>

          <h2>${t("1. 事件模式（sora.event_mode）", "1. Event Modes (sora.event_mode)")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("枚举常量", "Constant")}</th><th class="num">${t("值", "Val")}</th><th>${t("典型用途与引擎行为", "Use Case & Engine Behavior")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>sora.event_mode.EVENT</code></td><td class="num">1</td><td>${t("完整主线/支线过场事件：锁定自由移动、隐藏常规探索 HUD、可配合 <code>skip_enable</code> 允许玩家跳过、结束时按场景配置重建编队。", "Full story cutscene: locks exploration input, hides field HUD, supports <code>skip_enable</code>, and restores party formation on exit.")}</td></tr>
              <tr><td class="mono"><code>sora.event_mode.TALK</code></td><td class="num">2</td><td>${t("常规 NPC 对话：锁定探索输入并进入对话态，不主动切换过场镜头（适合轻量气泡/站桩交谈）。", "Standard NPC talk: locks exploration input without forcing a cinematic camera switch.")}</td></tr>
              <tr><td class="mono"><code>sora.event_mode.TALK_CAMERA</code></td><td class="num">3</td><td>${t("带自动对话机位的 NPC 交谈：引擎自动将镜头拉近并构图到说话者与队伍之间，常配合 <code>talk_entry</code> 与 <code>party_charas_ready_to_talk</code>。", "NPC talk with automatic talk-camera framing between speaker and party, usually paired with <code>talk_entry</code> and <code>party_charas_ready_to_talk</code>.")}</td></tr>
              <tr><td class="mono"><code>sora.event_mode.GENERAL_EVENT</code></td><td class="num">4</td><td>${t("通用轻事件（如调查机关、开启宝箱、小交互），相比 <code>EVENT</code> 保留更轻量的场景上下文。", "Lightweight generic interaction (inspecting objects, switches, chests) with minimal scene teardown.")}</td></tr>
              <tr><td class="mono"><code>sora.event_mode.EVENT_KEEP_PARTY</code></td><td class="num">100</td><td>${t("过场事件但保持当前地图上的队伍跟随站位不变，避免结束时重新聚合位置。", "Cutscene mode that preserves existing field party positions instead of re-gathering on exit.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 角色登记、队伍站位与对话标记", "2. Actor Registration, Gathering & Talk Markers")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>API</th><th>${t("阻塞", "Blocking")}</th><th>${t("职责与常见用法", "Behavior & Usage")}</th></tr></thead>
            <tbody>
              <tr><td class="mono nowrap"><a href="${cmdHref("event", "entry_chr")}"><code>sora.event.entry_chr(id, set_flags?, clear_flags?)</code></a></td><td>${t("阻塞等待加载", "Yields until loaded")}</td><td>${t("等待目标角色资源就绪后将其登记到当前剧情组，并按位设置/清除 <code>sora.chr_flag</code>（例如取消 <code>HIDDEN</code> 使其现身）。", "Waits until the actor finishes loading, registers it in the active event group, and applies <code>sora.chr_flag</code> set/clear masks.")}</td></tr>
              <tr><td class="mono nowrap"><a href="${cmdHref("event", "talk_entry")}"><code>sora.event.talk_entry(id, flags?, inactive?)</code></a></td><td>${t("即时", "Instant")}</td><td>${t("将 NPC 或队员加入默认对话角色组；批量登记后调用 <a href=\"" + cmdHref("event", "wait_talk_entry_charas_load") + "\"><code>wait_talk_entry_charas_load()</code></a> 统一等加载完成。", "Adds an actor to the talk group; follow with <code>wait_talk_entry_charas_load()</code> when staging multiple actors.")}</td></tr>
              <tr><td class="mono nowrap"><a href="${cmdHref("event", "party_charas_ready_to_talk")}"><code>sora.event.party_charas_ready_to_talk(mode, flags?)</code></a></td><td>${t("阻塞至就位", "Yields until ready")}</td><td>${t("让队伍成员按 <a href=\"" + enumHref("event_gather_mode") + "\"><code>sora.event_gather_mode</code></a>（<code>NORMAL</code> / <code>PARTY_KEEP</code> / <code>SILENT</code> / <code>FACE_POINT</code>）集合并朝向对话目标；可选 <a href=\"" + enumHref("event_gather_flag") + "\"><code>KEEP_WEAPON</code></a> 保持持武。", "Gathers party members to face the talk target using <code>sora.event_gather_mode</code> and optional <code>KEEP_WEAPON</code> flag.")}</td></tr>
              <tr><td class="mono nowrap"><a href="${cmdHref("event", "set_talk_chr_flag")}"><code>set_talk_chr_flag</code></a> / <a href="${cmdHref("event", "update_markers")}"><code>update_markers</code></a></td><td>${t("即时", "Instant")}</td><td>${t("置位/清除 NPC“已对话”位掩码后调用 <code>update_markers()</code>，地图头顶的绿色新对话气泡会立即刷新变灰或消失。", "Toggles per-NPC talk-done bitmasks; call <code>update_markers()</code> to immediately refresh overhead map talk icons.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("3. 完整过场生命周期与跳过/衔接", "3. Full Cutscene Lifecycle, Skip & Chaining")}</h2>
          <p>${t(
            "一个标准的过场事件遵循「开启事件 → 准备角色/场景 → 开启跳过 → 演出主体 → 预还镜头与收尾 → 结束事件」顺序；如果希望在 Lua 中避免因中途 <code>error()</code> 漏调 <code>end_</code>，可以直接使用 <a href=\"#/guide/tasks\"><code>sora.task.event</code></a> 自动配对：",
            "Standard cutscenes follow: begin → stage actors → enable skip → play choreography → pre_end/finalize → end_. To guarantee <code>end_</code> even if Lua throws an error, wrap the body in <a href=\"#/guide/tasks\"><code>sora.task.event</code></a>:"
          )}</p>
          ${codeBlock(`function EV_GuildBriefing()
    -- ${t("使用 sora.task.event 自动保证 begin / end_ 成对执行", "sora.task.event guarantees paired begin / end_ even on error")}
    sora.task.event(sora.event_mode.EVENT, function()
        -- ${t("1. 登记参演角色并清除隐藏标志", "1. Register actors and clear HIDDEN flag")}
        sora.event.entry_chr(sora.chara.ESTELLE, 0, sora.chr_flag.HIDDEN)
        sora.event.entry_chr(sora.chara.JOSHUA, 0, sora.chr_flag.HIDDEN)

        -- ${t("2. 初始化站位与镜头后再允许跳过，防止跳过时处于未初始化状态", "2. Stage positions/camera first, then allow skipping")}
        sora.chr.set_pos(sora.chara.ESTELLE, 0.0, 0.0, 0.0, 180.0)
        sora.chr.set_pos(sora.chara.JOSHUA, 1.2, 0.0, 0.2, 170.0)
        sora.event.skip_enable()

        -- ${t("3. 演出主体（对话、运镜、动作）", "3. Cutscene choreography")}
        sora.mes.talk(sora.chara.ESTELLE, "${t("大家准备好了吗？", "Is everyone ready?")}")
        sora.mes.wait_prompt()
        sora.mes.close_wait()

        -- ${t("4. 提前把镜头交还地图相机并收尾状态", "4. Hand camera back smoothly before exiting")}
        sora.event.pre_end()
        sora.event.finalize()
    end)

    -- ${t("若事件表配置了结束后跨图跳转，在此触发", "Trigger post-event map transfer if scheduled")}
    if sora.event.is_jump_event_end_map() then
        sora.event.jump_event_end_map()
    end
end`, "Lua")}

          <h2>${t("4. Maya 预制过场动画播放", "4. Playing Maya Pre-Baked Cutscenes")}</h2>
          <p>${t(
            "大型主线演出常通过 Maya 场景播放器（支持多路 <code>player_index</code>）驱动整套相机与角色骨骼动画，固定遵循「加载 → 设原点 → 绑定相机/角色 → 播放与等待 → 解绑 → 释放」流程：",
            "Major story cutscenes drive camera and actors through Maya scene players (indexed by <code>player_index</code>): load → set origin → attach camera/actors → play & wait → detach → release:"
          )}</p>
          ${codeBlock(`sora.event.maya_scene_load_animeclip("event/ev0100", "ev0100_cut1", 0)
sora.event.maya_scene_set_origin(sora.chara.NONE, 0.0, 0.0, 0.0, 0.0, 0)
sora.event.maya_scene_attach_camera("cam_main", 0, sora.event_maya_attach_flag.PUSH_IN)
sora.event.maya_scene_attach_chr(sora.chara.ESTELLE, "chr_estelle", 0)

sora.event.maya_scene_play_animeclip("ev0100_cut1", 0)
sora.event.maya_scene_wait_animeclip(0)

sora.event.maya_scene_detach_chr(sora.chara.ESTELLE, 0)
sora.event.maya_scene_detach_camera(0, sora.event_maya_detach_flag.SYNC)
sora.event.maya_scene_release(0)`, "Lua")}

          ${callout("warn", t("常见陷阱", "Common Pitfalls"), t(
            "<ul><li><strong>保留字 <code>end_</code></strong>：因为 <code>end</code> 是 Lua 关键字，原版 <code>event_end</code> 映射为 <code>sora.event.end_</code>。</li><li><strong>模式不匹配或漏调 <code>end_</code></strong>：会导致玩家永久无法移动、菜单打不开；务必成对调用或使用 <code>sora.task.event</code>。</li><li><strong>过早调用 <code>skip_enable()</code></strong>：<code>skip_enable()</code> 同时重置 10 个事件临时工作槽，应放在初始化角色/场景之后。</li></ul>",
            "<ul><li><strong>Reserved keyword <code>end_</code></strong>: Because <code>end</code> is a Lua keyword, <code>event_end</code> is exposed as <code>sora.event.end_</code>.</li><li><strong>Unpaired <code>begin</code> / <code>end_</code></strong>: Permanently leaves exploration input locked; pair carefully or use <code>sora.task.event</code>.</li><li><strong>Calling <code>skip_enable()</code> too early</strong>: It also resets temporary event work slots, so invoke it after initial actor staging.</li></ul>"
          ))}
        `,
      },
      {
        id: "dialogue",
        title: t("对话框与控制码", "Dialogue & Control Codes"),
        summary: t("主对话框/气泡/字幕三通道、sora.mes_code 控制码、颜色色板 <C0>-<C9> 与全部内联富文本标签", "Talk/bubble/subtitle channels, sora.mes_code, <C0>-<C9> color palette, and all inline rich-text tags"),
        keywords: "mes talk message popup mes_code newline voice subtitle wait_prompt close_wait coordinate rich text tag color C0 C1 C2 C3 C4 C5 C6 C7 C8 C9 ruby emphasis icon portrait face K k KL KR P T E Es",
        render: () => `
          <h1>${t("对话框与控制码", "Dialogue & Control Codes")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("mes")}"><code>sora.mes.*</code></a>（14 条命令）提供三种独立的文本展示通道：主对话框（<code>talk</code>）、角色头顶气泡（<code>message</code>）与屏幕底部字幕（<code>popup</code>）。三者均支持变参混排正文字符串、内嵌面部表情标签与 <a href="${enumHref("mes_code")}"><code>sora.mes_code</code></a> 控制码。`,
            `<a href="${cmdHref("mes")}"><code>sora.mes.*</code></a> (14 commands) provides three distinct dialogue channels: main talk box (<code>talk</code>), overhead actor bubbles (<code>message</code>), and bottom subtitles (<code>popup</code>). All three accept vararg strings, inline facial tags, and <a href="${enumHref("mes_code")}"><code>sora.mes_code</code></a> control codes.`
          )}</p>

          <h2>${t("1. 三种对话通道与配对等待函数", "1. Three Channels & Paired Wait Calls")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("展示通道", "Channel")}</th><th>${t("弹出命令", "Show Command")}</th><th>${t("配套等待/关闭命令", "Wait / Close Commands")}</th><th>${t("适用场景", "Best For")}</th></tr></thead>
            <tbody>
              <tr><td>${t("主对话框", "Main Talk Box")}</td><td class="mono"><a href="${cmdHref("mes", "talk")}"><code>sora.mes.talk(id, ...)</code></a></td><td class="mono"><code>wait_prompt()</code> / <code>close_wait(id?)</code></td><td>${t("正式剧情与 NPC 对话，支持角色名牌、立绘/镜头联动与 <code>coordinate()</code> 定制位置。", "Formal story & NPC dialogue with nameplates, portrait/camera integration, and <code>coordinate()</code> layout.")}</td></tr>
              <tr><td>${t("头顶气泡", "Overhead Bubble")}</td><td class="mono"><a href="${cmdHref("mes", "message")}"><code>sora.mes.message(id, ...)</code></a></td><td class="mono"><code>popup_close_wait(id?)</code> / <code>popup_pos(x, y)</code></td><td>${t("角色头顶浮现的短句、多人同时插话或带偏移坐标的场景气泡。", "Short overhead speech bubbles, crowd banter, or screen-offset callouts.")}</td></tr>
              <tr><td>${t("底部字幕", "Bottom Subtitle")}</td><td class="mono"><a href="${cmdHref("mes", "popup")}"><code>sora.mes.popup(id, ...)</code></a></td><td class="mono"><code>subtitle_close_wait(id?)</code></td><td>${t("电影感无框过场字幕、旁白与配音演出（常搭配 <code>SUBTITLE_WHITE_OUTLINE</code>）。", "Cinematic frameless subtitles and voiced cutscenes (often with <code>SUBTITLE_WHITE_OUTLINE</code>).")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 控制码分类与带参规则（sora.mes_code）", "2. Control Codes & Argument Rules (sora.mes_code)")}</h2>
          <p>${t(
            "向 <code>talk</code> / <code>message</code> / <code>popup</code> 传参时，整数控制码按顺序解析。<strong>以下 6 个控制码必须紧跟 1 个整数参数</strong>，漏传会导致后续参数错位：",
            "Control codes are parsed left-to-right in the vararg list. <strong>The following 6 codes consume the immediately following integer argument</strong>:"
          )}</p>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("控制码", "Control Code")}</th><th>${t("后续参数", "Extra Arg")}</th><th>${t("效果说明", "Effect")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>VOICE</code> / <code>VOICE_3D</code></td><td>${t("1 个整数（语音 ID）", "1 int (voice ID)")}</td><td>${t("同步播放指定 2D 角色语音或绑定到说话角色位置的 3D 空间语音。", "Plays a 2D voice line or 3D actor-positioned voice line synchronized with the text.")}</td></tr>
              <tr><td class="mono"><code>ITEM</code></td><td>${t("1 个整数（道具 ID）", "1 int (item ID)")}</td><td>${t("内联展开为对应道具的本地化名称（可传 <code>sora.id.item[...]</code>）。", "Expands inline to the localized item name (accepts <code>sora.id.item[...]</code>).")}</td></tr>
              <tr><td class="mono"><code>SKILL</code></td><td>${t("1 个整数（战技 ID）", "1 int (skill ID)")}</td><td>${t("内联展开为对应战技/魔法的本地化名称（可传 <code>sora.id.skill[...]</code>）。", "Expands inline to the localized craft/art name (accepts <code>sora.id.skill[...]</code>).")}</td></tr>
              <tr><td class="mono"><code>NUMBER</code> / <code>FULLWIDTH_NUMBER</code></td><td>${t("1 个整数（数值）", "1 int (value)")}</td><td>${t("动态插入半角或全角十进制数字（例如获得的米拉或数量）。", "Inserts a half-width or full-width integer value (e.g., Mira reward or item count).")}</td></tr>
            </tbody>
          </table>`)}
          <p>${t(
            "其余无参控制码常用组合：<code>NEWLINE</code>（换行）、<code>FRAME_DARK</code> / <code>FRAME_GRAY</code>（深色/灰色框体）、<code>HIDE_NAME</code>（隐藏姓名栏）、<code>CENTERED</code>（居中排版）、<code>INSTANT</code>（瞬间显示不逐字打出）、<code>NO_AUTO_CLOSE</code>（播完语音不自动关窗）、<code>NO_LOG</code>（不写入对话履历）、<code>SILENT</code>（关闭打字机音效）。完整 22 项见 <a href=\"" + enumHref("mes_code") + "\"><code>sora.mes_code</code></a>。",
            "Common zero-arg codes: <code>NEWLINE</code>, <code>FRAME_DARK</code> / <code>FRAME_GRAY</code>, <code>HIDE_NAME</code>, <code>CENTERED</code>, <code>INSTANT</code>, <code>NO_AUTO_CLOSE</code>, <code>NO_LOG</code>, and <code>SILENT</code>. See all 22 codes in <a href=\"" + enumHref("mes_code") + "\"><code>sora.mes_code</code></a>."
          )}</p>

          <h2>${t("3. 文字颜色预设（&lt;C0&gt;–&lt;C9&gt;）与自定义色（&lt;cRGB&gt;）", "3. Text Color Presets (&lt;C0&gt;–&lt;C9&gt;) & Custom Colors (&lt;cRGB&gt;)")}</h2>
          <p>${t(
            "字符串正文支持内联颜色标签：<code>&lt;Cn&gt;</code> 会将预设颜色压入颜色栈（栈容量 <strong>8 层</strong>，支持 <code>&lt;/C&gt;</code> 弹栈恢复上一颜色，或像原版脚本一样写 <code>&lt;C0&gt;</code> 切回默认色；多次变色推荐配对 <code>&lt;/C&gt;</code> 防满栈）。可用预设色如下：",
            "Strings support inline color tags: <code>&lt;Cn&gt;</code> pushes a preset color onto an <strong>8-slot color stack</strong>. Pop back to the previous color with <code>&lt;/C&gt;</code> (recommended when changing colors multiple times), or switch back to default text color with <code>&lt;C0&gt;</code>:"
          )}</p>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("标签", "Tag")}</th><th>${t("颜色预览与 Hex", "Swatch & Hex")}</th><th>${t("默认用途与阴影色", "Typical Usage & Shadow")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>&lt;C0&gt;</code></td><td class="mono"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:6px;background:#3A3B3F;border:1px solid rgba(128,128,128,.45)"></span><code>#3A3B3F</code></td><td>${t("默认深炭灰正文（阴影 <code>#C7C4BA</code>）", "Default dark charcoal body text (shadow <code>#C7C4BA</code>)")}</td></tr>
              <tr><td class="mono"><code>&lt;C1&gt;</code></td><td class="mono"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:6px;background:#2C9825;border:1px solid rgba(128,128,128,.45)"></span><code>#2C9825</code></td><td>${t("绿色（系统提示/增益/导力教学高亮，阴影 <code>#96D992</code>）", "Green (tips, buffs, tutorial highlights; shadow <code>#96D992</code>)")}</td></tr>
              <tr><td class="mono"><code>&lt;C2&gt;</code></td><td class="mono"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:6px;background:#D63566;border:1px solid rgba(128,128,128,.45)"></span><code>#D63566</code></td><td>${t("玫红强调色（BP 数值、<code>sora.mes_code.SKILL</code> 战技名与关键词，阴影 <code>#DCB1A0</code>）", "Crimson-magenta highlight (BP gains, <code>SKILL</code> names, key terms)")}</td></tr>
              <tr><td class="mono"><code>&lt;C3&gt;</code></td><td class="mono"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:6px;background:#FFE271;border:1px solid rgba(128,128,128,.45)"></span><code>#FFE271</code></td><td>${t("明黄/金色（深色框体或字幕下的重点文字，黑色阴影）", "Gold/yellow emphasis on dark frames (black shadow)")}</td></tr>
              <tr><td class="mono"><code>&lt;C4&gt;</code></td><td class="mono"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:6px;background:#5AD9D9;border:1px solid rgba(128,128,128,.45)"></span><code>#5AD9D9</code></td><td>${t("青色（地点名、专有名词，蓝青阴影 <code>#007DD2</code>）", "Cyan (locations, special terms; shadow <code>#007DD2</code>)")}</td></tr>
              <tr><td class="mono"><code>&lt;C5&gt;</code></td><td class="mono"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:6px;background:#D63566;border:1px solid rgba(128,128,128,.45)"></span><code>#D63566</code></td><td>${t("玫红（常规浅色框体中 <code>sora.mes_code.ITEM</code> 展开的道具名默认用此色）", "Crimson-magenta (default color for <code>ITEM</code> names on light boxes)")}</td></tr>
              <tr><td class="mono"><code>&lt;C6&gt;</code></td><td class="mono"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:6px;background:#FF8D8D;border:1px solid rgba(128,128,128,.45)"></span><code>#FF8D8D</code></td><td>${t("浅粉红（<code>FRAME_DARK</code> / <code>FRAME_GRAY</code> 暗框体中 <code>ITEM</code> 自动改用此色以提升对比度）", "Light coral-pink (auto-used for <code>ITEM</code> names on dark/gray frames)")}</td></tr>
              <tr><td class="mono"><code>&lt;C7&gt;</code></td><td class="mono"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:6px;background:#FFFFFF;border:1px solid rgba(128,128,128,.45)"></span><code>#FFFFFF</code></td><td>${t("纯白（暗框/字幕正文，黑色阴影）", "Pure white for dark boxes/subtitles (black shadow)")}</td></tr>
              <tr><td class="mono"><code>&lt;C8&gt;</code></td><td class="mono"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:6px;background:#65370D;border:1px solid rgba(128,128,128,.45)"></span><code>#65370D</code></td><td>${t("深褐色（书信/手记风格正文，米黄阴影 <code>#C4B585</code>）", "Deep brown for letters/books (shadow <code>#C4B585</code>)")}</td></tr>
              <tr><td class="mono"><code>&lt;C9&gt;</code></td><td class="mono"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-2px;margin-right:6px;background:#FFFFFF;border:1px solid rgba(128,128,128,.45)"></span><code>#FFFFFF</code></td><td>${t("纯白（同 <code>&lt;C7&gt;</code>，黑色阴影）", "Pure white (same as <code>&lt;C7&gt;</code>)")}</td></tr>
            </tbody>
          </table>`)}
          <p>${t(
            "如需预设之外的自定义色，可用 <code>&lt;cRGB&gt;</code> 或 <code>&lt;cRGBA&gt;</code> 配对 <code>&lt;/c&gt;</code>：每位取 <code>0..9</code> 线性映射到 <code>0.0..1.0</code>（如 <code>&lt;c940&gt;橙红&lt;/c&gt;</code>、<code>&lt;c9995&gt;半透明白&lt;/c&gt;</code>）。",
            "For arbitrary colors outside presets, use <code>&lt;cRGB&gt;</code> or <code>&lt;cRGBA&gt;</code> paired with <code>&lt;/c&gt;</code>, where each digit <code>0..9</code> maps linearly to <code>0.0..1.0</code> (e.g. <code>&lt;c940&gt;orange&lt;/c&gt;</code>)."
          )}</p>

          <h2>${t("4. 内联排版、节奏、图标与对话框演出标签详解", "4. Inline Formatting, Pacing, Icon & Staging Tags")}</h2>
          <p>${t(
            "除颜色与 3D 表情外，正文字符串还支持以下全部内联标签，可按需组合写入 <code>sora.mes.talk</code>、<code>sora.mes.message</code> 与 <code>sora.mes.popup</code>：",
            "Beyond colors and 3D facial tags, dialogue strings support all inline tags below across <code>sora.mes.talk</code>, <code>sora.mes.message</code>, and <code>sora.mes.popup</code>:"
          )}</p>

          <h3>${t("4.1 字号：&lt;S0&gt;–&lt;S9&gt; 与 &lt;s像素&gt;", "4.1 Font Size: &lt;S0&gt;–&lt;S9&gt; &amp; &lt;sPx&gt;")}</h3>
          <p>${t(
            "标准正文基准字号为 <strong>27 px</strong>。<code>&lt;S0&gt;</code>–<code>&lt;S9&gt;</code> 切换 10 档预设字号，<code>&lt;s像素&gt;</code> 直接指定任意像素高度（如 <code>&lt;s36&gt;</code>）。<strong>注意：字号没有 <code>&lt;/S&gt;</code> 关闭标签</strong>，放大局部文字后须显式写 <code>&lt;s27&gt;</code>（或对应预设）恢复正常大小。",
            "Standard body size is <strong>27 px</strong>. <code>&lt;S0&gt;</code>–<code>&lt;S9&gt;</code> pick from 10 presets while <code>&lt;sPx&gt;</code> sets any exact pixel height (e.g. <code>&lt;s36&gt;</code>). <strong>There is no closing <code>&lt;/S&gt;</code> tag</strong>—reset back explicitly with <code>&lt;s27&gt;</code>."
          )}</p>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("预设标签", "Preset")}</th><th class="num">&lt;S0&gt;</th><th class="num">&lt;S1&gt;</th><th class="num">&lt;S2&gt;</th><th class="num">&lt;S3&gt;</th><th class="num">&lt;S4&gt;</th><th class="num">&lt;S5&gt;</th><th class="num">&lt;S6&gt;</th><th class="num">&lt;S7&gt;</th><th class="num">&lt;S8&gt;</th><th class="num">&lt;S9&gt;</th></tr></thead>
            <tbody>
              <tr><td>${t("像素尺寸 (px)", "Size (px)")}</td><td class="num">15</td><td class="num">20</td><td class="num">24</td><td class="num">29</td><td class="num">33</td><td class="num">37</td><td class="num">46</td><td class="num">53</td><td class="num">60</td><td class="num">67</td></tr>
            </tbody>
          </table>`)}

          <h3>${t("4.2 着重号 &lt;B&gt;...&lt;/B&gt; 与注音 &lt;R&gt;正文&lt;/R注音&gt;", "4.2 Emphasis Dots &lt;B&gt;...&lt;/B&gt; &amp; Ruby &lt;R&gt;Base&lt;/RText&gt;")}</h3>
          <ul>
            <li>${t("<strong><code>&lt;B&gt;正文&lt;/B&gt;</code>（着重号 / 傍点）</strong>：在区间内每个字符正上方居中渲染强调圆点，<strong>不是粗体</strong>；必须成对写 <code>&lt;/B&gt;</code> 关闭。", "<strong><code>&lt;B&gt;text&lt;/B&gt;</code> (Emphasis dots)</strong>: renders bouten dots centered above each character (not bold weight). Must close with <code>&lt;/B&gt;</code>.")}</li>
            <li>${t("<strong><code>&lt;R&gt;正文&lt;/R注音&gt;</code>（振假名 / 注音）</strong>：注意注音文本写在 <strong><code>&lt;/R</code> 与 <code>&gt;</code> 之间</strong>（例如 <code>&lt;R&gt;游击士&lt;/RBracer&gt;</code>、<code>&lt;R&gt;结晶回路&lt;/RQuartz&gt;</code>），渲染器会自动用小字号居中排在正文上方并留出行距。", "<strong><code>&lt;R&gt;base&lt;/Rruby&gt;</code> (Ruby annotation)</strong>: place the ruby text <strong>between <code>&lt;/R</code> and <code>&gt;</code></strong> (e.g. <code>&lt;R&gt;游击士&lt;/RBracer&gt;</code>). Line spacing adjusts automatically.")}</li>
          </ul>

          <h3>${t("4.3 逐字速度 &lt;W倍率&gt; 与停顿 &lt;w毫秒&gt;", "4.3 Stream Speed &lt;WRate&gt; &amp; Pause &lt;wMs&gt;")}</h3>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("标签", "Tag")}</th><th>${t("参数含义与范围", "Parameter & Range")}</th><th>${t("示例与说明", "Examples & Notes")}</th></tr></thead>
            <tbody>
              <tr><td class="mono nowrap"><code>&lt;W数字&gt;</code></td><td>${t("<strong>千分比速度倍率</strong>（基准约 <code>28 字/秒</code>）：<code>1000</code> = 1.0x 原速，数值<strong>越小越慢、越大越快</strong>。", "<strong>Speed multiplier in thousandths</strong> (base ~<code>28 chars/s</code>): <code>1000</code> = 1.0x; smaller is slower, larger is faster.")}</td><td>${t("<code>&lt;W500&gt;</code> 半速慢念；<code>&lt;W2000&gt;</code> 双倍急促语速；<code>&lt;W1000&gt;</code> 恢复原速（跟随系统消息速度设定）。", "<code>&lt;W500&gt;</code> half speed; <code>&lt;W2000&gt;</code> double speed; <code>&lt;W1000&gt;</code> resets to normal system speed.")}</td></tr>
              <tr><td class="mono nowrap"><code>&lt;w数字&gt;</code></td><td>${t("<strong>停顿毫秒数</strong>（<code>n / 1000</code> 秒）；单条消息最多支持 <strong>8 处</strong>停顿。", "<strong>Pause in milliseconds</strong> (<code>n / 1000</code> s); up to <strong>8 pauses</strong> per message.")}</td><td>${t("<code>&lt;w300&gt;</code> 停顿 0.3 秒，<code>&lt;w800&gt;</code> 停顿 0.8 秒；玩家按确认键快进时会立即跳过剩余停顿。", "<code>&lt;w300&gt;</code> pauses 0.3s; pressing confirm skips pending waits immediately.")}</td></tr>
            </tbody>
          </table>`)}

          <h3 data-anchor="inline-icons">${t("4.4 行内图标：&lt;I编号&gt;", "4.4 Inline Icons: &lt;IId&gt;")}</h3>
          <p>${t(
            "<code>&lt;I编号&gt;</code> 在文字行内嵌入一个与字高等高的图标（部分宽按键会自动加宽）；手柄与键鼠按键图标会根据玩家当前输入设备及系统键位设置自动切换外观。以下为部分常用原图示例（点击即可复制标签）：",
            "<code>&lt;IId&gt;</code> embeds an inline glyph-sized icon (wide keys expand automatically); controller and keyboard prompt icons adapt dynamically to the player's active input device and key bindings. Representative in-game sprites (click to copy):"
          )}</p>
          <div class="icon-preview-strip">
            ${iconPreviewPill("ui", 1, 1, t("回复药", "Potion"), false)}
            ${iconPreviewPill("ui", 44, 44, t("火属性", "Fire"), false)}
            ${iconPreviewPill("ui", 114, 114, t("火耀晶片", "Fire Sepith"), false)}
            ${iconPreviewPill("ui", 275, 275, t("S 级", "Rank S"), false)}
            ${iconPreviewPill("ui", 315, 315, t("毒", "Poison"), false)}
            ${iconPreviewPill("ui", 357, 357, "STR↑", false)}
            ${iconPreviewPill("ui", 405, 405, "SHOP", false)}
            ${iconPreviewPill("ui", 408, 408, t("宝箱", "Chest"), false)}
            ${iconPreviewPill("ui", 426, 426, t("主线 !", "Main !"), false)}
            ${iconPreviewPill("ui", 433, 433, t("艾丝蒂尔", "Estelle"), false)}
            ${iconPreviewPill("btn", 189 + 1, 1001, t("手柄下键", "Pad Bottom"), false)}
            ${iconPreviewPill("btn", 189 + 4, 1004, t("左肩键", "Shoulder L"), true)}
            ${iconPreviewPill("btn", 1232 - 785, 1232, "Esc", false)}
            ${iconPreviewPill("btn", 1331 - 785, 1331, t("鼠标左键", "Mouse L"), false)}
          </div>
          <div class="icon-cta">
            <span class="icon-cta-text">${t(
              "需要查找全部 <strong>385 枚游戏原图图标</strong>（含道具、七曜属性、异常状态、地图标记、5 种手柄外观实时切换与全部键鼠图标）以及 <strong>90 个动态动作编号</strong>？",
              "Browse all <strong>385 extracted game icon sprites</strong> (items, elements, status ailments, map markers, live 5-controller style switcher, full keyboard/mouse keys) and <strong>90 dynamic action IDs</strong>:"
            )}</span>
            <a class="icon-cta-link" href="#/enums/icons">${t("打开完整图标对照图鉴 →", "Open Full Icon Gallery →")}</a>
          </div>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("编号区间", "ID Range")}</th><th>${t("图标类别与行为", "Icon Category & Behavior")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>1</code> – <code>440</code></td><td>${t("通用 UI 图标：道具装备、武器、七曜属性与耀晶片、威力等级、作用范围、异常状态、能力升降与地图/任务标记（如 <code>&lt;I44&gt;</code> 火属性、<code>&lt;I426&gt;</code> 主线感叹号；<code>sora.mes_code.ITEM</code> / <code>SKILL</code> 会自动拼出对应图标）。", "General UI icons: items, weapons, elements, sepith, ranks, AoE shapes, status ailments, stat buffs, and map/quest markers (e.g. <code>&lt;I44&gt;</code> Fire, <code>&lt;I426&gt;</code> Main Quest !).")}</td></tr>
              <tr><td class="mono"><code>900</code> – <code>919</code></td><td>${t("地图探索动作提示图标（自动随手柄/键鼠与自定义改键切换）。", "Field action prompt icons (auto-switches between gamepad and keyboard bindings).")}</td></tr>
              <tr><td class="mono"><code>1000</code> – <code>1054</code></td><td>${t("手柄按键图标（自动适配 Xbox / PS5 / PS4 / Switch / Steam Deck 5 种图样；键鼠模式下自动重映射为对应的键盘按键图标）。", "Gamepad button icons (auto-styled across Xbox / PS5 / PS4 / Switch / Steam Deck; remaps to bound keyboard keys on KB/M).")}</td></tr>
              <tr><td class="mono"><code>1100</code> – <code>1359</code></td><td>${t("固定键盘按键与鼠标图标（F1–F12、字母数字、修饰/方向键、小键盘、鼠标键与滚轮）。", "Direct keyboard key and mouse icons (F1–F12, alphanumeric, modifiers, numpad, mouse buttons & wheel).")}</td></tr>
              <tr><td class="mono"><code>1500</code> – <code>1605</code></td><td>${t("按游戏功能动作映射的动态按键提示（如教学文本中的 <code>&lt;I1531&gt;</code> 战斗魔法键、<code>&lt;I1516&gt;</code> 确认键，随设备与改键自动同步）。", "Action-bound dynamic button prompts (e.g. <code>&lt;I1531&gt;</code> Battle Arts, <code>&lt;I1516&gt;</code> Decide in tutorials).")}</td></tr>
            </tbody>
          </table>`)}

          <h3>${t("4.5 3D 头像窗（&lt;K&gt;/&lt;k&gt;）、气泡方位（&lt;P0&gt;–&lt;P8&gt;）与无尾气泡（&lt;T&gt;）", "4.5 3D Portrait (&lt;K&gt;/&lt;k&gt;), Bubble Placement (&lt;P0&gt;–&lt;P8&gt;) &amp; Tailless (&lt;T&gt;)")}</h3>
          <ul>
            <li>${t("<strong><code>&lt;K&gt;</code> / <code>&lt;KL&gt;</code> / <code>&lt;KR&gt;</code> / <code>&lt;k&gt;</code></strong>：在主对话框（<code>talk</code>）或头顶气泡（<code>message</code>）中打开说话者的实时 3D 半身头像窗（同时是触发 <code>&lt;E&gt;</code> 行内情绪气泡的前置条件）。<code>&lt;K&gt;</code>/<code>&lt;KL&gt;</code> 放左侧，<code>&lt;KR&gt;</code> 放右侧，小写 <code>&lt;k&gt;</code> 按角色朝向与相机方位自动决定左右；后面也可直接接数字（如 <code>&lt;K1&gt;</code> 等价于 <code>&lt;K&gt;&lt;P1&gt;</code>）。", "<strong><code>&lt;K&gt;</code> / <code>&lt;KL&gt;</code> / <code>&lt;KR&gt;</code> / <code>&lt;k&gt;</code></strong>: opens the speaker's live 3D portrait window (also required for inline <code>&lt;E&gt;</code> emotions). <code>&lt;K&gt;</code>/<code>&lt;KL&gt;</code> = left, <code>&lt;KR&gt;</code> = right, lowercase <code>&lt;k&gt;</code> = auto-side; appending a digit (<code>&lt;K1&gt;</code>) also sets bubble placement.")}</li>
            <li>${t("<strong><code>&lt;T&gt;</code></strong>：隐藏头顶气泡指向角色的尖角尾巴，用于内心独白或旁白气泡。", "<strong><code>&lt;T&gt;</code></strong>: hides the speech bubble tail (inner thoughts or narration).")}</li>
            <li>${t("<strong><code>&lt;P0&gt;</code>–<code>&lt;P8&gt;</code>（或 <code>&lt;K0&gt;</code>–<code>&lt;K8&gt;</code>）</strong>：指定头顶气泡（<code>sora.mes.message</code>）相对角色头部的位置、尖角朝向与头像停靠侧：", "<strong><code>&lt;P0&gt;</code>–<code>&lt;P8&gt;</code> (or <code>&lt;K0&gt;</code>–<code>&lt;K8&gt;</code>)</strong>: exact bubble placement, tail corner, and portrait side for <code>sora.mes.message</code>:")}</li>
          </ul>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("取值", "Value")}</th><th>${t("气泡相对角色位置", "Bubble Position")}</th><th>${t("尖角尾巴位置", "Tail Corner")}</th><th>${t("开启 &lt;K&gt; 时头像侧", "Portrait Side (&lt;K&gt;)")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>&lt;P0&gt;</code></td><td>${t("自动避让（默认）", "Auto (default)")}</td><td>${t("按相机与角色朝向自动选", "Auto by camera & facing")}</td><td>${t("自动", "Auto")}</td></tr>
              <tr><td class="mono"><code>&lt;P1&gt;</code> / <code>&lt;P5&gt;</code></td><td>${t("<code>1</code> 正上方 / <code>5</code> 左上方", "<code>1</code> top-center / <code>5</code> top-left")}</td><td>${t("右下角尖角", "Bottom-right tail")}</td><td>${t("左侧", "Left")}</td></tr>
              <tr><td class="mono"><code>&lt;P2&gt;</code> / <code>&lt;P6&gt;</code></td><td>${t("<code>2</code> 正上方 / <code>6</code> 右上方", "<code>2</code> top-center / <code>6</code> top-right")}</td><td>${t("左下角尖角", "Bottom-left tail")}</td><td>${t("右侧", "Right")}</td></tr>
              <tr><td class="mono"><code>&lt;P3&gt;</code> / <code>&lt;P7&gt;</code></td><td>${t("<code>3</code> 正下方 / <code>7</code> 左下方", "<code>3</code> bottom-center / <code>7</code> bottom-left")}</td><td>${t("右上角尖角（开 &lt;K&gt; 时自动隐尾）", "Top-right tail (hidden with &lt;K&gt;)")}</td><td>${t("左侧", "Left")}</td></tr>
              <tr><td class="mono"><code>&lt;P4&gt;</code> / <code>&lt;P8&gt;</code></td><td>${t("<code>4</code> 正下方 / <code>8</code> 右下方", "<code>4</code> bottom-center / <code>8</code> bottom-right")}</td><td>${t("左上角尖角（开 &lt;K&gt; 时自动隐尾）", "Top-left tail (hidden with &lt;K&gt;)")}</td><td>${t("右侧", "Right")}</td></tr>
            </tbody>
          </table>`)}

          <h3>${t("4.6 行内情绪气泡：&lt;E0&gt;–&lt;E19&gt; 与静音版 &lt;Es0&gt;–&lt;Es19&gt;", "4.6 Inline Emotions: &lt;E0&gt;–&lt;E19&gt; &amp; Silent &lt;Es0&gt;–&lt;Es19&gt;")}</h3>
          <p>${t(
            "当对话窗口已开启 3D 头像模式（带有 <code>&lt;K&gt;</code> / <code>&lt;k&gt;</code>）且文字滚到 <code>&lt;E编号&gt;</code> 处时，会在头像/角色上方同步弹出对应的情绪气泡。编号换算公式为 <code>sora.chr_emotion = 22 + N</code>；使用 <code>&lt;EsN&gt;</code>（带小写 <code>s</code>）可静音触发不播气泡音效：",
            "When 3D portrait mode is active (via <code>&lt;K&gt;</code> / <code>&lt;k&gt;</code>), reaching <code>&lt;EN&gt;</code> pops the corresponding emotion balloon with <code>sora.chr_emotion = 22 + N</code>. Use <code>&lt;EsN&gt;</code> for silent playback without SE:"
          )}</p>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("标签", "Tag")}</th><th>${t("对应情绪（sora.chr_emotion）", "Emotion")}</th><th>${t("标签", "Tag")}</th><th>${t("对应情绪（sora.chr_emotion）", "Emotion")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>&lt;E0&gt;</code></td><td><code>PA</code> (22) — ${t("灵光/闪现", "Flash / Pa")}</td><td class="mono"><code>&lt;E10&gt;</code></td><td><code>LOVE</code> (32) — ${t("爱心", "Heart")}</td></tr>
              <tr><td class="mono"><code>&lt;E1&gt;</code></td><td><code>HIYAASE</code> (23) — ${t("冷汗", "Cold sweat")}</td><td class="mono"><code>&lt;E11&gt;</code></td><td><code>MOYA</code> (33) — ${t("郁闷黑云", "Gloomy cloud")}</td></tr>
              <tr><td class="mono"><code>&lt;E2&gt;</code></td><td><code>BIKHATE</code> (24) — ${t("惊疑「！？」", "Surprised '?' ('!?')")}</td><td class="mono"><code>&lt;E12&gt;</code></td><td><code>MUKA</code> (34) — ${t("青筋生气", "Anger vein")}</td></tr>
              <tr><td class="mono"><code>&lt;E3&gt;</code></td><td><code>HATENA</code> (25) — ${t("问号「？」", "Question '?'")}</td><td class="mono"><code>&lt;E13&gt;</code></td><td><code>RUN</code> (35) — ${t("慌忙/疾跑", "Flustered / run")}</td></tr>
              <tr><td class="mono"><code>&lt;E4&gt;</code></td><td><code>TEN</code> (26) — ${t("省略号「…」", "Ellipsis '...'")}</td><td class="mono"><code>&lt;E14&gt;</code></td><td><code>SHOCK</code> (36) — ${t("雷击震惊", "Shock bolt")}</td></tr>
              <tr><td class="mono"><code>&lt;E5&gt;</code></td><td><code>BIKKURI</code> (27) — ${t("单感叹号「！」", "Surprise '!'")}</td><td class="mono"><code>&lt;E15&gt;</code></td><td><code>WAI</code> (37) — ${t("欢呼音符", "Happy note")}</td></tr>
              <tr><td class="mono"><code>&lt;E6&gt;</code></td><td><code>AOZAME</code> (28) — ${t("脸色发青黑线", "Pale dread")}</td><td class="mono"><code>&lt;E16&gt;</code></td><td><code>TERE</code> (38) — ${t("害羞", "Blush / shy")}</td></tr>
              <tr><td class="mono"><code>&lt;E7&gt;</code></td><td><code>ASE</code> (29) — ${t("飞汗", "Sweat drops")}</td><td class="mono"><code>&lt;E17&gt;</code></td><td><code>HATE_UP</code> (39) — ${t("仇恨上升", "Aggro up")}</td></tr>
              <tr><td class="mono"><code>&lt;E8&gt;</code></td><td><code>WBIKKURI</code> (30) — ${t("双感叹号「！！」", "Double surprise '!!'")}</td><td class="mono"><code>&lt;E18&gt;</code></td><td><code>PIKO</code> (40) — ${t("灵光一闪灯泡", "Lightbulb idea")}</td></tr>
              <tr><td class="mono"><code>&lt;E9&gt;</code></td><td><code>KIRA</code> (31) — ${t("闪亮", "Sparkle")}</td><td class="mono"><code>&lt;E19&gt;</code></td><td><code>ZZZ</code> (41) — ${t("熟睡 Zzz", "Sleeping Zzz")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("5. 3D 面部表情标签详解（&lt;#...&gt; 与 &lt;#fXYZ&gt;）", "5. 3D Facial Expression Tags (&lt;#...&gt; &amp; &lt;#fXYZ&gt;)")}</h2>
          <p>${t(
            "一对 <code>&lt;...&gt;</code> 中可以连续拼接多个 <code>#通道</code> 指令，在文字滚到该位置时实时切换说话者的 3D 表情。每个通道有两种语法，帧号统一采用 <strong>36 进制单字符</strong>（<code>0</code>–<code>9</code> 表示第 0–9 帧，<code>A</code>–<code>Z</code> 表示第 10–35 帧）：",
            "Multiple <code>#channel</code> commands can be chained inside one <code>&lt;...&gt;</code> tag and apply when text reaches that position. Frame indices use a single <strong>base-36 character</strong> (<code>0</code>–<code>9</code> = 0–9, <code>A</code>–<code>Z</code> = 10–35) with two syntax modes:"
          )}</p>
          <ul>
            <li>${t("<strong>自动模式 <code>#通道_帧号</code></strong>（例如 <code>#E_0</code>、<code>#M_A</code>、<code>#B_0</code>）：对眼（<code>E/e</code>）、眼睑（<code>L/l</code>）、嘴（<code>M</code>）启用带自动眨眼/说话口型的表情预设；对眼球（<code>B</code>）启用自动视线追踪；对眉/腮红/缩放/高光直接应用对应帧。", "<strong>Auto mode <code>#Ch_F</code></strong> (e.g. <code>#E_0</code>, <code>#M_A</code>, <code>#B_0</code>): enables automatic blinking (<code>E/e</code>, <code>L/l</code>), automatic lip-sync (<code>M</code>), or automatic gaze tracking (<code>B</code>).")}</li>
            <li>${t("<strong>定格 / 自定义序列模式 <code>#通道[序列]</code></strong>（例如 <code>#E[2]</code>、<code>#E[FFE[autoEE]]</code>、<code>#E[#50s2]</code>）：按 <code>0.1</code> 秒/拍依次播放括号内的帧号与控制符；只写单个帧号（如 <code>#E[0]</code>、<code>#M[0]</code>）表示<strong>静态定格</strong>（不自动眨眼或动嘴）。", "<strong>Static / Sequence mode <code>#Ch[seq]</code></strong> (e.g. <code>#E[2]</code>, <code>#E[FFE[autoEE]]</code>): steps through frames and modifiers at <code>0.1s</code> per beat; a single frame like <code>#E[0]</code> freezes statically without auto-blinking.")}</li>
            <li>${t("<strong>3 字符快捷写法 <code>&lt;#fXYZ&gt;</code></strong>：依次等价于 <code>&lt;#E_X#M_Y#B_Z&gt;</code>（第 1 位眼型、第 2 位嘴型、第 3 位眼球，同时清除单独覆盖的眼睑/眉毛），例如 <code>&lt;#f000&gt;</code> 即恢复默认自然表情。", "<strong>3-char shorthand <code>&lt;#fXYZ&gt;</code></strong>: equivalent to <code>&lt;#E_X#M_Y#B_Z&gt;</code> (eye preset, mouth, eyeball) while clearing separate lid/brow overrides; e.g. <code>&lt;#f000&gt;</code> restores default neutral face.")}</li>
          </ul>

          <h3>${t("全部 13 个表情通道与取值", "All 13 Facial Channels & Values")}</h3>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("通道", "Channel")}</th><th>${t("部位", "Part")}</th><th>${t("取值范围与行为说明", "Valid Values & Behavior")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>E</code> / <code>e</code></td><td>${t("眼睛预设（左 / 右）", "Eye Preset (L / R)")}</td><td>${t("<code>0</code>–<code>9</code>、<code>A</code>–<code>Z</code>（查角色表情表的眼睛预设帧，具体帧号按角色表定义，<code>0</code> 为默认自然眼）。设 <code>E</code> 会自动联动双眼眼睑、眉毛与缩放并清空单独的 <code>L</code>/<code>G</code>；需要左右不对称时再补小写 <code>e</code>。", "Base-36 preset frame (<code>0</code> = neutral). Setting <code>E</code> drives both lids, brows, and eye scale; append lowercase <code>e</code> to override the right eye independently.")}</td></tr>
              <tr><td class="mono"><code>M</code></td><td>${t("嘴型", "Mouth")}</td><td>${t("<code>0</code>–<code>9</code>、<code>A</code>–<code>Z</code>（<code>0</code> 默认闭嘴/常规说话，其余字符对应微笑、张嘴、撇嘴等口型表编号）。<code>#M_0</code> 会随语音/打字自动动嘴，<code>#M[0]</code> 强制闭嘴不动。", "Base-36 mouth ID (<code>0</code> = neutral). <code>#M_0</code> enables automatic lip-sync; <code>#M[0]</code> holds the mouth fixed.")}</td></tr>
              <tr><td class="mono"><code>B</code></td><td>${t("眼球视线", "Eyeball Gaze")}</td><td>${t("<code>#B_0</code> 自动跟随视线追踪目标；方括号模式 <code>#B[0]</code> 定格正视，<code>#B[1]</code>–<code>#B[9]</code> 锁定固定偏移方向（左/右/上/下等）。", "<code>#B_0</code> tracks Look-IK gaze automatically; <code>#B[0]</code> locks straight ahead, <code>#B[1..9]</code> lock directional gaze.")}</td></tr>
              <tr><td class="mono"><code>L</code> / <code>l</code></td><td>${t("眼睑（左 / 右）", "Eyelid (L / R)")}</td><td>${t("与 <code>E</code> 互斥，用于精细控制眼睑开合帧（<code>0</code>–<code>9</code>、<code>A</code>–<code>Z</code>）。常配小写 <code>l</code> 做出单眼闭眼/眨眼（如 <code>#L[0]#l[2]</code>）。", "Mutually exclusive with <code>E</code>; fine eyelid frame control (use <code>#L[0]#l[2]</code> for winking).")}</td></tr>
              <tr><td class="mono"><code>G</code> / <code>g</code></td><td>${t("眉毛（左 / 右）", "Eyebrow (L / R)")}</td><td>${t("与 <code>E</code> 互斥，单独指定眉毛形态帧（<code>0</code>–<code>9</code>、<code>A</code>–<code>Z</code>），常与 <code>L</code>/<code>l</code> 组合拼出自定义表情。", "Mutually exclusive with <code>E</code>; sets eyebrow frame independently (pair with <code>L</code>/<code>l</code>).")}</td></tr>
              <tr><td class="mono"><code>S</code></td><td>${t("瞳孔 / 眼部缩放", "Eye / Pupil Scale")}</td><td>${t("整数帧号（查表缩放比例，<code>0</code> 为默认 1.0 倍；用于惊讶缩瞳、聚焦特写等）。", "Table-indexed eye scale preset (<code>0</code> = default 1.0x; e.g. shrinking pupils in shock).")}</td></tr>
              <tr><td class="mono"><code>H</code></td><td>${t("腮红 / 脸颊贴图", "Cheek / Blush")}</td><td>${t("取值 <strong><code>0</code>–<code>5</code></strong>：<code>0</code> 关闭，<code>1</code>–<code>5</code> 切换不同浓淡的腮红或阴影脸颊贴图。", "Range <strong><code>0</code>–<code>5</code></strong>: <code>0</code> = off, <code>1</code>–<code>5</code> select blush/gloom cheek textures.")}</td></tr>
              <tr><td class="mono"><code>P</code></td><td>${t("眼睛高光开关", "Eye Highlight")}</td><td>${t("取值 <strong><code>0</code> 或 <code>1</code></strong>：<code>0</code> 正常显示眼神高光，<code>1</code>（非零）将高光缩放为 0 呈现“失去高光/呆滞”效果。", "<strong><code>0</code> or <code>1</code></strong>: <code>0</code> = normal eye highlight, <code>1</code> = hide highlight (blank/hollow eyes).")}</td></tr>
              <tr><td class="mono"><code>T</code> / <code>t</code></td><td>${t("眼部附着物（左 / 右）", "Eye Attachment (L / R)")}</td><td>${t("帧号查表挂接/卸下眼部特效模型（如泪花、星星眼等特殊演出部件）。", "Attaches/detaches eye overlay props such as tears or sparkles.")}</td></tr>
            </tbody>
          </table>`)}

          <h3>${t("方括号序列内可用的控制符（#通道[...]）", "Sequence Modifiers Inside Brackets (#Ch[...])")}</h3>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("控制符", "Modifier")}</th><th>${t("含义与示例", "Meaning & Example")}</th></tr></thead>
            <tbody>
              <tr><td class="mono nowrap"><code>#&lt;n&gt;w</code></td><td>${t("停留等待 <code>n / 100</code> 秒（例：<code>#50w</code> = 停 0.5 秒，<code>#100w</code> = 停 1.0 秒）。", "Wait <code>n / 100</code> seconds (e.g. <code>#50w</code> = 0.5s).")}</td></tr>
              <tr><td class="mono nowrap"><code>#r</code></td><td>${t("随机等待 4–6 秒（用于模拟自然眨眼间隔）。", "Random 4–6s pause (natural blink interval).")}</td></tr>
              <tr><td class="mono nowrap"><code>#&lt;n&gt;s</code></td><td>${t("设置后续序列播放速度倍率为 <code>n / 100</code>（默认 <code>100</code>；例：<code>#50s</code> = 0.5 倍慢速过渡）。", "Playback speed multiplier <code>n / 100</code> (default <code>100</code>; e.g. <code>#50s</code> = half speed).")}</td></tr>
              <tr><td class="mono nowrap"><code>#&lt;n&gt;e</code></td><td>${t("设置部位混合过渡系数 <code>n / 100</code>。", "Part blend transition factor <code>n / 100</code>.")}</td></tr>
              <tr><td class="mono nowrap"><code>#&lt;n&gt;x</code></td><td>${t("将当前序列循环播放 <code>n</code> 次（<code>#0x</code> 表示无限循环）。", "Loop sequence <code>n</code> times (<code>#0x</code> = loop forever).")}</td></tr>
              <tr><td class="mono nowrap"><code>#&lt;n&gt;c</code> / <code>#&lt;0|1&gt;C</code></td><td>${t("设置帧过渡曲线模式（<code>0</code> 直接切换、<code>1</code> 最大值、<code>2</code> 默认线性插值），<code>#1C</code> 跨序列保留该模式。", "Interpolation mode (<code>0</code> snap, <code>1</code> max, <code>2</code> linear); <code>#1C</code> persists across sequences.")}</td></tr>
              <tr><td class="mono nowrap"><code>&lt;帧&gt;+&lt;0..9&gt;</code> / <code>&lt;帧&gt;,</code></td><td>${t("<code>+n</code> 将当前帧与上一帧按 <code>n × 10%</code> 权重混合（做出半睁眼等中间态）；<code>,</code> 维持不触发变化。", "<code>+n</code> blends <code>n × 10%</code> with the previous frame; <code>,</code> holds without re-triggering.")}</td></tr>
              <tr><td class="mono nowrap"><code>[autoE&lt;帧&gt;]</code> / <code>[autoL&lt;帧&gt;]</code> / <code>[autoM&lt;帧&gt;]</code></td><td>${t("嵌套写在过渡序列末尾，播完自定义帧后无缝切回对应编号的自动眨眼/自动口型（例：<code>#E[FFE[autoEE]]</code> 先播 F→F→E，再保持 E 号眼自动眨眼）。", "Nested at the end of a sequence to hand off smoothly to auto-blink or auto-lip-sync (e.g. <code>#E[FFE[autoEE]]</code>).")}</td></tr>
            </tbody>
          </table>`)}

          ${codeBlock(`-- ${t("常见实战写法拆解：", "Common real-world patterns:")}
-- 1. <#E_0#M_0#B_0>             -> ${t("默认 0 号眼（自动眨眼）+ 0 号嘴（自动口型）+ 自动眼球视线", "Neutral eye (auto-blink) + neutral mouth (lip-sync) + auto gaze")}
-- 2. <#f000>                    -> ${t("等价于 <#E_0#M_0#B_0> 的 3 字符简写", "3-char shorthand identical to <#E_0#M_0#B_0>")}
-- 3. <#E[2]#M_A#B_0#H[1]>       -> ${t("定格 2 号眼（不眨眼）+ A 号自动口型 + 1 号腮红", "Frozen eye frame 2 + mouth A lip-sync + blush #1")}
-- 4. <#L[0]#l[2]#G[1]#M_0>      -> ${t("左眼睑 0 + 右眼睑 2（眨单眼）+ 1 号眉 + 0 号自动口型", "Wink: left lid 0, right lid 2, brow 1, mouth 0")}
-- 5. <#E_0#M[0]#B[0]#P[1]>      -> ${t("闭嘴定格正视 + 消去眼睛高光（呆滞/震惊）", "Mouth closed, fixed gaze, eye highlights turned off")}
-- 6. <#E[#20s4[autoE4]]#M_0>    -> ${t("以 0.2 倍速缓慢过渡到 4 号眼，完成后转入 4 号眼自动眨眼", "Slowly blend (0.2x) into eye 4, then switch to auto-blink 4")}`, "Lua")}

          <h2>${t("6. 实战示例：颜色高亮 + 3D 头像/表情 + 节奏停顿 + 自定义窗口", "6. Full Example: Color Highlight, 3D Portrait/Emotions, Pacing & Layout")}</h2>
          ${codeBlock(`sora.task.event(sora.event_mode.TALK_CAMERA, function()
    -- ${t("定制对话框坐标与最小宽高（用完务必 reset_coordinate）", "Override talk box position/min-size (always reset afterward)")}
    sora.mes.coordinate(0, -180, 960, 180, 0.2, sora.curve.EASE_OUT)

    -- ${t("左侧 3D 头像 + 表情 + 行内感叹号(<E5>) + 停顿(<w250>) + 动态道具插值", "Left 3D portrait + facial tag + inline '!' (<E5>) + pause (<w250>) + item")}
    local balm = sora.id.item["回复药"] or 100
    sora.mes.talk(
        sora.chara.JOSHUA,
        sora.mes_code.VOICE, 10240,
        "<K><#E_2#M_1><E5>${t("收下这 ", "Take these ")}<C2>",
        sora.mes_code.NUMBER, 3,
        "</C>${t(" 个「", "x [")}",
        sora.mes_code.ITEM, balm,
        "${t("」吧。<w250>", "] with you.<w250>")}",
        sora.mes_code.NEWLINE,
        "${t("<B>切记</B>路上有备无患。", "Stay <B>prepared</B> on the road.")}"
    )
    sora.mes.wait_prompt()
    sora.mes.close_wait()

    -- ${t("系统提示：瞬时显示 + <C2> 玫红高亮 BP 数值 + <C0> 恢复默认色", "System toast: instant display + <C2> magenta highlight + <C0> reset")}
    local amount = 2
    sora.mes.talk(
        sora.chara.NONE,
        sora.mes_code.INSTANT,
        sora.mes_code.CENTERED,
        sora.mes_code.NO_LOG,
        "${t("BP 上升了 <C2>", "BP increased by <C2>")}",
        sora.mes_code.NUMBER, amount,
        "${t("<C0>。", "<C0>.")}"
    )
    sora.mes.wait_prompt()
    sora.mes.close_wait()

    sora.mes.reset_coordinate()
end)`, "Lua")}

          ${callout("info", t("主动关闭与强制打断", "Closing & Aborting Messages"), t(
            "使用 <a href=\"" + cmdHref("mes", "message_close") + "\"><code>sora.mes.message_close(chara_id, mode)</code></a> 可从外部或并行任务关闭对话框：传 <code>sora.chara.NONE</code> 表示作用于全部窗口，<code>mode</code> 为 <a href=\"" + enumHref("mes_close_mode") + "\"><code>FINISH</code></a>（正常淡出关闭）或 <code>ABORT</code>（立即中断）。",
            "Use <a href=\"" + cmdHref("mes", "message_close") + "\"><code>sora.mes.message_close(chara_id, mode)</code></a> to close windows externally: pass <code>sora.chara.NONE</code> for all speakers, with <a href=\"" + enumHref("mes_close_mode") + "\"><code>FINISH</code></a> (fade out) or <code>ABORT</code> (immediate)."
          ))}
        `,
        mount: (articleEl) => {
          articleEl.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-copy]");
            if (!btn) return;
            const text = btn.getAttribute("data-copy");
            if (!text) return;
            navigator.clipboard?.writeText(text).catch(() => {});
            btn.classList.add("copied");
            setTimeout(() => btn.classList.remove("copied"), 900);
            let toast = document.getElementById("icon-copy-toast");
            if (!toast) {
              toast = document.createElement("div");
              toast.id = "icon-copy-toast";
              toast.className = "icon-toast";
              document.body.appendChild(toast);
            }
            toast.textContent = isEn ? `Copied ${text}` : `已复制 ${text}`;
            toast.hidden = false;
            clearTimeout(toast._timer);
            toast._timer = setTimeout(() => { toast.hidden = true; }, 1500);
          });
        },
      },
      {
        id: "menus-choices",
        title: t("选项菜单", "Choice Menus"),
        summary: t("4 个独立菜单槽位、4 种样式、menu_mode 位掩码、禁用/置灰条目与非阻塞刷新", "4 menu slots, 4 styles, menu_mode flags, disabled/grayed items, and non-blocking updates"),
        keywords: "menu create additem open wait close is_canceled disable_item grayout_item set_cursor_pos get_cursor_pos enable_update menu_kind menu_mode",
        render: () => `
          <h1>${t("选项菜单", "Choice Menus")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("menu")}"><code>sora.menu.*</code></a>（11 条命令）提供 <strong>4 个独立菜单槽位（<code>slot = 0..3</code>，对应 C++ <code>ui::Manager::MenuCount = 4</code>）</strong>，支持列表与按钮两种交互形态、BP 奖励高亮按钮、条目置灰/禁用、初始光标定位与嵌套菜单。`,
            `<a href="${cmdHref("menu")}"><code>sora.menu.*</code></a> (11 commands) provides <strong>4 independent menu slots (<code>slot = 0..3</code>, C++ <code>ui::Manager::MenuCount = 4</code>)</strong> supporting list windows, standard/BP buttons, grayed/disabled entries, cursor control, and nested menus.`
          )}</p>

          <h2>${t("1. 外观种类（sora.menu_kind）", "1. Menu Appearance (sora.menu_kind)")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("枚举常量", "Constant")}</th><th class="num">${t("值", "Val")}</th><th>${t("外观与适用场景", "Visual Style & Use Case")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>sora.menu_kind.WINDOW_LIGHT</code></td><td class="num">0</td><td>${t("浅色米白底列表窗口配深灰文字（常规商店/设施/传点功能列表）。", "Light parchment list window with dark text (facilities, travel lists).")}</td></tr>
              <tr><td class="mono"><code>sora.menu_kind.WINDOW_DARK</code></td><td class="num">1</td><td>${t("深色黑底半透明列表窗口配白色文字（暗色过场/特殊演出列表）。", "Dark translucent list window with white text (dark cutscenes, overlays).")}</td></tr>
              <tr><td class="mono"><code>sora.menu_kind.BUTTON</code></td><td class="num">2</td><td>${t("常规棕色选项按钮，选中金橙高亮（普通剧情分支二选一/多选一）。", "Standard brown choice buttons with gold highlight (normal story choices).")}</td></tr>
              <tr><td class="mono"><code>sora.menu_kind.BUTTON_BP</code></td><td class="num">3</td><td>${t("BP 加分专用红色选项按钮，左侧带 BP 徽章（影响游击士 BP 评价的关键推理题）。", "Red BP-bonus choice buttons with left BP emblem (Bracer BP reasoning choices).")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 打开标志（sora.menu_mode）与条目状态控制", "2. Open Flags (sora.menu_mode) & Item States")}</h2>
          <p>${t(
            "<a href=\"" + cmdHref("menu", "open") + "\"><code>sora.menu.open(slot, x, y, mode?, script?)</code></a> 的 <code>mode</code> 支持按位或组合（默认 <code>CANCELABLE = 1</code>，引擎在 C++ 中会自动附加 <code>HIDEABLE</code>）：",
            "The <code>mode</code> bitmask in <a href=\"" + cmdHref("menu", "open") + "\"><code>sora.menu.open(slot, x, y, mode?, script?)</code></a> defaults to <code>CANCELABLE = 1</code> (C++ automatically ORs in <code>HIDEABLE</code>):"
          )}</p>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("标志 / 命令", "Flag / Command")}</th><th>${t("作用说明", "Effect")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>sora.menu_mode.CANCELABLE</code> (1)</td><td>${t("允许玩家按取消键关闭菜单（不设此位则强制玩家必须选一项，此时传 <code>0</code>）。", "Allows closing via cancel button; pass <code>0</code> to force a mandatory choice.")}</td></tr>
              <tr><td class="mono"><code>SILENT_DECIDE</code> (2) / <code>NO_FADE</code> (128)</td><td>${t("关闭确认音效 / 取消开关淡入淡出动画（适合高频切换的二级菜单）。", "Mutes confirm SE / skips open-close fade animation for snappy sub-menus.")}</td></tr>
              <tr><td class="mono"><code>CLAMP_ENDS</code> (4) / <code>NO_PAGE</code> (32)</td><td>${t("光标到达首尾不循环回绕 / 禁止翻页键跳跃。", "Clamps cursor at top/bottom without wrapping / disables page-jump keys.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("menu", "grayout_item")}"><code>grayout_item(slot, value)</code></a> vs <a href="${cmdHref("menu", "disable_item")}"><code>disable_item(slot, value)</code></a></td><td>${t("<code>grayout_item</code> 把条目变灰显示（常提示未解锁或条件不足）；<code>disable_item</code> 禁止选中该返回值条目。<strong>注意第二个参数是 <code>additem</code> 时传入的 <code>value</code>，不是行号。</strong>", "<code>grayout_item</code> visually dims an entry; <code>disable_item</code> prevents selecting it. <strong>Both take the item's <code>value</code> from <code>additem</code>, not its 0-based row index.</strong>")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("menu", "set_cursor_pos")}"><code>set_cursor_pos</code></a> / <a href="${cmdHref("menu", "get_cursor_pos")}"><code>get_cursor_pos</code></a></td><td>${t("在 <code>open</code> 前预设默认光标行号（C++ 在 <code>open</code> 消耗后会自动归零），或在打开后读取当前选中行索引。", "Pre-selects initial cursor row before <code>open</code> (auto-reset to 0 once consumed) or queries current row.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("3. 完整示例：带置灰条件与不可取消分支的菜单", "3. Full Example: Conditional Grayout & Mandatory BP Choice")}</h2>
          ${codeBlock(`local function AskFacilityMenu()
    local slot = 0
    local has_pass = sora.item.count_get(sora.id.item["通行证"] or 500) > 0

    -- ${t("创建浅色列表窗口：最多显示 6 行，字号 32", "Create light window: up to 6 visible rows, font size 32")}
    sora.menu.create(slot, sora.menu_kind.WINDOW_LIGHT, 6, 32)
    sora.menu.additem(slot, "${t("查看委托公告", "Check Guild Board")}", 10)
    sora.menu.additem(slot, "${t("进入 VIP 区域", "Enter VIP Area")}", 20)
    sora.menu.additem(slot, "${t("离开", "Leave")}", 99)

    if not has_pass then
        sora.menu.grayout_item(slot, 20)
        sora.menu.disable_item(slot, 20)
    end

    sora.menu.set_cursor_pos(slot, 0)
    sora.menu.open(slot, 120, 220, sora.menu_mode.CANCELABLE | sora.menu_mode.CLAMP_ENDS)

    local choice = sora.menu.wait(slot)
    local canceled = sora.menu.is_canceled(slot)
    sora.menu.close(slot)

    if canceled or choice == 99 then
        return
    end
    if choice == 10 then
        -- ${t("打开二级菜单或进入 BP 强制选择题（mode = 0 禁止取消）", "Launch mandatory BP choice (mode = 0 disables cancel)")}
        sora.menu.create(1, sora.menu_kind.BUTTON_BP)
        sora.menu.additem(1, "${t("指出犯人的时间差漏洞", "Point out the timeline gap")}", 1)
        sora.menu.additem(1, "${t("先继续收集情报", "Gather more evidence first")}", 2)
        sora.menu.open(1, 0, 0, 0)
        local ans = sora.menu.wait(1)
        sora.menu.close(1)
        if ans == 1 then
            sora.quest.set_add_bp(10, 2)
        end
    end
end`, "Lua")}

          ${callout("warn", t("槽位释放与 is_canceled 返回类型", "Slot Cleanup & is_canceled Return Type"), t(
            "<ul><li>每次 <code>sora.menu.create</code> / <code>open</code> 后都必须配对调用 <code>sora.menu.close(slot)</code> 释放该槽位；在异常可能抛出的场景中建议用 <code>sora.task.on_end</code> 兜底关闭。</li><li><code>sora.menu.is_canceled(slot)</code> 返回 <code>boolean</code>，在 Lua 中可直接写 <code>if sora.menu.is_canceled(slot) then</code>。</li></ul>",
            "<ul><li>Always pair <code>create</code> / <code>open</code> with <code>sora.menu.close(slot)</code> (or guard with <code>sora.task.on_end</code>).</li><li><code>sora.menu.is_canceled(slot)</code> returns a Lua <code>boolean</code>.</li></ul>"
          ))}
        `,
      },
    ],
  };
});
