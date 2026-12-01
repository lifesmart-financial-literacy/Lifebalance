#!/usr/bin/env node
/**
 * No em dashes (U+2014) anywhere in the tree.
 *
 *   node scripts/no-em-dash.mjs [--check] [paths...]
 *   node scripts/no-em-dash.mjs --fix [paths...]
 *
 * Dependency-free Node ESM (Node 18+). Copied identically between LifeSmart repos.
 */

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, statSync } from "node:fs";
import { relative, resolve, sep, basename } from "node:path";
import { fileURLToPath } from "node:url";

const EM = String.fromCharCode(0x2014);
const SELF = fileURLToPath(import.meta.url);
const MAX_BYTES = 5 * 1024 * 1024;
const LOCKFILES = new Set([
  "package-lock.json",
  "pnpm-lock.yaml",
  "yarn.lock",
  "bun.lockb",
]);
const SKIP_DIR_PARTS = new Set([
  "node_modules",
  "vendor",
  "dist",
  "build",
  ".next",
]);

const FORM_RE = new RegExp(
  `${EM}|&mdash;|&#8212;|\\\\u\\{2014\\}|\\\\u2014`,
  "gi",
);

function gitLines(args) {
  const out = execFileSync("git", args, {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return out.split("\n").filter(Boolean);
}

function listCandidateFiles(limitPaths) {
  const trackedFiles = gitLines(["ls-files"]);
  const otherFiles = gitLines(["ls-files", "--others", "--exclude-standard"]);
  let files = [...new Set([...trackedFiles, ...otherFiles])];

  if (limitPaths.length > 0) {
    const absLimits = limitPaths.map((p) => resolve(p));
    const relLimits = limitPaths.map((p) =>
      relative(process.cwd(), resolve(p)).split(sep).join("/"),
    );
    files = files.filter((f) => {
      const abs = resolve(f);
      const norm = f.split(sep).join("/");
      return absLimits.some((lim, i) => {
        const rel = relLimits[i].replace(/\/$/, "");
        return (
          abs === lim ||
          abs.startsWith(lim + sep) ||
          norm === rel ||
          norm.startsWith(rel + "/")
        );
      });
    });
  }
  return files;
}

function shouldSkip(file) {
  const abs = resolve(file);
  if (abs === SELF) return true;

  const parts = file.split(/[/\\]/);
  if (parts.some((p) => SKIP_DIR_PARTS.has(p))) return true;
  if (LOCKFILES.has(basename(file))) return true;
  if (/\.min\./i.test(basename(file))) return true;

  let st;
  try {
    st = statSync(file);
  } catch {
    return true;
  }
  if (!st.isFile() || st.size > MAX_BYTES) return true;

  let head;
  try {
    const buf = readFileSync(file);
    head = buf.subarray(0, Math.min(8192, buf.length));
  } catch {
    return true;
  }
  if (head.includes(0)) return true;
  return false;
}

function readTextPreserving(file) {
  const buf = readFileSync(file);
  let bom = "";
  let start = 0;
  if (
    buf.length >= 3 &&
    buf[0] === 0xef &&
    buf[1] === 0xbb &&
    buf[2] === 0xbf
  ) {
    bom = "\uFEFF";
    start = 3;
  }
  const body = buf.subarray(start).toString("utf8");
  return { bom, body };
}

/** Normalize entity / escape forms to the real em dash so rules apply once. */
function normalizeForms(text) {
  return text
    .replace(/&mdash;/gi, EM)
    .replace(/&#8212;/g, EM)
    .replace(/\\u\{2014\}/gi, EM)
    .replace(/\\u2014/gi, EM);
}

/**
 * Replacement rules (in order), per the LifeSmart no-em-dash standard.
 * Returns { text, count } where count is the number of em-dash forms removed.
 */
function fixText(input) {
  const count = (input.match(FORM_RE) || []).length;
  if (count === 0) return { text: input, count: 0 };

  let text = normalizeForms(input);

  // Horizontal space only - do not let rules join across newlines.
  const HS = "[ \\t]*";

  // 1. Between letters / closing punctuation → spaced hyphen.
  //    Digits are excluded so numeric ranges reach rule 3.
  //    "fast—simple" / "fast — simple" → "fast - simple"
  //    Only `]` is escaped; other closing punct must not be (invalid under `u`).
  text = text.replace(
    new RegExp(
      `([\\p{L})\\]}'\"”’])${HS}${EM}${HS}(?=[\\p{L}])`,
      "gu",
    ),
    "$1 - ",
  );

  // 2. At start of line / list item → "- "
  text = text.replace(new RegExp(`^(\\s*)${EM}${HS}`, "gm"), "$1- ");

  // 3. Numeric range between digits → "-"
  text = text.replace(new RegExp(`(\\d)${HS}${EM}${HS}(\\d)`, "g"), "$1-$2");

  // 4. Any remaining → "-"
  text = text.replace(new RegExp(EM, "g"), "-");

  return { text, count };
}

function findHits(file, body) {
  const hits = [];
  const lines = body.split(/\r\n|\n|\r/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const re = new RegExp(FORM_RE.source, "gi");
    let m;
    while ((m = re.exec(line)) !== null) {
      hits.push({ file, line: i + 1, col: m.index + 1, match: m[0] });
    }
  }
  return hits;
}

function main() {
  const argv = process.argv.slice(2);
  const doFix = argv.includes("--fix");
  const paths = argv.filter((a) => a !== "--fix" && a !== "--check");

  const files = listCandidateFiles(paths).filter((f) => !shouldSkip(f));
  let totalFixed = 0;
  const allHits = [];

  for (const file of files) {
    const { bom, body } = readTextPreserving(file);
    if (doFix) {
      const { text, count } = fixText(body);
      if (count > 0) {
        writeFileSync(file, bom + text, "utf8");
        console.log(`${file}: ${count}`);
        totalFixed += count;
      }
    } else {
      allHits.push(...findHits(file, body));
    }
  }

  if (doFix) {
    console.log(`Fixed ${totalFixed} em dash(es) across repo.`);
    return;
  }

  for (const h of allHits) {
    console.error(`${h.file}:${h.line}:${h.col}: em dash (${h.match})`);
  }
  if (allHits.length > 0) {
    console.error(
      `\nFound ${allHits.length} em dash(es). Run: npm run fix:dashes`,
    );
    process.exit(1);
  }
}

main();
