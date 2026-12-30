"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, callout, tableWrap, cmdHref, enumHref } = SdkDocs;

  return {
    title: t("音频与语音", "Audio & Voice"),
    pages: [
      {
        id: "sound",
        title: t("BGM 与音效", "BGM & Sound Effects"),
        summary: t("多轨 BGM 淡切、2D/3D/物体音效、角色语音与混音器 DSP（混响/滤波/压缩）", "Multi-line BGM crossfades, 2D/3D/object SE, character voices, and DSP mixer routing"),
        keywords: "sound bgm se voice play_bgm stop_bgm wait_stop_bgm play_se play_se3D play_se_map_obj play_voice wait_voice reverb filter compressor sora.id.bgm",
        render: () => `
          <h1>${t("BGM 与音效", "BGM & Sound Effects")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("sound")}"><code>sora.sound.*</code></a>（36 条命令）覆盖游戏全部四大音频子系统：多轨背景音乐（BGM）、2D/3D/地图物件音效（SE）、角色单句/随机语音（Voice），以及混音器 DSP 路由（滤波器、混响、延迟与侧链压缩）。BGM 曲目编号可通过 <a href="#/guide/id-lookup"><code>sora.id.bgm</code></a> 反查，SE 使用数字音效 ID。`,
            `<a href="${cmdHref("sound")}"><code>sora.sound.*</code></a> (36 commands) spans all four engine audio subsystems: multi-line BGM, 2D/3D/map-object SE, character voice playback, and DSP mixer effects (filters, reverb, delay, side-chain compression). Look up BGM IDs via <a href="#/guide/id-lookup"><code>sora.id.bgm</code></a>; SE uses numeric IDs.`
          )}</p>

          <h2>${t("1. 四大音频子系统速查", "1. Four Audio Subsystems")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("子系统", "Subsystem")}</th><th>${t("核心命令", "Key Commands")}</th><th>${t("关键参数与行为", "Parameters & Behavior")}</th></tr></thead>
            <tbody>
              <tr><td>${t("多轨 BGM", "Multi-Line BGM")}</td><td class="mono"><code>play_bgm(id, fade, line?, vol?, sample?, ch?)</code><br><code>stop_bgm(fade, line?)</code> / <code>wait_stop_bgm(line?)</code><br><code>is_play_bgm(id, line?)</code> / <code>play_bgm_table(id)</code></td><td>${t("<code>line</code> 指定 BGM 轨道（默认 <code>0</code>），可用多轨平滑交叉淡入淡出；<code>is_play_bgm(0, line)</code> 传 <code>0</code> 检查该轨道是否在播任意曲目；<code>play_bgm_table</code> 会修改当前地图默认背景曲。", "<code>line</code> selects the BGM track (default <code>0</code>) for crossfading; <code>is_play_bgm(0, line)</code> checks whether any track is active; <code>play_bgm_table</code> overrides the map's default BGM.")}</td></tr>
              <tr><td>${t("2D / 3D / 物件音效", "2D / 3D / Prop SE")}</td><td class="mono"><code>play_se(id, vol?, atk?, pan?, pitch?, ch?, in?, grp?)</code><br><code>play_se3D(id, chr, ..., node?, max_dist?)</code><br><code>play_se_map_obj(id, obj, x?, y?, z?, node?, max_dist?)</code><br><code>stop_se(id, fade)</code> / <code>stop_se_target(grp, ch, dur)</code></td><td>${t("支持音量偏置（<code>volume_offset</code>）、起音（<code>attack</code>）、声像（<code>pan</code>）与音高倍率（<code>pitch</code>，默认 <code>1.0</code>）；<code>play_se3D</code> 可绑定角色骨骼，<code>play_se_map_obj</code> 绑定地图机关节点。", "Supports volume offset, attack, pan, and pitch (default <code>1.0</code>). Bind 3D SE to an actor bone via <code>play_se3D</code> or to a map prop via <code>play_se_map_obj</code>.")}</td></tr>
              <tr><td>${t("角色语音（Voice）", "Character Voices")}</td><td class="mono"><code>play_voice(chr, vid, ...)</code> / <code>play_voice3D(chr, vid, ...)</code><br><code>play_voice_ext(chr, vid1, vid2, ...)</code><br><code>wait_voice(chr, vid?)</code> / <code>is_play_voice(chr, vid?)</code></td><td>${t("适合过场叹词、战斗呐喊与非对话框语音；<code>play_voice_ext</code> 从变参列表中随机抽一条播放；<code>wait_voice(chr, 0)</code> 等待该角色当前语音播完。", "Used for exclamations, battle shouts, and non-box lines; <code>play_voice_ext</code> picks randomly from vararg IDs; <code>wait_voice(chr, 0)</code> yields until playback finishes.")}</td></tr>
              <tr><td>${t("混音器与 DSP 效果", "DSP Mixer & FX")}</td><td class="mono"><code>set_reverb_preset(idx, preset)</code> / <code>mute_reverb</code><br><code>set_filter</code> / <code>set_delay</code> / <code>set_compressor</code><br><code>set_env_se_actor_enable(name, 1/0)</code></td><td>${t("支持 30 种空间混响预设（<a href=\"" + enumHref("sound_reverb_preset") + "\"><code>sora.sound_reverb_preset</code></a>，如 <code>CAVE</code>、<code>HALLWAY</code>、<code>CONCERT_HALL</code>）、低/高/带通滤波器（<a href=\"" + enumHref("sound_filter_type") + "\"><code>sora.sound_filter_type</code></a>）与环境音发声体开关。", "Includes 30 reverb presets (<code>sora.sound_reverb_preset</code>), filters (<code>sora.sound_filter_type</code>), side-chain compression, and ambient Env SE actor toggles.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：BGM 淡切 + 3D 音效/语音同步 + 洞窟混响", "2. Full Example: BGM Crossfade, 3D SE/Voice Sync & Reverb")}</h2>
          ${codeBlock(`-- ${t("1. 若当前 BGM 正在播放，用 1.0 秒淡出并等待停止后再切新曲", "1. Fade out active BGM over 1.0s, wait, then fade in new track")}
if sora.sound.is_play_bgm(0, 0) then
    sora.sound.stop_bgm(1.0, 0)
    sora.sound.wait_stop_bgm(0)
end
sora.sound.play_bgm(sora.id.bgm["ed6_001"] or 1, 0.5, 0)

-- ${t("2. 播放 2D 提示音与挂在角色骨骼上的 3D 音效（数字 SE ID）", "2. Play 2D UI SE and bone-attached 3D SE (numeric SE IDs)")}
sora.sound.play_se(10)
sora.sound.play_se3D(100, sora.chara.ESTELLE, 0.0, 0.0, 0.0, 1.0, "root", 30.0)
sora.sound.play_se_map_obj(205, "door_guild_01", 0.0, 1.0, 0.0, "", 25.0)

-- ${t("3. 播放随机语音并阻塞等待播完", "3. Play a random shout and wait until finished")}
sora.sound.play_voice_ext(sora.chara.ESTELLE, 5010, 5011, 5012)
sora.sound.wait_voice(sora.chara.ESTELLE, 0)`, "Lua")}
        `,
      },
      {
        id: "avoice",
        title: t("场景语音（Active Voice）", "Active Voice"),
        summary: t("探索中非阻塞小对话播放、通用情景触发（play_general）、队列清空与状态检测", "Non-blocking field chatter, contextual play_general, queue clearing, and status checks"),
        keywords: "avoice active voice play wait is_play play_general clear avoice_option",
        render: () => `
          <h1>${t("场景语音（Active Voice）", "Active Voice")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("avoice")}"><code>sora.avoice.*</code></a>（5 条命令）用于在玩家自由探索或触发地图事件盒时，在屏幕侧边弹出角色头像与实时语音字幕（Active Voice），全程不锁定玩家移动与镜头控制。`,
            `<a href="${cmdHref("avoice")}"><code>sora.avoice.*</code></a> (5 commands) triggers side-banner character chatter during free exploration without locking player movement or camera controls.`
          )}</p>

          <h2>${t("1. 全部 5 条命令语义表", "1. All 5 Commands")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>API</th><th>${t("返回 / 阻塞", "Return / Blocking")}</th><th>${t("说明", "Behavior")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><a href="${cmdHref("avoice", "play")}"><code>sora.avoice.play(avoice_id, unused_opt?)</code></a></td><td>${t("非阻塞", "Async")}</td><td>${t("将指定编号的 Active Voice 加入播放队列（若正在播放其他条目则按队列顺序衔接）。", "Enqueues a specific Active Voice entry ID for non-blocking playback.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("avoice", "play_general")}"><code>sora.avoice.play_general(kind, options?)</code></a></td><td><code>boolean</code></td><td>${t("按情景类别自动挑选一条通用语音（如发现宝箱、换区、天气变化）；传 <a href=\"" + enumHref("avoice_option") + "\"><code>sora.avoice_option.ALWAYS</code></a>（4）忽略冷却限制强制触发，返回是否成功入队。", "Picks a contextual chatter line by category; pass <code>sora.avoice_option.ALWAYS</code> (4) to bypass cooldowns. Returns <code>boolean</code>.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("avoice", "is_play")}"><code>sora.avoice.is_play(avoice_id?)</code></a></td><td><code>boolean</code></td><td>${t("检查指定编号（传 <code>0</code> 或省略时检查任意条目）当前是否正在播放或排队中。<strong>返回 Lua <code>boolean</code></strong>。", "Checks whether the given ID (or any Active Voice if <code>0</code>/omitted) is playing or queued. <strong>Returns Lua <code>boolean</code></strong>.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("avoice", "wait")}"><code>sora.avoice.wait(avoice_id?)</code></a></td><td>${t("阻塞", "Yields")}</td><td>${t("挂起当前线程，直到指定编号（或全部队列）播放完毕。", "Yields until the target ID (or full queue) completes.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("avoice", "clear")}"><code>sora.avoice.clear()</code></a></td><td>${t("即时", "Instant")}</td><td>${t("立即打断当前播放并清空所有排队的 Active Voice（切入正式主线过场或战斗前强烈建议调用，避免语音串台）。", "Immediately stops and clears all queued chatter—call before major cutscenes or battles to avoid overlapping voices.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：区域触发闲聊与切入剧情前清理", "2. Full Example: Triggering Field Chatter & Pre-Cutscene Cleanup")}</h2>
          ${codeBlock(`-- ${t("探索途中触发指定 Active Voice，仅在需要衔接后续动作时等待", "Trigger a specific Active Voice; wait only if downstream logic depends on it")}
sora.avoice.play(10025)
if sora.avoice.is_play(10025) then
    sora.avoice.wait(10025)
end

-- ${t("进入正式主线剧情前清空可能残留的探索闲聊语音", "Always clear lingering field chatter before starting a major cutscene")}
sora.avoice.clear()
sora.event.begin(sora.event_mode.EVENT)`, "Lua")}
        `,
      },
    ],
  };
});
