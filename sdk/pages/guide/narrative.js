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
            "字符串正文支持 FDK 富文本颜色标签：<code>&lt;Cn&gt;</code> 会将预设颜色压入颜色栈（栈容量 <strong>8 层</strong>，支持 <code>&lt;/C&gt;</code> 弹栈恢复上一颜色，或像原版脚本一样写 <code>&lt;C0&gt;</code> 切回默认色；多次变色推荐配对 <code>&lt;/C&gt;</code> 防满栈）。本作在 C++ <code>SetupUi</code> 中初始化了以下 10 组预设色：",
            "Strings support FDK rich-text color tags: <code>&lt;Cn&gt;</code> pushes a preset color onto an <strong>8-slot color stack</strong>. Pop back to the previous color with <code>&lt;/C&gt;</code> (recommended when changing colors multiple times), or switch back to default text color with <code>&lt;C0&gt;</code>:"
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

          <h2>${t("4. 完整内联富文本与演出标签速查", "4. All Inline Rich-Text & Staging Tags")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("标签语法", "Tag Syntax")}</th><th>${t("解析层", "Parser")}</th><th>${t("精确行为说明", "Exact Engine Behavior")}</th></tr></thead>
            <tbody>
              <tr><td class="mono nowrap"><code>&lt;S0&gt;</code>..<code>&lt;S9&gt;</code> / <code>&lt;s像素&gt;</code></td><td>FDK</td><td>${t("切换字号：<code>S0..S9</code> 对应 10 档预设（<code>15, 20, 24, 29, 33, 37, 46, 53, 60, 67</code> px，标准基准 <code>27</code> px）；<code>&lt;s36&gt;</code> 直接指定像素字号。", "Font size: <code>S0..S9</code> pick presets (<code>15, 20, 24, 29, 33, 37, 46, 53, 60, 67</code> px; base <code>27</code> px); <code>&lt;s36&gt;</code> sets exact pixel size.")}</td></tr>
              <tr><td class="mono nowrap"><code>&lt;B&gt;正文&lt;/B&gt;</code></td><td>FDK</td><td>${t("<strong>着重号（傍点）</strong>：在区间内每个字上方居中渲染强调符号（<code>XT_EMPHASIS</code>），<strong>不是加粗字体</strong>。", "<strong>Emphasis dots (bouten)</strong>: renders the emphasis mark above each character (not bold weight).")}</td></tr>
              <tr><td class="mono nowrap"><code>&lt;R&gt;正文&lt;/R注音&gt;</code></td><td>FDK</td><td>${t("振假名/注音（Ruby）：注音文字写在 <code>&lt;/R</code> 与 <code>&gt;</code> 之间，居中排布在正文上方（例：<code>&lt;R&gt;游击士&lt;/RBracer&gt;</code>）。", "Ruby annotation: place the ruby text between <code>&lt;/R</code> and <code>&gt;</code> (e.g. <code>&lt;R&gt;游击士&lt;/RBracer&gt;</code>).")}</td></tr>
              <tr><td class="mono nowrap"><code>&lt;W毫秒&gt;</code> / <code>&lt;w毫秒&gt;</code></td><td>FDK</td><td>${t("<code>&lt;W&gt;</code> 修改后续逐字打出的单字间隔毫秒数（如 <code>&lt;W80&gt;</code> 变慢）；<code>&lt;w&gt;</code> 在当前字符处停顿指定毫秒（单句上限 8 处，如 <code>&lt;w300&gt;</code>）。", "<code>&lt;Wms&gt;</code> sets per-character stream delay in ms; <code>&lt;wms&gt;</code> pauses at the current character (up to 8 per message).")}</td></tr>
              <tr><td class="mono nowrap"><code>&lt;I编号&gt;</code></td><td>FDK + Sora</td><td>${t("行内插入图标（道具/状态/属性/随手柄或键鼠自动切换的按键图标，由 <code>IconDataFinder</code> 查表）。", "Inline UI/item/status/dynamic controller-or-keyboard button icon resolved via <code>IconDataFinder</code>.")}</td></tr>
              <tr><td class="mono nowrap"><code>&lt;K&gt;</code> / <code>&lt;KL&gt;</code> / <code>&lt;KR&gt;</code> / <code>&lt;k&gt;</code></td><td>Sora</td><td>${t("打开说话者的<strong>离屏 3D 半身头像窗</strong>：<code>&lt;K&gt;</code>/<code>&lt;KL&gt;</code> 放左侧，<code>&lt;KR&gt;</code> 放右侧，小写 <code>&lt;k&gt;</code> 按角色朝向与相机方位自动决定左右；在头顶气泡中开启头像模式。", "Opens the speaker's <strong>offscreen 3D portrait window</strong>: <code>&lt;K&gt;</code>/<code>&lt;KL&gt;</code> left, <code>&lt;KR&gt;</code> right, lowercase <code>&lt;k&gt;</code> auto-sides by actor facing vs camera.")}</td></tr>
              <tr><td class="mono nowrap"><code>&lt;P0&gt;</code>..<code>&lt;P8&gt;</code> / <code>&lt;K0&gt;</code>..<code>&lt;K8&gt;</code></td><td>Sora</td><td>${t("控制头顶对话气泡（<code>Popup</code>）相对角色头部的 9 方位布局与尖角朝向（<code>0</code> 为自动避让选择，<code>1..8</code> 为固定方位）。", "Overrides overhead bubble placement & tail direction around the speaker (<code>0</code>=auto, <code>1..8</code>=fixed directions).")}</td></tr>
              <tr><td class="mono nowrap"><code>&lt;T&gt;</code></td><td>Sora</td><td>${t("隐藏头顶对话气泡的尖角尾巴（<code>FlagNoTail</code>），常用于内心独白或无指向旁白气泡。", "Hides the speech bubble tail (<code>FlagNoTail</code>) for inner thoughts or narrator bubbles.")}</td></tr>
              <tr><td class="mono nowrap"><code>&lt;E编号&gt;</code> / <code>&lt;Es编号&gt;</code></td><td>Sora</td><td>${t("文字滚到该处时在 3D 头像/角色上同步弹出情绪气泡，编号 = <code>sora.chr_emotion - 22</code>（例：<code>&lt;E1&gt;</code>=冷汗 23、<code>&lt;E3&gt;</code>=问号 25、<code>&lt;E5&gt;</code>=感叹号 27）；<code>&lt;EsN&gt;</code> 为静音版。", "Triggers an overhead/portrait emotion balloon inline at <code>sora.chr_emotion = 22 + N</code> (e.g. <code>&lt;E3&gt;</code>=<code>HATENA</code>, <code>&lt;E5&gt;</code>=<code>BIKKURI</code>); <code>&lt;EsN&gt;</code> is silent.")}</td></tr>
              <tr><td class="mono nowrap"><code>&lt;#E_0#M_0#B_0&gt;</code> / <code>&lt;#fXXX&gt;</code></td><td>Sora</td><td>${t("实时驱动 3D 角色面部表情与视线：通道含 <code>E/e</code>（眼）、<code>M</code>（嘴）、<code>B</code>（眼球）、<code>L/l</code>（眼睑）、<code>G/g</code>（眉）、<code>S</code>（瞳孔）、<code>H</code>（腮红），支持短写法 <code>#E_0</code> 与中括号参数写法 <code>#E[0]</code>、<code>#E[#1s2]</code>；<code>#fXXX</code> 为 3 字符快捷眼型。", "Drives real-time 3D facial channels (<code>E/e</code> eyes, <code>M</code> mouth, <code>B</code> gaze, <code>L/l</code> eyelids, <code>G/g</code> brows, <code>S</code> pupils, <code>H</code> blush) in short (<code>#E_0</code>) or bracketed (<code>#E[#1s2]</code>) syntax; <code>#fXXX</code> is a 3-char eye shortcut.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("5. 实战示例：颜色高亮 + 3D 头像/表情 + 节奏停顿 + 自定义窗口", "5. Full Example: Color Highlight, 3D Portrait/Emotions, Pacing & Layout")}</h2>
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
