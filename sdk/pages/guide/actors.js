"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, callout, tableWrap, cmdHref, enumHref } = SdkDocs;

  return {
    title: t("角色、镜头与特效", "Actors, Camera & VFX"),
    pages: [
      {
        id: "chara-move",
        title: t("角色定位与移动", "Actor Placement & Movement"),
        summary: t("坐标瞬移、步态/移动标志、转身插值、骨骼坐标读取与多角色并行调度", "Teleporting, gait/move flags, turning curves, joint queries, and parallel choreography"),
        keywords: "chr set_pos move_to wait_move turn_to turn_to_chr turn_to_camera wait_turn wait_turn_ratio get_joint_pos chr_gait chr_move_flag chr_turn_flag",
        render: () => `
          <h1>${t("角色定位与移动", "Actor Placement & Movement")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("chr")}"><code>sora.chr.*</code></a> 提供了完整的 3D 角色空间调度接口：世界坐标采用右手系（Y 轴朝上、单位米），水平朝向 <code>yaw</code> 以角度（度）表示。除瞬移外，绝大多数移动与转向命令均为<strong>非阻塞异步启动</strong>，需要阻塞等待时必须配对 <code>wait_move</code> / <code>wait_turn</code>。`,
            `<a href="${cmdHref("chr")}"><code>sora.chr.*</code></a> controls 3D actor placement, walking/running, and turning. World space uses meters (Y-up) and yaw in degrees. Most movement and turn commands are <strong>non-blocking</strong> and require paired <code>wait_move</code> / <code>wait_turn</code> calls when sequential timing is needed.`
          )}</p>

          <h2>${t("1. 核心移动与转向命令", "1. Core Placement, Move & Turn Commands")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>API</th><th>${t("阻塞", "Blocking")}</th><th>${t("参数与行为说明", "Parameters & Behavior")}</th></tr></thead>
            <tbody>
              <tr><td class="mono nowrap"><a href="${cmdHref("chr", "set_pos")}"><code>set_pos(id, x, y, z, yaw)</code></a></td><td>${t("即时", "Instant")}</td><td>${t("将角色立即传送到 <code>(x, y, z)</code> 并设定绝对偏航角 <code>yaw</code>（度）。", "Teleports actor immediately to <code>(x, y, z)</code> facing <code>yaw</code> degrees.")}</td></tr>
              <tr><td class="mono nowrap"><a href="${cmdHref("chr", "move_to")}"><code>move_to(id, x, y, z, speed, gait?, flags?)</code></a></td><td>${t("非阻塞", "Async")}</td><td>${t("以速度 <code>speed</code>（米/秒）走向目标点；<code>gait</code> 选用 <a href=\"" + enumHref("chr_gait") + "\"><code>sora.chr_gait</code></a>（<code>WALK=1</code>、<code>RUN=2</code>、<code>DASH=3</code>、<code>SPRINT=4</code>、<code>WALK_BACK=5</code>、<code>NO_ANIMATION=0</code>），<code>flags</code> 为 <a href=\"" + enumHref("chr_move_flag") + "\"><code>sora.chr_move_flag</code></a> 位掩码（如 <code>NO_ROTATE</code>、<code>SNAP_GROUND</code>、<code>DECELERATE</code>）。", "Moves actor at <code>speed</code> m/s using <code>sora.chr_gait</code> (<code>WALK</code>, <code>RUN</code>, <code>DASH</code>, <code>WALK_BACK</code>, etc.) and <code>sora.chr_move_flag</code> bitmasks.")}</td></tr>
              <tr><td class="mono nowrap"><a href="${cmdHref("chr", "wait_move")}"><code>wait_move(id)</code></a></td><td>${t("阻塞", "Yields")}</td><td>${t("挂起当前线程，直到该角色的移动或跳跃动作结束。", "Suspends thread until the actor finishes its active move or jump.")}</td></tr>
              <tr><td class="mono nowrap"><a href="${cmdHref("chr", "turn_to")}"><code>turn_to(id, yaw, dur, flags?, curve?)</code></a></td><td>${t("非阻塞", "Async")}</td><td>${t("在 <code>dur</code> 秒内平滑转向绝对偏航角；传 <code>sora.chr_turn_flag.ADD_YAW</code> 时改为相对增减角度，<code>NO_ANIMATION</code> 跳过踏步转身动画。", "Smoothly rotates to absolute <code>yaw</code> over <code>dur</code> seconds; pass <code>sora.chr_turn_flag.ADD_YAW</code> for relative yaw delta.")}</td></tr>
              <tr><td class="mono nowrap"><a href="${cmdHref("chr", "turn_to_chr")}"><code>turn_to_chr(id, target, dur, flags?, curve?)</code></a></td><td>${t("非阻塞", "Async")}</td><td>${t("平滑转身面向目标角色；传 <code>sora.chr_turn_flag.FOLLOW</code> 可持续追踪目标朝向。另有 <a href=\"" + cmdHref("chr", "turn_to_camera") + "\"><code>turn_to_camera</code></a> 面向当前镜头。", "Turns toward another actor (use <code>sora.chr_turn_flag.FOLLOW</code> to keep tracking). See also <code>turn_to_camera</code>.")}</td></tr>
              <tr><td class="mono nowrap"><a href="${cmdHref("chr", "wait_turn")}"><code>wait_turn(id)</code></a> / <a href="${cmdHref("chr", "wait_turn_ratio")}"><code>wait_turn_ratio(id, r)</code></a></td><td>${t("阻塞", "Yields")}</td><td>${t("等待转身彻底完成，或等待转身进度达到 <code>0.0~1.0</code>（常用于在转身进行到一半时提前接台词）。", "Waits for turn completion, or until normalized progress <code>r</code> (<code>0.0..1.0</code>) is reached.")}</td></tr>
              <tr><td class="mono nowrap"><a href="${cmdHref("chr", "get_joint_pos")}"><code>get_joint_pos(id, node, ox, oy, oz, flags?)</code></a></td><td>${t("即时", "Instant")}</td><td>${t("读取角色骨骼节点（如 <code>\"Head\"</code> / <code>\"root\"</code>）三维坐标，<code>ox/oy/oz</code> 须传入 <code>sora.ref(0.0)</code>。", "Writes bone world/local coordinates into three <code>sora.ref(0.0)</code> varout parameters.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：多角色并行走位 + 骨骼坐标读取", "2. Full Example: Parallel Actor Staging & Joint Query")}</h2>
          ${codeBlock(`-- ${t("先瞬移到初始站位", "Place actors at starting points")}
sora.chr.set_pos(sora.chara.ESTELLE, 2.0, 0.0, -4.0, 90.0)
sora.chr.set_pos(sora.chara.JOSHUA, 2.0, 0.0, -2.5, 90.0)

-- ${t("非阻塞同时发起两人的奔跑/步行移动，随后一起等待完成", "Launch non-blocking moves simultaneously, then wait on both")}
sora.chr.move_to(sora.chara.ESTELLE, 8.0, 0.0, -4.0, 4.2, sora.chr_gait.RUN, sora.chr_move_flag.DECELERATE)
sora.chr.move_to(sora.chara.JOSHUA, 7.6, 0.0, -2.5, 2.2, sora.chr_gait.WALK, 0)
sora.chr.wait_move(sora.chara.ESTELLE)
sora.chr.wait_move(sora.chara.JOSHUA)

-- ${t("双方互相转身并等待完成 60% 即开始演出", "Turn toward each other and continue once 60% through the turn")}
sora.chr.turn_to_chr(sora.chara.ESTELLE, sora.chara.JOSHUA, 0.35, 0, sora.curve.COSINE_IN_OUT)
sora.chr.turn_to_chr(sora.chara.JOSHUA, sora.chara.ESTELLE, 0.35, 0, sora.curve.COSINE_IN_OUT)
sora.chr.wait_turn_ratio(sora.chara.ESTELLE, 0.6)

-- ${t("通过 varout 读取艾丝蒂尔头部骨骼坐标", "Read Estelle's Head bone coordinates via sora.ref")}
local hx, hy, hz = sora.ref(0.0), sora.ref(0.0), sora.ref(0.0)
sora.chr.get_joint_pos(sora.chara.ESTELLE, "Head", hx, hy, hz)
print("Head:", hx.v, hy.v, hz.v)`, "Lua")}
        `,
      },
      {
        id: "chara-flags",
        title: t("角色状态标志", "Actor State Flags"),
        summary: t("set_flag / reset_flag / check_flag 与 25 个 sora.chr_flag 位掩码分类详解", "set_flag / reset_flag / check_flag and all 25 sora.chr_flag bitmasks by category"),
        keywords: "chr set_flag reset_flag check_flag chr_flag hidden no_collision no_shadow free_y no_distance_fade keep_face",
        render: () => `
          <h1>${t("角色状态标志", "Actor State Flags")}</h1>
          <p class="doc-lead">${t(
            `角色显隐、物理碰撞、阴影、自动视线与对话转身行为由 32 位标志位控制，通过 <a href="${cmdHref("chr", "set_flag")}"><code>sora.chr.set_flag</code></a>、<a href="${cmdHref("chr", "reset_flag")}"><code>sora.chr.reset_flag</code></a> 与 <a href="${cmdHref("chr", "check_flag")}"><code>sora.chr.check_flag</code></a> 配合 <a href="${enumHref("chr_flag")}"><code>sora.chr_flag</code></a> 位掩码操作。`,
            `Actor visibility, collision, shadows, gaze, and talk-turn rules are stored as a 32-bit flag mask controlled via <a href="${cmdHref("chr", "set_flag")}"><code>sora.chr.set_flag</code></a>, <a href="${cmdHref("chr", "reset_flag")}"><code>sora.chr.reset_flag</code></a>, and <a href="${cmdHref("chr", "check_flag")}"><code>sora.chr.check_flag</code></a> with <a href="${enumHref("chr_flag")}"><code>sora.chr_flag</code></a>.`
          )}</p>

          <h2>${t("1. 常用位掩码按用途分类", "1. Common Flags by Category")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("分类", "Category")}</th><th>${t("核心标志位", "Key Flags")}</th><th>${t("典型场景", "Typical Use")}</th></tr></thead>
            <tbody>
              <tr><td>${t("显隐与渲染", "Visibility & Render")}</td><td class="mono"><code>HIDDEN</code>、<code>NO_SHADOW</code>、<code>NO_DISTANCE_FADE</code>、<code>DISTANCE_CULL</code>、<code>DISABLE_LOD</code>、<code>BATTLE_HIDDEN</code></td><td>${t("退场隐藏角色、关闭脚下阴影、防止近景特写或远景剧情人物被距离淡隐裁剪。", "Hide offstage actors, disable ground shadow, or prevent distance fade/culling in cutscenes.")}</td></tr>
              <tr><td>${t("物理与定位", "Physics & Placement")}</td><td class="mono"><code>NO_COLLISION</code>、<code>NO_ACTOR_COLLISION</code>、<code>NO_ACTOR_PUSH</code>、<code>FREE_Y</code>、<code>FIXED_POSITION</code></td><td>${t("空中悬浮（<code>FREE_Y</code> 脱离贴地吸附）、穿越门或障碍物（<code>NO_COLLISION</code>）、避免 NPC 互相挤开。", "Floating actors (<code>FREE_Y</code> disables ground snapping), walking through props, or preventing crowd pushing.")}</td></tr>
              <tr><td>${t("对话与视线", "Talk & Gaze")}</td><td class="mono"><code>AUTO_LOOK_PLAYER</code>、<code>NO_TALK_LOOK</code>、<code>NO_TALK_TURN</code>、<code>KEEP_FACE</code>、<code>SKIP_TALKED</code></td><td>${t("坐姿/背对玩家的 NPC 禁止交谈时自动转身或歪头，以及在对话后保留当前 3D 表情。", "Prevent seated/busy NPCs from auto-turning on talk, or preserve a custom facial expression.")}</td></tr>
              <tr><td>${t("流程与时速", "Flow & Time Scale")}</td><td class="mono"><code>SILENT</code>、<code>EVENT_ENTRY</code>、<code>IGNORE_GAME_SPEED</code>、<code>KEEP_SUSPENDED</code></td><td>${t("关闭脚步声、忽略高速模式倍速、以及剧情期间保持休眠状态。", "Mute footsteps, ignore turbo mode speedups, or keep an actor suspended during events.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：组合置位、按位检测与退出还原", "2. Full Example: Combining, Testing & Restoring Flags")}</h2>
          ${codeBlock(`-- ${t("使用 Lua 5.4 按位或运算符组合多个状态标志", "Combine multiple bitmask flags with Lua 5.4 bitwise OR")}
local ghost_mask = sora.chr_flag.HIDDEN | sora.chr_flag.NO_COLLISION | sora.chr_flag.NO_SHADOW
sora.chr.set_flag(sora.chara.OWNER, ghost_mask)

-- ${t("check_flag 返回按位与结果（非 0 表示对应位已置位）", "check_flag returns the bitwise AND result (non-zero means set)")}
if sora.chr.check_flag(sora.chara.OWNER, sora.chr_flag.HIDDEN) ~= 0 then
    -- ${t("仅清除 HIDDEN 和 NO_SHADOW，保留 NO_COLLISION", "Clear HIDDEN and NO_SHADOW while keeping NO_COLLISION")}
    sora.chr.reset_flag(sora.chara.OWNER, sora.chr_flag.HIDDEN | sora.chr_flag.NO_SHADOW)
end

-- ${t("空中演出允许脱离地面高度吸附", "Allow arbitrary Y height for floating or jumping cutscenes")}
sora.chr.set_flag(sora.chara.ESTELLE, sora.chr_flag.FREE_Y | sora.chr_flag.NO_DISTANCE_FADE)`, "Lua")}
        `,
      },
      {
        id: "chara-anime",
        title: t("角色动画片段", "Actor Animation Clips"),
        summary: t("play_animeclip 分层骨骼动画与 30 FPS 帧等待，以及与 play_anime 脚本线程的区别", "Layered skeletal clips (play_animeclip), 30 FPS frame waits, and play_anime vs closures"),
        keywords: "chr play_animeclip wait_animeclip wait_animeclip_frame wait_animeclip_loop play_anime anime_play_flag layer",
        render: () => `
          <h1>${t("角色动画片段", "Actor Animation Clips")}</h1>
          <p class="doc-lead">${t(
            `角色动画体系包含两个名称相近但机制完全不同的接口：<strong><a href="${cmdHref("chr", "play_animeclip")}"><code>sora.chr.play_animeclip</code></a></strong> 直接播放 3D 骨骼动画片段，而 <strong><a href="${cmdHref("chr", "play_anime")}"><code>sora.chr.play_anime</code></a></strong> 是在角色的独立脚本线程槽位（<code>0..3</code>）中启动一段 <code>Ani*</code> 编排脚本。`,
            `Actor animation exposes two distinct APIs: <strong><a href="${cmdHref("chr", "play_animeclip")}"><code>sora.chr.play_animeclip</code></a></strong> plays a 3D skeletal clip directly, whereas <strong><a href="${cmdHref("chr", "play_anime")}"><code>sora.chr.play_anime</code></a></strong> starts a script function on one of the actor's thread slots (<code>0..3</code>).`
          )}</p>

          <h2>${t("1. play_animeclip 播放选项与四种等待模式", "1. play_animeclip Options & Four Wait Modes")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>API / ${t("标志", "Flag")}</th><th>${t("说明", "Behavior")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>play_animeclip(id, clip, blend, flags?, layer?)</code></td><td>${t("<code>blend</code> 为融合过渡秒数；<code>layer</code> 默认 <code>0</code>（全身基础层，上层如 <code>1</code> 可叠加局部动作）；<code>flags</code> 使用 <a href=\"" + enumHref("anime_play_flag") + "\"><code>sora.anime_play_flag</code></a>（<code>LOOP=1</code>、<code>RESTART=2</code>、<code>QUANTIZE=8</code>、<code>CUT_LAYER=16</code>、<code>MODEL_LOOP=32</code>）。", "<code>blend</code> is crossfade duration in seconds; <code>layer</code> defaults to <code>0</code> (base body); <code>flags</code> uses <code>sora.anime_play_flag</code> (<code>LOOP</code>, <code>RESTART</code>, <code>CUT_LAYER</code>, etc.).")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("chr", "wait_animeclip")}"><code>wait_animeclip(id, layer?)</code></a></td><td>${t("阻塞至该层<strong>非循环</strong>动画播完停止（对 <code>LOOP</code> 动画会一直等待，切勿误用）。", "Yields until a <strong>one-shot</strong> clip finishes (do not use on a looping clip).")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("chr", "wait_animeclip_loop")}"><code>wait_animeclip_loop(id, layer?)</code></a></td><td>${t("阻塞至当前循环动画完成一轮周期（循环计数 +1）。", "Yields until the looping clip completes one full cycle.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("chr", "wait_animeclip_frame")}"><code>wait_animeclip_frame(id, frame, layer?)</code></a></td><td>${t("阻塞至动画推进到第 <code>frame</code> 帧（<strong>30 FPS 基准</strong>），常用于精准对齐挥剑音效、特效或命中帧。另见 <a href=\"" + cmdHref("chr", "wait_animeclip_frame_by_name") + "\"><code>wait_animeclip_frame_by_name</code></a> 与 <a href=\"" + cmdHref("chr", "wait_animeclip_frame_from_end") + "\"><code>wait_animeclip_frame_from_end</code></a>。", "Yields until the clip reaches <code>frame</code> (<strong>30 FPS base</strong>)—ideal for syncing hit VFX and SE. See also <code>wait_animeclip_frame_by_name</code> and <code>wait_animeclip_frame_from_end</code>.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：帧同步音效 + 循环待机 + 并行角色线程", "2. Full Example: Frame-Synced SE, Looping Idle & Parallel Threads")}</h2>
          ${codeBlock(`-- ${t("从头播放挥棒动作，在第 12 帧精准触发音效，播完后切回循环待机", "Play clip from start, fire SE at frame 12 (30 FPS), then return to loop idle")}
sora.chr.play_animeclip(sora.chara.ESTELLE, "ANI_EV_TEBOSHI", 0.12, sora.anime_play_flag.RESTART, 0)
sora.chr.wait_animeclip_frame(sora.chara.ESTELLE, 12.0, 0)
sora.sound.play_se3D(100, sora.chara.ESTELLE)
sora.chr.wait_animeclip(sora.chara.ESTELLE, 0)

sora.chr.play_animeclip(sora.chara.ESTELLE, "ANI_EV_UDKUMI", 0.2, sora.anime_play_flag.LOOP, 0)

-- ${t("若需在角色 1 号线程槽跑自定义组合动作，Lua 中推荐直接用 sora.task.spawn 闭包", "For custom parallel choreography on actor slot 1, Lua scripts can use sora.task.spawn")}
local h = sora.task.spawn(sora.chara.JOSHUA, 1, function()
    sora.chr.play_animeclip(sora.chara.JOSHUA, "ANI_EV_YES", 0.1, sora.anime_play_flag.RESTART, 0)
    sora.chr.wait_animeclip(sora.chara.JOSHUA, 0)
end)
h:wait()`, "Lua")}

          ${callout("warn", t("play_anime 必须传顶层全局函数名", "play_anime Requires an Exported Global Function"), t(
            "<code>sora.chr.play_anime(chara_id, thread_slot, \"FuncName\", ...)</code> 按 <code>#scp</code> 符号表查找函数，因此 <code>FuncName</code> 必须是脚本顶层全局 <code>function FuncName(...)</code>，不能传 <code>local function</code>；若想使用局部闭包与 upvalue 捕获，请改用 <a href=\"#/guide/tasks\"><code>sora.task.spawn</code></a>。",
            "<code>sora.chr.play_anime</code> resolves functions through the <code>#scp</code> export table, so it requires a top-level global function name (never <code>local function</code>). For inline closures, use <a href=\"#/guide/tasks\"><code>sora.task.spawn</code></a>."
          ))}
        `,
      },
      {
        id: "chara-emotion",
        title: t("头顶表情气泡", "Overhead Emotions"),
        summary: t("show_emotion 坐标偏移与缩放、31 种真实 sora.chr_emotion 图标、循环标志与关闭", "show_emotion offsets/scale, all 31 verified sora.chr_emotion IDs, loop flags, and dismissal"),
        keywords: "chr show_emotion wait_emotion stop_emotion chr_emotion chr_emotion_flag bikkuri hatena hiyaase ase shock zzz",
        render: () => `
          <h1>${t("头顶表情气泡", "Overhead Emotions")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("chr", "show_emotion")}"><code>sora.chr.show_emotion(emotion_id, chara_id, offset_x, offset_y, offset_z, scale?, flags?)</code></a> 在角色头顶弹出漫画式情绪气泡或地图交互图标，支持 31 种 <a href="${enumHref("chr_emotion")}"><code>sora.chr_emotion</code></a> 编号与 <a href="${enumHref("chr_emotion_flag")}"><code>sora.chr_emotion_flag</code></a> 行为选项。`,
            `<a href="${cmdHref("chr", "show_emotion")}"><code>sora.chr.show_emotion(emotion_id, chara_id, offset_x, offset_y, offset_z, scale?, flags?)</code></a> pops overhead comic emotions or map markers using 31 verified <a href="${enumHref("chr_emotion")}"><code>sora.chr_emotion</code></a> IDs and <a href="${enumHref("chr_emotion_flag")}"><code>sora.chr_emotion_flag</code></a> options.`
          )}</p>

          <h2>${t("1. 常用情绪图标（sora.chr_emotion）与选项标志", "1. Common Emotions & Flags")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("常量（sora.chr_emotion.*）", "Constant")}</th><th class="num">${t("值", "Val")}</th><th>${t("视觉含义", "Meaning")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>BIKKURI</code> / <code>WBIKKURI</code></td><td class="num">27 / 30</td><td>${t("单感叹号「！」 / 双感叹号「！！」惊讶", "Single '!' / double '!!' surprise")}</td></tr>
              <tr><td class="mono"><code>HATENA</code> / <code>BIKHATE</code></td><td class="num">25 / 24</td><td>${t("问号「？」 / 惊疑「！？」", "Question '?' / surprised question '!?'")}</td></tr>
              <tr><td class="mono"><code>HIYAASE</code> / <code>ASE</code> / <code>AOZAME</code></td><td class="num">23 / 29 / 28</td><td>${t("冷汗 / 飞汗 / 脸色发青黑线", "Cold sweat / sweat drops / pale dread")}</td></tr>
              <tr><td class="mono"><code>TEN</code> / <code>MOYA</code> / <code>ZZZ</code></td><td class="num">26 / 33 / 41</td><td>${t("省略号「…」 / 郁闷黑云 / 熟睡 Zzz（常配 <code>LOOP</code>）", "Ellipsis '...' / gloomy cloud / sleeping Zzz (often with <code>LOOP</code>)")}</td></tr>
              <tr><td class="mono"><code>KIRA</code> / <code>LOVE</code> / <code>WAI</code> / <code>TERE</code></td><td class="num">31 / 32 / 37 / 38</td><td>${t("闪亮 / 爱心 / 欢呼音符 / 害羞", "Sparkle / heart / happy note / blush")}</td></tr>
              <tr><td class="mono"><code>MUKA</code> / <code>SHOCK</code> / <code>PIKO</code></td><td class="num">34 / 36 / 40</td><td>${t("青筋生气 / 雷击震惊 / 灵光一闪灯泡", "Anger vein / shock bolt / lightbulb idea")}</td></tr>
              <tr><td class="mono"><code>TALK_UNREAD</code> / <code>SHOP_UNREAD</code> / <code>REPORT_UNREAD</code></td><td class="num">1 / 3 / 5</td><td>${t("地图 NPC 头顶未读对话 / 商店 / 协会报告图标", "Field NPC unread talk / shop / guild report icons")}</td></tr>
            </tbody>
          </table>`)}
          <p>${t(
            "<code>flags</code> 支持按位或组合 <a href=\"" + enumHref("chr_emotion_flag") + "\"><code>sora.chr_emotion_flag</code></a>：<code>LOOP</code>（1，持续循环直到调用 <code>stop_emotion</code>）、<code>SILENT</code>（2，静音不播气泡音效）、<code>OFFSCREEN</code>（4，允许在离屏 Cutin 中渲染）、<code>FOLLOW</code>（8，持续跟随角色移动）。",
            "<code>flags</code> combines <a href=\"" + enumHref("chr_emotion_flag") + "\"><code>sora.chr_emotion_flag</code></a> bits: <code>LOOP</code> (1, loops until <code>stop_emotion</code>), <code>SILENT</code> (2, no SE), <code>OFFSCREEN</code> (4, render in offscreen cutin), and <code>FOLLOW</code> (8, track moving actor)."
          )}</p>

          <h2>${t("2. 实战示例：单次惊讶等待与循环气泡手动关闭", "2. Full Example: One-Shot Surprise vs Looping Emotion")}</h2>
          ${codeBlock(`-- ${t("1. 在艾丝蒂尔头顶弹出「！」惊讶气泡（注意第 3~5 参数为 XYZ 偏移）", "1. Pop '!' surprise above Estelle (args 3..5 are XYZ offsets)")}
sora.chr.show_emotion(sora.chr_emotion.BIKKURI, sora.chara.ESTELLE, 0.0, 0.0, 0.0, 1.0, 0)
sora.chr.wait_emotion(sora.chara.ESTELLE)

-- ${t("2. 弹出循环且静音跟随的「…」沉默气泡，对话结束后关闭", "2. Loop a silent, actor-following '...' bubble and dismiss after dialogue")}
local flags = sora.chr_emotion_flag.LOOP | sora.chr_emotion_flag.SILENT | sora.chr_emotion_flag.FOLLOW
sora.chr.show_emotion(sora.chr_emotion.TEN, sora.chara.JOSHUA, 0.0, 0.1, 0.0, 1.0, flags)
sora.sys.wait(1.2)
sora.chr.stop_emotion(sora.chara.JOSHUA)`, "Lua")}
        `,
      },
      {
        id: "effects",
        title: t("粒子特效挂载", "Particle Effects"),
        summary: t("槽位加载（load/load_auto）、骨骼/武器挂接、抛物线/制导飞行、调色与停止模式", "Resource slots (load/load_auto), bone/weapon attachment, ballistic/homing flight, tinting, and stop modes"),
        keywords: "effect load load_auto is_loaded play stop release attach_chr attach_equip set_transform_chr move_to_chr_homing move_to_chr_parabolic wait_move effect_flag effect_stop_mode",
        render: () => `
          <h1>${t("粒子特效挂载", "Particle Effects")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("effect")}"><code>sora.effect.*</code></a>（29 条命令）采用<strong>「归属者 <code>owner</code> + 槽位 <code>slot</code> / 实例 <code>id</code>」双层资源模型</strong>：先将特效资产加载到指定角色或地图的槽位，再实例化播放、挂载骨骼/武器、驱动抛物线或制导飞行，最后按模式停止并释放。`,
            `<a href="${cmdHref("effect")}"><code>sora.effect.*</code></a> (29 commands) uses a two-level <strong>owner + resource slot / playback instance</strong> model: preload an asset into an actor or map slot, spawn a playback instance, attach or launch it along a trajectory, then stop and release.`
          )}</p>

          <h2>${t("1. 特效全生命周期速查", "1. Effect Lifecycle Quick Reference")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("阶段", "Stage")}</th><th>${t("核心命令", "Key Commands")}</th><th>${t("要点说明", "Key Details")}</th></tr></thead>
            <tbody>
              <tr><td>${t("加载与分配", "Load & Allocate")}</td><td class="mono"><code>load(owner, slot, name, mode?)</code><br><code>load_auto(name) -&gt; slot</code><br><code>is_loaded(owner, slot)</code></td><td>${t("<code>mode</code> 见 <a href=\"" + enumHref("effect_load") + "\"><code>sora.effect_load</code></a>（<code>NORMAL</code> / <code>REPLACE</code> / <code>WAIT_FREE</code>）；地图级临时特效可用 <code>load_auto</code> 自动分配空闲槽位。", "<code>mode</code> uses <code>sora.effect_load</code>; use <code>load_auto</code> for automatic map-global slot allocation.")}</td></tr>
              <tr><td>${t("播放与定位", "Play & Place")}</td><td class="mono"><code>play(owner, slot, id?, flags?, start_t?, layer?)</code><br><code>set_transform</code> / <code>set_transform_chr</code> / <code>set_transform_equip</code></td><td>${t("<code>set_transform_chr</code> 仅在调用瞬间对齐角色姿态（之后原地不动）；<code>attach_chr</code> / <code>attach_equip</code> 则持续跟随角色或武器骨骼移动，直到 <code>detach</code>。", "<code>set_transform_chr</code> snaps once; <code>attach_chr</code> / <code>attach_equip</code> continuously track an actor or weapon bone until <code>detach</code>.")}</td></tr>
              <tr><td>${t("飞行轨迹", "Trajectories")}</td><td class="mono"><code>move_to_chr_parabolic</code> / <code>move_to_chr_homing</code> / <code>move_to_chr_revolve_homing</code> + <code>wait_move</code></td><td>${t("常用于战技/魔法弹道：支持抛物线重力、可调转向角速率的追踪制导与弧线偏转，调用 <code>wait_move(owner, id)</code> 挂起至命中。", "Used by craft/art projectiles: parabolic arcs, turn-rate homing missiles, and curved flights; yield until impact with <code>wait_move</code>.")}</td></tr>
              <tr><td>${t("实时调色与速率", "Color & Speed")}</td><td class="mono"><code>set_color</code> / <code>set_alpha</code> / <code>set_specular</code> / <code>set_hsv</code> / <code>set_speed</code></td><td>${t("所有参数均支持非阻塞平滑插值（<code>duration</code> + <code>sora.curve</code>），便于做出蓄力渐亮或子弹时间慢放。", "All tween smoothly with <code>duration</code> and <code>sora.curve</code> for charge-ups or slow-mo.")}</td></tr>
              <tr><td>${t("停止与释放", "Stop & Release")}</td><td class="mono"><code>stop(owner, id, mode?, delay?)</code><br><code>release(owner, slot, mode?)</code></td><td>${t("<code>mode</code> 见 <a href=\"" + enumHref("effect_stop_mode") + "\"><code>sora.effect_stop_mode</code></a>：<code>LOOPING</code>(1) 停止发射新粒子但让现存粒子自然消散，<code>ALL</code>(0) 立即清空全部粒子。", "<code>LOOPING</code> (1) stops emission and lets live particles fade naturally; <code>ALL</code> (0) kills all particles immediately.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：骨骼挂接蓄力光环 + 制导魔法弹命中", "2. Full Example: Bone-Attached Aura & Homing Projectile")}</h2>
          ${codeBlock(`-- ${t("1. 加载并挂载蓄力特效到艾丝蒂尔 root 骨骼上方 1.0 米（随旋转与缩放）", "1. Load and attach aura 1m above Estelle's root bone")}
sora.effect.load(sora.chara.ESTELLE, 0, "ef_orb_shine", sora.effect_load.NORMAL)
sora.effect.play(sora.chara.ESTELLE, 0, 0, 0)
sora.effect.attach_chr(
    sora.chara.ESTELLE, 0, sora.chara.ESTELLE,
    0.0, 1.0, 0.0,
    0.0, 0.0, 0.0,
    1.0, 1.0, 1.0,
    "root",
    sora.effect_flag.FOLLOW_ROTATION | sora.effect_flag.FOLLOW_SCALE
)

-- ${t("2. 发射制导魔法弹飞向目标角色并等待到达", "2. Launch a homing bolt toward target and wait for impact")}
sora.effect.load(sora.chara.ESTELLE, 1, "ef_magic_bolt", sora.effect_load.NORMAL)
sora.effect.play(sora.chara.ESTELLE, 1, 1, 0)
sora.effect.set_transform_chr(
    sora.chara.ESTELLE, 1, sora.chara.ESTELLE,
    0.0, 1.2, 0.4, 0.0, 0.0, 0.0, 1.0, 1.0, 1.0, "root"
)
sora.effect.move_to_chr_homing(
    sora.chara.ESTELLE, 1, sora.chara.BATTLE_ACTION_TARGET,
    18.0, 4.0, 0.0, 0.0, 360.0, 0.0, 2.0,
    0.0, 0.8, 0.0, "root",
    sora.effect_flag.FACE_MOVE_DIRECTION
)
sora.effect.wait_move(sora.chara.ESTELLE, 1)

-- ${t("3. 平滑停止蓄力光环并释放资源槽位", "3. Gracefully stop aura and release resource slots")}
sora.effect.stop(sora.chara.ESTELLE, 0, sora.effect_stop_mode.LOOPING, 0.0)
sora.effect.release(sora.chara.ESTELLE, 1, sora.effect_stop_mode.ALL)`, "Lua")}
        `,
      },
      {
        id: "camera",
        title: t("镜头运镜", "Camera Staging"),
        summary: t("ORBIT/FREE 解算模式、五通道独立插值、状态栈、震动、跟随、同框构图与关键帧轨道", "ORBIT/FREE modes, 5 independent channels, status stack, shake, follow, framing, and keyframes"),
        keywords: "camera lookat lookat_chr lookat_chr2 eye rotate rotate_chr distance fov wait push_status pop_status vibrate follow_chr fit_charas behind_chr keyframe camera_part",
        render: () => `
          <h1>${t("镜头运镜", "Camera Staging")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("camera")}"><code>sora.camera.*</code></a>（42 条命令）提供多通道独立插值的电影级运镜系统。所有运镜命令的末尾可选参数 <code>camera_id</code> 默认为 <code>-1</code>（主相机），传入非负 ID 则可独立控制离屏 Cutin 窗口的相机。`,
            `<a href="${cmdHref("camera")}"><code>sora.camera.*</code></a> (42 commands) drives cinematic camera staging across independent interpolation channels. The trailing <code>camera_id</code> parameter defaults to <code>-1</code> (main camera) and targets an offscreen Cutin camera when non-negative.`
          )}</p>

          <h2>${t("1. 解算模式与五大独立插值通道", "1. Calc Modes & Five Independent Channels")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("通道 / 机制", "Channel / Mechanism")}</th><th>${t("核心命令与枚举", "Commands & Enums")}</th><th>${t("语义与配合方式", "Semantics")}</th></tr></thead>
            <tbody>
              <tr><td>${t("解算模式", "Calc Mode")}</td><td class="mono"><code>set_calc_mode(mode)</code><br><a href="${enumHref("camera_calc_mode")}"><code>ORBIT</code> (0) / <code>FREE</code> (1)</a></td><td>${t("<code>ORBIT</code> 用「注视点 <code>lookat</code> + 旋转角 <code>rotate</code> + 距离 <code>distance</code>」决定机位（最常用）；<code>FREE</code> 直接由「机位 <code>eye</code> + 注视点 <code>lookat</code>」解算。", "<code>ORBIT</code> derives eye position from <code>lookat + rotate + distance</code> (standard); <code>FREE</code> positions <code>eye</code> and <code>lookat</code> directly.")}</td></tr>
              <tr><td>${t("绝对 vs 增量 / 角色相对", "Absolute vs Relative")}</td><td class="mono"><code>lookat</code> / <code>lookat2</code> / <code>lookat_chr</code> / <code>lookat_chr2</code><br><code>rotate</code> / <code>rotate2</code> / <code>rotate_chr</code> / <code>pitch</code><br><code>distance</code> / <code>distance2</code> / <code>fov</code></td><td>${t("带 <code>2</code> 后缀的命令在当前值上叠加增量；<code>lookat_chr</code> 加<strong>世界偏移</strong>，<code>lookat_chr2</code> 加<strong>角色局部朝向偏移</strong>；<code>rotate_chr</code> 的偏航角叠加角色当前朝向。", "<code>*2</code> variants add deltas to current values; <code>lookat_chr</code> adds world offset while <code>lookat_chr2</code> adds actor-local offset; <code>rotate_chr</code> offsets relative to actor yaw.")}</td></tr>
              <tr><td>${t("按通道选择性等待", "Selective Wait")}</td><td class="mono"><a href="${cmdHref("camera", "wait")}"><code>wait(part_mask?, cam?)</code></a></td><td>${t("默认 <code>sora.camera_part.ALL</code> 等待全部通道；可传 <code>TARGET | DISTANCE | ROTATION | EYE | FOV</code> 仅等指定通道完成。", "Defaults to <code>sora.camera_part.ALL</code>; pass bitwise masks (<code>TARGET</code>, <code>EYE</code>, <code>ROTATION</code>, <code>DISTANCE</code>, <code>FOV</code>) to wait selectively.")}</td></tr>
              <tr><td>${t("状态栈 & 回归", "Stack & Return")}</td><td class="mono"><code>push_status()</code> / <code>pop_status(parts, dur, curve)</code><br><code>behind_chr(id, pitch, dur)</code></td><td>${t("特写前 <code>push_status</code> 保存现场，结束后 <code>pop_status(sora.camera_part.ALL, 0.5)</code> 丝滑还原；也可直接 <code>behind_chr</code> 回到角色背后探索视角。", "Save/restore camera framing with <code>push_status</code>/<code>pop_status</code>, or return smoothly behind an actor via <code>behind_chr</code>.")}</td></tr>
              <tr><td>${t("震动、跟随与同框", "Shake, Follow & Fit")}</td><td class="mono"><code>vibrate(x, y, roll, in, dur, out?, flags?)</code><br><code>follow_chr</code> / <code>follow_chr_reset</code><br><code>add_fit_chara</code> / <code>fit_charas</code> / <code>reset_fit_charas</code></td><td>${t("<code>vibrate</code> 支持 <a href=\"" + enumHref("camera_shake_flag") + "\"><code>FIXED</code> / <code>LOOP</code> / <code>TARGET_ONLY</code></a>；多角色对话可用 <code>add_fit_chara</code> + <code>fit_charas</code> 自动拉镜同框，结束后调用 <code>reset_fit_charas(STOP)</code>。", "<code>vibrate</code> supports <code>FIXED</code>/<code>LOOP</code>/<code>TARGET_ONLY</code>; multi-actor framing uses <code>add_fit_chara</code> + <code>fit_charas</code> + <code>reset_fit_charas</code>.")}</td></tr>
              <tr><td>${t("关键帧轨道", "Keyframe Track")}</td><td class="mono"><code>keyframe_set(cam?)</code> ... <code>keyframe_start(cam?)</code></td><td>${t("在 <code>keyframe_set</code> 与 <code>keyframe_start</code> 之间连续提交多段 <code>lookat</code>/<code>rotate</code>/<code>distance</code>，引擎会将其拼接为平滑连续的样条轨迹。", "Records consecutive camera calls between <code>keyframe_set</code> and <code>keyframe_start</code> into one smooth spline track.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：保存现场 → 特写推镜 + 冲击震动 → 还原机位", "2. Full Example: Push Status, Dramatic Close-Up, Shake & Restore")}</h2>
          ${codeBlock(`-- ${t("保存当前机位并关闭地形碰撞以允许自由低角度运镜", "Save current camera and disable terrain collision for dramatic framing")}
sora.camera.push_status()
sora.camera.set_atari_enable(0)

-- ${t("0.8 秒同步推进注视点、旋转角、距离与窄视野（38°）", "Simultaneously push in lookat, rotation, distance, and narrow 38-deg FOV")}
sora.camera.lookat_chr2(sora.chara.ESTELLE, "Head", 0.0, -0.05, 0.0, 0.8, sora.curve.COSINE_IN_OUT)
sora.camera.rotate_chr(sora.chara.ESTELLE, 4.0, 165.0, 0.0, 0.8, sora.curve.COSINE_IN_OUT)
sora.camera.distance(2.6, 0.8, sora.curve.COSINE_IN_OUT)
sora.camera.fov(38.0, 0.8, sora.curve.COSINE_IN_OUT)
sora.camera.wait(sora.camera_part.ALL)

-- ${t("触发短促冲击震动（水平 0.12、垂直 0.18、滚转 1.5°）", "Trigger a brief impact shake (x=0.12, y=0.18, roll=1.5 deg)")}
sora.camera.vibrate(0.12, 0.18, 1.5, 0.05, 0.35, 0.2, 0)
sora.sys.wait(0.6)

-- ${t("0.6 秒平滑还原原机位并恢复相机碰撞", "Smoothly restore saved camera state and re-enable collision")}
sora.camera.pop_status(sora.camera_part.ALL, 0.6, sora.curve.SINE_IN_OUT)
sora.camera.wait(sora.camera_part.ALL)
sora.camera.set_atari_enable(1)`, "Lua")}
        `,
      },
    ],
  };
});
