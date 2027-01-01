# Proof tracker

[Open the searchable table](https://jaradfor.github.io/result-tracker/) · [Read the results](https://converge.fast/research/results/)

This index links Jarad Forristal’s proposed results to their public manuscripts. A row can represent a problem, a theorem, a consequence or a study. Several rows can refer to the same paper.

**Scope** describes the argument under the stated hypotheses. **Internal review** records the author’s assessment with AI assistance. [Authorship and the role of AI](https://converge.fast/research/about/#authorship). The peer review column links to independent review when available. While full validation is ongoing, we temporarily assume results established before December 31, 2024. A checked box in the Lean column marks a result verified under those assumptions. Text describes a partial or conditional check.

A reference opens the PDF on converge.fast at the cited page. The `source` field gives the public path to the same bytes as the copy in `proofs/`. The 12-character SHA-256 prefix links to the manuscript at the revision used to build the table. The full digests are in [the manifest](_data/checksums.json). A digest identifies a file and makes it possible to check that two copies match. It makes no claim about the mathematics.

## Updating the index

1. Edit [_data/results.json](_data/results.json). Keep existing row IDs stable so links to individual results still work.
2. For a new or revised public manuscript, put its PDF in [proofs](proofs/) and run `python3 check.py --update`. Confirm the cited pages and review the changes to the manifest.
3. Run `python3 check.py` to check row IDs, proof filenames and SHA-256 digests.

GitHub Pages rebuilds [the Jekyll template](index.html) from the root of `main` on every push. Each published version includes the table and the corresponding copies of the manuscripts.
