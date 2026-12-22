import { describe, expect, it } from "vitest";
import { linkNamedPath, readShowLink, renameShowLinks } from "../src/show-links";

describe("a window's show line", () => {
	it("reads a link with or without its quotes and brackets", () => {
		expect(readShowLink('show: "[[The Reach#The whole history]]"')).toEqual({ note: "The Reach", part: "The whole history" });
		expect(readShowLink("view: year\nshow: [[The Reach]]")).toEqual({ note: "The Reach", part: "" });
		expect(readShowLink("Show: ![[Lore/The Reach#^ages|the ages]]")).toEqual({ note: "Lore/The Reach", part: "^ages" });
		expect(readShowLink('show: "[[#Ages]]"')).toEqual({ note: "", part: "Ages" });
	});

	it("is null for a block that isn't a window", () => {
		expect(readShowLink("view: month")).toBeNull();
	});
});

describe("renaming a note a window shows", () => {
	const F = "```";
	const to = (from: string, into: string) => (note: string): string | null => (note === from ? into : null);

	it("writes the new name, keeping the rest of the line", () => {
		const text = ["Text", F + "anvil-chronicles", 'show: "[[The Reach#The whole history|history]]"', "view: year", F].join("\n");
		expect(renameShowLinks(text, ["anvil-chronicles"], to("The Reach", "Lore/Reach"))).toBe(
			["Text", F + "anvil-chronicles", 'show: "[[Lore/Reach#The whole history|history]]"', "view: year", F].join("\n")
		);
		expect(renameShowLinks("~~~anvil-layouts\nshow: The Reach\n~~~", ["anvil-layouts"], to("The Reach", "Reach"))).toBe("~~~anvil-layouts\nshow: Reach\n~~~");
	});

	it("leaves other blocks, other notes and indented lines alone", () => {
		const text = [F + "anvil-other", "show: [[The Reach]]", F, F + "anvil-layouts", "show: [[Elsewhere]]", "blocks:", "  intro: |", "    show: [[The Reach]]", F].join("\n");
		expect(renameShowLinks(text, ["anvil-layouts"], to("The Reach", "Reach"))).toBeNull();
	});

	it("knows a link by the note's path or name", () => {
		expect(linkNamedPath("The Reach", "Lore/The Reach.md")).toBe(true);
		expect(linkNamedPath("lore/the reach.md", "Lore/The Reach.md")).toBe(true);
		expect(linkNamedPath("Reach", "Lore/The Reach.md")).toBe(false);
	});
});
