"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, cmdHref, enumHref } = SdkDocs;

  return {
    title: t("角色、镜头与特效", "Actors, Camera & VFX"),
    pages: [
      {
        id: "chara-move",
        title: t("角色定位与移动", "Actor Placement & Movement"),
        summary: t("set_pos / move_to / turn_to / turn_to_chr 坐标与朝向控制", "Positioning, walking, and turning actors via sora.chr.*"),
        keywords: "chr set_pos move_to turn_to turn_to_chr wait_turn gait",
        render: () => `
          <h1>${t("角色定位与移动", "Actor Placement & Movement")}</h1>
          <p class="doc-lead">${t(
            `角色瞬移、步行/奔跑移动与平滑转身位于 <a href="${cmdHref("chr")}"><code>sora.chr.*</code></a>，角色标识使用 <a href="#/enums/chara"><code>sora.chara.*</code></a>。`,
            `Teleporting, walking/running, and turning live under <a href="${cmdHref("chr")}"><code>sora.chr.*</code></a> using <a href="#/enums/chara"><code>sora.chara.*</code></a> IDs.`
          )}</p>
          ${codeBlock(`-- ${t("瞬移到坐标并朝向 90 度", "Place actor at (x, y, z) facing 90 degrees")}
sora.chr.set_pos(sora.chara.ESTELLE, 4.5, 0.0, -2.0, 90.0)

-- ${t("以速度 2.2 走到目标位置", "Walk smoothly to target coordinates")}
sora.chr.move_to(sora.chara.ESTELLE, 8.0, 0.0, -2.0, 2.2)

-- ${t("让 NPC 转身面向艾丝蒂尔并等待转身结束", "Turn NPC to face Estelle and wait")}
sora.chr.turn_to_chr(sora.chara.OWNER, sora.chara.ESTELLE, 0.35)
sora.chr.wait_turn(sora.chara.OWNER)`, "Lua")}
        `,
      },
      {
        id: "chara-flags",
        title: t("角色状态标志", "Actor State Flags"),
        summary: t("使用 sora.chr.set_flag / reset_flag 与 sora.chr_flag 位掩码", "Toggling visibility, collision, and shadows with sora.chr_flag"),
        keywords: "chr set_flag reset_flag chr_flag hidden no_collision no_shadow",
        render: () => `
          <h1>${t("角色状态标志", "Actor State Flags")}</h1>
          <p class="doc-lead">${t(
            `角色显隐、碰撞开关、阴影、距离淡隐等状态通过 <a href="${cmdHref("chr", "set_flag")}"><code>sora.chr.set_flag</code></a> / <a href="${cmdHref("chr", "reset_flag")}"><code>sora.chr.reset_flag</code></a> 与 <a href="${enumHref("chr_flag")}"><code>sora.chr_flag</code></a> 位掩码组合控制。`,
            `Visibility, collision, shadows, and distance fade are controlled via <a href="${cmdHref("chr", "set_flag")}"><code>sora.chr.set_flag</code></a> / <a href="${cmdHref("chr", "reset_flag")}"><code>sora.chr.reset_flag</code></a> and <a href="${enumHref("chr_flag")}"><code>sora.chr_flag</code></a>.`
          )}</p>
          ${codeBlock(`-- ${t("使用 Lua 5.4 按位或组合多个标志", "Combine multiple bitmask flags with Lua 5.4 bitwise OR")}
local mask = sora.chr_flag.HIDDEN | sora.chr_flag.NO_COLLISION
sora.chr.set_flag(sora.chara.OWNER, mask)

sora.sys.wait(1.0)
sora.chr.reset_flag(sora.chara.OWNER, mask)`, "Lua")}
          <p>${t(
            `查看全部 25 个位掩码：<a href="${enumHref("chr_flag")}"><code>sora.chr_flag</code></a>。`,
            `Full list of 25 bitmask flags: <a href="${enumHref("chr_flag")}"><code>sora.chr_flag</code></a>.`
          )}</p>
        `,
      },
      {
        id: "chara-anime",
        title: t("角色动画片段", "Actor Animation Clips"),
        summary: t("play_animeclip / wait_animeclip 与 anime_play_flag 播放选项", "Playing and waiting on animation clips with sora.anime_play_flag"),
        keywords: "chr play_animeclip wait_animeclip anime_play_flag layer blend",
        render: () => `
          <h1>${t("角色动画片段", "Actor Animation Clips")}</h1>
          <p class="doc-lead">${t(
            `过场角色动作片段通过 <a href="${cmdHref("chr", "play_animeclip")}"><code>sora.chr.play_animeclip</code></a> 播放，配合 <a href="${enumHref("anime_play_flag")}"><code>sora.anime_play_flag</code></a> 控制循环、重播与分层混合。`,
            `Actor animation clips are played via <a href="${cmdHref("chr", "play_animeclip")}"><code>sora.chr.play_animeclip</code></a> with <a href="${enumHref("anime_play_flag")}"><code>sora.anime_play_flag</code></a> options.`
          )}</p>
          ${codeBlock(`-- ${t("以 0.15 秒混合时长从头播放动作片段并等待播完", "Play clip from start with 0.15s blend and wait")}
sora.chr.play_animeclip(sora.chara.ESTELLE, "ANI_EV_TEBOSHI", 0.15, sora.anime_play_flag.RESTART)
sora.chr.wait_animeclip(sora.chara.ESTELLE)

-- ${t("循环播放待机动作", "Play a looping clip")}
sora.chr.play_animeclip(sora.chara.ESTELLE, "ANI_EV_UDKUMI", 0.2, sora.anime_play_flag.LOOP)`, "Lua")}
        `,
      },
      {
        id: "chara-emotion",
        title: t("头顶表情气泡", "Overhead Emotions"),
        summary: t("sora.chr.show_emotion / wait_emotion / stop_emotion 与 31 种表情", "Overhead emotion bubbles via sora.chr.show_emotion and sora.chr_emotion"),
        keywords: "chr show_emotion wait_emotion stop_emotion chr_emotion surprise question",
        render: () => `
          <h1>${t("头顶表情气泡", "Overhead Emotions")}</h1>
          <p class="doc-lead">${t(
            `角色头顶的感叹号、问号、汗滴、对话/商店/任务标记等图标由 <a href="${cmdHref("chr", "show_emotion")}"><code>sora.chr.show_emotion</code></a> 触发，全部 31 种编号定义在 <a href="${enumHref("chr_emotion")}"><code>sora.chr_emotion</code></a>。`,
            `Overhead icons (surprise, question, sweat, talk/shop/quest markers) are triggered with <a href="${cmdHref("chr", "show_emotion")}"><code>sora.chr.show_emotion</code></a> and <a href="${enumHref("chr_emotion")}"><code>sora.chr_emotion</code></a>.`
          )}</p>
          ${codeBlock(`-- ${t("弹出惊讶表情并等待动画结束", "Pop a surprise emotion and wait")}
sora.chr.show_emotion(sora.chr_emotion.SURPRISE, sora.chara.ESTELLE)
sora.chr.wait_emotion(sora.chara.ESTELLE)

-- ${t("循环类气泡（如省略号/睡眠）可随时手动关闭", "Looping emotions can be dismissed explicitly")}
sora.chr.stop_emotion(sora.chara.ESTELLE)`, "Lua")}
        `,
      },
      {
        id: "effects",
        title: t("粒子特效挂载", "Particle Effects"),
        summary: t("sora.effect.load / attach_chr / play / stop 特效生命周期", "Loading, attaching, playing, and stopping effects via sora.effect.*"),
        keywords: "effect load play stop attach_chr attach_equip effect_stop_mode",
        render: () => `
          <h1>${t("粒子特效挂载", "Particle Effects")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("effect")}"><code>sora.effect.*</code></a> 管理粒子特效的预加载、骨骼节点挂载、播放与按模式停止（<a href="${enumHref("effect_stop_mode")}"><code>sora.effect_stop_mode</code></a>）。`,
            `<a href="${cmdHref("effect")}"><code>sora.effect.*</code></a> manages particle effect preloading, bone attachment, playback, and stop modes (<a href="${enumHref("effect_stop_mode")}"><code>sora.effect_stop_mode</code></a>).`
          )}</p>
          ${codeBlock(`-- ${t("预加载特效资源并挂到角色 root 骨骼上方 1.0 米", "Load effect and attach 1m above actor's root bone")}
sora.effect.load(sora.chara.ESTELLE, 0, "ef_orb_shine", 0)
sora.effect.attach_chr(
    sora.chara.ESTELLE, 0, sora.chara.ESTELLE,
    0.0, 1.0, 0.0,
    0.0, 0.0, 0.0,
    1.0, 1.0, 1.0,
    "root"
)
sora.effect.play(sora.chara.ESTELLE, 0, 0)

sora.sys.wait(1.5)
sora.effect.stop(sora.chara.ESTELLE, 0, sora.effect_stop_mode.ALL, 0.2)`, "Lua")}
        `,
      },
      {
        id: "camera",
        title: t("镜头运镜", "Camera Staging"),
        summary: t("lookat / lookat_chr / eye / distance / fov 与 sora.curve 缓动", "Camera lookat, eye, distance, fov, and sora.curve easing"),
        keywords: "camera lookat lookat_chr eye distance fov wait curve rotate",
        render: () => `
          <h1>${t("镜头运镜", "Camera Staging")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("camera")}"><code>sora.camera.*</code></a> 支持注视点、机位、距离、旋转与 FOV 多通道独立插值，配合 <a href="${enumHref("curve")}"><code>sora.curve</code></a> 实现平滑运镜。`,
            `<a href="${cmdHref("camera")}"><code>sora.camera.*</code></a> interpolates look-at, eye, distance, rotation, and FOV independently using <a href="${enumHref("curve")}"><code>sora.curve</code></a> curves.`
          )}</p>
          ${codeBlock(`-- ${t("0.8 秒平滑推进聚焦到艾丝蒂尔头部", "Smoothly push in on Estelle's head over 0.8s")}
sora.camera.lookat_chr(sora.chara.ESTELLE, "head", 0.0, 0.0, 0.0, 0.8, sora.curve.SINE_IN_OUT)
sora.camera.distance(3.2, 0.8, sora.curve.SINE_IN_OUT)
sora.camera.fov(38.0, 0.8, sora.curve.SINE_IN_OUT)

-- ${t("等待所有相机通道插值结束", "Wait until camera interpolation finishes")}
sora.camera.wait()`, "Lua")}
        `,
      },
    ],
  };
});
