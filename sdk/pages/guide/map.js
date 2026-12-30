"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, callout, tableWrap, cmdHref, enumHref } = SdkDocs;

  return {
    title: t("地图与传送", "Map & Fast Travel"),
    pages: [
      {
        id: "map-objects",
        title: t("地图物件与门禁", "Map Objects & Doors"),
        summary: t("门禁、动态机关动画、宝箱、触发盒/场景分组、NPC/魔兽刷新与气候光照", "Doors, animated props, chests, triggers/noload groups, NPC/monster spawns, and weather/lighting"),
        keywords: "map obj door map_door_state map_obj_flag obj_tbox_get event_box_set_enable set_lookpoint_enable group_set_noload change_env set_color set_fog_param add_wind_field",
        render: () => `
          <h1>${t("地图物件与门禁", "Map Objects & Doors")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("map")}"><code>sora.map.*</code></a>（71 条命令）负责操控当前场景中的一切静态与动态元素：门禁与机关物件、宝箱与回复装置、事件触发盒与 LookPoint 调查点、场景分组流式加载、NPC/魔兽刷新以及全局天气/光照/雾效/风场。`,
            `<a href="${cmdHref("map")}"><code>sora.map.*</code></a> (71 commands) controls everything in the loaded map: doors and animated props, chests and healing stations, event boxes and LookPoints, streaming scene groups, NPC/monster tables, and weather/lighting/fog/wind.`
          )}</p>

          <h2>${t("1. 地图物件、门禁与宝箱", "1. Map Objects, Doors & Chests")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("子功能", "Feature")}</th><th>${t("核心命令", "Key Commands")}</th><th>${t("关键机制", "Key Details")}</th></tr></thead>
            <tbody>
              <tr><td>${t("门禁开关", "Doors")}</td><td class="mono"><code>obj_set_door_state(name, state)</code><br><code>obj_door_open_if_chr_overlap(name, chr)</code></td><td>${t("<code>state</code> 见 <a href=\"" + enumHref("map_door_state") + "\"><code>sora.map_door_state</code></a>（<code>CLOSED=0</code> / <code>OPEN_FRONT=1</code> / <code>OPEN_BACK=2</code>）；过场角色站位可能卡在门体上时，调用 <code>obj_door_open_if_chr_overlap</code> 自动避让防穿模。", "Uses <code>sora.map_door_state</code> (<code>CLOSED</code>, <code>OPEN_FRONT</code>, <code>OPEN_BACK</code>); call <code>obj_door_open_if_chr_overlap</code> to prevent actors clipping inside a closed door.")}</td></tr>
              <tr><td>${t("机关动画与变换", "Prop Animation & Transform")}</td><td class="mono"><code>obj_play_animeclip</code> / <code>obj_wait_animeclip</code><br><code>obj_set_animeclip_frame</code> / <code>speed</code><br><code>obj_set_pos</code> / <code>rot</code> / <code>alpha</code> / <code>obj_get_pos</code></td><td>${t("地图物件支持独立分层骨骼动画（30 FPS 帧基准）、坐标/旋转/透明度动画以及挂接粒子特效（<code>obj_play_effect</code> / <code>obj_attach_effect</code>）。所有状态改动都会自动记入操作历史，需要清空重放记录时调用 <code>clear_object_operation_records()</code>。", "Props support layered skeletal clips (30 FPS), transforms/alpha, and attached effects. State changes are recorded automatically; clear recorded history via <code>clear_object_operation_records()</code>.")}</td></tr>
              <tr><td>${t("物件标志位", "Object Flags")}</td><td class="mono"><code>obj_set_flag(name, flags)</code><br><code>obj_reset_flag(name, flags)</code></td><td>${t("常用 <a href=\"" + enumHref("map_obj_flag") + "\"><code>sora.map_obj_flag</code></a>：<code>HIDDEN</code>（隐藏）、<code>NO_COLLISION</code>（关闭碰撞）、<code>NAV_OBSTACLE</code>（寻路障碍）、<code>DISABLED</code>（停用）、<code>DOOR_KEEP_OPEN</code>（保持常开）。", "Common <code>sora.map_obj_flag</code> bits: <code>HIDDEN</code>, <code>NO_COLLISION</code>, <code>NAV_OBSTACLE</code>, <code>DISABLED</code>, <code>DOOR_KEEP_OPEN</code>.")}</td></tr>
              <tr><td>${t("宝箱开启", "Treasure Chests")}</td><td class="mono"><code>obj_tbox_get(name?)</code> vs <code>obj_tbox_open</code> / <code>close</code></td><td>${t("<code>obj_tbox_get</code> 执行完整开箱领奖（含弹窗与阻塞等待）；<code>obj_tbox_open</code>/<code>close</code> 仅切换外观状态，不发道具。", "<code>obj_tbox_get</code> runs the full loot + popup sequence; <code>obj_tbox_open</code>/<code>close</code> only toggles the visual lid state.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 触发器、场景分组、NPC/魔兽刷新与环境氛围", "2. Triggers, Streaming Groups, Spawns & Atmosphere")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("子功能", "Feature")}</th><th>${t("核心命令", "Key Commands")}</th><th>${t("用法说明", "Usage Notes")}</th></tr></thead>
            <tbody>
              <tr><td>${t("事件盒与调查点", "Triggers & LookPoints")}</td><td class="mono"><code>event_box_set_enable(name, 1/0)</code><br><code>set_lookpoint_enable(name, 1/0)</code></td><td>${t("按剧情进度动态启停地图触发区域与调查点（自动刷新碰撞体）。", "Dynamically enables/disables map event trigger boxes and LookPoints (auto-rebuilds colliders).")}</td></tr>
              <tr><td>${t("场景节点分组显隐", "Scene Group Loading")}</td><td class="mono"><code>group_set_noload(name)</code><br><code>group_reset_noload(name)</code><br><code>apply_noload_groups()</code></td><td>${t("用于大规模切换场景布景（如祭典装饰、废墟前后对比）：先批量排队 <code>set/reset_noload</code>，最后调用一次 <code>apply_noload_groups()</code> 阻塞提交生效。", "Swaps large scene layouts (e.g. festival decor): queue <code>set/reset_noload</code> calls, then commit once with <code>apply_noload_groups()</code>.")}</td></tr>
              <tr><td>${t("NPC / 魔兽 / 道具刷新", "NPC, Monster & Loot Tables")}</td><td class="mono"><code>load_npc_table</code> / <code>npc_arrange()</code><br><code>load_mons_table</code> / <code>mons_arrange()</code><br><code>field_item_arrange()</code></td><td>${t("推进剧情标志位后，调用 <code>npc_arrange()</code> 按新条件立即刷新全图 NPC 布局；切换时段或事件专用表则用 <code>load_npc_table</code>。", "Call <code>npc_arrange()</code> after toggling story flags to refresh NPC spawns, or swap tables via <code>load_npc_table</code>.")}</td></tr>
              <tr><td>${t("天气、光照与雾效", "Env, Lighting, Fog & Wind")}</td><td class="mono"><code>change_env(id)</code> / <code>reset_env(dur)</code><br><code>set_color</code> / <code>set_shadow_color</code> / <code>set_fog_param</code><br><code>set_wind_force</code> / <code>add_wind_field</code> / <code>set_rain_count_scale</code></td><td>${t("既可整体切换环境预设 <code>change_env</code>，也可局部微调雾距、阴影色、动态点光源亮度（<code>set_dynamic_light_intensity</code>）、降雨量与角色周围动态风场。", "Swap whole environment presets or fine-tune fog, tint, dynamic lights, rain density, and localized wind fields.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("3. 实战示例：开启机关桥梁 + 切换黄昏氛围 + 刷新 NPC", "3. Full Example: Activate Bridge Mechanism, Dusk Atmosphere & Refresh NPCs")}</h2>
          ${codeBlock(`-- ${t("1. 拉动机关拉杆并等待骨骼动画播放完毕", "1. Pull lever prop and wait for clip completion")}
sora.map.obj_play_animeclip("bridge_lever_01", "open", 0.1, sora.anime_play_flag.RESTART, 0)
sora.map.obj_wait_animeclip("bridge_lever_01", 0)

-- ${t("2. 解除门禁封锁并启用新的通道事件盒", "2. Open door, clear barrier collision, and enable corridor trigger")}
sora.map.obj_set_door_state("door_guild_01", sora.map_door_state.OPEN_FRONT)
sora.map.obj_set_flag("gate_barrier_01", sora.map_obj_flag.HIDDEN | sora.map_obj_flag.NO_COLLISION)
sora.map.event_box_set_enable("ev_after_bridge", 1)

-- ${t("3. 2 秒平滑过渡到黄昏色调与近景薄雾，同时刷新小地图探索区域", "3. Transition map tint and fog to dusk over 2s")}
sora.map.set_color(1.0, 0.85, 0.72, 1.0, 2.0, sora.curve.COSINE_IN_OUT)
sora.map.set_fog_param(0.95, 0.76, 0.58, 18.0, 140.0, 0.45, -10.0, 60.0, 2.0, sora.curve.COSINE_IN_OUT)

-- ${t("4. 置位剧情标志后刷新全图 NPC 与小地图标记", "4. Refresh NPCs and map markers after updating story flags")}
sora.sys.set_flag(4500)
sora.map.npc_arrange()
sora.event.update_markers()`, "Lua")}
        `,
      },
      {
        id: "mapjump",
        title: t("区域快传点", "Fast-Travel Spots"),
        summary: t("按区域解锁与注销快传点、剧情锁区置灰/恢复、高亮聚焦与状态重置", "Region unlocking/unregistration, story-lock grayout/restore, spot selection, and state resets"),
        keywords: "mapjump register_spot_by_region unregister_spot set_grayout set_grayout_by_region reset_grayout reset_grayout_by_area select_map register_notify reset_states",
        render: () => `
          <h1>${t("区域快传点", "Fast-Travel Spots")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("mapjump")}"><code>sora.mapjump.*</code></a>（9 条命令）管理游戏内大地图快速移动传点（Fast Travel）的两类状态：<strong>永久存档解锁状态</strong>（<code>register</code> / <code>unregister</code>）与<strong>临时剧情置灰锁定状态</strong>（<code>grayout</code>）。`,
            `<a href="${cmdHref("mapjump")}"><code>sora.mapjump.*</code></a> (9 commands) manages two layers of fast-travel state: <strong>persistent unlock state</strong> (<code>register</code> / <code>unregister</code>) and <strong>temporary story-lock grayout</strong> (<code>grayout</code>).`
          )}</p>

          <h2>${t("1. 全部 9 条命令分工表", "1. All 9 Commands Overview")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>API</th><th>${t("粒度", "Scope")}</th><th>${t("用途说明", "Purpose")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><a href="${cmdHref("mapjump", "register_spot_by_region")}"><code>register_spot_by_region(region_id)</code></a></td><td>${t("大区（永久）", "Region (Persistent)")}</td><td>${t("批量解锁该大区内全部默认传送点，写入存档。", "Unlocks all fast-travel spots in a region (persisted in save data).")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("mapjump", "unregister_spot")}"><code>unregister_spot(spot_id)</code></a></td><td>${t("单点（永久）", "Spot (Persistent)")}</td><td>${t("永久移除或收回指定传送点（例如随章节推进关闭的临时据点）。", "Removes an unlocked spot (e.g. a temporary story location).")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("mapjump", "register_notify")}"><code>register_notify()</code></a></td><td>${t("界面通知", "UI Banner")}</td><td>${t("在解锁新传点后向玩家弹出“已登录快速移动地点”横幅提示。", "Displays the 'Fast-travel spot registered' notification banner.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("mapjump", "set_grayout")}"><code>set_grayout(spot_id)</code></a> / <a href="${cmdHref("mapjump", "set_grayout_by_region")}"><code>set_grayout_by_region(region_id)</code></a></td><td>${t("单点 / 大区（临时）", "Spot / Region (Temp)")}</td><td>${t("将已解锁传点置灰禁止传送（例如主线紧迫剧情或特定迷宫锁区期间）。", "Temporarily disables travel to unlocked spots during story-locked sequences.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("mapjump", "reset_grayout")}"><code>reset_grayout(spot_id)</code></a> / <a href="${cmdHref("mapjump", "reset_grayout_by_area")}"><code>reset_grayout_by_area(area_id)</code></a></td><td>${t("单点 / 片区", "Spot / Area")}</td><td>${t("解除单个传送点或整个片区的置灰限制。", "Re-enables a single grayed-out spot or an entire area.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("mapjump", "select_map")}"><code>select_map(spot_id)</code></a> / <a href="${cmdHref("mapjump", "reset_states")}"><code>reset_states()</code></a></td><td>${t("界面 / 全局", "UI / Global")}</td><td>${t("<code>select_map</code> 预先将快传界面光标定位到指定传点；<code>reset_states</code> 一键清空所有临时置灰与界面状态。", "<code>select_map</code> pre-highlights a spot in the map UI; <code>reset_states</code> clears all temporary lockouts.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：首次进城解锁 + 紧迫剧情锁区与恢复", "2. Full Example: Region Unlock & Story-Lock Grayout Cycle")}</h2>
          ${codeBlock(`-- ${t("进入新大区时批量解锁传送点并弹出提示横幅", "Unlock a new region's spots on first arrival and notify player")}
if not sora.sys.flag(3100) then
    sora.sys.set_flag(3100)
    sora.mapjump.register_spot_by_region(101)
    sora.mapjump.register_notify()
end

-- ${t("主线紧急事件开始：暂时禁用全区快传，仅保留当前据点可见但不可飞离", "Urgent story sequence: temporarily lock out region fast travel")}
sora.mapjump.set_grayout_by_region(101)

-- ${t("事件解决后一键恢复所有快传点可用状态", "Restore all fast-travel spots once the crisis concludes")}
sora.mapjump.reset_states()`, "Lua")}
        `,
      },
    ],
  };
});
