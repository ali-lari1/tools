# Shadow test: check a change against the version you already trust

Anthropic moved its Messages API from Python to Rust and used the old API as the answer key
("Migrating our Messages API to Rust", 25 Nov 2026). This is the same check for one workflow.

1. Keep real inputs: last month's actual inputs, not test cases you make up.
2. Run both: the version in use (the answer key) and the change (new model, prompt or code).
3. Diff and group: compare every output; group differences by fingerprint so one cause reads as one item.
4. A person decides: for each group, bug or intended?

`shadow.ts` is the version I ran on 29 Nov 2026 on my own LinkedIn post checker (committed copy vs
edited copy, 154 past posts: 152 identical, 2 different, 1 fingerprint, a rule I renamed on purpose).
Swap `run()` for your own step: a prompt call, a script, a model.

Run: `npx tsx shadow.ts <old-dir> <new-dir> out.json`
