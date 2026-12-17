import { describe, expect, it } from "vitest";
import {
	bakeReferences,
	colorIdFor,
	colorReferencesIn,
	currentReferences,
	mergeColors,
	missingColors,
	paletteDeclarations,
	paletteReference,
	readPaletteFile,
	writePaletteFile,
} from "../src/palette";
import { formatHex, parseColor, toInputHex } from "../src/colors";
import { ANVIL_SUBFOLDERS } from "../src/folders";

const ink = { id: "deep-ink", name: "Deep ink", value: "#223344" };

describe("palette references", () => {
	it("are a variable with the colour as its fallback", () => {
		expect(paletteReference(ink)).toBe("var(--anvil-color-deep-ink, #223344)");
	});

	it("are found under today's name and Anvil-Layouts' earlier one", () => {
		const value = "1px solid var(--anvil-color-deep-ink, #223344) var(--al-color-accent, rgba(0, 0, 0, 0.5)) var(--text-normal)";
		const refs = colorReferencesIn(value);
		expect(refs.map((r) => [r.id, r.fallback, r.legacy])).toEqual([
			["deep-ink", "#223344", false],
			["accent", "rgba(0, 0, 0, 0.5)", true],
		]);
		expect(value.slice(refs[1].start, refs[1].end)).toBe("var(--al-color-accent, rgba(0, 0, 0, 0.5))");
	});

	it("are brought up to date: today's name, today's value", () => {
		const accent = { id: "accent", name: "Accent", value: "#b33" };
		expect(currentReferences("var(--al-color-accent, #999)", [accent])).toBe("var(--anvil-color-accent, #b33)");
		expect(currentReferences("var(--al-color-gone, #999)", [accent])).toBe("var(--anvil-color-gone, #999)");
		expect(currentReferences("var(--anvil-color-gone, #999)", [accent])).toBe("var(--anvil-color-gone, #999)");
	});

	it("are baked in when a colour is deleted", () => {
		expect(bakeReferences("var(--anvil-color-deep-ink, #000) and var(--al-color-deep-ink)", ink)).toBe("#223344 and #223344");
	});

	it("bring back colours an import names and the palette lacks", () => {
		const found = missingColors(["var(--anvil-color-sea-green, #2e8b57)", "var(--al-color-deep-ink, #000)", "var(--anvil-color-nofallback)"], [ink]);
		expect(found).toEqual([{ id: "sea-green", name: "Sea green", value: "#2e8b57" }]);
	});

	it("are defined under every name", () => {
		expect(paletteDeclarations([ink])).toEqual([
			["--anvil-color-deep-ink", "#223344"],
			["--al-color-deep-ink", "#223344"],
		]);
	});
});

describe("palette ids", () => {
	it("are readable and unique", () => {
		expect(colorIdFor("Deep ink", [])).toBe("deep-ink");
		expect(colorIdFor("Deep  Ink!", [ink])).toBe("deep-ink-2");
		expect(colorIdFor("★", [])).toBe("color");
	});
});

describe("the palette file", () => {
	it("goes round", () => {
		const text = writePaletteFile([ink]);
		expect(JSON.parse(text)).toEqual({ format: 1, colors: [ink] });
		expect(readPaletteFile(text)).toEqual({ colors: [ink], problems: [], newer: false });
	});

	it("leaves out what it can't use, and says so", () => {
		const read = readPaletteFile(JSON.stringify({ format: 1, colors: [ink, { id: "Bad Id", value: "#000" }, { id: "deep-ink", value: "#fff" }, { id: "x", value: "red; }" }, { id: "plain", value: "teal" }] }));
		expect(read.colors).toEqual([ink, { id: "plain", name: "plain", value: "teal" }]);
		expect(read.problems).toHaveLength(3);
	});

	it("reads an empty or broken file as no colours, and a newer one as newer", () => {
		expect(readPaletteFile("").colors).toEqual([]);
		expect(readPaletteFile("{nope").problems).toEqual(["The palette file isn't valid JSON."]);
		expect(readPaletteFile(JSON.stringify({ format: 2, colors: [ink] }))).toMatchObject({ colors: [ink], newer: true });
	});

	it("lives in the Anvil folder's Palettes", () => {
		expect(ANVIL_SUBFOLDERS.palettes).toBe("Palettes");
	});
});

describe("merging palettes", () => {
	it("adds what's new, skips the same, and keeps its own on a clash", () => {
		const sea = { id: "sea", name: "Sea", value: "#2e8b57" };
		const result = mergeColors([ink], [{ ...ink, value: "#223344" }, sea, { ...ink, value: "#000000", name: "Other ink" }]);
		expect(result.colors).toEqual([ink, sea]);
		expect(result.added).toEqual([sea]);
		expect(result.conflicts).toEqual([{ kept: ink, theirs: { ...ink, value: "#000000", name: "Other ink" } }]);
	});
});

describe("colours as numbers", () => {
	it("read hex and rgb, and write hex", () => {
		expect(parseColor("#f0a")).toEqual({ r: 255, g: 0, b: 170, a: 1 });
		expect(parseColor("rgba(10, 20, 30, 50%)")).toEqual({ r: 10, g: 20, b: 30, a: 0.5 });
		expect(parseColor("var(--x)")).toBeNull();
		expect(formatHex({ r: 34, g: 51, b: 68, a: 1 })).toBe("#223344");
		expect(formatHex({ r: 34, g: 51, b: 68, a: 0.5 })).toBe("#22334480");
		expect(toInputHex({ r: 34, g: 51, b: 68, a: 0.5 })).toBe("#223344");
	});
});
