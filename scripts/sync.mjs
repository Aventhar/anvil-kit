/**
 * Copies anvil-kit into Anvil plugins.
 *
 *   node scripts/sync.mjs ../anvil-layouts ../anvil-tools     write the copies
 *   node scripts/sync.mjs --check ../anvil-layouts            exit 1 if any is stale
 *
 * Each plugin keeps its own committed copy, in src/kit/, because an Obsidian plugin
 * ships as one bundled main.js and its release build runs where this repo is not.
 *
 * Two things are copied:
 * - Every .ts file under src/, to <plugin>/src/kit/, with a header naming its source.
 *   The folder is entirely generated: files no longer in the kit are removed from it.
 * - styles/tokens.css, into the plugin's styles.css, between these two lines:
 *     /* anvil-kit:tokens:start *\/
 *     /* anvil-kit:tokens:end *\/
 *   A plugin opts in by adding them. Without them, its styles.css is left alone.
 */

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "fs";
import { dirname, join, relative, resolve } from "path";
import { fileURLToPath } from "url";

const kitRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { version } = JSON.parse(readFileSync(join(kitRoot, "package.json"), "utf8"));

const HEADER = `// Generated from anvil-kit ${version}. Do not edit: change anvil-kit, then run its \`npm run sync\`.\n`;
const HEADER_PREFIX = "// Generated from anvil-kit ";
const START = "/* anvil-kit:tokens:start */";
const END = "/* anvil-kit:tokens:end */";

const args = process.argv.slice(2);
const check = args.includes("--check");
const plugins = args.filter((a) => a !== "--check");
if (plugins.length === 0) {
	console.error("usage: node scripts/sync.mjs [--check] <plugin folder>...");
	process.exit(2);
}

function walk(dir) {
	return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
		const path = join(dir, entry.name);
		return entry.isDirectory() ? walk(path) : [path];
	});
}

/** What each plugin's copy should hold: relative path → text. */
const wanted = new Map(
	walk(join(kitRoot, "src"))
		.filter((path) => path.endsWith(".ts"))
		.map((path) => [relative(join(kitRoot, "src"), path), HEADER + readFileSync(path, "utf8")])
);
const tokens = readFileSync(join(kitRoot, "styles", "tokens.css"), "utf8").trimEnd();

let stale = false;
for (const plugin of plugins.map((p) => resolve(p))) {
	if (!existsSync(join(plugin, "manifest.json"))) {
		console.error(`${plugin}: no manifest.json — not a plugin folder`);
		process.exit(2);
	}
	const name = relative(process.cwd(), plugin) || ".";
	const kitDir = join(plugin, "src", "kit");
	const changes = [];

	const present = existsSync(kitDir) ? walk(kitDir) : [];
	for (const path of present) {
		const rel = relative(kitDir, path);
		const text = readFileSync(path, "utf8");
		// Refuse rather than delete something a person wrote.
		if (!text.startsWith(HEADER_PREFIX)) {
			console.error(`${name}: src/kit/${rel} was not written by this script; move it out first`);
			process.exit(2);
		}
		if (!wanted.has(rel)) {
			changes.push(`remove src/kit/${rel}`);
			if (!check) rmSync(path);
		}
	}
	for (const [rel, text] of wanted) {
		const path = join(kitDir, rel);
		if (existsSync(path) && readFileSync(path, "utf8") === text) continue;
		changes.push(`write src/kit/${rel}`);
		if (!check) {
			mkdirSync(dirname(path), { recursive: true });
			writeFileSync(path, text);
		}
	}

	const cssPath = join(plugin, "styles.css");
	const css = existsSync(cssPath) ? readFileSync(cssPath, "utf8") : "";
	const start = css.indexOf(START);
	const end = css.indexOf(END);
	if (start !== -1 && end > start) {
		const next = css.slice(0, start + START.length) + "\n" + tokens + "\n" + css.slice(end);
		if (next !== css) {
			changes.push("update the tokens in styles.css");
			if (!check) writeFileSync(cssPath, next);
		}
	}

	if (changes.length === 0) {
		console.log(`${name}: up to date with anvil-kit ${version}`);
	} else {
		stale = true;
		console.log(`${name}: ${check ? "out of date" : "synced"} — ${changes.join("; ")}`);
	}
}
if (check && stale) process.exit(1);
