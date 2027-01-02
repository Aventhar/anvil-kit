import { describe, expect, it } from "vitest";
import { freePath, movedPath, nested, safeFileName } from "../src/paths";
import { fileSize, nameList, plural } from "../src/text";
import { cleanPrefix, parsePropertyNames, prefixProblem, propertyNameProblem } from "../src/properties";

describe("movedPath", () => {
	it("moves what's inside, and the folder itself", () => {
		expect(movedPath("A/Images/x.png", "A/Images", "B/Images")).toBe("B/Images/x.png");
		expect(movedPath("A/Images", "A/Images", "B/Images")).toBe("B/Images");
	});
	it("leaves what's outside, even with the same start", () => {
		expect(movedPath("A/Images2/x.png", "A/Images", "B/Images")).toBeNull();
	});
});

describe("freePath", () => {
	it("numbers a taken name before its extension", () => {
		const taken = new Set(["F/a.png", "F/a 2.png"]);
		expect(freePath("F/a.png", (p) => taken.has(p))).toBe("F/a 3.png");
	});
	it("numbers a name with no extension, and a dotted folder", () => {
		expect(freePath("F.d/a", (p) => p === "F.d/a")).toBe("F.d/a 2");
	});
});

describe("nested", () => {
	it("tells a folder moved into itself", () => {
		expect(nested("A/Images", "A/Images/A/Images")).toBe(true);
		expect(nested("A/Images", "B/Images")).toBe(false);
	});
});

describe("safeFileName", () => {
	it("drops what no file name holds, and falls back when nothing's left", () => {
		expect(safeFileName('My: "map"?  #1', "Untitled")).toBe("My map 1");
		expect(safeFileName("///", "Untitled")).toBe("Untitled");
	});
});

describe("plural", () => {
	it("says one and many", () => {
		expect(plural(1, "layout")).toBe("1 layout");
		expect(plural(0, "layout")).toBe("0 layouts");
		expect(plural(2, "box", "boxes")).toBe("2 boxes");
	});
});

describe("property names", () => {
	it("refuses a prefix that can't start a name, allows blank", () => {
		expect(prefixProblem("anv-")).toBeNull();
		expect(prefixProblem("")).toBeNull();
		expect(prefixProblem("a b")).not.toBeNull();
		expect(prefixProblem("-x")).not.toBeNull();
	});
	it("takes a blank prefix as anv-", () => {
		for (const blank of ["", "  ", undefined, null, 3]) expect(cleanPrefix(blank)).toBe("anv-");
		expect(cleanPrefix(" x- ")).toBe("x-");
	});
	it("refuses a name YAML would misread", () => {
		expect(propertyNameProblem("anv-date")).toBeNull();
		expect(propertyNameProblem("a:b")).not.toBeNull();
	});
	it("reads names with commas, dropping blanks and repeats", () => {
		expect(parsePropertyNames(" anv-date, ,fc-date, ANV-DATE ")).toEqual(["anv-date", "fc-date"]);
	});
});

describe("nameList and fileSize", () => {
	it("joins names as a sentence does", () => {
		expect(nameList([])).toBe("");
		expect(nameList(["A"])).toBe("A");
		expect(nameList(["A", "B"])).toBe("A and B");
		expect(nameList(["A", "B", "C"])).toBe("A, B and C");
	});
	it("says a size in bytes, KB or MB", () => {
		expect(fileSize(1)).toBe("1 byte");
		expect(fileSize(512)).toBe("512 bytes");
		expect(fileSize(1024)).toBe("1 KB");
		expect(fileSize(3.4 * 1024)).toBe("3.4 KB");
		expect(fileSize(12 * 1024 * 1024)).toBe("12 MB");
	});
});
