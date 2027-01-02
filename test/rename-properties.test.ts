import { describe, expect, it } from "vitest";
import { ownedNameProblem, ownedPrefixProblem } from "../src/properties";
import { oldNames, oldNamesIn, renameInBase, renameInProperties } from "../src/rename-properties";

describe("naming owned properties", () => {
	it("refuses a name that isn't one, and one another property has", () => {
		expect(ownedNameProblem("when", ["anv-end"])).toBeNull();
		expect(ownedNameProblem("", ["anv-end"])).toBeNull();
		expect(ownedNameProblem("start date", [])).toMatch(/can't be a property name/);
		expect(ownedNameProblem("-when", [])).toMatch(/can't be a property name/);
		expect(ownedNameProblem("ANV-end", ["anv-end"])).toMatch(/another/);
	});
	it("refuses a prefix that isn't one, or makes two names the same", () => {
		expect(ownedPrefixProblem("x-", ["x-date", "x-end"])).toBeNull();
		expect(ownedPrefixProblem("a b", ["a bdate"])).toMatch(/can't start/);
		expect(ownedPrefixProblem("", ["end", "end"])).toMatch(/same name/);
	});
});

describe("old names in notes", () => {
	const olds = oldNames([
		{ name: "anv-date", former: ["date", "when", "anv-end"] },
		{ name: "anv-end", former: ["end"] },
	]);
	it("leave out a name now in use", () => {
		expect(olds).toEqual({ date: "anv-date", when: "anv-date", end: "anv-end" });
	});
	it("are found and renamed in place, whatever their capitals", () => {
		const fm: Record<string, unknown> = { tags: ["a"], Date: "1969", end: "1970", other: 1 };
		expect(oldNamesIn(fm, olds)).toEqual(["Date", "end"]);
		expect(renameInProperties(fm, olds)).toBe(true);
		expect(Object.entries(fm)).toEqual([["tags", ["a"]], ["anv-date", "1969"], ["anv-end", "1970"], ["other", 1]]);
		expect(renameInProperties(fm, olds)).toBe(false);
	});
	it("give way to the name in use, or to the first of two old ones", () => {
		const fm: Record<string, unknown> = { date: "old", "anv-date": "new" };
		renameInProperties(fm, olds);
		expect(fm).toEqual({ "anv-date": "new" });
		const two: Record<string, unknown> = { when: "first", date: "second" };
		renameInProperties(two, olds);
		expect(two).toEqual({ "anv-date": "first" });
	});
});

describe("old names in bases", () => {
	const olds = { date: "anv-date", wend: "finish", "anv-lock": "frozen", "old-at": "new-at" };
	const rename = (text: string): string | null => renameInBase(text, olds);

	it("change where a filter or formula reads the property", () => {
		expect(rename('filters:\n  and:\n    - date > "1969"\n    - note.date.year == 3\n    - note["Date"] != null\n')).toBe(
			'filters:\n  and:\n    - note["anv-date"] > "1969"\n    - note["anv-date"].year == 3\n    - note["anv-date"] != null\n'
		);
		expect(rename("filters: wend.isEmpty()\n")).toBe("filters: finish.isEmpty()\n");
		expect(rename('filters:\n  - file.hasProperty("date")\n')).toBe('filters:\n  - file.hasProperty("anv-date")\n');
		expect(rename("formulas:\n  date: if(date, date(date).year, 0)\n")).toBe('formulas:\n  date: if(note["anv-date"], date(note["anv-date"]).year, 0)\n');
		expect(rename("formulas:\n  Long: |-\n    wend + 1\n")).toBe("formulas:\n  Long: |-\n    finish + 1\n");
	});

	it("aren't confused by a colon in a condition", () => {
		expect(rename('filters:\n  or:\n    - wend == "at: date"\n    - not:\n        - wend == 1\n')).toBe('filters:\n  or:\n    - finish == "at: date"\n    - not:\n        - finish == 1\n');
	});

	it("change inside a filter that's all in quotes", () => {
		expect(rename("filters:\n  - 'date == \"x\"'\n")).toBe("filters:\n  - 'note[\"anv-date\"] == \"x\"'\n");
		expect(rename('filters:\n  - "date == 3"\n')).toBe('filters:\n  - "note[\\"anv-date\\"] == 3"\n');
	});

	it("change in columns, sorts, groups and property settings", () => {
		const base = "properties:\n  note.date:\n    displayName: date\nviews:\n  - type: table\n    name: date\n    groupBy:\n      property: note.date\n      direction: ASC\n    order:\n      - file.name\n      - date\n      - note.wend\n    sort:\n      - property: date\n        direction: ASC\n    columnSize:\n      note.date: 120\n    image: note.wend\n";
		expect(rename(base)).toBe(
			base
				.replace("  note.date:\n    displayName", "  note.anv-date:\n    displayName")
				.replace("property: note.date", "property: note.anv-date")
				.replace("- date\n", "- anv-date\n")
				.split("note.wend").join("note.finish")
				.replace("property: date", "property: anv-date")
				.replace("note.date: 120", "note.anv-date: 120")
		);
	});

	it("leave strings, functions, formulas' names, other objects and longer names alone", () => {
		const base = 'filters:\n  and:\n    - type == "date"\n    - file.date > date("2026-01-01")\n    - formula.date == 1\n    - date-made == 2\n    - my.date == 3\nformulas:\n  date: today()\nviews:\n  - type: table\n    name: wend\n    order:\n      - formula.date\n      - date-made\n';
		expect(rename(base)).toBeNull();
		expect(renameInBase(base, {})).toBeNull();
	});

	it("keep a bare name with a hyphen bare, and Windows line ends", () => {
		expect(rename("filters:\r\n  - old-at.isEmpty()\r\n")).toBe("filters:\r\n  - new-at.isEmpty()\r\n");
	});
});
