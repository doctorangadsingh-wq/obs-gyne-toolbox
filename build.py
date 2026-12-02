"""Run:  python3 build.py
Scans docs/*.pdf (clinical topic PDFs) and content/**/*.txt (optional text topics)
and writes js/topics-data.js. Re-run it whenever you add, rename or remove a file."""
import json, re
from pathlib import Path
here = Path(__file__).parent
topics = []

def slug(s): return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")

def clean(stem):
    t = re.sub(r"^\d+[.\-_)]*\s*", "", stem)          # drop a leading "12. " style number
    t = re.sub(r"\s*_\s*", " / ", t).strip()            # "DVT_PE" -> "DVT / PE"
    if t.isupper() and len(re.findall(r"[A-Za-z]+", t)) > 2: t = t.title()
    return t[:1].upper() + t[1:]

for f in sorted((here / "docs").glob("*.pdf"), key=lambda p: clean(p.stem).lower()):
    t = clean(f.stem)
    topics.append({"id": slug(t), "title": t, "group": "Clinical Topics", "pdf": f.name, "body": ""})

root = here / "content"
for f in sorted(root.rglob("*.txt")):
    if f.name.startswith("_"): continue
    lines = f.read_text(encoding="utf-8").splitlines()
    rel = f.relative_to(root)
    title = (lines[0].lstrip("# ").strip() if lines else "") or clean(f.stem)
    topics.append({"id": slug(str(rel.with_suffix(""))), "title": title,
                   "group": rel.parts[0] if len(rel.parts) > 1 else "Clinical Topics",
                   "body": "\n".join(lines[1:]).strip()})

(here / "js" / "topics-data.js").write_text("window.TOPICS = " + json.dumps(topics, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
print(len(topics), "topics written")
