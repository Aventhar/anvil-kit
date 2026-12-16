import { describe, expect, it } from "vitest";
import { SKIN_TONES, emojiGroups, emojiList, emojiName, searchEmoji, skinToneOf, withSkinTone } from "../src/emoji";
import { codeLabel, fontFamilyCss, glyphRange, searchGlyphs } from "../src/glyphs";

describe("emoji list", () => {
	it("lists Unicode's emoji by group, without skin tones or components", () => {
		const list = emojiList();
		expect(list.length).toBeGreaterThan(1800);
		expect(emojiGroups()).not.toContain("Component");
		expect(list.some((e) => /skin tone/.test(e.name))).toBe(false);
		expect(list[0]).toEqual({ char: "😀", name: "grinning face", group: "Smileys & Emotion" });
	});

	it("names an emoji, with or without its variation selector", () => {
		expect(emojiName("🔥")).toBe("fire");
		expect(emojiName("❤️")).toBe("red heart");
		expect(emojiName("❤")).toBe("red heart");
		expect(emojiName("x")).toBe("");
	});

	it("finds by the starts of the name's words, or by the emoji pasted", () => {
		const names = (q: string) => searchEmoji(emojiList(), q).map((e) => e.name);
		expect(names("fire")).toContain("fire");
		expect(names("thumbs up")).toEqual(["thumbs up"]);
		expect(names("thu up")).toEqual(["thumbs up"]);
		expect(names("🔥")).toEqual(["fire"]);
		expect(names("ire")).not.toContain("fire");
	});
});

describe("skin tones", () => {
	const find = (name: string) => {
		const found = emojiList().find((e) => e.name === name);
		if (!found) throw new Error(`No emoji named ${name}`);
		return found;
	};

	it("marks the emoji that take a tone, and only those", () => {
		expect(emojiList().filter((e) => e.tones).length).toBe(299);
		expect(find("waving hand").tones).toBe("+");
		expect(find("fire").tones).toBeUndefined();
	});

	it("puts the tone where Unicode does", () => {
		expect(withSkinTone(find("waving hand"), 3)).toBe("👋🏽");
		expect(withSkinTone(find("man frowning"), 3)).toBe("🙍🏽‍♂️");
		// Unicode's own forms, for the few that don't follow the usual rule.
		expect(withSkinTone(find("people holding hands"), 3)).toBe("🧑🏽‍🤝‍🧑🏽");
	});

	it("leaves emoji without tones, and the default, as they are", () => {
		expect(withSkinTone(find("fire"), 3)).toBe("🔥");
		expect(withSkinTone(find("waving hand"), 0)).toBe("👋");
	});

	it("tones every emoji that takes one, and names it with its tone", () => {
		for (const emoji of emojiList().filter((e) => e.tones)) {
			for (let tone = 1; tone <= 5; tone++) {
				const char = withSkinTone(emoji, tone);
				expect(skinToneOf(char)).toBe(tone);
				expect(emojiName(char)).toBe(`${emoji.name}: ${SKIN_TONES[tone].name.toLowerCase()}`);
			}
		}
	});

	it("finds an emoji pasted in any tone", () => {
		expect(searchEmoji(emojiList(), "👋🏿").map((e) => e.name)).toEqual(["waving hand"]);
	});
});

describe("glyphRange", () => {
	it("puts icon fonts' own symbols in private use", () => {
		expect(glyphRange(0xe902)).toBe("private");
		expect(glyphRange(0xf0001)).toBe("private");
	});

	it("counts arrows, shapes, currency and emoji as symbols", () => {
		for (const code of [0x2192, 0x25a0, 0x20ac, 0x2605, 0x1f600]) expect(glyphRange(code)).toBe("symbols");
	});

	it("keeps dashes and quotation marks with the letters", () => {
		for (const code of [0x2010, 0x2013, 0x2014, 0x2018, 0x201c, 0x2026, 0x41]) expect(glyphRange(code)).toBe("letters");
	});
});

describe("naming and finding", () => {
	it("writes codes as people do", () => {
		expect(codeLabel(0xe902)).toBe("U+E902");
		expect(codeLabel(0x41)).toBe("U+0041");
		expect(codeLabel(0x1f600)).toBe("U+1F600");
	});

	const glyphs = [
		{ code: 0xe902, name: "[one-action]" },
		{ code: 0xe904, name: "[reaction]" },
		{ code: 0x41, name: "" },
	];

	it("finds by name, by code in any spelling, and by the character", () => {
		expect(searchGlyphs(glyphs, "react").map((g) => g.code)).toEqual([0xe904]);
		expect(searchGlyphs(glyphs, "U+E902").map((g) => g.code)).toEqual([0xe902]);
		expect(searchGlyphs(glyphs, "0xe904").map((g) => g.code)).toEqual([0xe904]);
		expect(searchGlyphs(glyphs, "e90").length).toBe(2);
		expect(searchGlyphs(glyphs, "A").map((g) => g.code)).toEqual([0x41]);
		expect(searchGlyphs(glyphs, "  ")).toBe(glyphs);
	});

	it("names a font for CSS, falling back to the text font", () => {
		expect(fontFamilyCss("")).toBe("");
		expect(fontFamilyCss("var(--font-text)")).toBe("var(--font-text)");
		expect(fontFamilyCss('Pathfinder "Icons"')).toBe('"Pathfinder Icons", var(--font-text)');
	});
});
