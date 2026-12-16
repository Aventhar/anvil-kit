import { describe, expect, it } from "vitest";
import { extensionOf, isPicture, isRaster, isVector, mayBeTransparent } from "../src/pictures";

describe("picture files", () => {
	it("knows a picture by its extension", () => {
		expect(extensionOf("Icons/Tower.PNG")).toBe("png");
		expect(extensionOf("Icons/.hidden")).toBe("");
		expect(extensionOf("a.b/noext")).toBe("");
		for (const path of ["a.svg", "a.png", "a.JPG", "a.jpeg", "a.gif", "a.webp", "a.avif", "a.bmp"]) expect(isPicture(path)).toBe(true);
		for (const path of ["a.webm", "a.jxl", "a.mp4", "a.md", "svg", "a.svg.txt"]) expect(isPicture(path)).toBe(false);
		expect(isVector("a.SVG")).toBe(true);
		expect(isRaster("a.svg")).toBe(false);
		expect(isRaster("a.webp")).toBe(true);
	});

	it("says which pictures can be painted in one colour", () => {
		expect(mayBeTransparent("a.png")).toBe(true);
		expect(mayBeTransparent("a.svg")).toBe(true);
		expect(mayBeTransparent("a.jpg")).toBe(false);
		expect(mayBeTransparent("a.bmp")).toBe(false);
		expect(mayBeTransparent("a.md")).toBe(false);
	});
});
