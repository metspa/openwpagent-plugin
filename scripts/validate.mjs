#!/usr/bin/env node
// Validates this plugin repo before it is published. Needs Node 20+ and network
// access (to download the plugin manifest schema). Reads no secrets.
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative, isAbsolute, sep, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv from "ajv";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SCHEMA_URL = "https://raw.githubusercontent.com/cursor/plugins/main/schemas/plugin.schema.json";
const NAME_RE = /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/;
const SEMVER_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(-[0-9A-Za-z.-]+)?$/;
const SKIP_DIRS = new Set([".git", "node_modules"]);
// Files the secret scan skips: this script holds the patterns themselves, and the
// lockfile holds base64 integrity hashes that can look like tokens.
const SECRET_SCAN_SKIP = new Set(["scripts/validate.mjs", "package-lock.json"]);
const SECRET_PATTERNS = [
  ["sk- style API key", /\bsk-[A-Za-z0-9_-]{16,}/],
  ["JWT (eyJ...)", /eyJ[A-Za-z0-9_-]{20,}/],
  ["service_role", /service_role/i],
  ["password=", /password\s*=/i],
];

const errors = [];
const warnings = [];
let checks = 0;
const ok = (msg) => { checks++; console.log(`  ok    ${msg}`); };
const fail = (msg) => { errors.push(msg); console.log(`  FAIL  ${msg}`); };
const warn = (msg) => { warnings.push(msg); console.log(`  warn  ${msg}`); };
const posix = (p) => p.split(sep).join("/");

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function readJson(rel) {
  try {
    return JSON.parse(readFileSync(join(ROOT, rel), "utf8"));
  } catch (e) {
    fail(`${rel}: ${e.message}`);
    return null;
  }
}

// A manifest path must stay inside the repo: relative, no "..", and it must exist.
function checkPath(label, value) {
  if (/^https?:\/\//i.test(value)) return fail(`${label}: "${value}" is a URL, expected a relative path`);
  if (isAbsolute(value) || /^[A-Za-z]:[\\/]/.test(value) || value.startsWith("/") || value.startsWith("\\")) {
    return fail(`${label}: "${value}" is an absolute path`);
  }
  if (value.split(/[\\/]/).includes("..")) return fail(`${label}: "${value}" contains ".."`);
  if (/[*?[\]{}]/.test(value)) return ok(`${label}: "${value}" is a relative glob`);
  if (!existsSync(join(ROOT, value))) return fail(`${label}: "${value}" does not exist`);
  ok(`${label}: "${value}" is relative and exists`);
}

function frontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/.exec(text);
  if (!m) return null;
  const fields = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (kv) fields[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, "");
  }
  return fields;
}

const files = walk(ROOT);

console.log("1. JSON files parse");
const jsonFiles = files.filter((f) => f.endsWith(".json")).map((f) => posix(relative(ROOT, f)));
for (const rel of jsonFiles) if (readJson(rel) !== null) ok(rel);

console.log("2. plugin.json matches the published schema");
const manifest = readJson(".cursor-plugin/plugin.json");
if (manifest) {
  try {
    const res = await fetch(SCHEMA_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const schema = await res.json();
    // Formats (uri, email) are not checked by ajv here; section 3 checks the URLs itself.
    const ajv = new Ajv({ allErrors: true, strict: false, validateFormats: false });
    const validate = ajv.compile(schema);
    if (validate(manifest)) ok(`valid against ${SCHEMA_URL}`);
    else for (const e of validate.errors) fail(`plugin.json ${e.instancePath || "/"} ${e.message} ${JSON.stringify(e.params)}`);
  } catch (e) {
    fail(`could not download or compile the schema: ${e.message}`);
  }

  console.log("3. Name, version and URLs");
  NAME_RE.test(manifest.name ?? "") && manifest.name === manifest.name.toLowerCase()
    ? ok(`name "${manifest.name}" is lowercase kebab-case`)
    : fail(`name "${manifest.name}" does not match ${NAME_RE}`);
  SEMVER_RE.test(manifest.version ?? "") ? ok(`version "${manifest.version}" is semver`) : fail(`version "${manifest.version}" is not semver`);
  for (const key of ["homepage", "repository"]) {
    if (manifest[key] === undefined) continue;
    try {
      const u = new URL(manifest[key]);
      u.protocol === "https:" ? ok(`${key} is an https URL`) : fail(`${key} must be https`);
    } catch {
      fail(`${key} "${manifest[key]}" is not a URL`);
    }
  }
  if (/<OWNER>|TODO/i.test(manifest.repository ?? "")) {
    warn(`repository still holds the placeholder "${manifest.repository}". Set it before publishing.`);
  }

  console.log("4. Manifest paths are relative and exist");
  if (typeof manifest.logo === "string") checkPath("logo", manifest.logo);
  for (const key of ["commands", "agents", "skills", "rules", "hooks", "mcpServers"]) {
    const v = manifest[key];
    for (const p of [v].flat().filter((x) => typeof x === "string")) checkPath(key, p);
  }
  for (const auto of ["skills", "mcp.json"]) {
    existsSync(join(ROOT, auto)) ? ok(`auto-discovered "${auto}" exists`) : fail(`auto-discovered "${auto}" is missing`);
  }
}

console.log("5. Skills have name + description frontmatter");
const skillsDir = join(ROOT, "skills");
const skillDirs = existsSync(skillsDir)
  ? readdirSync(skillsDir).filter((d) => statSync(join(skillsDir, d)).isDirectory())
  : [];
if (skillDirs.length === 0) fail("no skills found under skills/");
for (const dir of skillDirs) {
  const file = join(skillsDir, dir, "SKILL.md");
  if (!existsSync(file)) { fail(`skills/${dir}/SKILL.md is missing`); continue; }
  const fm = frontmatter(readFileSync(file, "utf8"));
  if (!fm) { fail(`skills/${dir}/SKILL.md has no frontmatter block`); continue; }
  if (!fm.name) fail(`skills/${dir}: frontmatter has no name`);
  else if (fm.name !== dir) fail(`skills/${dir}: name "${fm.name}" does not match its folder`);
  else if (!fm.description) fail(`skills/${dir}: frontmatter has no description`);
  else ok(`skills/${dir} (description ${fm.description.length} chars)`);
}

console.log("6. mcp.json variables are declared");
const mcpText = existsSync(join(ROOT, "mcp.json")) ? readFileSync(join(ROOT, "mcp.json"), "utf8") : "";
const used = [...new Set([...mcpText.matchAll(/\$\{([^}]+)\}/g)].map((m) => m[1]))];
const declared = new Set(Object.keys(manifest?.variables?.properties ?? {}));
if (used.length === 0) ok("mcp.json uses no ${VAR} placeholders");
for (const v of used) declared.has(v) ? ok(`\${${v}} is declared`) : fail(`\${${v}} is used in mcp.json but not declared in plugin.json variables`);
if (/"(headers|env|Authorization)"/i.test(mcpText)) fail("mcp.json contains headers/env/Authorization; this server needs none");
else ok("mcp.json has no headers, env or auth");

console.log("7. No likely secrets in the repo");
let hits = 0;
for (const file of files) {
  const rel = posix(relative(ROOT, file));
  if (SECRET_SCAN_SKIP.has(rel) || /\.(png|jpe?g|gif|webp|ico)$/i.test(rel)) continue;
  if (/(^|\/)\.env(\.|$)/.test(rel)) { fail(`${rel}: env file must not be in the repo`); hits++; continue; }
  const lines = readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const [label, re] of SECRET_PATTERNS) {
      if (re.test(line)) { hits++; fail(`${rel}:${i + 1} looks like a secret (${label})`); }
    }
  });
}
if (hits === 0) ok(`scanned ${files.length} files, nothing found`);

console.log("");
if (warnings.length) console.log(`${warnings.length} warning(s).`);
if (errors.length) {
  console.log(`FAILED: ${errors.length} error(s), ${checks} check(s) passed.`);
  process.exit(1);
}
console.log(`PASSED: ${checks} check(s).`);
