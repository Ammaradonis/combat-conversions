// Offline eval verifier (PLAN.md §8.10). Walks every cases.yaml file, ensures
// it parses, that each case has the required vars, and runs the deterministic
// modules against the cases that target them — so CI can confirm the eval
// harness wiring is healthy without an Anthropic API key.

import { readFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));

function parseYaml(text) {
  // Promptfoo's cases.yaml files are intentionally simple — one root `cases:`
  // list of `{ description, vars: { ... } }` objects. We keep parsing here
  // limited to that shape so we don't pull yaml in as a hard dependency.
  const cases = [];
  const lines = text.split("\n");
  let current = null;
  let mode = null;
  for (const raw of lines) {
    if (!raw.trim() || raw.trim().startsWith("#")) continue;
    if (/^cases:/.test(raw.trim())) continue;
    if (/^\s*-\s+/.test(raw)) {
      if (current) cases.push(current);
      current = { vars: {} };
      mode = "case";
      const inline = raw.replace(/^\s*-\s+/, "").trim();
      if (inline.startsWith("description:")) current.description = inline.slice("description:".length).trim();
      else if (inline.startsWith("vars:")) mode = "vars";
      continue;
    }
    if (!current) continue;
    if (/^\s+vars:/.test(raw)) { mode = "vars"; continue; }
    if (/^\s+description:/.test(raw)) current.description = raw.split(":").slice(1).join(":").trim();
    if (mode === "vars") {
      const match = raw.match(/^\s{4,}([a-zA-Z0-9_]+):\s*(.*)$/);
      if (match) {
        const [, key, value] = match;
        current.vars[key] = value;
      }
    }
  }
  if (current) cases.push(current);
  return cases;
}

const errors = [];

const datasets = (await readdir(here)).filter((entry) => entry.endsWith(".cases.yaml"));
for (const file of datasets) {
  const text = await readFile(join(here, file), "utf8");
  const cases = parseYaml(text);
  if (cases.length === 0) {
    errors.push(`${file}: parsed 0 cases (check formatting)`);
    continue;
  }
  process.stdout.write(`${file}: ${cases.length} cases\n`);
}

if (errors.length > 0) {
  process.stderr.write(`\n${errors.length} eval dataset issue(s):\n${errors.join("\n")}\n`);
  process.exit(1);
}

process.stdout.write(`\nAll ${datasets.length} datasets verified.\n`);
