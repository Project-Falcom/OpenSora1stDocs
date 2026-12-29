#!/usr/bin/env python3
"""Generate docs/pages/lua-sdk-data.js from tools/scp2lua/games/sora1st metadata.

Usage:
    python3 docs/scripts/build_lua_sdk_data.py
"""

from __future__ import annotations

import json
import os
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any, Dict, List

SCRIPT_DIR = Path(__file__).resolve().parent
DOCS_DIR = SCRIPT_DIR.parent
REPO_ROOT = DOCS_DIR.parent
DEFAULT_PROFILE_DIR = REPO_ROOT / "tools" / "scp2lua" / "games" / "sora1st"
DEFAULT_OUTPUT = DOCS_DIR / "sdk" / "data" / "lua-sdk-data.js"

API_TABS = [
    ("core", "CORE", "系统与流程", "Core & Flow", ["sys", "event", "fade", "savedata", "game", "debug"]),
    ("chara", "CHARA", "角色与队伍", "Character & Party", ["chr", "party", "chrstatus"]),
    ("world", "WORLD", "地图与镜头", "World & Camera", ["camera", "map", "mapjump", "effect"]),
    ("battle", "BATTLE", "战斗系统", "Battle", ["btl"]),
    ("ui", "UI", "对话与界面", "Dialogue & UI", ["mes", "menu", "portrait", "screen", "ui", "movie"]),
    ("gameplay", "GAMEPLAY", "音频与玩法", "Audio & Gameplay", ["sound", "avoice", "pad", "item", "quest", "shop", "trophy"]),
]

ENUM_TABS = [
    ("chr-enums", "CHARA", "角色与动画", "Chara & Anim"),
    ("btl-enums", "BATTLE", "战斗系统", "Battle"),
    ("world-enums", "WORLD", "地图镜头特效", "World & VFX"),
    ("ui-enums", "UI & AUDIO", "界面对话音频", "UI & Audio"),
    ("sys-enums", "SYSTEM", "系统事件任务", "Sys & Quest"),
]


def classify_enum_tab(ename: str) -> str:
    if ename.startswith(("chr_", "anime_")) or ename == "equip_slot":
        return "chr-enums"
    if ename.startswith("btl_"):
        return "btl-enums"
    if ename.startswith(("camera_", "map_", "effect_", "party_")):
        return "world-enums"
    if ename.startswith(("mes_", "menu_", "portrait_", "ui_", "fade_", "movie_", "sound_", "avoice_")) or ename == "note_menu_tab":
        return "ui-enums"
    return "sys-enums"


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

    group_to_tab: Dict[str, str] = {}
    for tab_id, _label, _zh, _en, gnames in API_TABS:
        for gn in gnames:
            group_to_tab[gn] = tab_id

    # Map group_name -> numeric group id
    group_name_to_id = {v: int(k) for k, v in commands_raw["groups"].items()}

    # Build commands by group and track enum reverse references
    cmds_by_group: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    enum_used_by: Dict[str, List[List[str]]] = defaultdict(list)  # ename -> [[tab, group, fn, param]]

    for c in commands_raw["commands"]:
        gname = c["group_name"]
        if gname not in group_to_tab:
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
            p_entry = {
                "n": pname,
                "t": ptype,
                "zh": p_zh,
                "en": p_en,
            }
            if penum:
                p_entry["e"] = penum
                if penum != "chara":
                    enum_used_by[penum].append([group_to_tab[gname], gname, full_name, pname])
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
            enum_used_by[ve].append([group_to_tab[gname], gname, full_name, "..."])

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

    groups_meta = {}
    for gname, gcmds in cmds_by_group.items():
        groups_meta[gname] = {
            "id": group_name_to_id[gname],
            "name": gname,
            "tab": group_to_tab[gname],
            "count": len(gcmds),
            "zh": zh["groups"].get(gname, ""),
            "en": en["groups"].get(gname, ""),
        }

    # Build enums
    enums_out: Dict[str, Any] = {}
    for ename in sorted(enums_raw):
        espec = enums_raw[ename]
        zh_e = zh["enums"].get(ename, {})
        en_e = en["enums"].get(ename, {})
        zh_vals = zh_e.get("values", {})
        en_vals = en_e.get("values", {})
        vals = [
            [v["name"], int(v["value"]), zh_vals.get(v["name"], ""), en_vals.get(v["name"], "")]
            for v in espec["values"]
        ]
        # Deduplicate used_by while preserving order
        seen = set()
        used = []
        for item in enum_used_by.get(ename, []):
            key = (item[2], item[3])
            if key not in seen:
                seen.add(key)
                used.append(item)
        enums_out[ename] = {
            "name": ename,
            "tab": classify_enum_tab(ename),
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

    return {
        "stats": {
            "groups": len(groups_meta),
            "commands": sum(len(v) for v in cmds_by_group.values()),
            "enums": len(enums_out),
            "chara": len(chara_out),
        },
        "apiTabs": [
            {"id": tid, "label": lbl, "zh": tzh, "en": ten, "groups": gs}
            for tid, lbl, tzh, ten, gs in API_TABS
        ],
        "enumTabs": [
            {"id": tid, "label": lbl, "zh": tzh, "en": ten}
            for tid, lbl, tzh, ten in ENUM_TABS
        ],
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
    DEFAULT_OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    DEFAULT_OUTPUT.write_text(header, encoding="utf-8", newline="\n")
    st = data["stats"]
    size_kb = DEFAULT_OUTPUT.stat().st_size / 1024.0
    print(
        f"Generated {DEFAULT_OUTPUT} ({size_kb:.1f} KB): "
        f"{st['groups']} groups, {st['commands']} commands, {st['enums']} enums, {st['chara']} chara constants"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
