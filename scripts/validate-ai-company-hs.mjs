import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve("company/ai-company-hs");
const definition = JSON.parse(await readFile(resolve(root, "company-definition.json"), "utf8"));
const manifest = JSON.parse(await readFile(resolve(root, "provisioning-manifest.json"), "utf8"));
const roles = new Set(["ceo","cto","cmo","cfo","engineer","designer","pm","qa","devops","researcher","general"]);
const icons = new Set(["bot","cpu","brain","zap","rocket","code","terminal","shield","eye","search","wrench","hammer","lightbulb","sparkles","star","heart","flame","bug","cog","database","globe","lock","mail","message-square","file-code","git-branch","package","puzzle","target","wand","atom","circuit-board","radar","swords","telescope","microscope","crown","gem","hexagon","pentagon","fingerprint"]);
const errors = [];
const employees = definition.employees || [];
if (employees.length !== 24) errors.push(`Expected 24 employees, found ${employees.length}`);
const ids = new Set(employees.map((e) => e.id));
if (ids.size !== employees.length) errors.push("Employee IDs are not unique");
for (const e of employees) {
  if (!roles.has(e.crewspaceRole)) errors.push(`${e.id}: unsupported CrewSpace role ${e.crewspaceRole}`);
  if (!icons.has(e.icon)) errors.push(`${e.id}: unsupported CrewSpace icon ${e.icon}`);
  if (e.managerId && !ids.has(e.managerId)) errors.push(`${e.id}: missing manager ${e.managerId}`);
  const file = resolve(root, "instructions", e.id, "AGENTS.md");
  try {
    const content = await readFile(file, "utf8");
    if (!content.trim()) errors.push(`${e.id}: empty instruction bundle`);
  } catch {
    errors.push(`${e.id}: instruction bundle missing`);
  }
}
if (manifest.employees.length !== employees.length) errors.push("Manifest employee count differs from company definition");
const position = new Map(manifest.employees.map((e, i) => [e.id, i]));
for (const e of manifest.employees) {
  if (e.managerId && (position.get(e.managerId) ?? Infinity) >= position.get(e.id)) {
    errors.push(`${e.id}: manager does not appear before employee in provisioning order`);
  }
}
if (manifest.employees.some((e) => e.adapterConfigured !== false)) {
  errors.push("Provisioning manifest must keep adapters unconfigured by default");
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`AI Company HS manifest valid: ${employees.length} employees, supported roles/icons, manager-first order and instruction bundles.`);
