#!/usr/bin/env python3
"""
FooBar UI - docs page generator.

Reads a component from app/components, extracts its props, events, slots and
exposed methods, lets you review/edit everything in a GUI, then generates:

  * a docs page in app/pages/components/...  (basic usage, live example,
    slots, events, methods and props sections)
  * an entry in app/utils/docs/navigation.ts (sidebar + index cards)

Usage:
    python3 scripts/docs_generator.py            # run from foobar-template/
    python3 scripts/docs_generator.py --root /path/to/foobar-template

Requires PySide6 (Qt):  pip install PySide6   (Arch: sudo pacman -S pyside6)

Tips:
  * Double-click a table cell (or start typing) to edit it.
  * Tick "required" / "control" checkboxes directly in the props table.
  * "control" = the prop gets a control in the live example playground.
  * Descriptions are pre-filled from the // comments in the component.
  * Ctrl+Enter generates, Ctrl+R refreshes the preview.
"""

from __future__ import annotations

import argparse
import re
import sys
import webbrowser
from dataclasses import dataclass, field
from pathlib import Path


# =============================================================================
# Data model
# =============================================================================

@dataclass
class Param:
    name: str
    type: str = "any"
    required: bool = True
    default: str = ""


@dataclass
class Prop:
    name: str
    type: str = "any"
    default: str = ""
    required: bool = False
    description: str = ""
    control: bool = False


@dataclass
class Event:
    name: str
    params: str = ""
    description: str = ""


@dataclass
class Slot:
    name: str
    slot_props: str = ""
    description: str = ""


@dataclass
class Method:
    name: str
    params: str = ""
    returns: str = "void"
    description: str = ""


@dataclass
class Component:
    path: Path
    tag: str
    props: list[Prop] = field(default_factory=list)
    events: list[Event] = field(default_factory=list)
    slots: list[Slot] = field(default_factory=list)
    methods: list[Method] = field(default_factory=list)


# =============================================================================
# Low-level source scanning helpers
# =============================================================================

OPEN_CLOSE = {"{": "}", "(": ")", "[": "]"}


def skip_string(s: str, i: int) -> int:
    """Returns the index right after the string literal starting at s[i]."""
    quote = s[i]
    j = i + 1
    while j < len(s):
        if s[j] == "\\":
            j += 2
            continue
        if s[j] == quote:
            return j + 1
        j += 1
    return len(s)


def skip_comment(s: str, i: int) -> int:
    """If a comment starts at s[i], returns the index after it, else i."""
    if s.startswith("//", i):
        end = s.find("\n", i)
        return len(s) if end == -1 else end
    if s.startswith("/*", i):
        end = s.find("*/", i + 2)
        return len(s) if end == -1 else end + 2
    return i


def match_bracket(s: str, i: int) -> int:
    """Returns the index of the bracket closing the one at s[i]."""
    open_c = s[i]
    close_c = OPEN_CLOSE[open_c]
    depth = 0
    j = i
    while j < len(s):
        c = s[j]
        if c in "\"'`":
            j = skip_string(s, j)
            continue
        k = skip_comment(s, j)
        if k != j:
            j = k
            continue
        if c == open_c:
            depth += 1
        elif c == close_c:
            depth -= 1
            if depth == 0:
                return j
        j += 1
    raise ValueError(f"Unbalanced '{open_c}' at {i}")


def next_top_level(s: str, i: int, seps: str) -> int:
    """Index of the first separator char at depth 0 (brackets and generics)."""
    depth = 0
    angle = 0
    j = i
    while j < len(s):
        c = s[j]
        if c in "\"'`":
            j = skip_string(s, j)
            continue
        k = skip_comment(s, j)
        if k != j:
            j = k
            continue
        if c in "({[":
            depth += 1
        elif c in ")}]":
            if depth == 0:
                return j
            depth -= 1
        elif c == "<" and j > 0 and re.match(r"[\w$\]>]", s[j - 1] or ""):
            angle += 1
        elif c == ">" and angle > 0 and s[j - 1] != "=":
            angle -= 1
        elif depth == 0 and angle == 0 and c in seps:
            return j
        j += 1
    return len(s)


def split_top_level(s: str, sep: str = ",") -> list[str]:
    parts, i = [], 0
    while i <= len(s):
        j = next_top_level(s, i, sep)
        part = s[i:j].strip()
        if part:
            parts.append(part)
        if j >= len(s):
            break
        i = j + 1
    return parts


def strip_comments(s: str) -> str:
    out, i = [], 0
    while i < len(s):
        if s[i] in "\"'`":
            j = skip_string(s, i)
            out.append(s[i:j])
            i = j
            continue
        k = skip_comment(s, i)
        if k != i:
            i = k
            continue
        out.append(s[i])
        i += 1
    return "".join(out)


def line_comment(s: str, start: int, end: int) -> str:
    """First // comment text found between start and end (outside strings)."""
    i = start
    while i < end:
        if s[i] in "\"'`":
            i = skip_string(s, i)
            continue
        if s.startswith("//", i):
            stop = s.find("\n", i)
            return s[i + 2: stop if stop != -1 else len(s)].strip()
        i += 1
    return ""


def comment_above(s: str, pos: int) -> str:
    """Text of the // comment line(s) directly above the line containing pos."""
    line_start = s.rfind("\n", 0, pos) + 1
    lines = s[:line_start].rstrip("\n").split("\n")
    collected = []
    for line in reversed(lines):
        stripped = line.strip()
        if stripped.startswith("//"):
            collected.insert(0, stripped[2:].strip())
        else:
            break
    return " ".join(collected)


def scan_entries(body: str, ts_mode: bool = False):
    """Yields (key, optional, value, key_pos, value_end) for each object entry."""
    seps = ",;\n" if ts_mode else ","
    key_re = re.compile(r"([A-Za-z_$][\w$-]*|'[^']+'|\"[^\"]+\")(\??)\s*:")
    i = 0
    while i < len(body):
        c = body[i]
        if c.isspace() or c in ",;":
            i += 1
            continue
        k = skip_comment(body, i)
        if k != i:
            i = k
            continue
        m = key_re.match(body, i)
        if not m:
            i = next_top_level(body, i, seps) + 1
            continue
        vstart = m.end()
        vend = next_top_level(body, vstart, seps)
        key = m.group(1).strip("'\"")
        yield key, bool(m.group(2)), body[vstart:vend].strip(), m.start(), vend
        i = vend + 1


# =============================================================================
# Type helpers
# =============================================================================

CONSTRUCTORS = {
    "String": "string", "Number": "number", "Boolean": "boolean",
    "Array": "array", "Object": "object", "Function": "function", "Date": "Date",
}


class TypeResolver:
    """Resolves type aliases (e.g. errorPositions) and keyof typeof X objects."""

    def __init__(self, app_dir: Path):
        self.aliases: dict[str, str] = {}
        for f in list(app_dir.rglob("*.ts")):
            if "node_modules" in f.parts:
                continue
            try:
                text = f.read_text(encoding="utf-8")
            except OSError:
                continue
            for m in re.finditer(r"\btype\s+(\w+)\s*=\s*([^;\n]+)", text):
                self.aliases.setdefault(m.group(1), m.group(2).strip())

    def resolve(self, ts: str, script: str) -> str:
        ts = " ".join(ts.split())
        m = re.fullmatch(r"keyof\s+typeof\s+(\w+)", ts)
        if m:
            obj = re.search(r"const\s+" + m.group(1) + r"\s*=\s*\{", script)
            if obj:
                start = obj.end() - 1
                body = script[start + 1: match_bracket(script, start)]
                keys = [k for k, *_ in scan_entries(body)]
                if keys:
                    return " | ".join(f'"{k}"' for k in keys)
        if re.fullmatch(r"\w+", ts) and ts in self.aliases:
            return self.resolve(self.aliases[ts], script)
        return ts

    def from_runtime(self, t: str, script: str) -> str:
        t = " ".join(t.split())
        m = re.search(r"\bas\s+PropType<(.+)>$", t)
        if m:
            return self.resolve(m.group(1), script)
        m = re.search(r"\bas\s+\(\)\s*=>\s*(.+)$", t)
        if m:
            return self.resolve(m.group(1), script)
        if t.startswith("["):
            parts = [p.strip() for p in t.strip("[]").split(",") if p.strip()]
            return " | ".join(CONSTRUCTORS.get(p, p) for p in parts)
        return CONSTRUCTORS.get(t, t)


def literal_options(type_str: str) -> list[str]:
    """['a', 'b'] when the type is a union of string literals, else []."""
    parts = [p.strip() for p in type_str.split("|")]
    if len(parts) < 2:
        return []
    out = []
    for p in parts:
        m = re.fullmatch(r"""(['"])(.*)\1""", p)
        if not m:
            return []
        out.append(m.group(2))
    return out


def base_type(type_str: str) -> str:
    if literal_options(type_str):
        return "options"
    t = type_str.strip().lower()
    if t in ("boolean", "number", "string"):
        return t
    return "other"


# =============================================================================
# Component parser
# =============================================================================

def parse_params(params: str) -> list[Param]:
    out = []
    for raw in split_top_level(strip_comments(params)):
        eq = next_top_level(raw, 0, "=")
        # make sure "=" is not part of "=>"
        while eq < len(raw) and raw[eq: eq + 2] == "=>":
            eq = next_top_level(raw, eq + 2, "=")
        left, default = raw[:eq].strip(), raw[eq + 1:].strip() if eq < len(raw) else ""
        m = re.match(r"(\.\.\.)?([\w$]+)(\?)?\s*(?::\s*(.+))?$", left, re.S)
        if not m:
            continue
        out.append(Param(
            name=(m.group(1) or "") + m.group(2),
            type=" ".join((m.group(4) or "any").split()),
            required=not (m.group(3) or default),
            default=default,
        ))
    return out


def params_to_str(params: list[Param]) -> str:
    parts = []
    for p in params:
        s = p.name + ("" if p.required else "?") + f": {p.type}"
        if p.default:
            s += f" = {p.default}"
        parts.append(s)
    return ", ".join(parts)


def nuxt_tag_name(root: Path, file: Path) -> str:
    """Component name as Nuxt registers it (from .nuxt when available)."""
    dts = root / ".nuxt" / "components.d.ts"
    if dts.exists():
        rel = file.resolve()
        for m in re.finditer(r'export const (\w+): typeof import\("([^"]+)"\)',
                             dts.read_text(encoding="utf-8")):
            if (dts.parent / m.group(2)).resolve() == rel:
                return m.group(1)

    rel = file.relative_to(root / "app" / "components")
    parts = ["".join(w.capitalize() for w in re.split(r"[-_]", d)) for d in rel.parts[:-1]]
    stem = rel.stem[0].upper() + rel.stem[1:]
    for k in range(len(parts)):
        if stem.lower().startswith("".join(parts[k:]).lower()):
            return "".join(parts[:k]) + stem
    return "".join(parts) + stem


def sentence(text: str) -> str:
    """Capitalises the first letter and ends the text with a period."""
    text = text.strip()
    if not text:
        return ""
    text = text[0].upper() + text[1:]
    return text if text[-1] in ".!?" else text + "."


def parse_component(root: Path, file: Path, types: TypeResolver) -> Component:
    src = file.read_text(encoding="utf-8")
    script_m = re.search(r"<script[^>]*>(.*?)</script>", src, re.S)
    script = script_m.group(1) if script_m else ""
    template_m = re.search(r"<template>(.*)</template>", src, re.S)
    template = template_m.group(1) if template_m else ""

    comp = Component(path=file, tag=nuxt_tag_name(root, file))

    # ---- props
    m = re.search(r"defineProps\s*(<)?", script)
    if m:
        ts_mode = bool(m.group(1))
        start = script.find("{", m.end())
        if start != -1:
            end = match_bracket(script, start)
            body = script[start + 1: end]
            for key, optional, value, kpos, vend in scan_entries(body, ts_mode):
                eol = body.find("\n", vend)
                desc = line_comment(body, kpos, eol if eol != -1 else len(body))
                if not desc:
                    # comment trailing the separator on the same line
                    after = body[vend: eol if eol != -1 else len(body)]
                    desc = line_comment(after, 0, len(after))
                if not desc:
                    desc = comment_above(body, kpos)

                if ts_mode:
                    prop = Prop(key, types.resolve(value.rstrip(";,"), script),
                                required=not optional)
                else:
                    prop = Prop(key)
                    clean = strip_comments(value)
                    if clean.startswith("{"):
                        inner = {k: v for k, _, v, *_ in scan_entries(clean[1:-1])}
                        prop.type = types.from_runtime(inner.get("type", "any"), script)
                        prop.default = inner.get("default", "")
                        prop.required = inner.get("required", "false").strip() == "true"
                    else:
                        prop.type = types.from_runtime(clean, script)
                prop.description = sentence(desc)
                comp.props.append(prop)

    # ---- events
    m = re.search(r"defineEmits\s*(<)?", script)
    if m:
        if m.group(1):
            start = script.find("{", m.end())
            body = script[start + 1: match_bracket(script, start)]
            for cm in re.finditer(r"\(\s*e\s*:\s*(['\"])([^'\"]+)\1", body):
                open_paren = body.rfind("(", 0, cm.end())
                close = match_bracket(body, open_paren)
                params = body[cm.end(): close].lstrip(", ")
                eol = body.find("\n", close)
                desc = line_comment(body, close, eol if eol != -1 else len(body))
                comp.events.append(Event(cm.group(2), params_to_str(parse_params(params)), sentence(desc)))
            if not comp.events:  # named tuple syntax: change: [id: number]
                for key, _, value, *_ in scan_entries(body, True):
                    comp.events.append(Event(key, params_to_str(parse_params(value.strip("[]")))))
        else:
            arr = re.search(r"defineEmits\s*\(\s*\[([^\]]*)\]", script)
            if arr:
                for name in re.findall(r"['\"]([^'\"]+)['\"]", arr.group(1)):
                    comp.events.append(Event(name))
    comp.events = [e for e in comp.events if not e.name.startswith("update:")]

    # ---- slots
    seen = set()
    for sm in re.finditer(r"<slot\b([^>]*?)/?>", template, re.S):
        attrs = sm.group(1)
        nm = re.search(r'\bname="([^"]+)"', attrs)
        name = nm.group(1) if nm else "default"
        if name in seen:
            continue
        seen.add(name)
        slot_props = re.findall(r'(?<![\w-]):([\w-]+)=', attrs)
        comp.slots.append(Slot(name, ", ".join(slot_props)))

    # ---- exposed methods
    em = re.search(r"defineExpose\s*\(\s*\{", script)
    if em:
        start = em.end() - 1
        body = script[start + 1: match_bracket(script, start)]
        names = []
        for part in split_top_level(strip_comments(body)):
            names.append(part.split(":")[-1].strip())
        for name in names:
            meth = Method(name)
            fm = (re.search(r"(?:const|let)\s+" + re.escape(name)
                            + r"\s*=\s*(async\s+)?(?:function\s*)?\(", script)
                  or re.search(r"(async\s+)?function\s+" + re.escape(name) + r"\s*\(", script))
            if fm:
                open_paren = fm.end() - 1
                close = match_bracket(script, open_paren)
                meth.params = params_to_str(parse_params(script[open_paren + 1: close]))
                ret = re.match(r"\s*:\s*([^={]+?)\s*(?:=>|\{)", script[close + 1:])
                meth.returns = ret.group(1).strip() if ret else (
                    "Promise<void>" if fm.group(1) else "void")
                meth.description = sentence(comment_above(script, fm.start()))
            comp.methods.append(meth)

    # default playground controls
    for p in comp.props:
        numeric_default = re.fullmatch(r"-?\d+(\.\d+)?|null|", p.default.strip())
        p.control = (
            base_type(p.type) in ("boolean", "number", "string", "options")
            and (base_type(p.type) != "number" or bool(numeric_default))
            and (base_type(p.type) != "string" or p.default.strip() != "null")
            and p.name not in ("modelValue", "name")
            and not p.name.lower().endswith(("class", "classes", "style"))
        )
    return comp


# =============================================================================
# Code generation
# =============================================================================

JS_RESERVED = {
    "default", "class", "new", "delete", "function", "var", "let", "const", "this",
    "value", "preview", "lastEvent", "onEvent", "documentedProps", "documentedSlots",
    "documentedEvents", "documentedMethods", "pageSections", "basicExample",
}


def js_str(s: str) -> str:
    return "'" + s.replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ") + "'"


def tpl_literal(s: str) -> str:
    return s.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${").replace(
        "</script>", "<\\/script>")


def kebab(name: str) -> str:
    return re.sub(r"(?<!^)(?=[A-Z])", "-", name).lower()


def humanize(name: str) -> str:
    words = re.sub(r"(?<=[a-z0-9])(?=[A-Z])", " ", name).replace("-", " ").replace("_", " ")
    return words[:1].upper() + words[1:]


def unquote(value: str) -> str | None:
    m = re.fullmatch(r"""\s*(['"`])(.*)\1\s*""", value, re.S)
    return m.group(2) if m else None


def default_cell(prop: Prop) -> str:
    """JS expression for the "default" column of the props table."""
    v = prop.default.strip()
    if not v:
        return "''" if not prop.required else "null"
    if re.fullmatch(r"true|false|null|-?\d+(\.\d+)?", v):
        return v
    s = unquote(v)
    if s is not None:
        return js_str(s)
    return js_str(v)


def initial_value(prop: Prop) -> str:
    """JS expression used to initialise a playground ref."""
    kind = base_type(prop.type)
    v = prop.default.strip()
    if kind == "boolean":
        return v if v in ("true", "false") else "false"
    if kind == "number":
        return v if re.fullmatch(r"-?\d+(\.\d+)?|null", v) else "0"
    if kind == "options":
        s = unquote(v)
        return js_str(s if s is not None else literal_options(prop.type)[0])
    s = unquote(v)
    return js_str(s) if s is not None else "''"


def sample_attr(prop: Prop) -> str:
    """Attribute for a required prop in examples."""
    kind = base_type(prop.type)
    attr = kebab(prop.name)
    if kind == "boolean":
        return attr
    if kind == "number":
        return f':{attr}="1"'
    if kind == "options":
        return f'{attr}="{literal_options(prop.type)[0]}"'
    if kind == "string":
        return f'{attr}="example"'
    return f':{attr}="/* {prop.type} */ undefined"'


def var_name(prop: Prop) -> str:
    return prop.name if prop.name not in JS_RESERVED else "pg" + prop.name[0].upper() + prop.name[1:]


@dataclass
class PageOptions:
    tag: str
    header: str
    include_live: bool = True


def build_page(comp: Component, opts: PageOptions) -> str:
    props, events, slots, methods = comp.props, comp.events, comp.slots, comp.methods
    has_model = any(p.name == "modelValue" for p in props)
    model_prop = next((p for p in props if p.name == "modelValue"), None)
    has_default_slot = any(s.name == "default" for s in slots)
    controls = [p for p in props if p.control and base_type(p.type) != "other"]
    required = [p for p in props if p.required and p.name != "modelValue"]
    callable_methods = [m for m in methods
                        if all(not p.required for p in parse_params(m.params))]

    # ------------------------------------------------------------------ script
    s = ["<script setup lang=\"ts\">"]

    if has_model:
        s.append(f"    const value = ref({initial_value(model_prop)});")
    if opts.include_live:
        if has_model:
            s.append(f"    const liveValue = ref({initial_value(model_prop)});")
        for p in controls:
            s.append(f"    const {var_name(p)} = ref({initial_value(p)});")
        if methods:
            sig = "; ".join(f"{m.name}: (...args: any[]) => any" for m in methods)
            s.append(f"    const preview = ref<{{ {sig} }} | null>(null);")
        if events:
            s.append("    const lastEvent = ref('');")
            s.append("    const onEvent = (name: string, payload?: unknown) => {")
            s.append("        lastEvent.value = payload === undefined ? name : name + ': ' + JSON.stringify(payload);")
            s.append("    };")
    s.append("")

    s.append("    const documentedProps = [")
    for p in props:
        prop_name = "v-model / modelValue" if p.name == "modelValue" else p.name
        s.append(f"        {{ property: {js_str(prop_name)}, description: {js_str(p.description)}, "
                 f"type: {js_str(p.type)}, default: {default_cell(p)}, "
                 f"required: {'true' if p.required else 'false'} }},")
    s.append("    ];")

    if slots:
        s.append("")
        s.append("    const documentedSlots = [")
        for sl in slots:
            desc = sl.description
            if sl.slot_props and "slot props" not in desc.lower():
                desc = (desc + " " if desc else "") + f"Slot props: {sl.slot_props}."
            s.append(f"        {{ name: {js_str(sl.name)}, description: {js_str(desc)} }},")
        s.append("    ];")

    def params_js(params: str) -> str:
        ps = parse_params(params)
        if not ps:
            return "[]"
        items = [f"{{ name: {js_str(p.name)}, type: {js_str(p.type)}, description: '', "
                 f"required: {'true' if p.required else 'false'}, default: {js_str(p.default)} }}"
                 for p in ps]
        return "[" + ", ".join(items) + "]"

    if events:
        s.append("")
        s.append("    const documentedEvents = [")
        for e in events:
            s.append(f"        {{ method: {js_str(e.name)}, description: {js_str(e.description)}, "
                     f"parameters: {params_js(e.params)}, returns: 'void' }},")
        s.append("    ];")

    if methods:
        s.append("")
        s.append("    const documentedMethods = [")
        for m in methods:
            label = f"{m.name}({', '.join(p.name + ('' if p.required else '?') for p in parse_params(m.params))})"
            s.append(f"        {{ method: {js_str(label)}, description: {js_str(m.description)}, "
                     f"parameters: {params_js(m.params)}, returns: {js_str(m.returns)} }},")
        s.append("    ];")

    sections = [("basic-usage", "Basic Usage")]
    if opts.include_live:
        sections.append(("live-example", "Live Example"))
    if slots:
        sections.append(("slots", "Slots"))
    if events:
        sections.append(("events", "Events"))
    if methods:
        sections.append(("methods", "Methods"))
    sections.append(("props", "Props"))

    s.append("")
    s.append("    const pageSections = [")
    for sid, title in sections:
        s.append(f"        {{ id: '{sid}', title: '{title}' }},")
    s.append("    ];")

    # basic usage markup (used both as code example and rendered demo)
    attrs = (['v-model="value"'] if has_model else []) + [sample_attr(p) for p in required]
    attr_str = (" " + " ".join(attrs)) if attrs else ""
    if has_default_slot:
        basic = f"<{opts.tag}{attr_str}>\n    Content\n</{opts.tag}>"
    else:
        basic = f"<{opts.tag}{attr_str}/>"

    s.append("")
    s.append(f"    const basicExample = `\n{tpl_literal(basic)}`;")
    s.append("</script>")
    s.append("")

    # ---------------------------------------------------------------- template
    t = ["<template>",
         "    <div class=\"flex gap-4\">",
         f"        <DocsArticle title=\"{opts.tag}\">",
         "            <template #header>"]
    for line in (opts.header.strip() or f"<b>{opts.tag}</b> ...").splitlines():
        t.append(f"                {line.strip()}")
    t += ["            </template>", ""]

    def section(sid: str, title: str, desc: str, body: list[str]):
        t.append(f"            <DocsArticleSection id=\"{sid}\" title=\"{title}\">")
        if desc:
            t.extend(["                <template #description>",
                      f"                    {desc}",
                      "                </template>", ""])
        t.extend(body)
        t.extend(["            </DocsArticleSection>", ""])

    rendered_basic = ["                " + line for line in basic.splitlines()]
    section("basic-usage", "Basic Usage",
            f"Place <b>{opts.tag}</b> in your template" + (" and bind it with <b>v-model</b>." if has_model else "."),
            ["                <DocsCodeExample eyebrow=\"Example\" title=\"Basic Template\" "
             "description=\"Minimal usage of the component.\">",
             "                    {{ basicExample }}",
             "                </DocsCodeExample>", ""] + rendered_basic)

    if opts.include_live:
        body = ["                <div class=\"grid grid-cols-3 gap-4\">"]
        has_controls_panel = bool(controls or callable_methods)
        if has_controls_panel:
            body += ["                    <DocsPanel icon=\"tabler:adjustments-horizontal\" eyebrow=\"Playground\" "
                     "title=\"Controls\" body-class=\"p-4\">",
                     "                        <div class=\"grid gap-2 grid-cols-2\">"]
            for p in controls:
                v, label, name = var_name(p), humanize(p.name), f"pg-{kebab(p.name)}"
                kind = base_type(p.type)
                if kind == "boolean":
                    body.append(f"                            <InputsCheckBox slim v-model=\"{v}\" label=\"{label}\" name=\"{name}\"/>")
                elif kind == "number":
                    body.append(f"                            <InputsNumber slim v-model=\"{v}\" label=\"{label}\" name=\"{name}\" class=\"col-span-2\"/>")
                elif kind == "options":
                    lst = "[" + ", ".join(js_str(o) for o in literal_options(p.type)) + "]"
                    body.append(f"                            <InputsDropdown slim v-model=\"{v}\" :list=\"{lst}\" label=\"{label}\" name=\"{name}\" class=\"col-span-2\"/>")
                else:
                    body.append(f"                            <InputsText slim v-model=\"{v}\" label=\"{label}\" name=\"{name}\" class=\"col-span-2\"/>")
            for m in callable_methods:
                body.append(f"                            <ButtonsButton slim class=\"col-span-2\" @click=\"preview?.{m.name}()\">")
                body.append(f"                                {m.name}()")
                body.append("                            </ButtonsButton>")
            body += ["                        </div>",
                     "                    </DocsPanel>", ""]

        span = "col-span-2" if has_controls_panel else "col-span-3"
        body.append(f"                    <DocsPanel icon=\"tabler:test-pipe\" eyebrow=\"Preview\" title=\"Rendered Component\" "
                    f"class=\"{span}\" body-class=\"flex-col-center gap-2 min-h-32 p-6\">")
        pattrs = []
        if methods:
            pattrs.append('ref="preview"')
        if has_model:
            pattrs.append('v-model="liveValue"')
        for p in controls:
            pattrs.append(f':{kebab(p.name)}="{var_name(p)}"')
        for p in required:
            if not p.control:
                pattrs.append(sample_attr(p))
        for e in events:
            pattrs.append(f'@{kebab(e.name)}="onEvent(\'{e.name}\', $event)"')
        indent = "                        "
        body.append(f"{indent}<{opts.tag}")
        for a in pattrs:
            body.append(f"{indent}    {a}")
        if has_default_slot:
            body[-1] += ">"
            body.append(f"{indent}    Content")
            body.append(f"{indent}</{opts.tag}>")
        else:
            body[-1] += "/>"
        if has_model:
            body.append(f"{indent}<span class=\"text-xs opacity-75\">v-model: {{{{ liveValue }}}}</span>")
        if events:
            body.append(f"{indent}<span class=\"text-xs opacity-75\">Last event: {{{{ lastEvent || '-' }}}}</span>")
        body += ["                    </DocsPanel>",
                 "                </div>"]
        section("live-example", "Live Example",
                "Change the controls to preview the component configuration.", body)

    if slots:
        section("slots", "Slots", "Use slots to render custom content inside the component.",
                ["                <DocsSlotsTable :rows=\"documentedSlots\"/>"])
    if events:
        section("events", "Events", "Listen to these events on the component.",
                ["                <DocsMethodsTable :rows=\"documentedEvents\"/>"])
    if methods:
        section("methods", "Methods", "Call these methods through a component ref.",
                ["                <DocsMethodsTable :rows=\"documentedMethods\"/>"])
    section("props", "Props", "", ["                <DocsPropsTable :rows=\"documentedProps\"/>"])

    t += ["        </DocsArticle>", "",
          "        <DocsOnThisPage :sections=\"pageSections\"/>",
          "    </div>",
          "</template>", ""]
    return "\n".join(s + t)


# =============================================================================
# navigation.ts handling
# =============================================================================

def sections_array_start(nav_src: str) -> int:
    """Index of the "[" that opens the docsSections array."""
    m = re.search(r"docsSections\b[^=]*=\s*\[", nav_src)
    if not m:
        raise ValueError("docsSections array not found in navigation.ts")
    return m.end() - 1


def nav_sections(nav_src: str) -> list[str]:
    start = sections_array_start(nav_src)
    body = nav_src[start + 1: match_bracket(nav_src, start)]
    titles = []
    for part in split_top_level(body):
        m = re.search(r"^\s*\{\s*title:\s*(['\"`])(.*?)\1", part, re.S)
        if m:
            titles.append(m.group(2))
    return titles


def insert_nav_item(nav_src: str, section: str, title: str, description: str,
                    path: str, icon: str) -> tuple[str, str]:
    """Returns (new_source, message)."""
    if re.search(r"path:\s*['\"]" + re.escape(path) + r"['\"]", nav_src):
        return nav_src, f"Navigation already has an item for {path} - not changed."

    item = ("            {\n"
            f"                title: {js_str(title)},\n"
            f"                description: {js_str(description)},\n"
            f"                path: {js_str(path)},\n"
            f"                icon: {js_str(icon)},\n"
            "            },\n")

    def append_into(src: str, open_idx: int, text: str) -> str:
        close = match_bracket(src, open_idx)
        before = src[:close].rstrip()
        if not before.endswith((",", "[")):
            before += ","
        # keep the closing bracket's own indentation
        line_start = src.rfind("\n", 0, close) + 1
        indent = src[line_start:close] if src[line_start:close].strip() == "" else ""
        return before + "\n" + text + indent + src[close:]

    sm = re.search(r"title:\s*(['\"`])" + re.escape(section) + r"\1\s*,\s*items:\s*\[", nav_src)
    if sm:
        return append_into(nav_src, sm.end() - 1, item), f"Added to section '{section}'."

    start = sections_array_start(nav_src)
    block = ("    {\n"
             f"        title: {js_str(section)},\n"
             "        items: [\n"
             f"{item}"
             "        ]\n"
             "    },\n")
    return append_into(nav_src, start, block), f"Created section '{section}'."


# =============================================================================
# GUI (PySide6 / Qt)
# =============================================================================

ACCENT = "#5b7cfa"

STYLESHEET = f"""
* {{
    font-family: "Inter", "Segoe UI", "Noto Sans", "Cantarell", sans-serif;
    font-size: 10pt;
    color: #e6e8ee;
}}
QMainWindow, QWidget#root {{ background: #0e1015; }}
QWidget#cardBody {{ background: transparent; }}
QFrame#card {{
    background: #161922;
    border: 1px solid #252a36;
    border-radius: 12px;
}}
QLabel#title {{ font-size: 16pt; font-weight: 700; }}
QLabel#subtitle {{ color: #8a93a6; }}
QLabel#group {{
    color: {ACCENT};
    font-size: 8pt;
    font-weight: 700;
    padding-top: 6px;
}}
QLabel#field {{ color: #a7afc0; font-size: 9pt; font-weight: 600; }}
QLabel#muted {{ color: #8a93a6; font-size: 9pt; }}
QLabel#warn {{ color: #f0b35b; font-size: 9pt; }}
QLabel#iconPreview {{
    background: #0f1218;
    border: 1px solid #2a3040;
    border-radius: 8px;
}}

QLineEdit, QComboBox, QPlainTextEdit {{
    background: #0f1218;
    border: 1px solid #2a3040;
    border-radius: 8px;
    padding: 6px 10px;
    selection-background-color: {ACCENT};
}}
QLineEdit:focus, QComboBox:focus, QPlainTextEdit:focus {{ border: 1px solid {ACCENT}; }}
QComboBox::drop-down {{ border: none; width: 26px; }}
QComboBox QAbstractItemView {{
    background: #161922;
    border: 1px solid #2a3040;
    selection-background-color: #2b3550;
    outline: 0;
    padding: 4px;
}}

QPushButton {{
    background: #222838;
    border: 1px solid #2f3647;
    border-radius: 8px;
    padding: 7px 16px;
}}
QPushButton:hover {{ background: #2a3145; border-color: #3a4256; }}
QPushButton:pressed {{ background: #1c2130; }}
QPushButton#primary {{
    background: {ACCENT};
    border: none;
    color: white;
    font-weight: 700;
    padding: 8px 22px;
}}
QPushButton#primary:hover {{ background: #7090ff; }}

QCheckBox {{ spacing: 8px; }}
QCheckBox::indicator, QTableWidget::indicator {{
    width: 16px;
    height: 16px;
    border-radius: 5px;
    border: 1px solid #3a4256;
    background: #0f1218;
}}
QCheckBox::indicator:checked, QTableWidget::indicator:checked {{
    background: {ACCENT};
    border-color: {ACCENT};
}}

QTabWidget::pane {{
    border: 1px solid #252a36;
    border-radius: 12px;
    background: #161922;
    top: -1px;
}}
QTabBar::tab {{
    background: transparent;
    color: #8a93a6;
    padding: 9px 18px;
    border: none;
    border-bottom: 2px solid transparent;
    font-weight: 600;
}}
QTabBar::tab:selected {{ color: #e6e8ee; border-bottom: 2px solid {ACCENT}; }}
QTabBar::tab:hover:!selected {{ color: #c3c9d6; }}

QTableWidget {{
    background: #161922;
    alternate-background-color: #1a1e28;
    border: none;
    border-radius: 12px;
    gridline-color: transparent;
    selection-background-color: #2b3550;
    selection-color: #e6e8ee;
}}
QTableWidget::item {{ padding: 4px 8px; }}
QHeaderView::section {{
    background: #12151c;
    color: #8a93a6;
    border: none;
    border-bottom: 1px solid #252a36;
    padding: 8px;
    font-weight: 700;
    font-size: 9pt;
}}
QTableWidget QLineEdit {{ border-radius: 4px; padding: 2px 6px; }}

QPlainTextEdit#code {{
    font-family: "JetBrains Mono", "Fira Code", "DejaVu Sans Mono", monospace;
    font-size: 9.5pt;
    background: #0f1218;
    border: none;
    border-radius: 12px;
    padding: 10px;
}}

QScrollArea {{ background: transparent; border: none; }}
QScrollBar:vertical {{ background: transparent; width: 10px; margin: 2px; }}
QScrollBar:horizontal {{ background: transparent; height: 10px; margin: 2px; }}
QScrollBar::handle {{ background: #2f3647; border-radius: 4px; min-height: 24px; min-width: 24px; }}
QScrollBar::handle:hover {{ background: #3a4256; }}
QScrollBar::add-line, QScrollBar::sub-line {{ width: 0; height: 0; }}
QScrollBar::add-page, QScrollBar::sub-page {{ background: transparent; }}
QSplitter::handle {{ background: transparent; width: 10px; }}
QToolTip {{ background: #222838; border: 1px solid #2f3647; padding: 4px; border-radius: 6px; }}
QMessageBox {{ background: #161922; }}
"""


def build_window(root_dir: Path):
    """Creates the main window (QApplication must already exist)."""
    from PySide6.QtCore import QByteArray, QTimer, Qt, QUrl
    from PySide6.QtGui import (QColor, QDesktopServices, QKeySequence, QPainter, QPixmap,
                               QShortcut, QSyntaxHighlighter, QTextCharFormat)
    from PySide6.QtNetwork import QNetworkAccessManager, QNetworkReply, QNetworkRequest
    from PySide6.QtSvg import QSvgRenderer
    from PySide6.QtWidgets import (QAbstractItemView, QCheckBox, QComboBox, QCompleter, QFileDialog,
                                   QFrame, QHBoxLayout, QHeaderView, QLabel, QLineEdit, QMainWindow,
                                   QMessageBox, QPlainTextEdit, QPushButton, QScrollArea, QSplitter,
                                   QTableWidget, QTableWidgetItem, QTabWidget, QVBoxLayout, QWidget)

    app_dir = root_dir / "app"
    comp_dir = app_dir / "components"
    pages_dir = app_dir / "pages" / "components"
    nav_file = app_dir / "utils" / "docs" / "navigation.ts"
    types = TypeResolver(app_dir)

    components = sorted(
        str(p.relative_to(comp_dir)) for p in comp_dir.rglob("*.vue")
        if p.relative_to(comp_dir).parts[0] not in ("docs", "app"))
    try:
        sections = nav_sections(nav_file.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        sections = []

    # ------------------------------------------------------------ widgets
    class Table(QTableWidget):
        """Table with editable text columns and checkbox columns."""

        def __init__(self, columns, editable=(), checks=(), widths=None):
            super().__init__(0, len(columns))
            self.cols, self.editable, self.checks = columns, set(editable), set(checks)
            self.setHorizontalHeaderLabels([c.replace("_", " ").title() for c in columns])
            self.verticalHeader().setVisible(False)
            self.verticalHeader().setDefaultSectionSize(34)
            self.setAlternatingRowColors(True)
            self.setShowGrid(False)
            self.setSelectionBehavior(QAbstractItemView.SelectRows)
            self.setSelectionMode(QAbstractItemView.SingleSelection)
            self.setEditTriggers(QAbstractItemView.DoubleClicked | QAbstractItemView.EditKeyPressed
                                 | QAbstractItemView.AnyKeyPressed)
            header = self.horizontalHeader()
            header.setDefaultAlignment(Qt.AlignLeft | Qt.AlignVCenter)
            header.setHighlightSections(False)
            for i, c in enumerate(columns):
                if c == "description":
                    header.setSectionResizeMode(i, QHeaderView.Stretch)
                else:
                    header.setSectionResizeMode(i, QHeaderView.Interactive)
                    self.setColumnWidth(i, (widths or {}).get(c, 140))

        def set_rows(self, rows):
            self.setRowCount(0)
            self.setRowCount(len(rows))
            for r, row in enumerate(rows):
                for c, col in enumerate(self.cols):
                    value = row.get(col, "")
                    item = QTableWidgetItem()
                    if col in self.checks:
                        item.setFlags(Qt.ItemIsUserCheckable | Qt.ItemIsEnabled | Qt.ItemIsSelectable)
                        item.setCheckState(Qt.Checked if value else Qt.Unchecked)
                    else:
                        item.setText(str(value))
                        item.setToolTip(str(value))
                        flags = Qt.ItemIsEnabled | Qt.ItemIsSelectable
                        if col in self.editable:
                            flags |= Qt.ItemIsEditable
                        else:
                            item.setForeground(QColor("#c3c9d6" if col == "name" else "#8a93a6"))
                        item.setFlags(flags)
                    self.setItem(r, c, item)

        def rows(self):
            out = []
            for r in range(self.rowCount()):
                row = {}
                for c, col in enumerate(self.cols):
                    item = self.item(r, c)
                    if col in self.checks:
                        row[col] = item.checkState() == Qt.Checked
                    else:
                        row[col] = item.text() if item else ""
                out.append(row)
            return out

    class Highlighter(QSyntaxHighlighter):
        """Minimal Vue/TS highlighting for the preview."""

        def __init__(self, doc):
            super().__init__(doc)

            def fmt(color, bold=False):
                f = QTextCharFormat()
                f.setForeground(QColor(color))
                if bold:
                    f.setFontWeight(700)
                return f

            self.rules = [
                (re.compile(r"\b(const|let|ref|computed|import|from|return|true|false|null|lang|setup)\b"),
                 fmt("#c792ea")),
                (re.compile(r"[:@#]?[\w-]+(?==)"), fmt("#ffcb6b")),
                (re.compile(r"</?[\w-]+|/?>"), fmt("#82aaff", True)),
                (re.compile(r"'(?:[^'\\]|\\.)*'|\"[^\"]*\"|`[^`]*`"), fmt("#c3e88d")),
                (re.compile(r"\{\{.*?\}\}"), fmt("#89ddff")),
                (re.compile(r"<!--.*?-->|//.*$"), fmt("#5c6680")),
            ]

        def highlightBlock(self, text):
            for pattern, f in self.rules:
                for m in pattern.finditer(text):
                    self.setFormat(m.start(), m.end() - m.start(), f)

    win = QMainWindow()
    win.setWindowTitle("FooBar UI · Docs Generator")
    win.resize(1360, 860)
    root = QWidget(objectName="root")
    win.setCentralWidget(root)
    outer = QVBoxLayout(root)
    outer.setContentsMargins(20, 18, 20, 16)
    outer.setSpacing(14)

    # ---- header
    head = QHBoxLayout()
    titles = QVBoxLayout()
    titles.setSpacing(2)
    titles.addWidget(QLabel("Docs Generator", objectName="title"))
    titles.addWidget(QLabel("Create a FooBar UI docs page and navigation entry from a component.",
                            objectName="subtitle"))
    head.addLayout(titles)
    head.addStretch()
    outer.addLayout(head)

    splitter = QSplitter(Qt.Horizontal)
    splitter.setChildrenCollapsible(False)
    outer.addWidget(splitter, 1)

    # ---- left card (form)
    card = QFrame(objectName="card")
    card_layout = QVBoxLayout(card)
    card_layout.setContentsMargins(0, 0, 0, 0)
    scroll = QScrollArea()
    scroll.setWidgetResizable(True)
    card_layout.addWidget(scroll)
    body = QWidget(objectName="cardBody")
    scroll.setWidget(body)
    form = QVBoxLayout(body)
    form.setContentsMargins(18, 14, 18, 18)
    form.setSpacing(6)

    def group(text):
        form.addSpacing(6)
        form.addWidget(QLabel(text.upper(), objectName="group"))

    def field(label, widget, *extra):
        form.addWidget(QLabel(label, objectName="field"))
        if extra:
            row = QHBoxLayout()
            row.setSpacing(6)
            row.addWidget(widget, 1)
            for w in extra:
                row.addWidget(w)
            form.addLayout(row)
        else:
            form.addWidget(widget)
        form.addSpacing(4)
        return widget

    group("Component")
    cb_file = QComboBox()
    cb_file.setEditable(True)
    cb_file.setInsertPolicy(QComboBox.NoInsert)
    cb_file.addItems(components)
    cb_file.setCurrentIndex(-1)
    cb_file.lineEdit().setPlaceholderText("Search components…")
    completer = cb_file.completer()
    completer.setFilterMode(Qt.MatchContains)
    completer.setCompletionMode(QCompleter.PopupCompletion)
    btn_browse = QPushButton("Browse")
    field("File", cb_file, btn_browse)
    ed_tag = field("Tag name", QLineEdit())

    group("Navigation")
    cb_section = QComboBox()
    cb_section.setEditable(True)
    cb_section.addItems([s for s in sections if s])
    cb_section.setCurrentIndex(-1)
    cb_section.lineEdit().setPlaceholderText("Existing or new section")
    field("Section", cb_section)
    ed_title = field("Title", QLineEdit())
    ed_desc = QLineEdit()
    ed_desc.setPlaceholderText("Short description shown on cards")
    field("Description", ed_desc)
    ed_icon = QLineEdit("tabler:box")
    icon_preview = QLabel(objectName="iconPreview")
    icon_preview.setFixedSize(36, 36)
    icon_preview.setAlignment(Qt.AlignCenter)
    btn_find = QPushButton("Find")
    btn_find.setToolTip("Browse Tabler icons")
    field("Icon", ed_icon, icon_preview, btn_find)

    group("Page")
    ed_route = field("Route", QLineEdit())
    lbl_output = QLabel(objectName="muted")
    lbl_output.setWordWrap(True)
    field("Output file", lbl_output)
    ed_header = QPlainTextEdit()
    ed_header.setPlaceholderText("<b>Component</b> is …")
    ed_header.setFixedHeight(120)
    field("Overview (HTML allowed)", ed_header)
    chk_live = QCheckBox("Include live example playground")
    chk_live.setChecked(True)
    chk_nav = QCheckBox("Add item to navigation.ts")
    chk_nav.setChecked(True)
    form.addWidget(chk_live)
    form.addWidget(chk_nav)
    form.addStretch()

    card.setMinimumWidth(360)
    splitter.addWidget(card)

    # ---- right: tabs
    tabs = QTabWidget()
    t_props = Table(["name", "type", "default", "required", "control", "description"],
                    editable=("type", "default", "description"), checks=("required", "control"),
                    widths={"name": 170, "type": 220, "default": 130, "required": 80, "control": 80})
    t_events = Table(["name", "params", "description"], editable=("name", "params", "description"),
                     widths={"name": 160, "params": 320})
    t_slots = Table(["name", "slot_props", "description"], editable=("description",),
                    widths={"name": 160, "slot_props": 220})
    t_methods = Table(["name", "params", "returns", "description"],
                      editable=("params", "returns", "description"),
                      widths={"name": 190, "params": 260, "returns": 130})
    preview = QPlainTextEdit(objectName="code")
    preview.setReadOnly(True)
    preview.setLineWrapMode(QPlainTextEdit.NoWrap)
    highlighter = Highlighter(preview.document())  # noqa: F841 - must stay referenced

    for widget, label in ((t_props, "Props"), (t_events, "Events"), (t_slots, "Slots"),
                          (t_methods, "Methods"), (preview, "Preview")):
        tabs.addTab(widget, label)
    splitter.addWidget(tabs)
    splitter.setStretchFactor(1, 1)
    splitter.setSizes([400, 960])

    # ---- footer
    foot = QHBoxLayout()
    lbl_status = QLabel("Pick a component to start.", objectName="muted")
    lbl_hint = QLabel("Double-click a cell to edit · Control = prop gets a playground control",
                      objectName="muted")
    btn_preview = QPushButton("Refresh preview")
    btn_generate = QPushButton("Generate", objectName="primary")
    btn_generate.setToolTip("Ctrl+Enter")
    status_col = QVBoxLayout()
    status_col.setSpacing(2)
    status_col.addWidget(lbl_status)
    status_col.addWidget(lbl_hint)
    foot.addLayout(status_col, 1)
    foot.addWidget(btn_preview)
    foot.addWidget(btn_generate)
    outer.addLayout(foot)

    state: dict = {"comp": None}

    # ------------------------------------------------------------ behaviour
    def set_status(text, warn=False):
        lbl_status.setText(text)
        lbl_status.setObjectName("warn" if warn else "muted")
        lbl_status.style().unpolish(lbl_status)
        lbl_status.style().polish(lbl_status)

    def output_rel() -> str | None:
        route = ed_route.text().strip().rstrip("/")
        if not route.startswith("/components"):
            return None
        rel = route[len("/components"):].strip("/")
        return str((pages_dir / (rel + ".vue" if rel else "index.vue")).relative_to(root_dir))

    def update_output():
        rel = output_rel()
        if rel is None:
            lbl_output.setText("Route must start with /components")
            return
        exists = (root_dir / rel).exists()
        lbl_output.setText(rel + ("   ⚠ exists – will ask before overwriting" if exists else ""))

    ed_route.textChanged.connect(update_output)

    # icon preview from the Iconify API (only the icon name is sent)
    net = QNetworkAccessManager(win)
    icon_timer = QTimer(win)
    icon_timer.setSingleShot(True)
    icon_timer.setInterval(350)

    def request_icon():
        name = ed_icon.text().strip()
        if ":" not in name:
            icon_preview.setText("?")
            icon_preview.setPixmap(QPixmap())
            return
        prefix, icon = name.split(":", 1)
        url = QUrl(f"https://api.iconify.design/{prefix}/{icon}.svg?color=%23e6e8ee")
        reply = net.get(QNetworkRequest(url))
        reply.setProperty("icon", name)

    def icon_loaded(reply):
        reply.deleteLater()
        if reply.property("icon") != ed_icon.text().strip():
            return
        data = reply.readAll()
        renderer = QSvgRenderer(QByteArray(data))
        if reply.error() != QNetworkReply.NoError or not renderer.isValid():
            icon_preview.setPixmap(QPixmap())
            icon_preview.setText("✕")
            icon_preview.setToolTip("Icon not found")
            return
        size = 22 * win.devicePixelRatioF()
        pix = QPixmap(int(size), int(size))
        pix.fill(Qt.transparent)
        painter = QPainter(pix)
        renderer.render(painter)
        painter.end()
        pix.setDevicePixelRatio(win.devicePixelRatioF())
        icon_preview.setText("")
        icon_preview.setToolTip(ed_icon.text())
        icon_preview.setPixmap(pix)

    net.finished.connect(icon_loaded)
    icon_timer.timeout.connect(request_icon)
    ed_icon.textChanged.connect(lambda: icon_timer.start())
    btn_find.clicked.connect(
        lambda: QDesktopServices.openUrl(QUrl("https://icon-sets.iconify.design/tabler/")))

    def load(rel: str):
        if rel not in components:
            return
        try:
            comp = parse_component(root_dir, comp_dir / rel, types)
        except Exception as exc:  # noqa: BLE001 - show any parse problem to the user
            QMessageBox.critical(win, "Parse error", f"Could not parse {rel}:\n\n{exc}")
            return
        state["comp"] = comp
        if cb_file.currentText() != rel:
            cb_file.setCurrentText(rel)
        rel_path = Path(rel)
        dirs = [d.capitalize() for d in rel_path.parts[:-1]]

        ed_tag.setText(comp.tag)
        ed_title.setText(humanize(rel_path.stem))
        ed_desc.clear()
        guess = next((s for s in sections if s and s.lower() in
                      (" ".join(dirs).lower(), (dirs[-1] if dirs else "").lower(),
                       (dirs[0] if dirs else "").lower())), dirs[0] if dirs else "Components")
        if dirs[-2:] == ["Inputs", "Helpers"] and "Input Helpers" in sections:
            guess = "Input Helpers"
        cb_section.setCurrentText(guess)
        ed_route.setText("/components/" + "/".join([*rel_path.parts[:-1], rel_path.stem.lower()]))
        ed_header.setPlainText(f"<b>{comp.tag}</b> ")

        t_props.set_rows([{
            "name": p.name, "type": p.type, "default": p.default,
            "required": p.required, "control": p.control,
            "description": p.description} for p in comp.props])
        t_events.set_rows([vars(e) for e in comp.events])
        t_slots.set_rows([vars(s) for s in comp.slots])
        t_methods.set_rows([vars(m) for m in comp.methods])
        for i, (label, items) in enumerate((("Props", comp.props), ("Events", comp.events),
                                            ("Slots", comp.slots), ("Methods", comp.methods))):
            tabs.setTabText(i, f"{label}  {len(items)}")

        rel_out = output_rel()
        exists = rel_out is not None and (root_dir / rel_out).exists()
        set_status(f"Parsed {rel} — {len(comp.props)} props, {len(comp.events)} events, "
                   f"{len(comp.slots)} slots, {len(comp.methods)} methods."
                   + ("  A docs page already exists at the output path." if exists else ""),
                   warn=exists)
        refresh_preview()

    def collect():
        comp = state["comp"]
        if comp is None:
            QMessageBox.information(win, "No component", "Pick a component first.")
            return None
        comp.props = [Prop(r["name"], r["type"], r["default"], r["required"],
                           r["description"], r["control"]) for r in t_props.rows()]
        comp.events = [Event(r["name"], r["params"], r["description"]) for r in t_events.rows()]
        comp.slots = [Slot(r["name"], r["slot_props"], r["description"]) for r in t_slots.rows()]
        comp.methods = [Method(r["name"], r["params"], r["returns"], r["description"])
                        for r in t_methods.rows()]
        return comp, PageOptions(tag=ed_tag.text().strip() or comp.tag,
                                 header=ed_header.toPlainText().strip(),
                                 include_live=chk_live.isChecked())

    def refresh_preview():
        if state["comp"] is None:
            return
        data = collect()
        if data:
            scroll_pos = preview.verticalScrollBar().value()
            preview.setPlainText(build_page(*data))
            preview.verticalScrollBar().setValue(scroll_pos)

    def ask(title, text) -> bool:
        return QMessageBox.question(win, title, text) == QMessageBox.Yes

    def generate():
        data = collect()
        if not data:
            return
        rel_out = output_rel()
        if rel_out is None:
            QMessageBox.critical(win, "Invalid route", "The route must start with /components.")
            return
        if chk_nav.isChecked():
            missing = [label for label, w in (("Section", cb_section.currentText()),
                                              ("Title", ed_title.text()), ("Icon", ed_icon.text()))
                       if not w.strip()]
            if missing:
                QMessageBox.critical(win, "Missing fields", "Please fill in: " + ", ".join(missing))
                return
        empty = [r["name"] for r in t_props.rows() if not r["description"].strip()]
        if empty and not ask("Empty descriptions",
                             "These props have no description:\n\n" + ", ".join(empty)
                             + "\n\nGenerate anyway?"):
            return
        out = root_dir / rel_out
        if out.exists() and not ask("Overwrite?", f"{rel_out} already exists.\n\nOverwrite it?"):
            return

        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(build_page(*data), encoding="utf-8")
        msgs = [f"Wrote {rel_out}."]
        if chk_nav.isChecked():
            src = nav_file.read_text(encoding="utf-8")
            new_src, msg = insert_nav_item(src, cb_section.currentText().strip(),
                                           ed_title.text().strip(), ed_desc.text().strip(),
                                           ed_route.text().strip().rstrip("/"),
                                           ed_icon.text().strip())
            if new_src != src:
                nav_file.write_text(new_src, encoding="utf-8")
            msgs.append(msg)
        update_output()
        set_status(" ".join(msgs))
        QMessageBox.information(win, "Done", "\n".join(msgs))

    def browse():
        path, _ = QFileDialog.getOpenFileName(win, "Pick a component", str(comp_dir),
                                              "Vue components (*.vue)")
        if not path:
            return
        try:
            rel = str(Path(path).resolve().relative_to(comp_dir.resolve()))
        except ValueError:
            QMessageBox.critical(win, "Wrong folder", "The component must be inside app/components.")
            return
        cb_file.setCurrentText(rel)
        load(rel)

    cb_file.textActivated.connect(load)
    btn_browse.clicked.connect(browse)
    btn_preview.clicked.connect(refresh_preview)
    btn_generate.clicked.connect(generate)
    tabs.currentChanged.connect(lambda i: refresh_preview() if tabs.widget(i) is preview else None)
    QShortcut(QKeySequence("Ctrl+Return"), win, activated=generate)
    QShortcut(QKeySequence("Ctrl+R"), win, activated=refresh_preview)

    request_icon()

    # handles used by tests / scripting
    win.load = load
    win.collect = collect
    win.preview_text = preview.toPlainText
    win.refresh_preview = refresh_preview
    win.fields = {"tag": ed_tag, "section": cb_section, "title": ed_title, "route": ed_route,
                  "output": lbl_output, "icon": ed_icon, "tabs": tabs}
    return win


def run_gui(root_dir: Path):
    try:
        from PySide6.QtGui import QColor, QPalette
        from PySide6.QtWidgets import QApplication
    except ImportError:
        sys.exit("PySide6 is required:  pip install PySide6   (Arch: sudo pacman -S pyside6)")

    app = QApplication.instance() or QApplication(sys.argv)
    app.setStyle("Fusion")
    palette = QPalette()
    for role, color in ((QPalette.Window, "#0e1015"), (QPalette.WindowText, "#e6e8ee"),
                        (QPalette.Base, "#0f1218"), (QPalette.AlternateBase, "#1a1e28"),
                        (QPalette.Text, "#e6e8ee"), (QPalette.Button, "#222838"),
                        (QPalette.ButtonText, "#e6e8ee"), (QPalette.Highlight, ACCENT),
                        (QPalette.HighlightedText, "#ffffff"), (QPalette.ToolTipBase, "#222838"),
                        (QPalette.ToolTipText, "#e6e8ee"), (QPalette.PlaceholderText, "#5c6680")):
        palette.setColor(role, QColor(color))
    app.setPalette(palette)

    # checkmark image for checked checkboxes (QSS needs a file path)
    import tempfile
    check = Path(tempfile.gettempdir()) / "foobar-docs-check.svg"
    check.write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" '
                     'stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">'
                     '<path d="M5 12l5 5L19 7"/></svg>', encoding="utf-8")
    app.setStyleSheet(STYLESHEET + f"""
QCheckBox::indicator:checked, QTableWidget::indicator:checked {{ image: url({check.as_posix()}); }}
""")

    win = build_window(root_dir)
    win.show()
    sys.exit(app.exec())


# =============================================================================
# Entry point
# =============================================================================

def main():
    parser = argparse.ArgumentParser(description="Generate FooBar UI docs pages.")
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parent.parent,
                        help="Path to foobar-template (default: parent of this script's folder)")
    args = parser.parse_args()
    root = args.root.resolve()
    if not (root / "app" / "components").is_dir():
        sys.exit(f"Could not find app/components in {root}. Use --root.")
    run_gui(root)


if __name__ == "__main__":
    main()
