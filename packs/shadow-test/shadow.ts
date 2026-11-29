// Shadow test, run 29 Nov 2026. The idea is Anthropic's (25 Nov, "Migrating our Messages API to Rust"):
// the old version is the verifier. Run the old and the new version of one step on the same real
// inputs, compare every output, and group the differences by fingerprint so one bug reads as one bug.
// Here the step is this repo's own post checker (checkPost + checkVoice), committed version (HEAD)
// against the working copy, on every post body in launch-pack/.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
const [oldDir, newDir, out] = process.argv.slice(2);
const load = async (dir: string) => ({ g: await import(`${dir}/guardrails.ts`), h: await import(`${dir}/humanizer.ts`) });
const OLD = await load(oldDir), NEW = await load(newDir);
const files = readdirSync("launch-pack").filter((f) => f.endsWith(".txt") && !f.startsWith("newsletter") && !f.endsWith("-repost.txt"));
const run = (impl: any, body: string, id: string) => {
  const lines = body.split(/\n/).filter((l) => l.trim());
  const post = { id, pillar: "news-reaction", format: "single-image", hook: lines[0], body, cta: lines[lines.length - 1], media: [], hashtags: [], slotDate: id.slice(0, 10), scheduledForUtc: "", status: "draft", createdAt: "" };
  const v = [...impl.g.checkPost(post), ...impl.h.checkVoice(post)];
  return [...new Set(v.map((x: any) => `${x.severity}:${x.rule}`))].sort();
};
const diffs: any[] = []; let same = 0;
for (const f of files) {
  const body = readFileSync(`launch-pack/${f}`, "utf8").trim();
  const a = run(OLD, body, f), b = run(NEW, body, f);
  const added = b.filter((x) => !a.includes(x)), removed = a.filter((x) => !b.includes(x));
  if (!added.length && !removed.length) { same++; continue; }
  for (const x of added) diffs.push({ file: f, change: "new version flags", fingerprint: `+${x}` });
  for (const x of removed) diffs.push({ file: f, change: "new version stops flagging", fingerprint: `-${x}` });
}
const groups: Record<string, string[]> = {};
for (const d of diffs) (groups[d.fingerprint] ??= []).push(d.file);
const summary = { date: "2026-11-29", inputs: files.length, identical: same, differing: files.length - same, fingerprints: Object.entries(groups).map(([k, v]) => ({ fingerprint: k, posts: v.length, example: v[0] })).sort((x, y) => y.posts - x.posts) };
writeFileSync(out, JSON.stringify({ summary, diffs }, null, 1));
console.log(JSON.stringify(summary, null, 1));
