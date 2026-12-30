# OpenSora1st 在线文档

本仓库是 OpenSora1st 统一在线文档，页面最顶部固定提供**玩家说明书**与**Lua 脚本 SDK**两个系统的同级切换栏（在线与本地 `file://` 打开均可一键直达）：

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

- **开发指南**：快速上手、Mod 配置、VS Code LuaLS 补全、热重载、运行时协程与沙箱配额、全局变量与 `#scp` 类型互通、跨脚本调用、实战范例（对话/菜单/角色运镜/战斗 AI/道具任务）与 `scp2lua` 排错。
- **API 参考**：全量 27 个非空命令组、763 条脚本命令的签名、参数表、默认值、枚举链接与 Lua 调用示例。
- **枚举与常量**：84 组经 C++ 源码核对的枚举与位掩码常量表（含反向 API 引用索引）、66 个 `sora.chara` 常量、5 张 `sora.id.*` 查表与 15 个核心内置接口。

## 本地阅读

直接用浏览器打开 `index.html`（玩家说明书）或 `sdk/index.html`（Lua SDK 开发文档）即可，无需服务器或前端构建步骤。

当 `tools/scp2lua` 中的命令签名或枚举元数据更新后，可运行以下命令同步更新 SDK 文档数据：

```bash
python3 docs/scripts/build_lua_sdk_data.py
```

## 目录结构

```
index.html                      玩家说明书入口
assets/site-bar.css             共用顶层系统切换栏样式（玩家说明书 / Lua 脚本 SDK）
assets/manual.{css,js}          玩家说明书样式与路由（1920×1080 等比缩放）
assets/pointer.svg              玩家说明书目录指针
pages/*.js                      玩家说明书子页与战技/敌方技能数据

sdk/index.html                  Lua 脚本 SDK 开发文档独立入口
sdk/assets/sdk.{css,js}         SDK 文档站响应式样式、主题切换、全局搜索与路由
sdk/data/lua-sdk-data.js        全量双语 API / Enum 数据（由 scripts/build_lua_sdk_data.py 生成）
sdk/pages/guide.js              Lua SDK 开发指南（15 篇双语文档）
sdk/pages/api.js                27 个命令组 763 条 API 参考页
sdk/pages/enums.js              84 组枚举、sora.chara、sora.id.* 与核心内置页

scripts/build_lua_sdk_data.py   从 tools/scp2lua 元数据同步生成 sdk/data/lua-sdk-data.js
```
