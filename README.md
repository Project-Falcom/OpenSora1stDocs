# OpenSora1st 在线文档

本仓库包含**玩家游戏说明书**与**Lua 脚本 SDK 开发文档**两套文档界面，各自顶部均内置切换入口（在线与本地 `file://` 打开均可一键互跳）：

1. **玩家游戏说明书**：<https://project-falcom.github.io/OpenSora1stDocs/>（入口 `index.html`）
2. **Lua 脚本 SDK 开发文档（中英双语）**：<https://project-falcom.github.io/OpenSora1stDocs/sdk/>（入口 `sdk/index.html`）

## 玩家游戏说明书（`/`）

面向玩家的《空之轨迹 the 1st》游戏系统说明书，按 1920×1080 羊皮卷手册风格排版：

- **AT BAR**：AT 的初始化、时间流动、行动后的计算、延迟修正、AT 延迟与提前、插队，以及 AT 奖励的种类、出现机率、升级与夺取。
- **我方战技**：8 名角色全部战技与 S 战技的游戏内说明、范围形状与尺寸、消耗、延迟、威力、晕眩倍率、习得等级、效果明细与全部字段。
- **敌方技能**：319 个敌人与客串 AI 脚本中登记的 1408 个技能，按魔兽、人物·头目、同伴·客串、通用分类。

### 手册快捷键

| 按键 | 作用 |
| --- | --- |
| Q／E | 切换顶部章节 |
| W／S | 切换左侧小节 |
| / | 聚焦左上角全局搜索框 |

## Lua 脚本 SDK 开发文档（`/sdk/`）

面向 Mod 作者与脚本开发者的独立响应式技术文档站（支持中英双语切换、浅色/深色主题、`Ctrl+K` / `/` 全局检索、代码块高亮与一键复制）：

- **开发指南**：10 大单一领域分类、41 篇单主题双语文档（快速上手、运行时与数据、剧情与对话、界面与画面、角色/镜头与特效、地图与传送、音频与语音、RPG 玩法与存档、战斗系统、工具链与调试）。
- **API 参考**：统一 10 领域分类，全量 27 个非空命令组、763 条脚本命令（`chr`/`btl`/`map`/`sys`/`camera`/`sound` 6 个大组按语义子分节接入右侧目录）。
- **枚举与常量**：统一 10 领域分类，84 组经 C++ 源码核对的枚举与位掩码常量表（含反向 API 引用索引）、66 个 `sora.chara` 常量、5 张 `sora.id.{item,skill,quest,chara,bgm}` 查表与 21 个核心内置接口（含 6 个 `sora.task.*` 闭包任务扩展接口）。

## 本地阅读

直接用浏览器打开 `index.html`（玩家说明书）或 `sdk/index.html`（Lua SDK 开发文档）即可，无需服务器或前端构建步骤。

当 `tools/scp2lua` 中的命令签名或枚举元数据更新后，可运行以下命令同步更新 SDK 文档数据：

```bash
python3 docs/scripts/build_lua_sdk_data.py
```

## 目录结构

```
index.html                      玩家说明书入口
assets/sites.js                 多站点右上角切换注册表（支持 2→5+ 系统与本地 file:// 互跳）
assets/manual.{css,js}          玩家说明书样式与路由（1920×1080 等比缩放）
assets/pointer.svg              玩家说明书目录指针
pages/*.js                      玩家说明书子页与战技/敌方技能数据

sdk/index.html                  Lua 脚本 SDK 开发文档独立入口
sdk/assets/sdk.{css,js}         SDK 文档站响应式样式、主题切换、全局搜索、路由别名与渲染器
sdk/data/lua-sdk-data.js        全量双语 10 领域 API / Enum / 子分组数据（由 build_lua_sdk_data.py 生成）
sdk/pages/guide/*.js            Lua SDK 模块化开发指南（10 大分类 41 篇单主题双语文档）
sdk/pages/api.js                27 个命令组 763 条 API 参考页（含大组语义子分节）
sdk/pages/enums.js              84 组枚举、sora.chara、sora.id.* 与核心内置页

scripts/build_lua_sdk_data.py   从 tools/scp2lua 元数据生成 sdk/data/lua-sdk-data.js（含 Fail-Closed 校验）
```
