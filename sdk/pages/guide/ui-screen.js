"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, callout, tableWrap, cmdHref, enumHref } = SdkDocs;

  return {
    title: t("界面与画面", "UI & Screen"),
    pages: [
      {
        id: "ui",
        title: t("过场 UI、分镜窗与教学提示", "Cutscene UI, Cutins & Help"),
        summary: t("电影黑边、按键等待、离屏 3D Cutin 分镜窗、地名横幅与三类教学提示", "Cinema bars, button prompts, offscreen 3D cutin windows, area banners, and tutorial popups"),
        keywords: "ui cinema_frame wait_button cutin create_cutin set_cutin_vertex cutin_add_chr open_cutin close_cutin help realtime_help mapname tips ui_cutin_size ui_cutin_corner",
        render: () => `
          <h1>${t("过场 UI、分镜窗与教学提示", "Cutscene UI, Cutins & Help")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("ui")}"><code>sora.ui.*</code></a>（20 条命令）聚合了过场界面演出相关的五大功能：电影黑边、自定义按键等待提示、离屏 3D Cutin 分镜窗（支持任意四边形斜切与独立相机）、区域地名横幅以及图文/实时悬浮/定时三类教学提示。`,
            `<a href="${cmdHref("ui")}"><code>sora.ui.*</code></a> (20 commands) covers five cutscene HUD features: cinema letterbox bars, custom confirm prompts, offscreen 3D Cutin windows (with arbitrary quad vertices), area name banners, and three tutorial/tip popup styles.`
          )}</p>

          <h2>${t("1. 过场 HUD 与教学提示对比", "1. Cutscene HUD & Tutorial Popups")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("功能", "Feature")}</th><th>${t("核心命令", "Key Commands")}</th><th>${t("阻塞与交互特性", "Blocking & Behavior")}</th></tr></thead>
            <tbody>
              <tr><td>${t("电影黑边", "Cinema Frame")}</td><td class="mono"><code>open_cinema_frame()</code> / <code>close_cinema_frame()</code></td><td>${t("非阻塞；收起探索 UI 并平滑拉入上下黑边，剧情结束前务必成对关闭。", "Non-blocking; slides in top/bottom cinema bars. Always close before event ends.")}</td></tr>
              <tr><td>${t("地名横幅", "Area Banner")}</td><td class="mono"><code>mapname_effect(name, x, y, dur?)</code> + <code>mapname_effect_wait()</code></td><td>${t("<code>mapname_effect</code> 异步启动，需要阻塞等播完时配对 <code>mapname_effect_wait()</code>。", "Starts asynchronously; pair with <code>mapname_effect_wait()</code> to block.")}</td></tr>
              <tr><td>${t("按键等待提示", "Button Prompt")}</td><td class="mono"><code>wait_button(x, y, show_icon?, se_id?, text?)</code></td><td>${t("阻塞至玩家按确认/关闭键，适合全屏插画或 CG 展示后的手动翻页。", "Yields until player confirms; ideal for holding on a full-screen illustration.")}</td></tr>
              <tr><td>${t("图文教学窗", "Modal Help")}</td><td class="mono"><code>is_help_unlock</code> / <code>help_unlock(id, announce?)</code> / <code>show_help(id, battle_help?, x?, y?)</code></td><td>${t("<code>show_help</code> 弹出完整图文教程并阻塞至关闭；<code>announce</code> 为整数 <code>1</code>/<code>0</code> 控制是否弹解锁横幅。", "<code>show_help</code> blocks until dismissed; <code>announce</code> is integer <code>1</code>/<code>0</code>.")}</td></tr>
              <tr><td>${t("悬浮实时教学 & Tips", "Realtime Help & Tips")}</td><td class="mono"><code>show_realtime_help(id)</code> / <code>close_realtime_help()</code> / <code>show_tips(id, sec)</code></td><td>${t("均不打断玩家操作；<code>realtime_help</code> 需手动关闭，<code>show_tips</code> 到秒数后自动消失。", "Non-blocking; dismiss <code>realtime_help</code> explicitly, while <code>show_tips</code> auto-expires.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 离屏 3D Cutin 分镜窗完整流程", "2. Offscreen 3D Cutin Window Workflow")}</h2>
          <p>${t(
            "Cutin 窗口会将指定角色渲染到独立的离屏渲染目标（分辨率由 <a href=\"" + enumHref("ui_cutin_size") + "\"><code>sora.ui_cutin_size</code></a> 指定：`SIZE_256`、`SIZE_512`、`SIZE_1024`、`SIZE_1920X1080`），并允许通过 <a href=\"" + cmdHref("ui", "set_cutin_vertex") + "\"><code>set_cutin_vertex</code></a> 单独动画化四个角点（<a href=\"" + enumHref("ui_cutin_corner") + "\"><code>TOP_LEFT</code> / <code>TOP_RIGHT</code> / <code>BOTTOM_LEFT</code> / <code>BOTTOM_RIGHT</code></a>）以做出漫画斜切分镜效果：",
            "Cutin windows render selected actors into an offscreen buffer sized via <a href=\"" + enumHref("ui_cutin_size") + "\"><code>sora.ui_cutin_size</code></a> and let you animate each of the four corners (<a href=\"" + enumHref("ui_cutin_corner") + "\"><code>sora.ui_cutin_corner</code></a>) for slanted comic-panel framing:"
          )}</p>
          ${codeBlock(`local cutin_id = 0
-- ${t("1. 创建 512x512 离屏分镜窗，设置背景色并注册要渲染的角色", "1. Create 512x512 offscreen cutin, set backdrop color, and add actor")}
sora.ui.create_cutin(cutin_id, sora.ui_cutin_size.SIZE_512, -1)
sora.ui.set_cutin_back_color(cutin_id, 0.08, 0.12, 0.22, 0)
sora.ui.cutin_add_chr(cutin_id, sora.chara.SCHERA)

-- ${t("2. 配置斜切四边形的四个顶点（1920x1080 参考坐标系）", "2. Position the 4 corners for a slanted panel (1920x1080 reference)")}
sora.ui.set_cutin_vertex(cutin_id, sora.ui_cutin_corner.TOP_LEFT, 1280.0, 140.0, 0.0)
sora.ui.set_cutin_vertex(cutin_id, sora.ui_cutin_corner.TOP_RIGHT, 1820.0, 140.0, 0.0)
sora.ui.set_cutin_vertex(cutin_id, sora.ui_cutin_corner.BOTTOM_LEFT, 1220.0, 560.0, 0.0)
sora.ui.set_cutin_vertex(cutin_id, sora.ui_cutin_corner.BOTTOM_RIGHT, 1760.0, 560.0, 0.0)

-- ${t("3. 0.25 秒展开窗口、展示台词后收起关闭", "3. Open over 0.25s, deliver line, then close")}
sora.ui.open_cutin(cutin_id, 0.25)
sora.mes.talk(sora.chara.SCHERA, "${t("通信线路接通了，能听到吗？", "Comms are live—can you hear me?")}")
sora.mes.wait_prompt()
sora.mes.close_wait()
sora.ui.close_cutin(cutin_id, 0.25)`, "Lua")}

          <h2>${t("3. 地名演出与一次性教学解锁", "3. Area Banner & One-Time Tutorial Unlock")}</h2>
          ${codeBlock(`sora.ui.open_cinema_frame()
sora.ui.mapname_effect("${t("洛连特市", "Rolent")}", 0.0, 0.0, 3.0)
sora.ui.mapname_effect_wait()
sora.ui.close_cinema_frame()

-- ${t("首次触发时解锁并弹出图文教学（announce = 1 弹出解锁提示）", "Unlock and display tutorial once (announce = 1 shows unlock banner)")}
if sora.ui.is_help_unlock(10) == 0 then
    sora.ui.help_unlock(10, 1)
    sora.ui.show_help(10, 0)
end`, "Lua")}
        `,
      },
      {
        id: "portrait",
        title: t("2D 立绘与插图", "2D Portraits & Cut-ins"),
        summary: t("32 个独立贴图槽位（0..31）、居中/层级/色彩缩放动画与资源释放规范", "32 texture slots (0..31), centering, render layers, transform/color curves, and release hygiene"),
        keywords: "portrait create show hide alpha pos scale color top_most render_layer release portrait_layer",
        render: () => `
          <h1>${t("2D 立绘与插图", "2D Portraits & Cut-ins")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("portrait")}"><code>sora.portrait.*</code></a>（10 条命令）管理 <strong>32 个独立 2D 贴图槽位（<code>id = 0..31</code>，对应 C++ <code>CommandPortrait::IdCount = 0x20</code>）</strong>，用于叠加剧情 CG、物品特写、报纸/信件与 2D 立绘。`,
            `<a href="${cmdHref("portrait")}"><code>sora.portrait.*</code></a> (10 commands) manages <strong>32 independent 2D texture slots (<code>id = 0..31</code>, C++ <code>CommandPortrait::IdCount = 0x20</code>)</strong> for event CGs, item close-ups, letters, and 2D portraits.`
          )}</p>

          <h2>${t("1. 生命周期与全部变换通道", "1. Lifecycle & Animation Channels")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("阶段 / 命令", "Stage / Command")}</th><th>${t("参数与行为细节", "Parameters & Behavior")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><a href="${cmdHref("portrait", "create")}"><code>create(id, path, x?, y?, w?, h?, centered?)</code></a></td><td>${t("加载贴图到槽位 <code>0..31</code>。坐标与宽高传 <code>-1</code> 表示沿用贴图原始尺寸/默认位置；<code>centered</code> 为整数（<code>1</code>=以中心为锚点，<code>0</code>=左上角）。创建后默认隐藏。", "Loads texture into slot <code>0..31</code>. Passing <code>-1</code> uses default placement/native size; <code>centered</code> is integer <code>1</code> (center anchor) or <code>0</code> (top-left). Starts hidden.")}</td></tr>
              <tr><td class="mono"><a href="${cmdHref("portrait", "set_render_layer")}"><code>set_render_layer(id, kind)</code></a> / <a href="${cmdHref("portrait", "set_top_most")}"><code>set_top_most(id)</code></a></td><td>${t("在 <a href=\"" + enumHref("portrait_layer") + "\"><code>sora.portrait_layer.DEFAULT</code></a>（常规层，位于对话框下方）与 <code>FRONT</code>（前景层，压在对话框上方）间切换；同层多张图可用 <code>set_top_most</code> 置顶。", "Switches between <code>DEFAULT</code> (below dialogue box) and <code>FRONT</code> (above dialogue box); <code>set_top_most</code> brings a slot forward within its layer.")}</td></tr>
              <tr><td class="mono"><code>set_alpha</code> / <code>set_pos</code> / <code>set_scale</code> / <code>set_color</code></td><td>${t("四条非阻塞插值通道，均可指定过渡秒数 <code>duration</code> 与 <a href=\"" + enumHref("curve") + "\"><code>sora.curve</code></a> 缓动曲线，可同时并行叠加（例如淡入同时微幅推进缩放）。", "Four non-blocking tween channels taking <code>duration</code> (seconds) and <code>sora.curve</code>; all four can run concurrently.")}</td></tr>
              <tr><td class="mono"><code>show</code> / <code>hide</code> / <code>release</code></td><td>${t("<code>hide(id)</code> 仅隐藏但保留 GPU 贴图以便反复展示；彻底不再使用时必须调用 <code>release(id)</code> 卸载显存资源。", "<code>hide(id)</code> keeps texture resident for reuse; always call <code>release(id)</code> when done to free GPU memory.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：居中特写 + 推镜淡入 + 按键确认 + 异常兜底释放", "2. Full Example: Centered Zoom-In CG with Guaranteed Release")}</h2>
          ${codeBlock(`local slot = 0
-- ${t("用 on_end 确保即使剧情被强停或报错，贴图槽位也能自动释放", "Guard texture release with on_end against errors or forced stops")}
local cleanup = sora.task.on_end(function()
    sora.portrait.hide(slot)
    sora.portrait.release(slot)
end)

-- ${t("centered = 1 以屏幕中心为锚点创建全屏插画", "centered = 1 anchors the CG at its center")}
sora.portrait.create(slot, "visual/c_event01", 960.0, 540.0, 1920.0, 1080.0, 1)
sora.portrait.set_render_layer(slot, sora.portrait_layer.DEFAULT)
sora.portrait.set_alpha(slot, 0.0, 0.0)
sora.portrait.set_scale(slot, 1.06, 1.06, 0.0)
sora.portrait.show(slot)

-- ${t("并行执行 0.5 秒淡入 + 轻微拉远缩放（非阻塞，随后等待过渡）", "Run 0.5s fade-in and subtle zoom-out concurrently")}
sora.portrait.set_alpha(slot, 1.0, 0.5, sora.curve.EASE_OUT)
sora.portrait.set_scale(slot, 1.0, 1.0, 0.8, sora.curve.COSINE_IN_OUT)
sora.sys.wait(0.8)

-- ${t("等待玩家按确认键后淡出", "Hold until player presses confirm, then fade out")}
sora.ui.wait_button(1760.0, 980.0, 1)
sora.portrait.set_alpha(slot, 0.0, 0.4, sora.curve.EASE_IN)
sora.sys.wait(0.4)

sora.portrait.hide(slot)
sora.portrait.release(slot)
cleanup:cancel()`, "Lua")}

          ${callout("warn", t("常见陷阱", "Common Pitfalls"), t(
            "<ul><li><strong><code>set_alpha</code> / <code>set_pos</code> 不会自动阻塞</strong>：必须在需要等动画结束处显式调用 <code>sora.sys.wait(duration)</code>。</li><li><strong>忘记 <code>release</code></strong>：仅调用 <code>hide</code> 不会释放贴图资源，也不要越界使用大于 31 的槽位号。</li></ul>",
            "<ul><li><strong>Tweens are non-blocking</strong>: Explicitly call <code>sora.sys.wait(duration)</code> when you need to wait for a fade or move to complete.</li><li><strong>Leaking slots</strong>: <code>hide</code> does not unload textures; always call <code>release</code>, and keep slot IDs within <code>0..31</code>.</li></ul>"
          ))}
        `,
      },
      {
        id: "fade",
        title: t("画面淡入淡出", "Screen Fades"),
        summary: t("fade_in 目标透明度方向、3 种转场模式（黑/白/截屏）、多图层与等待规则", "fade_in alpha direction, BLACK/WHITE/TARGET modes, layers, and wait rules"),
        keywords: "fade fade_in fade_wait fade_wait_capture fade_mode black white target transition",
        render: () => `
          <h1>${t("画面淡入淡出", "Screen Fades")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("fade")}"><code>sora.fade.*</code></a>（3 条命令）控制全屏淡入淡出与跨镜头截屏叠化转场。初学者最容易混淆的是<strong>统一由 <code>fade_in</code> 同时负责淡出和淡入，方向完全由 <code>alpha</code> 目标不透明度决定</strong>。`,
            `<a href="${cmdHref("fade")}"><code>sora.fade.*</code></a> (3 commands) handles full-screen fades and cross-dissolve captures. Note that <strong><code>fade_in</code> performs both fade-out and fade-in—the direction is controlled solely by target <code>alpha</code></strong>.`
          )}</p>

          <h2>${t("1. 参数与模式语义", "1. Parameters & Modes")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("概念 / 常量", "Item")}</th><th>${t("精确含义", "Exact Semantics")}</th></tr></thead>
            <tbody>
              <tr><td class="mono"><code>alpha = 1.0</code></td><td>${t("<strong>遮蔽画面（淡出到黑/白幕）</strong>：不透明度升至 100%，画面完全被遮罩覆盖。", "<strong>Fade out to solid cover</strong>: raises overlay opacity to 100%.")}</td></tr>
              <tr><td class="mono"><code>alpha = 0.0</code></td><td>${t("<strong>显现画面（淡入恢复清晰）</strong>：不透明度降至 0%，恢复正常游戏画面（也是参数默认值）。", "<strong>Fade in to clear screen</strong>: lowers overlay opacity to 0% (default).")}</td></tr>
              <tr><td class="mono"><code>sora.fade_mode.BLACK</code> (0)</td><td>${t("经典黑幕淡入/淡出（转场、时间流逝、地图切换前遮挡）。", "Standard black screen fade for scene transitions and time skips.")}</td></tr>
              <tr><td class="mono"><code>sora.fade_mode.WHITE</code> (1)</td><td>${t("白幕闪光/回忆切入（强光爆发、进入回忆或白屏转场）。", "White flash / flashback fade.")}</td></tr>
              <tr><td class="mono"><code>sora.fade_mode.TARGET</code> (2)</td><td>${t("截屏叠化（Crossfade）：捕获当前帧纹理作为遮罩再逐渐淡出，实现新旧机位无缝叠化；发起捕获后可配 <a href=\"" + cmdHref("fade", "fade_wait_capture") + "\"><code>fade_wait_capture()</code></a> 确保抓帧完成再切镜头。", "Capture cross-dissolve: freezes the current frame as an overlay and fades it away over the new scene. Use <code>fade_wait_capture()</code> before moving the camera.")}</td></tr>
              <tr><td class="mono"><code>index</code>（图层，默认 <code>0</code>）</td><td>${t("指定淡入淡出通道图层；配对调用 <code>fade_wait(index)</code> 时须传入相同的图层号。", "Fade layer index (default <code>0</code>); pass the same index to <code>fade_wait(index)</code>.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：黑屏重排站位与截屏叠化切镜", "2. Full Examples: Black-Screen Restage & Cross-Dissolve Cut")}</h2>
          ${codeBlock(`-- ${t("场景 A：黑屏遮挡期间瞬移角色并恢复画面", "Case A: Reposition actors behind a solid black fade")}
sora.fade.fade_in(0.5, sora.fade_mode.BLACK, 1.0)
sora.fade.fade_wait()

sora.chr.set_pos(sora.chara.ESTELLE, 10.0, 0.0, -5.0, 180.0)
sora.chr.set_pos(sora.chara.JOSHUA, 11.2, 0.0, -5.0, 180.0)

sora.fade.fade_in(0.5, sora.fade_mode.BLACK, 0.0)
sora.fade.fade_wait()

-- ${t("场景 B：截屏叠化（先抓当前帧，再瞬切机位并 0.8 秒叠化）", "Case B: Cross-dissolve cut using TARGET capture mode")}
sora.fade.fade_in(0.0, sora.fade_mode.TARGET, 1.0)
sora.fade.fade_wait_capture()

sora.camera.eye(5.0, 2.2, 8.0, 0.0)
sora.camera.lookat(0.0, 1.2, 0.0, 0.0)

sora.fade.fade_in(0.8, sora.fade_mode.TARGET, 0.0)
sora.fade.fade_wait()`, "Lua")}
        `,
      },
      {
        id: "screen-fx",
        title: t("画面滤镜与景深", "Screen Filters & DoF"),
        summary: t("DoF 景深追焦、4 种动态模糊、单色回忆、反相、地图压暗遮罩与定格滤镜", "Actor-tracking DoF, 4 motion blur modes, monotone, negaposi, map mask, and pause filter"),
        keywords: "screen dof blur radial line camera monotone negaposi map_mask pause_filter postprocess",
        render: () => `
          <h1>${t("画面滤镜与景深", "Screen Filters & DoF")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("screen")}"><code>sora.screen.*</code></a>（24 条命令）提供六大后处理子系统：镜头景深（DoF）、动态/径向/线性模糊、单色回忆调色、负片反相、背景压暗遮罩（Map Mask）与定格模糊滤镜。所有后处理均为全局状态，<strong>演出结束必须显式关闭或归零强度</strong>。`,
            `<a href="${cmdHref("screen")}"><code>sora.screen.*</code></a> (24 commands) exposes six post-processing subsystems: Depth of Field, camera/radial/linear blur, monotone grading, negaposi inversion, map dimming masks, and pause blur. All are global states that <strong>must be explicitly reset when a cutscene ends</strong>.`
          )}</p>

          <h2>${t("1. 六大后处理子系统速查", "1. Six Post-Processing Subsystems")}</h2>
          ${tableWrap(`<table class="tbl">
            <thead><tr><th>${t("子系统", "Subsystem")}</th><th>${t("核心命令", "Key Commands")}</th><th>${t("关键参数与注意事项", "Parameters & Notes")}</th></tr></thead>
            <tbody>
              <tr><td>${t("镜头景深（DoF）", "Depth of Field")}</td><td class="mono"><code>dof_set_enable(1/0)</code><br><code>dof_set_focus_chr</code> / <code>focus_pos</code> / <code>focus_camera_look</code><br><code>dof_set_focus_range</code> / <code>blur_level</code></td><td>${t("开关与 <code>follow</code> 均为整数 <code>1</code>/<code>0</code>；可指定骨骼名（如 <code>\"Head\"</code>）与偏移，并用 <code>dof_set_focus_range(near, far)</code> 与 <code>near/far_fade_exp</code> 细调焦外衰减。", "<code>enabled</code> and <code>follow</code> are integers (<code>1</code>/<code>0</code>). Supports bone focus (e.g. <code>\"Head\"</code>), focus range, and near/far falloff exponents.")}</td></tr>
              <tr><td>${t("动态模糊（4 种）", "Motion Blur (4 Modes)")}</td><td class="mono"><code>blur_set_camera</code> / <code>blur_set_radial</code><br><code>blur_attach_chr</code> / <code>blur_set_line</code><br><code>blur_end(dur)</code> / <code>blur_set_default(dur)</code></td><td>${t("均带 <code>fade_in</code> / <code>sustain</code> / <code>fade_out</code> 三段包络；<code>blur_set_radial</code> 用 <code>world_space</code> 切换世界/屏幕坐标，<code>blur_attach_chr</code> 自动跟随角色骨骼。", "All use a <code>fade_in</code> / <code>sustain</code> / <code>fade_out</code> envelope; <code>blur_attach_chr</code> tracks an actor bone, and <code>blur_set_line</code> stretches along an angle.")}</td></tr>
              <tr><td>${t("单色回忆滤镜", "Monotone Tint")}</td><td class="mono"><code>monotone_set_mul_color(r, g, b)</code><br><code>monotone_set_add_color(r, g, b)</code><br><code>monotone_set_intensity(val, dur?, curve?)</code></td><td>${t("<strong>必须同时把 <code>intensity</code> 设为 &gt; 0（如 <code>1.0</code>）才会生效</strong>，仅设置 mul/add 颜色不会改变画面；退出回忆时将 <code>intensity</code> 淡回 <code>0.0</code>。", "<strong>Requires <code>monotone_set_intensity(&gt;0)</code> to become visible</strong>; setting mul/add colors alone has no effect until intensity is raised.")}</td></tr>
              <tr><td>${t("负片反相", "Negaposi")}</td><td class="mono"><code>negaposi_set_intensity(val, dur?, curve?)</code></td><td>${t("用于震撼/黑化/时停反转瞬间，0.0 原色、1.0 完全反相。", "Color-inversion flash for shock or time-stop moments (0.0 normal, 1.0 inverted).")}</td></tr>
              <tr><td>${t("地图背景遮罩", "Map Mask")}</td><td class="mono"><code>map_mask_set_color(r, g, b)</code><br><code>map_mask_set_intensity(val, dur?, curve?)</code></td><td>${t("仅压暗/染色场景地图背景，前景角色保持正常光照（S 战技与戏剧特写常用）。", "Dims or tints the map background while keeping foreground actors lit (common in S-Crafts).")}</td></tr>
              <tr><td>${t("定格模糊滤镜", "Pause Filter")}</td><td class="mono"><code>pause_filter_on(dur, curve?)</code> / <code>pause_filter_off(dur)</code> / <code>is_pause_filter_active()</code></td><td>${t("战技切入或暂停回忆时的全屏柔和滤镜，可通过 <code>is_pause_filter_active()</code> 查询当前状态。", "Soft full-screen freeze/craft filter; query state with <code>is_pause_filter_active()</code>.")}</td></tr>
            </tbody>
          </table>`)}

          <h2>${t("2. 实战示例：角色追焦景深 + 回忆单色调色与退出复原", "2. Full Example: Tracking DoF + Sepia Flashback with Cleanup")}</h2>
          ${codeBlock(`-- ${t("1. 开启角色头部追焦景深（enabled=1, follow=1）", "1. Enable DoF tracking Estelle's Head bone (enabled=1, follow=1)")}
sora.screen.dof_set_enable(1)
sora.screen.dof_set_focus_chr(
    sora.chara.ESTELLE, "Head", 0.0, 0.0, 0.0,
    1, 0.5, sora.curve.COSINE_IN_OUT
)
sora.screen.dof_set_focus_range(0.5, 4.0, 0.5, sora.curve.COSINE_IN_OUT)
sora.screen.dof_set_blur_level(0.65, 0.5, sora.curve.EASE_OUT)

-- ${t("2. 叠加怀旧棕褐回忆滤镜（先配颜色再拉起强度）", "2. Apply sepia flashback grading (set colors then raise intensity)")}
sora.screen.monotone_set_mul_color(0.96, 0.86, 0.68)
sora.screen.monotone_set_add_color(0.04, 0.02, 0.0)
sora.screen.monotone_set_intensity(0.85, 0.6, sora.curve.LINEAR)

sora.sys.wait(2.5)

-- ${t("3. 演出结束，平滑复原全部后处理状态", "3. Smoothly restore all post-processing on exit")}
sora.screen.monotone_set_intensity(0.0, 0.5, sora.curve.LINEAR)
sora.screen.dof_set_blur_level(0.0, 0.4, sora.curve.EASE_IN)
sora.sys.wait(0.5)
sora.screen.dof_set_enable(0)`, "Lua")}
        `,
      },
    ],
  };
});
