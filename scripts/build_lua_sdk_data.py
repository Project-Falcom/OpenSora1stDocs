#!/usr/bin/env python3
"""Generate docs/sdk/data/lua-sdk-data.js from tools/scp2lua/games/sora1st metadata.

Usage:
    python3 docs/scripts/build_lua_sdk_data.py
"""

from __future__ import annotations

import json
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List, Tuple

SCRIPT_DIR = Path(__file__).resolve().parent
DOCS_DIR = SCRIPT_DIR.parent
REPO_ROOT = DOCS_DIR.parent
DEFAULT_PROFILE_DIR = REPO_ROOT / "tools" / "scp2lua" / "games" / "sora1st"
DEFAULT_OUTPUT = DOCS_DIR / "sdk" / "data" / "lua-sdk-data.js"

# Unified 10 pure engine domains shared by both API Reference and Enum Reference.
DOMAINS: List[Tuple[str, str, str, str, List[str]]] = [
    ("system", "SYSTEM", "系统", "System", ["sys", "game", "savedata", "pad", "debug"]),
    ("events", "EVENTS", "剧情事件", "Events", ["event"]),
    ("dialogue", "DIALOGUE", "对话与菜单", "Dialogue & Menus", ["mes", "menu"]),
    ("ui", "UI & SCREEN", "界面与画面", "UI & Screen", ["ui", "portrait", "fade", "screen", "movie"]),
    ("actors", "ACTORS", "角色与动画", "Actors & Animation", ["chr"]),
    ("camera-vfx", "CAMERA & VFX", "镜头与特效", "Camera & VFX", ["camera", "effect"]),
    ("map", "MAP", "地图与传送", "Map & Fast Travel", ["map", "mapjump"]),
    ("audio", "AUDIO", "音频与语音", "Audio & Voice", ["sound", "avoice"]),
    ("battle", "BATTLE", "战斗", "Battle", ["btl"]),
    ("rpg", "RPG", "RPG 玩法", "RPG Progression", ["party", "chrstatus", "item", "quest", "shop", "trophy"]),
]

# Deterministic semantic sub-groups for large command groups (>= 30 commands).
# Rules are evaluated in order per method name; first match wins.
LARGE_GROUP_SUBGROUPS: Dict[str, List[Tuple[str, str, str, Tuple[str, ...]]]] = {
    "chr": [
        ("anime", "动画与动作片段", "Animation Clips", ("animeclip", "play_anime", "is_play_ani", "ani_param", "ani_script", "ani_function", "stand_type", "motion_speed")),
        ("attach", "挂件与附属模型", "Attachments & Props", ("attach_", "detach_", "is_attach")),
        ("ik", "骨骼、IK 与物理骨", "Skeleton, IK & Physics", ("ik", "joint", "dynamic_bone", "driven_key", "node_", "wind_influence")),
        ("look", "视线、表情与脸部", "Gaze, Face & Emotions", ("look", "face", "eye_dart", "emotion")),
        ("move", "位置、移动与转向", "Movement & Facing", ("pos", "rot", "move", "turn", "curve_", "jump", "foot_step", "speed", "knockback", "vibrate", "fit_ground", "map_height", "distance", "bounding", "collision_radius")),
        ("render", "材质、色彩与光照", "Materials, Colors & Lighting", ("color", "alpha", "specular", "rim_power", "stealth", "dissolve", "material", "skin", "light", "shadow")),
        ("combat", "动作控制与受击状态", "Action Control & Combat", ("allow_", "disable_damage", "super_armor", "is_armed")),
        ("lifecycle", "生命周期、标志与交互", "Lifecycle, Flags & Events", ()),
    ],
    "btl": [
        ("ai", "AI 技能与行动配置", "AI Skills & Behavior", ("ai_", "sub_skill", "disable_skill", "hp_stopper")),
        ("skill", "战技演出与空间", "Skill Staging & S-Craft", ("skill_", "scraft_space", "arrange_chr", "move_to_skill", "fattack", "charge_attack", "camera", "map_color", "slope_", "brave_attack_cutin")),
        ("damage", "伤害、命中与异常状态", "Damage, Hits & Conditions", ("damage", "hit", "absorb", "condition", "support_ability", "drop_sepith")),
        ("targets", "目标筛选与角色遍历", "Targets & Actor Lists", ("target", "chr_list", "chr_is_", "chr_keep_", "chr_find_", "area_pos", "collision_distance")),
        ("flow", "战斗流程与结果", "Battle Flow & Results", ("start", "force_end", "is_battle", "result_", "skip_", "wait", "escape", "die", "sbreak", "check_latest_battle_enemy")),
        ("actors", "战斗单位与系统状态", "Combatants & Battle State", ()),
    ],
    "map": [
        ("obj", "地图物件、门禁与宝箱", "Objects, Doors & Chests", ("obj_", "play_obj", "tbox", "door", "heal_obj", "break_object", "fishing", "field_item", "operation_records")),
        ("env", "光照、雾效与天气", "Lighting, Fog & Weather", ("env", "color", "shadow", "fog", "atmosphere", "wind", "rain", "dynamic_light", "visible")),
        ("spawn", "NPC、魔兽与分组加载", "Spawning & Load Groups", ("npc", "mons", "group_", "noload", "load_script", "delay_load")),
        ("nav", "区域、事件盒与小地图", "Regions, Event Boxes & Minimap", ()),
    ],
    "sys": [
        ("flags", "系统标志位与全局工作区", "System Flags & Global Work", ("flag", "global_work")),
        ("timing", "等待、计时器与速度", "Waits, Timers & Speed", ("wait", "timer", "game_speed", "deltatime")),
        ("threads", "线程、异步与钩子", "Threads, Async & Hooks", ("thread", "terminate", "async", "end_hook", "is_execute")),
        ("math", "数学与随机数", "Math & Random", ("math_", "rand")),
        ("misc", "信息、日志与加载画面", "Info, Logging & Loading", ()),
    ],
    "camera": [
        ("pos", "注视点、机位、旋转与焦距", "Lookat, Eye, Rotation & FOV", ("lookat", "eye", "rotate", "distance", "fov", "pitch", "plane_distance", "behind_")),
        ("follow", "跟随、构图与模式", "Follow, Framing & Modes", ("follow", "fit_chara", "mode", "calc_mode", "battle_neutral", "atari")),
        ("control", "等待、关键帧、震动与栈", "Wait, Keyframes, Shake & Stack", ()),
    ],
    "sound": [
        ("bgm", "背景音乐（BGM）", "Background Music (BGM)", ("bgm",)),
        ("se", "2D / 3D 音效（SE）", "Sound Effects (SE)", ("se",)),
        ("voice", "角色语音播放", "Character Voices", ("play_voice", "wait_voice", "is_play_voice")),
        ("dsp", "混音管线与 DSP 效果", "Mixer Voices & DSP", ()),
    ],
}


def classify_enum_domain(ename: str) -> str:
    if ename in ("async_mode", "curve", "sys_info"):
        return "system"
    if ename.startswith("event_"):
        return "events"
    if ename.startswith(("mes_", "menu_")):
        return "dialogue"
    if ename.startswith(("ui_", "portrait_", "fade_", "movie_")) or ename == "note_menu_tab":
        return "ui"
    if ename.startswith(("chr_", "anime_")):
        return "actors"
    if ename.startswith(("camera_", "effect_")):
        return "camera-vfx"
    if ename.startswith("map_"):
        return "map"
    if ename.startswith(("sound_", "avoice_")):
        return "audio"
    if ename.startswith("btl_"):
        return "battle"
    if ename.startswith(("party_", "chrstatus_", "quest_")) or ename == "equip_slot":
        return "rpg"
    raise ValueError(f"Unclassified enum (add explicit domain rule): {ename}")


def classify_subgroup(gname: str, method: str) -> str:
    rules = LARGE_GROUP_SUBGROUPS.get(gname)
    if not rules:
        return ""
    for sg_id, _zh, _en, tokens in rules:
        if not tokens:
            return sg_id
        if any(tok in method for tok in tokens):
            return sg_id
    return rules[-1][0]


def format_default_val(d: Dict[str, Any]) -> Any:
    kind = d.get("kind")
    val = d.get("value")
    if kind == "int":
        return int(val)
    if kind == "float":
        return float(val)
    if kind == "str":
        return str(val)
    return val


def build_data(profile_dir: Path) -> Dict[str, Any]:
    commands_raw = json.loads((profile_dir / "commands.json").read_text(encoding="utf-8"))
    sigs_raw = json.loads((profile_dir / "signatures.json").read_text(encoding="utf-8"))["commands"]
    enums_raw = json.loads((profile_dir / "enums.json").read_text(encoding="utf-8"))["enums"]
    game_raw = json.loads((profile_dir / "game.json").read_text(encoding="utf-8"))
    zh = json.loads((profile_dir / "i18n" / "zh-CN.json").read_text(encoding="utf-8"))
    en = json.loads((profile_dir / "i18n" / "en.json").read_text(encoding="utf-8"))

    group_to_domain: Dict[str, str] = {}
    for dom_id, _label, _zh, _en, gnames in DOMAINS:
        for gn in gnames:
            if gn in group_to_domain:
                raise ValueError(f"Duplicate command group assignment: {gn}")
            group_to_domain[gn] = dom_id

    group_name_to_id = {v: int(k) for k, v in commands_raw["groups"].items()}

    cmds_by_group: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    enum_used_by: Dict[str, List[List[str]]] = defaultdict(list)

    for c in commands_raw["commands"]:
        gname = c["group_name"]
        if gname not in group_to_domain:
            raise ValueError(f"Unassigned command group: {gname}")
        full_name = c["full_name"]
        sig = sigs_raw.get(full_name, {})
        zh_c = zh["commands"].get(full_name, {})
        en_c = en["commands"].get(full_name, {})

        params_out = []
        sig_params = sig.get("params", [])
        defaults_raw = c.get("defaults", [])
        first_def_idx = len(sig_params) - len(defaults_raw)
        varout_set = set(c.get("varout_params", []))

        for idx, p in enumerate(sig_params):
            pname = p["name"]
            ptype = p.get("type", "any")
            penum = p.get("enum")
            ptalias = p.get("table_alias")
            has_def = idx >= first_def_idx and len(defaults_raw) > 0
            def_val = format_default_val(defaults_raw[idx - first_def_idx]) if has_def else None
            p_zh = zh_c.get("params", {}).get(pname, "")
            p_en = en_c.get("params", {}).get(pname, "")
            p_entry: Dict[str, Any] = {
                "n": pname,
                "t": ptype,
                "zh": p_zh,
                "en": p_en,
            }
            if penum:
                p_entry["e"] = penum
                if penum != "chara":
                    enum_used_by[penum].append([group_to_domain[gname], gname, full_name, pname])
            if ptalias:
                p_entry["ta"] = ptalias
            if idx in varout_set:
                p_entry["vo"] = True
            if has_def:
                p_entry["def"] = def_val
            params_out.append(p_entry)

        ve = sig.get("variadic_enum")
        vt = sig.get("variadic_table_alias")
        if ve and ve != "chara":
            enum_used_by[ve].append([group_to_domain[gname], gname, full_name, "..."])

        cmd_entry: Dict[str, Any] = {
            "g": c["group"],
            "c": c["command"],
            "m": c["method"],
            "fn": full_name,
            "w": c["wrapper_name"],
            "zh": zh_c.get("doc", ""),
            "en": en_c.get("doc", ""),
            "p": params_out,
        }
        sg = classify_subgroup(gname, c["method"])
        if sg:
            cmd_entry["sg"] = sg
        if c.get("is_variadic"):
            cmd_entry["v"] = True
            cmd_entry["v_zh"] = zh_c.get("variadic_doc", "")
            cmd_entry["v_en"] = en_c.get("variadic_doc", "")
            if ve:
                cmd_entry["ve"] = ve
            if vt:
                cmd_entry["vt"] = vt
        if c.get("is_alias"):
            cmd_entry["a"] = True
        if c.get("is_readonly"):
            cmd_entry["ro"] = True
        ret_type = sig.get("return_type") or c.get("return_type")
        if ret_type and ret_type != "void":
            cmd_entry["ret"] = ret_type
            cmd_entry["ret_zh"] = zh_c.get("return_doc", "")
            cmd_entry["ret_en"] = en_c.get("return_doc", "")

        cmds_by_group[gname].append(cmd_entry)

    # Sort commands within each group by (command_id, full_name)
    for gname in cmds_by_group:
        cmds_by_group[gname].sort(key=lambda x: (x["c"], x["fn"]))

    # Fail-closed check: every declared domain group must exist
    for gn in group_to_domain:
        if gn not in cmds_by_group:
            raise ValueError(f"Domain declares empty/missing command group: {gn}")

    groups_meta: Dict[str, Any] = {}
    for gname, gcmds in cmds_by_group.items():
        meta: Dict[str, Any] = {
            "id": group_name_to_id[gname],
            "name": gname,
            "tab": group_to_domain[gname],
            "count": len(gcmds),
            "zh": zh["groups"].get(gname, ""),
            "en": en["groups"].get(gname, ""),
        }
        if gname in LARGE_GROUP_SUBGROUPS:
            sg_counts: Dict[str, int] = defaultdict(int)
            for cmd in gcmds:
                sg_counts[cmd["sg"]] += 1
            subgroups_out = []
            assigned_total = 0
            for sg_id, sg_zh, sg_en, _tokens in LARGE_GROUP_SUBGROUPS[gname]:
                cnt = sg_counts.get(sg_id, 0)
                if cnt > 0:
                    subgroups_out.append({"id": sg_id, "zh": sg_zh, "en": sg_en, "count": cnt})
                    assigned_total += cnt
            if assigned_total != len(gcmds):
                raise ValueError(f"Sub-group count mismatch for {gname}: {assigned_total} != {len(gcmds)}")
            meta["subgroups"] = subgroups_out
        groups_meta[gname] = meta

    # Build enums (fail-closed classification)
    enums_out: Dict[str, Any] = {}
    for ename in sorted(enums_raw):
        espec = enums_raw[ename]
        dom = classify_enum_domain(ename)
        zh_e = zh["enums"].get(ename, {})
        en_e = en["enums"].get(ename, {})
        zh_vals = zh_e.get("values", {})
        en_vals = en_e.get("values", {})

        vals = [
            [v["name"], int(v["value"]), zh_vals.get(v["name"], ""), en_vals.get(v["name"], "")]
            for v in espec["values"]
        ]

        seen_used = set()
        used = []
        for item in enum_used_by.get(ename, []):
            key = (item[1], item[2], item[3])
            if key not in seen_used:
                seen_used.add(key)
                used.append(item)
        used.sort(key=lambda x: (x[1], x[2], x[3]))

        enums_out[ename] = {
            "name": ename,
            "tab": dom,
            "flags": bool(espec.get("is_flags", False)),
            "zh": zh_e.get("doc", ""),
            "en": en_e.get("doc", ""),
            "values": vals,
            "used": used,
        }

    # Build sora.chara constants
    chara_out = []
    for item in game_raw.get("chara_constants", []):
        cname = item["name"]
        cval = int(item["value"])
        chara_out.append([
            cname,
            cval,
            zh["chara"].get(cname, ""),
            en["chara"].get(cname, ""),
        ])

    # Build core sora.* builtins
    builtins_out = []
    for bname, bzh in zh.get("builtins", {}).items():
        ben = en.get("builtins", {}).get(bname, {})
        builtins_out.append({
            "name": bname,
            "zh": bzh.get("doc", "") if isinstance(bzh, dict) else str(bzh),
            "en": ben.get("doc", "") if isinstance(ben, dict) else str(ben),
        })

    api_tabs = [
        {"id": did, "label": lbl, "zh": dzh, "en": den, "groups": gs}
        for did, lbl, dzh, den, gs in DOMAINS
    ]
    enum_tabs = [
        {"id": did, "label": lbl, "zh": dzh, "en": den}
        for did, lbl, dzh, den, _gs in DOMAINS
        if any(e["tab"] == did for e in enums_out.values())
    ]

    return {
        "stats": {
            "domains": len(DOMAINS),
            "groups": len(groups_meta),
            "commands": sum(len(v) for v in cmds_by_group.values()),
            "enums": len(enums_out),
            "chara": len(chara_out),
        },
        "apiTabs": api_tabs,
        "enumTabs": enum_tabs,
        "groups": groups_meta,
        "commands": dict(cmds_by_group),
        "enums": enums_out,
        "chara": chara_out,
        "builtins": builtins_out,
    }


def main() -> int:
    data = build_data(DEFAULT_PROFILE_DIR)
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    header = (
        '"use strict";\n'
        "// Auto-generated by docs/scripts/build_lua_sdk_data.py from tools/scp2lua/games/sora1st/.\n"
        "// Do not edit by hand; re-run build_lua_sdk_data.py after updating scp2lua metadata.\n"
        f"window.LUA_SDK_DATA = {payload};\n"
    )
    DEFAULT_OUTPUT.write_text(header, encoding="utf-8")
    size_kb = DEFAULT_OUTPUT.stat().st_size / 1024.0
    st = data["stats"]
    print(
        f"Wrote {DEFAULT_OUTPUT} ({size_kb:.1f} KB): "
        f"{st['domains']} domains, {st['groups']} groups, {st['commands']} commands, "
        f"{st['enums']} enums, {st['chara']} chara constants, {len(data['builtins'])} builtins."
    )
    for gname, gmeta in sorted(data["groups"].items()):
        if "subgroups" in gmeta:
            parts = ", ".join(f"{s['id']}={s['count']}" for s in gmeta["subgroups"])
            print(f"  subgroups[{gname}]: {parts}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
