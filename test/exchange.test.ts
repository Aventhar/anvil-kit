import { describe, expect, it } from "vitest";
import { cleanNames, exportFileName, importedName, packExchange, readExchange } from "../src/exchange";

const KIND = { kind: "anvil-test/things", format: 2, what: "things", plugin: "Anvil-Test" };

describe("packExchange and readExchange", () => {
	it("reads back what it packed", () => {
		const read = readExchange(packExchange(KIND, { things: [1, 2] }), KIND);
		expect(read).toEqual({ body: { kind: "anvil-test/things", formatVersion: 2, things: [1, 2] } });
	});

	it("refuses another kind, bad JSON and a newer format", () => {
		expect(readExchange(packExchange({ ...KIND, kind: "other" }, {}), KIND)).toEqual({ problem: "This file isn't an export of things." });
		expect(readExchange("{", KIND)).toEqual({ problem: "This file isn't an export of things: it can't be read." });
		expect(readExchange("[]", KIND)).toEqual({ problem: "This file isn't an export of things." });
		expect(readExchange(packExchange({ ...KIND, format: 3 }, {}), KIND)).toEqual({
			problem: "This file was made by a newer Anvil-Test: update it to import these things.",
		});
	});

	it("reads an older format", () => {
		expect("body" in readExchange(packExchange({ ...KIND, format: 1 }, {}), KIND)).toBe(true);
	});
});

describe("importedName", () => {
	it("keeps a free name, and numbers taken ones", () => {
		const taken = new Set(["Red", "Red (imported)"]);
		expect(importedName("Blue", (n) => taken.has(n))).toBe("Blue");
		expect(importedName("Red", (n) => taken.has(n))).toBe("Red (imported 2)");
		taken.delete("Red (imported)");
		expect(importedName("Red", (n) => taken.has(n))).toBe("Red (imported)");
	});
});

describe("exportFileName and cleanNames", () => {
	it("drops characters a file name can't hold", () => {
		expect(exportFileName('a/b: "c"', "x")).toBe("ab c");
		expect(exportFileName("///", "Export")).toBe("Export");
	});

	it("keeps each name once, trimmed", () => {
		expect(cleanNames([" a ", "A", "", 3, "b"])).toEqual(["a", "b"]);
		expect(cleanNames("a")).toEqual([]);
	});
});
