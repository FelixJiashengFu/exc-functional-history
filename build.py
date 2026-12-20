#!/usr/bin/env python3
"""Build offline scripts for the reader. Only Python's standard library is needed."""

import argparse
import json
import re
from collections import Counter
from hashlib import sha256
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
LANGS = ("zh", "en", "de", "ja", "ru", "fr")
ROUTES = [
    ["setup", "hk", "ks", "hydrogen", "levy", "lieb"],
    ["ac", "gl", "pbe0", "sigma"],
    ["lo", "pplb", "scaling", "constraints", "sce", "frac", "ot", "convexity"],
    [
        "tf",
        "dirac",
        "ldac",
        "sic",
        "b3lyp",
        "pbe",
        "ladder",
        "hse",
        "vdw",
        "b2plyp",
        "pbesol",
        "scan",
        "r2scan",
        "lak",
        "rsx",
    ],
    ["qc-why", "jw", "vqe", "qpe", "ksinv", "qma", "qc-papers", "qc-ai"],
    [
        "ml-why",
        "ml-fit",
        "ml-krr",
        "ml-hk",
        "ml-nn",
        "ml-diff",
        "ml-dm21",
        "ml-cons",
        "ml-skala",
        "ml-2026",
        "ml-limits",
    ],
    ["routes", "status", "open", "audit"],
]
ALL = [node for route in ROUTES for node in route]
SECTION = re.compile(
    r'<section id="([\w-]+)" y="([^"]*)" tag="([^"]*)" who="([^"]*)">\n'
    r"<h3>(.*?)</h3>\n(.*?)\n</section>",
    re.DOTALL,
)
DISPLAY = re.compile(r"\$\$.+?\$\$", re.DOTALL)
MATH = re.compile(r"\$\$(.+?)\$\$|\$([^$\n]+?)\$", re.DOTALL)
TOKEN = re.compile(r"\[\[(\d+)\]\]")
LINK = re.compile(r'href="([^"]+)"')


def require(test, message):
    if not test:
        raise ValueError(message)


def data(filename):
    def unique(pairs):
        obj = dict(pairs)
        require(len(obj) == len(pairs), f"{filename}: duplicate key")
        return obj

    return json.loads(
        (SRC / filename).read_text(encoding="utf8"), object_pairs_hook=unique
    )


def parse(lang):
    source = (SRC / f"{lang}.html").read_text(encoding="utf8")
    sections = {}
    for key, year, tag, who, title, body in SECTION.findall(source):
        require(key not in sections, f"{lang}: duplicate section {key}")
        sections[key] = {
            "y": year,
            "tag": tag,
            "who": who,
            "title": title,
            "html": body,
        }
    require(
        not SECTION.sub("", source).strip(), f"{lang}: malformed section or extra text"
    )
    require(
        not (sections.keys() - set(ALL)),
        f"{lang}: unexpected IDs {sections.keys() - set(ALL)}",
    )
    return sections


def validate_translation(lang, key, text, base, displays):
    where = f"{lang}/{key}"
    expected = [str(i + 1) for i in range(len(displays))]
    require(
        TOKEN.findall(text) == expected and "$$" not in text,
        f"{where}: display mismatch",
    )
    for tag in ("li", "details", "summary", "tr", "td", "th", "p", "h4"):
        pattern = rf"<{tag}(?:\s|>)"
        require(
            len(re.findall(pattern, text)) == len(re.findall(pattern, base)),
            f"{where}: mismatched <{tag}> count",
        )
    require(
        Counter(LINK.findall(text)) == Counter(LINK.findall(base)),
        f"{where}: links differ",
    )

    def substitute(match):
        formula = displays[int(match[1]) - 1]
        for string, translations in FT.items():
            formula = formula.replace(string, translations[lang])
        return formula

    return TOKEN.sub(substitute, text)


def papers(zh, refs, bib):
    """Index both endnotes and the links in the quantum-computing table."""
    require(not (refs.keys() - set(ALL)), "unknown reference section")
    found = {}
    for key in ALL:
        urls = LINK.findall(refs.get(key, "") + zh[key]["html"])
        ids = []
        for url in urls:
            if url.startswith("#"):
                require(url[1:] in ALL, f"{key}: unknown target {url}")
                continue
            require(url.startswith("https://"), f"{key}: invalid link {url}")
            for prefix, kind in (
                ("https://doi.org/", ""),
                ("https://arxiv.org/abs/", "arXiv:"),
            ):
                if url.startswith(prefix):
                    pid = kind + url[len(prefix) :]
                    require(pid in bib, f"{key}: missing metadata {pid}")
                    if pid not in ids:
                        ids.append(pid)
        found[key] = ids
    unused = set(bib) - {p for ids in found.values() for p in ids}
    require(not unused, f"unlinked bibliography records: {unused}")
    for pid, record in bib.items():
        require(
            record["authors"]
            and record["title"]
            and re.fullmatch(r"\d{4}", record["year"]),
            f"incomplete record {pid}",
        )
    return found


def encode(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(",", ":"))


def shell(content):
    """Cache-bust changed files without giving up relative, offline paths."""

    def version(match):
        attr, name = match.groups()
        payload = (
            content[name].encode("utf8")
            if name in content
            else (ROOT / name).read_bytes()
        )
        return f'{attr}="{name}?v={sha256(payload).hexdigest()[:12]}"'

    page = (SRC / "index.html").read_text(encoding="utf8")
    return re.sub(r'(src|href)="((?:assets|content)/[^"?]+)"', version, page)


def build(strict=False):
    require(len(ALL) == len(set(ALL)), "repeated ID in routes")
    zh = parse("zh")
    require(set(zh) == set(ALL), f"missing Chinese sections {set(ALL) - zh.keys()}")
    refs, bib = data("refs.json"), data("bibliography.json")
    shared = {
        "routes": ROUTES,
        "refs": refs,
        "bib": bib,
        "papers": papers(zh, refs, bib),
    }
    ui_base = data("ui.zh.json")
    output = {}
    maths = []

    def collect(text):
        def record(match):
            maths.append((bool(match[1]), match[1] or match[2]))
            return escape(match[0], quote=False)

        require("$" not in MATH.sub("", text), f"unpaired $ in {text[:70]}")
        return MATH.sub(record, text)

    for lang in LANGS:
        sections = parse(lang)
        ui = data(f"ui.{lang}.json")
        require(ui.keys() == ui_base.keys(), f"{lang}: UI keys differ")
        require(set(ui["short"]) == set(ALL), f"{lang}: short labels differ")
        require(len(ui["routes"]) == len(ROUTES), f"{lang}: wrong route count")
        if "tools" in ui:
            require(
                ui["tools"].keys() == ui_base["tools"].keys(),
                f"{lang}: tool keys differ",
            )
            require(all(ui["tools"].values()), f"{lang}: empty tool label")
        for key in ALL:
            base = zh[key]
            if key not in sections:
                require(not strict, f"{lang}: missing {key}")
                print(f"{lang}: using Chinese fallback for {key}")
                sections[key] = dict(base, fallback=True)
            item = sections[key]
            if lang != "zh" and not item.get("fallback"):
                item["html"] = validate_translation(
                    lang, key, item["html"], base["html"], DISPLAY.findall(base["html"])
                )
                if lang != "ja":
                    require(
                        not re.search(r"[一-鿿]", encode(item)),
                        f"{lang}/{key}: CJK in text",
                    )
            require(
                not re.search(r"\[\[.+?\]\]", item["html"].replace("[[routes]]", "")),
                f"{lang}/{key}: unresolved placeholder",
            )
            for field in ("title", "html"):
                item[field] = collect(item[field])
        for route in ui["routes"]:
            collect(route["q"])
        collect(ui["title"])
        collect(ui["lede"])
        js = encode({"ui": ui, "sections": sections})
        output[f"content/{lang}.js"] = f"window.EXC.{lang}={js};\n"
        print(lang, len(sections), "sections")
    # Write only after all languages pass. Keep output deterministic across machines.
    shared["versions"] = {
        lang: sha256(output[f"content/{lang}.js"].encode("utf8")).hexdigest()[:12]
        for lang in LANGS
    }
    output["content/shared.js"] = "window.EXC=" + encode(shared) + ";\n"
    output["index.html"] = shell(output)
    output[".build/maths.json"] = encode(maths)
    for name, body in output.items():
        dest = ROOT / name
        dest.parent.mkdir(exist_ok=True)
        dest.write_bytes(body.encode("utf8"))
    print(
        f"{len(maths)} formula occurrences, {len(bib)} records, "
        f"{sum(s['html'].count('<details') for s in zh.values())} derivations"
    )


# text inside shared display formulas, per language
FT = {
    r"\text{对每个 }\mathbf r\text{ 和每个 }\lambda": {
        "en": r"\text{for every }\mathbf r\text{ and every }\lambda",
        "de": r"\text{für jedes }\mathbf r\text{ und jedes }\lambda",
        "ja": r"\text{（任意の }\mathbf r\text{ と }\lambda\text{ について）}",
        "ru": r"\text{для каждого }\mathbf r\text{ и каждого }\lambda",
        "fr": r"\text{pour tout }\mathbf r\text{ et tout }\lambda",
    },
    r"\text{$F_{LL}$ 的凸包}": {
        "en": r"\text{convex hull of $F_{LL}$}",
        "de": r"\text{konvexe Hülle von $F_{LL}$}",
        "ja": r"\text{$F_{LL}$ の凸包}",
        "ru": r"\text{выпуклая оболочка $F_{LL}$}",
        "fr": r"\text{enveloppe convexe de $F_{LL}$}",
    },
    r"\text{其余}": {
        "en": r"\text{otherwise}",
        "de": r"\text{sonst}",
        "ja": r"\text{それ以外}",
        "ru": r"\text{иначе}",
        "fr": r"\text{sinon}",
    },
    r"\text{短程：半局域交换}": {
        "en": r"\text{short range: semilocal exchange}",
        "de": r"\text{kurze Reichweite: semilokaler Austausch}",
        "ja": r"\text{短距離：半局所交換}",
        "ru": r"\text{ближняя часть: полулокальный обмен}",
        "fr": r"\text{courte portée : échange semi-local}",
    },
    r"\text{长程：精确交换}": {
        "en": r"\text{long range: exact exchange}",
        "de": r"\text{lange Reichweite: exakter Austausch}",
        "ja": r"\text{長距離：厳密交換}",
        "ru": r"\text{дальняя часть: точный обмен}",
        "fr": r"\text{longue portée : échange exact}",
    },
}


if __name__ == "__main__":
    cli = argparse.ArgumentParser()
    cli.add_argument("--strict", action="store_true", help="disallow Chinese fallbacks")
    build(cli.parse_args().strict)
