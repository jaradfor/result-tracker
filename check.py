"""Validate the Jekyll data and proof files with the Python standard library."""
from hashlib import sha256
import argparse
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "_data"
PROOFS = ROOT / "proofs"


def check(condition, message):
    if not condition:
        raise SystemExit(message)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--update", action="store_true", help="Write the manifest for the current manuscripts")
    args = parser.parse_args()
    rows = json.loads((DATA / "results.json").read_text(encoding="utf-8"))
    ids = set()
    files = set()
    for row in rows:
        key = row["id"]
        check(re.fullmatch(r"[A-Za-z0-9-]+", key) and key not in ids, f"Invalid or duplicate ID {key}")
        ids.add(key)
        for field in ["section", "title", "scope", "review", "source", "reference"]:
            check(row[field].strip(), f"Missing {field} for {key}")
        review = row["peer_reviewed"]
        check(review is False or (isinstance(review, str) and review.startswith("https://")),
              f"Peer review requires a public reference for {key}")
        check(isinstance(row.get("lean"), str), f"Missing Lean notes for {key}")
        if "lean_standard" in row:
            check(isinstance(row["lean_standard"], str) and row["lean_standard"].strip(),
                  f"Name the claim using only standard Lean axioms for {key}")
        if "lean_before_cutoff" in row:
            check(isinstance(row["lean_before_cutoff"], bool), f"Invalid cutoff flag for {key}")
        if row.get("lean_standard") or row.get("lean_before_cutoff"):
            check(row["lean"].strip(), f"Missing verification detail for {key}")
        if "lean_detail" in row:
            check(row["lean"].strip() and isinstance(row["lean_detail"], str) and row["lean_detail"].strip(),
                  f"Missing Lean scope for {key}")
        if "lean_declarations" in row:
            names = row["lean_declarations"]
            check(row.get("lean_detail") and isinstance(names, list) and names and
                  all(isinstance(n, str) and n.strip() for n in names), f"Invalid Lean declarations for {key}")
        if row.get("lean_standard"):
            check(row.get("lean_declarations"), f"Missing standard-axiom declarations for {key}")
        if "lean_evidence" in row:
            check(row.get("lean_detail") and row["lean_evidence"] in {"zip", "deposit", "arithmetic"},
                  f"Invalid Lean evidence for {key}")
        name = row["proof"]
        if not name:
            check(row["page"] is None and row["source"].startswith("/research/"),
                  f"Missing summary link or unexpected page for {key}")
            continue
        check(re.fullmatch(r"[A-Za-z0-9_.-]+\.pdf", name), f"Invalid PDF name for {key}")
        check(row["page"] is None or (type(row["page"]) is int and row["page"] > 0),
              f"Invalid page for {key}")
        check(re.fullmatch(r"/research/(?:[A-Za-z0-9_-][A-Za-z0-9_.-]*/)+[A-Za-z0-9_-][A-Za-z0-9_.-]*\.pdf", row["source"]),
              f"Missing or invalid public PDF path for {key}")
        files.add(name)
    check(files == {p.name for p in PROOFS.iterdir()}, "Proof filenames differ from the index")
    hashes = {}
    for name in sorted(files):
        path = PROOFS / name
        check(path.is_file() and not path.is_symlink(), f"Expected a regular file for {name}")
        data = path.read_bytes()
        check(data.startswith(b"%PDF-"), f"Missing PDF header for {name}")
        hashes[name] = sha256(data).hexdigest()
    manifest = DATA / "checksums.json"
    if args.update:
        manifest.write_text(json.dumps(hashes, indent=2) + "\n", encoding="utf-8")
    check(hashes == json.loads(manifest.read_text(encoding="utf-8")), "Proof checksums differ from the manifest")
    print(f"Verified {len(rows)} entries and {len(hashes)} PDF checksums")


if __name__ == "__main__":
    main()
