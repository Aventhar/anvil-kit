import { describe, expect, it } from "vitest";
import { arrangeOrder, movedOrder } from "../src/order";

describe("an order chosen by dragging", () => {
	it("puts the items it names in its order, in their places, and keeps new ones where they belong", () => {
		expect(arrangeOrder(["zoom-out", "zoom-in", "ruler", "pencil"], ["pencil", "zoom-out"])).toEqual(["pencil", "zoom-in", "ruler", "zoom-out"]);
		expect(arrangeOrder(["a", "b"], [])).toEqual(["a", "b"]);
	});

	it("moves an item before or after another, remembering those not shown", () => {
		expect(movedOrder(["a", "b", "c"], ["c", "gone"], "a", "c", true)).toEqual(["b", "c", "a", "gone"]);
	});
});
