import { describe, expect, it } from "vitest";
import { sameValue } from "../src/same";

describe("sameValue", () => {
	it("ignores key order and keys left undefined", () => {
		expect(sameValue({ a: 1, b: { c: [1, 2] } }, { b: { c: [1, 2] }, a: 1 })).toBe(true);
		expect(sameValue({ a: 1, b: undefined }, { a: 1 })).toBe(true);
	});

	it("sees a changed value, a new key or a reordered list", () => {
		expect(sameValue({ a: 1 }, { a: 2 })).toBe(false);
		expect(sameValue({ a: 1 }, { a: 1, b: "" })).toBe(false);
		expect(sameValue([1, 2], [2, 1])).toBe(false);
	});
});
