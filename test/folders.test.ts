import { describe, expect, it } from "vitest";
import { ANVIL_SUBFOLDERS, DEFAULT_ANVIL_FOLDER, anvilSubfolderOf, cleanAnvilFolder } from "../src/folders";

describe("Anvil folder", () => {
	it("cleans what is typed", () => {
		expect(cleanAnvilFolder(" /Assets//Anvil/ ")).toBe("Assets/Anvil");
		expect(cleanAnvilFolder("Assets\\Anvil")).toBe("Assets/Anvil");
		expect(cleanAnvilFolder("")).toBe(DEFAULT_ANVIL_FOLDER);
		expect(cleanAnvilFolder("///")).toBe(DEFAULT_ANVIL_FOLDER);
		expect(cleanAnvilFolder(42)).toBe(DEFAULT_ANVIL_FOLDER);
	});

	it("names subfolders", () => {
		expect(anvilSubfolderOf("Ω Assets/Anvil/", "images")).toBe("Ω Assets/Anvil/Images");
		expect(new Set(Object.values(ANVIL_SUBFOLDERS)).size).toBe(Object.keys(ANVIL_SUBFOLDERS).length);
	});
});
