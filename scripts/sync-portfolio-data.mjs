import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const rootDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = join(rootDir, "src", "data", "portfolio.ts");
const outputPath = join(
  rootDir,
  "world-engine",
  "sources",
  "data",
  "portfolio.generated.json",
);

const sourceCode = readFileSync(sourcePath, "utf8");
const transpiled = ts.transpileModule(sourceCode, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2020,
  },
}).outputText;

const mod = { exports: {} };
const fn = new Function("exports", "module", transpiled);
fn(mod.exports, mod);

const payload = {
  SITE_CONFIG: mod.exports.SITE_CONFIG,
  PROJECTS: mod.exports.PROJECTS,
  EXPERIENCE: mod.exports.EXPERIENCE,
  SKILL_GROUPS: mod.exports.SKILL_GROUPS,
  RECOGNITION: mod.exports.RECOGNITION,
};

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, JSON.stringify(payload, null, 2) + "\n", "utf8");
console.log(
  `Synced ${payload.PROJECTS.length} projects from src/data/portfolio.ts -> world-engine/sources/data/portfolio.generated.json`,
);
