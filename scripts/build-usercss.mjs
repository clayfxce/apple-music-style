import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");

const PKG_PATH = path.join(ROOT_DIR, "package.json");
const SOURCE_CSS_PATH = path.join(ROOT_DIR, "apple-music.css");
const OUTPUT_USERCSS_PATH = path.join(ROOT_DIR, "apple-music.user.css");

const GITHUB_USER = "clayfxce";
const REPO_NAME = "apple-music-style";

function bumpSemver(version, type) {
  const parts = version.split(".").map((n) => Number.parseInt(n, 10));
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    throw new Error(`Versión semver inválida en package.json: "${version}"`);
  }
  let [major, minor, patch] = parts;
  if (type === "major") {
    major += 1;
    minor = 0;
    patch = 0;
  } else if (type === "minor") {
    minor += 1;
    patch = 0;
  } else if (type === "patch") {
    patch += 1;
  } else {
    throw new Error(`Tipo de bump no válido: "${type}". Usa patch, minor o major.`);
  }
  return `${major}.${minor}.${patch}`;
}

function validateCss(css) {
  // Evita clases con hash tipo svelte-xxxx en selectores reales (ignora comentarios)
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");

  if (/\.svelte-[a-z0-9]+/i.test(withoutComments)) {
    throw new Error("Se detectó una clase con hash (.svelte-xxxx) en apple-music.css. Usa selectores estables.");
  }

  if (/backdrop-filter\s*:[^;]*url\s*\(/i.test(withoutComments)) {
    throw new Error("Se detectó url() dentro de backdrop-filter. No uses filtros SVG dentro de backdrop-filter.");
  }

  let depth = 0;
  for (const ch of withoutComments) {
    if (ch === "{") depth += 1;
    if (ch === "}") depth -= 1;
    if (depth < 0) {
      throw new Error("Llaves desbalanceadas en apple-music.css (sobra un '}').");
    }
  }
  if (depth !== 0) {
    throw new Error(`Llaves desbalanceadas en apple-music.css (faltan ${depth} '}').`);
  }
}

function indentCss(css, spaces = 2) {
  const pad = " ".repeat(spaces);
  return css
    .replace(/\r\n/g, "\n")
    .trimEnd()
    .split("\n")
    .map((line) => (line.trim().length === 0 ? "" : `${pad}${line}`))
    .join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const bumpIdx = args.indexOf("--bump");
  const bumpType = bumpIdx !== -1 ? args[bumpIdx + 1] : null;

  const pkg = JSON.parse(fs.readFileSync(PKG_PATH, "utf8"));
  if (bumpType) {
    pkg.version = bumpSemver(pkg.version, bumpType);
    fs.writeFileSync(PKG_PATH, `${JSON.stringify(pkg, null, 2)}\n`, "utf8");
  }

  const rawCss = fs.readFileSync(SOURCE_CSS_PATH, "utf8");
  validateCss(rawCss);

  const header = `/* ==UserStyle==
@name           Apple Music Web - Liquid Glass
@namespace      github.com/${GITHUB_USER}/${REPO_NAME}
@version        ${pkg.version}
@description    Personalización de Apple Music Web con efecto Liquid Glass compatible con Firefox
@author         ${GITHUB_USER}
@homepageURL    https://github.com/${GITHUB_USER}/${REPO_NAME}
@supportURL     https://github.com/${GITHUB_USER}/${REPO_NAME}/issues
@updateURL      https://raw.githubusercontent.com/${GITHUB_USER}/${REPO_NAME}/main/apple-music.user.css
@license        MIT
==/UserStyle== */`;

  const output = `${header}\n\n@-moz-document domain("music.apple.com") {\n${indentCss(rawCss, 2)}\n}\n`;
  fs.writeFileSync(OUTPUT_USERCSS_PATH, output, "utf8");

  console.log(`[OK] Generado apple-music.user.css (v${pkg.version})`);
}

main();
