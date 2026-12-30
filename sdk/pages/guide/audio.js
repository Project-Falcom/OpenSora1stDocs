"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, cmdHref } = SdkDocs;

  return {
    title: t("音频与语音", "Audio & Voice"),
    pages: [
      {
        id: "sound",
        title: t("BGM 与音效", "BGM & Sound Effects"),
        summary: t("sora.sound.* 音乐淡切、2D/3D 音效与 sora.id.bgm 查表", "BGM crossfades and 2D/3D SE playback via sora.sound.*"),
        keywords: "sound bgm se play_bgm stop_bgm play_se play_se3D sora.id.bgm",
        render: () => `
          <h1>${t("BGM 与音效", "BGM & Sound Effects")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("sound")}"><code>sora.sound.*</code></a> 负责背景音乐淡入淡出、2D 界面音效以及绑定角色/地图物件的 3D 空间音效；BGM 编号可通过 <a href="#/guide/id-lookup"><code>sora.id.bgm</code></a> 反查，SE 使用数字音效编号。`,
            `<a href="${cmdHref("sound")}"><code>sora.sound.*</code></a> plays BGM with crossfades, 2D UI sounds, and actor/object-attached 3D SE; BGM tracks can be looked up via <a href="#/guide/id-lookup"><code>sora.id.bgm</code></a>, while SE uses numeric sound IDs.`
          )}</p>
          ${codeBlock(`-- ${t("0.5 秒淡入播放 BGM", "Play BGM with 0.5s fade-in")}
sora.sound.play_bgm(sora.id.bgm["ed6_001"] or 1, 0.5)

-- ${t("播放 2D 音效与绑定到角色的 3D 音效（数字 SE ID）", "Play 2D SE and actor-attached 3D SE by numeric ID")}
sora.sound.play_se(10)
sora.sound.play_se3D(100, sora.chara.OWNER)

-- ${t("1.0 秒淡出并等待停止", "Fade out BGM over 1.0s and wait")}
sora.sound.stop_bgm(1.0)
sora.sound.wait_stop_bgm()`, "Lua")}
        `,
      },
      {
        id: "avoice",
        title: t("场景语音（Active Voice）", "Active Voice"),
        summary: t("sora.avoice.* 探索中非阻塞小对话播放与等待", "Non-blocking field chatter via sora.avoice.*"),
        keywords: "avoice active voice play wait is_play general",
        render: () => `
          <h1>${t("场景语音（Active Voice）", "Active Voice")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("avoice")}"><code>sora.avoice.*</code></a> 用于在玩家自由移动或触发区域时播放屏幕边缘的实时角色语音（Active Voice），不打断探索节奏。`,
            `<a href="${cmdHref("avoice")}"><code>sora.avoice.*</code></a> plays real-time side-banner character chatter during exploration without halting movement.`
          )}</p>
          ${codeBlock(`-- ${t("播放指定 Active Voice 条目并按需等待播完", "Play an Active Voice entry and optionally wait")}
sora.avoice.play(10025)
if sora.avoice.is_play(10025) ~= 0 then
    sora.avoice.wait(10025)
end`, "Lua")}
        `,
      },
    ],
  };
});
