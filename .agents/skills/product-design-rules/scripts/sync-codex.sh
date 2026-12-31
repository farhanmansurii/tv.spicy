#!/bin/sh
# Optional fallback for Codex installations that use AGENTS.md rather than native skills.
set -eu
DIR="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${CODEX_HOME:-$HOME/.codex}/AGENTS.md"
python3 - "$OUT" "$DIR" <<'PY'
from pathlib import Path
from tempfile import NamedTemporaryFile
import sys

out = Path(sys.argv[1]).expanduser().resolve()
repo = Path(sys.argv[2]).resolve()
for resource in ("SKILL.md", "PRODUCT-DESIGN-RULES.md", "reference-library", "avoid", "kits"):
    if not (repo / resource).exists():
        sys.exit(f"Missing skill resource: {resource}")
out.parent.mkdir(parents=True, exist_ok=True)
old = out.read_bytes() if out.exists() else b""
start = b"<!-- BEGIN generated product design rules -->"
end = b"<!-- END generated product design rules -->"
body = f"""# Product design: read the rules first

For tasks involving product design, redesign, UI implementation or visual review,
use the code-first workflow and final full reread in the skill on the main branch.
Read and follow {repo / 'SKILL.md'} and {repo / 'PRODUCT-DESIGN-RULES.md'}.
Resolve all reference paths relative to {repo}. Skip this instruction for
backend-only, infrastructure, and other non-UI tasks.
""".encode()
section = start + b"\n" + body + end
if start in old or end in old:
    if old.count(start) != 1 or old.count(end) != 1 or old.index(start) > old.index(end):
        sys.exit("Ambiguous generated section. AGENTS.md left unchanged.")
    updated = old[:old.index(start)] + section + old[old.index(end) + len(end):]
elif b"by scripts/sync-codex.sh." in old:
    sys.exit("An old unmarked generated section exists. Remove it manually first; AGENTS.md left unchanged.")
else:
    updated = old + (b"\n\n" if old else b"") + section + b"\n"
if updated != old:
    with NamedTemporaryFile(dir=out.parent, delete=False) as tmp:
        tmp.write(updated)
    path = Path(tmp.name)
    try:
        if out.exists():
            path.chmod(out.stat().st_mode & 0o777)
        path.replace(out)
    finally:
        path.unlink(missing_ok=True)
print(f"Product design rules registered in {out}")
PY
