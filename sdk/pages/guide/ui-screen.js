"use strict";

SdkDocs.registerGuideGroup((lang) => {
  const isEn = lang === "en";
  const t = (zh, en) => (isEn ? en : zh);
  const { codeBlock, cmdHref, enumHref } = SdkDocs;

  return {
    title: t("界面与画面", "UI & Screen"),
    pages: [
      {
        id: "ui",
        title: t("过场 UI、分镜窗与教学提示", "Cutscene UI, Cutins & Help"),
        summary: t("sora.ui.* 电影黑边、离屏 Cutin 通信窗、地名横幅与教学提示", "Cinema bars, offscreen cutin windows, map banners, and help popups via sora.ui.*"),
        keywords: "ui cinema_frame cutin help realtime_help mapname tips ui_cutin_size ui_cutin_corner",
        render: () => `
          <h1>${t("过场 UI、分镜窗与教学提示", "Cutscene UI, Cutins & Help")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("ui")}"><code>sora.ui.*</code></a>（20 条命令）提供上下电影黑边（Cinema Frame）、离屏渲染 Cutin 分镜窗、区域地名横幅与图文/悬浮教学提示。`,
            `<a href="${cmdHref("ui")}"><code>sora.ui.*</code></a> (20 commands) provides cinema letterbox bars, offscreen cutin windows, area name banners, and tutorial/realtime help popups.`
          )}</p>
          <h2>${t("电影黑边与区域地名横幅", "Cinema Frame & Area Name Banner")}</h2>
          ${codeBlock(`sora.ui.open_cinema_frame()
sora.ui.mapname_effect("${t("洛连特市", "Rolent")}", 0.0, 0.0, 3.0)
sora.ui.mapname_effect_wait()
sora.ui.close_cinema_frame()`, "Lua")}
          <h2>${t("解锁并弹出教学提示", "Unlocking & Showing Tutorials")}</h2>
          ${codeBlock(`if sora.ui.is_help_unlock(10) == 0 then
    sora.ui.help_unlock(10, true)
    sora.ui.show_help(10)
end`, "Lua")}
          <p>${t(
            `相关枚举：<a href="${enumHref("ui_cutin_size")}"><code>sora.ui_cutin_size</code></a>、<a href="${enumHref("ui_cutin_corner")}"><code>sora.ui_cutin_corner</code></a>、<a href="${enumHref("note_menu_tab")}"><code>sora.note_menu_tab</code></a>。`,
            `Related enums: <a href="${enumHref("ui_cutin_size")}"><code>sora.ui_cutin_size</code></a>, <a href="${enumHref("ui_cutin_corner")}"><code>sora.ui_cutin_corner</code></a>, <a href="${enumHref("note_menu_tab")}"><code>sora.note_menu_tab</code></a>.`
          )}</p>
        `,
      },
      {
        id: "portrait",
        title: t("2D 立绘与插图", "2D Portraits & Cut-ins"),
        summary: t("sora.portrait.* 创建、淡入、位移缩放与释放 2D 插图", "Creating, fading, animating, and releasing 2D overlays via sora.portrait.*"),
        keywords: "portrait create show hide alpha pos scale release portrait_layer",
        render: () => `
          <h1>${t("2D 立绘与插图", "2D Portraits & Cut-ins")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("portrait")}"><code>sora.portrait.*</code></a> 用于在屏幕上叠加剧情插图、物品特写或 2D 立绘，支持坐标、缩放、染色、透明度曲线与渲染层级（<a href="${enumHref("portrait_layer")}"><code>sora.portrait_layer</code></a>）。`,
            `<a href="${cmdHref("portrait")}"><code>sora.portrait.*</code></a> displays 2D event illustrations and portrait cut-ins with animated position, scale, tint, alpha, and render layers (<a href="${enumHref("portrait_layer")}"><code>sora.portrait_layer</code></a>).`
          )}</p>
          ${codeBlock(`sora.portrait.create(0, "visual/c_event01", 0.0, 0.0, 1920.0, 1080.0, true)
sora.portrait.set_alpha(0, 0.0, 0.0)
sora.portrait.show(0)

-- ${t("0.4 秒缓出淡入显示", "Fade in over 0.4s with ease-out")}
sora.portrait.set_alpha(0, 1.0, 0.4, sora.curve.EASE_OUT)
sora.sys.wait(2.0)

-- ${t("淡出并释放资源", "Fade out and release")}
sora.portrait.set_alpha(0, 0.0, 0.4, sora.curve.EASE_IN)
sora.sys.wait(0.4)
sora.portrait.hide(0)
sora.portrait.release(0)`, "Lua")}
        `,
      },
      {
        id: "fade",
        title: t("画面淡入淡出", "Screen Fades"),
        summary: t("sora.fade.fade_in / fade_wait 与黑白转场模式", "Black/white screen transitions via sora.fade.*"),
        keywords: "fade fade_in fade_wait fade_mode black white transition",
        render: () => `
          <h1>${t("画面淡入淡出", "Screen Fades")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("fade")}"><code>sora.fade.*</code></a> 负责全屏黑幕、白幕与截屏转场，模式枚举见 <a href="${enumHref("fade_mode")}"><code>sora.fade_mode</code></a>。`,
            `<a href="${cmdHref("fade")}"><code>sora.fade.*</code></a> drives full-screen black, white, and capture transitions (<a href="${enumHref("fade_mode")}"><code>sora.fade_mode</code></a>).`
          )}</p>
          ${codeBlock(`-- ${t("0.5 秒淡出至全黑（alpha = 1.0）", "Fade out to solid black (alpha = 1.0) in 0.5s")}
sora.fade.fade_in(0.5, sora.fade_mode.BLACK, 1.0)
sora.fade.fade_wait()

-- ${t("黑屏期间调整角色站位", "Reposition actors while screen is black")}
sora.chr.set_pos(sora.chara.ESTELLE, 10.0, 0.0, -5.0, 180.0)

-- ${t("0.5 秒恢复画面（alpha = 0.0）", "Fade back to clear (alpha = 0.0)")}
sora.fade.fade_in(0.5, sora.fade_mode.BLACK, 0.0)
sora.fade.fade_wait()`, "Lua")}
        `,
      },
      {
        id: "screen-fx",
        title: t("画面滤镜与景深", "Screen Filters & DoF"),
        summary: t("sora.screen.* 景深聚焦（DoF）、径向模糊与单色回忆滤镜", "Depth of Field, radial blur, and monotone filters via sora.screen.*"),
        keywords: "screen dof blur radial monotone filter postprocess",
        render: () => `
          <h1>${t("画面滤镜与景深", "Screen Filters & DoF")}</h1>
          <p class="doc-lead">${t(
            `<a href="${cmdHref("screen")}"><code>sora.screen.*</code></a> 控制全屏后处理，包括景深（DoF）自动追焦角色、相机/径向动态模糊与回忆单色调色。`,
            `<a href="${cmdHref("screen")}"><code>sora.screen.*</code></a> controls full-screen post-processing: actor-tracking Depth of Field, radial/camera blur, and monotone flashback grading.`
          )}</p>
          <h2>${t("角色追焦景深（DoF）", "Actor-Tracking Depth of Field")}</h2>
          ${codeBlock(`sora.screen.dof_set_enable(true)
sora.screen.dof_set_focus_chr(sora.chara.ESTELLE, "head", 0.0, 0.0, 0.0, true, 0.5, sora.curve.EASE_OUT)
sora.screen.dof_set_blur_level(0.6, 0.5, sora.curve.EASE_OUT)

sora.sys.wait(2.0)
sora.screen.dof_set_enable(false)`, "Lua")}
          <h2>${t("单色回忆色调", "Monotone Flashback Tint")}</h2>
          ${codeBlock(`sora.screen.monotone_set_mul_color(0.95, 0.88, 0.72)
sora.screen.monotone_set_add_color(0.05, 0.03, 0.0)`, "Lua")}
        `,
      },
    ],
  };
});
