import { describe, expect, it } from "vitest";
import { pictureFrameCss, readFrameSlice } from "../src/frames";

describe("picture frames", () => {
	it("clears every frame property when there's no frame", () => {
		expect(pictureFrameCss(null, false)).toEqual({
			"border-image-source": "",
			"border-image-slice": "",
			"border-image-width": "",
			"border-image-repeat": "",
		});
	});

	it("draws a frame with its defaults, in a border of its own when the box has none", () => {
		const css = pictureFrameCss({ url: 'app://x/frame "a".png' }, false);
		expect(css["border-image-source"]).toBe('url("app://x/frame %22a%22.png")');
		expect(css["border-image-slice"]).toBe("30");
		expect(css["border-image-width"]).toBe("24px");
		expect(css["border-image-repeat"]).toBe("stretch");
		expect(css["border-width"]).toBe("24px");
		expect(css["border-color"]).toBe("transparent");
	});

	it("keeps a box's own border", () => {
		const css = pictureFrameCss({ url: "x.png", slice: "33%", width: "40px", repeat: "round" }, true);
		expect(css["border-image-slice"]).toBe("33%");
		expect(css["border-image-repeat"]).toBe("round");
		expect(css["border-width"]).toBeUndefined();
	});

	it("reads slices", () => {
		expect(readFrameSlice("30")).toBe("30");
		expect(readFrameSlice("30px")).toBe("30");
		expect(readFrameSlice(" 33% ")).toBe("33%");
		expect(readFrameSlice("60%")).toBeNull();
		expect(readFrameSlice("0")).toBeNull();
		expect(readFrameSlice("wide")).toBeNull();
	});
});
