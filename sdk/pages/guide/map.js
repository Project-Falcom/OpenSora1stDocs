"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, cmdHref, enumHref } = SdkDocs;

  return {
    title: t("地图与传送", "Map & Fast Travel"),
    pages: [
      {
        id: "map-objects",
        title: t("地图物件与门禁", "Map Objects & Doors"),
        summary: t("sora.map.* 开关门、机关动画、宝箱与地图光照氛围", "Map doors, object animations, lighting, and atmosphere via sora.map.*"),
        keywords: "map obj door map_door_state map_obj_flag set_color animeclip",
        render: () => `
          <h1>${t("地图物件与门禁", "Map Objects & Doors")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("map")}"><code>sora.map.*</code></a> 控制场景门禁开关、动态物件动画、宝箱、天气粒子与地图整体色调。`,
            `<a href="${cmdHref("map")}"><code>sora.map.*</code></a> controls scene doors, animated map props, chests, weather, and map tinting.`
          )}</p>
          ${codeBlock(`-- ${t("朝前打开指定地图门", "Open a map door forward")}
sora.map.obj_set_door_state("door_guild_01", sora.map_door_state.OPEN_FRONT)

-- ${t("播放地图机关动画并等待结束", "Play a map prop animation and wait")}
sora.map.obj_play_animeclip("bridge_lever_01", "open", 0.1)
sora.map.obj_wait_animeclip("bridge_lever_01")

-- ${t("2 秒过渡到黄昏色调", "Tint map atmosphere toward dusk over 2s")}
sora.map.set_color(1.0, 0.85, 0.72, 1.0, 2.0, sora.curve.LINEAR)`, "Lua")}
          <p>${t(
            `相关枚举：<a href="${enumHref("map_door_state")}"><code>sora.map_door_state</code></a>、<a href="${enumHref("map_obj_flag")}"><code>sora.map_obj_flag</code></a>。`,
            `Related enums: <a href="${enumHref("map_door_state")}"><code>sora.map_door_state</code></a>, <a href="${enumHref("map_obj_flag")}"><code>sora.map_obj_flag</code></a>.`
          )}</p>
        `,
      },
      {
        id: "mapjump",
        title: t("区域快传点", "Fast-Travel Spots"),
        summary: t("sora.mapjump.* 注册、注销与置灰快速移动传点", "Registering, graying out, and selecting fast-travel spots"),
        keywords: "mapjump spot region grayout select_map fast travel",
        render: () => `
          <h1>${t("区域快传点", "Fast-Travel Spots")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("mapjump")}"><code>sora.mapjump.*</code></a> 管理大地图快速移动传点的解锁、置灰锁定（剧情期间禁止传送）与状态重置。`,
            `<a href="${cmdHref("mapjump")}"><code>sora.mapjump.*</code></a> manages unlocking, graying out, and resetting fast-travel spots.`
          )}</p>
          ${codeBlock(`-- ${t("解锁某区域的快速移动传点并提示玩家", "Register fast-travel spots for a region and notify")}
sora.mapjump.register_spot_by_region(101)
sora.mapjump.register_notify()

-- ${t("剧情锁区时置灰指定传点，剧情结束后解除", "Disable a spot during a locked event, then restore")}
sora.mapjump.set_grayout(10101)
sora.mapjump.reset_grayout(10101)`, "Lua")}
        `,
      },
    ],
  };
});
