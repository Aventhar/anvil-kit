import { describe, expect, it } from "vitest";
import type { App, Plugin } from "obsidian";
import { SIDEBAR_ORDER, type SidebarSection, addSidebarSection, arrangeSections, movedSections, offerSidebarHost, onSidebarSections, sidebarHost, sidebarSections } from "../src/sidebar";

/** Just what the sidebar uses of a plugin: its app, its id, and cleanups run on unload. */
function fakePlugin(app: App, id: string) {
	const cleanups: Array<() => unknown> = [];
	const plugin = { app, manifest: { id }, register: (cb: () => unknown) => cleanups.push(cb) } as unknown as Plugin;
	return { plugin, unload: () => cleanups.splice(0).forEach((cb) => cb()) };
}

/** An offer that records its claims, and says whether its panel is open. */
function offer(open = false) {
	const claims: boolean[] = [];
	return { claims, offer: { claim: (reopen: boolean) => claims.push(reopen), isOpen: () => open } };
}

const now = (run: () => void): void => run();

const section = (id: string, order: number, title = id): SidebarSection => ({
	id,
	plugin: "test",
	title,
	order,
	open: () => ({ shows: () => true, update: () => undefined, close: () => undefined }),
});

describe("the Anvil sidebar's host", () => {
	it("is the first plugin to offer; the others wait", () => {
		const app = {} as App;
		const landmarks = offer();
		const layouts = offer();
		offerSidebarHost(fakePlugin(app, "anvil-landmarks").plugin, landmarks.offer, now);
		offerSidebarHost(fakePlugin(app, "anvil-layouts").plugin, layouts.offer, now);
		expect(sidebarHost(app)).toBe("anvil-landmarks");
		expect(landmarks.claims).toEqual([false]);
		expect(layouts.claims).toEqual([]);
	});

	it("hands over to the next plugin when the host unloads, reopening the panel if it was open", () => {
		const app = {} as App;
		const first = fakePlugin(app, "anvil-landmarks");
		const next = offer();
		offerSidebarHost(first.plugin, offer(true).offer, now);
		offerSidebarHost(fakePlugin(app, "anvil-tools").plugin, next.offer, now);
		first.unload();
		expect(sidebarHost(app)).toBe("anvil-tools");
		expect(next.claims).toEqual([true]);
	});

	it("waits for the leaving plugin to finish before handing over", () => {
		const app = {} as App;
		const first = fakePlugin(app, "anvil-landmarks");
		const next = offer();
		const queued: Array<() => void> = [];
		offerSidebarHost(first.plugin, offer().offer, (run) => queued.push(run));
		offerSidebarHost(fakePlugin(app, "anvil-tools").plugin, next.offer, (run) => queued.push(run));
		first.unload();
		expect(sidebarHost(app)).toBeNull();
		expect(next.claims).toEqual([]);
		queued.forEach((run) => run());
		expect(sidebarHost(app)).toBe("anvil-tools");
		expect(next.claims).toEqual([false]);
	});

	it("has none once every plugin is gone, and a returning plugin hosts again", () => {
		const app = {} as App;
		const only = fakePlugin(app, "anvil-layouts");
		offerSidebarHost(only.plugin, offer().offer, now);
		only.unload();
		expect(sidebarHost(app)).toBeNull();
		const back = offer();
		offerSidebarHost(fakePlugin(app, "anvil-layouts").plugin, back.offer, now);
		expect(sidebarHost(app)).toBe("anvil-layouts");
		expect(back.claims).toEqual([false]);
	});

	it("doesn't change when a waiting plugin unloads", () => {
		const app = {} as App;
		const host = offer();
		const waiting = fakePlugin(app, "anvil-tools");
		offerSidebarHost(fakePlugin(app, "anvil-landmarks").plugin, host.offer, now);
		offerSidebarHost(waiting.plugin, offer().offer, now);
		waiting.unload();
		expect(sidebarHost(app)).toBe("anvil-landmarks");
		expect(host.claims).toEqual([false]);
	});
});

describe("the Anvil sidebar's sections", () => {
	it("are listed in their order, and leave with their plugin", () => {
		const app = {} as App;
		const tools = fakePlugin(app, "anvil-tools");
		addSidebarSection(tools.plugin, section("anvil-tools.vault", SIDEBAR_ORDER.vault));
		addSidebarSection(fakePlugin(app, "anvil-landmarks").plugin, section("anvil-landmarks.scene", SIDEBAR_ORDER.scene));
		addSidebarSection(tools.plugin, section("anvil-tools.note", SIDEBAR_ORDER.note));
		expect(sidebarSections(app).map((s) => s.id)).toEqual(["anvil-landmarks.scene", "anvil-tools.note", "anvil-tools.vault"]);
		tools.unload();
		expect(sidebarSections(app).map((s) => s.id)).toEqual(["anvil-landmarks.scene"]);
	});

	it("tell listeners when one comes or goes, until they stop listening", () => {
		const app = {} as App;
		const plugin = fakePlugin(app, "anvil-layouts");
		let heard = 0;
		const stop = onSidebarSections(app, () => heard++);
		addSidebarSection(plugin.plugin, section("anvil-layouts.layout", SIDEBAR_ORDER.layout));
		plugin.unload();
		expect(heard).toBe(2);
		stop();
		addSidebarSection(fakePlugin(app, "anvil-layouts").plugin, section("anvil-layouts.layout", SIDEBAR_ORDER.layout));
		expect(heard).toBe(2);
	});

	it("keeps a newer copy of a section when the old one's plugin cleans up late", () => {
		const app = {} as App;
		const old = fakePlugin(app, "anvil-layouts");
		addSidebarSection(old.plugin, section("anvil-layouts.layout", SIDEBAR_ORDER.layout, "Old"));
		addSidebarSection(fakePlugin(app, "anvil-layouts").plugin, section("anvil-layouts.layout", SIDEBAR_ORDER.layout, "New"));
		old.unload();
		expect(sidebarSections(app).map((s) => s.title)).toEqual(["New"]);
	});

	it("keep one listener's failure from the others", () => {
		const app = {} as App;
		let heard = 0;
		const quiet = console.error;
		console.error = () => undefined;
		try {
			onSidebarSections(app, () => {
				throw new Error("broken");
			});
			onSidebarSections(app, () => heard++);
			addSidebarSection(fakePlugin(app, "anvil-tools").plugin, section("anvil-tools.note", SIDEBAR_ORDER.note));
		} finally {
			console.error = quiet;
		}
		expect(heard).toBe(1);
	});
});

describe("the sections' order", () => {
	it("follows the order dragged into, leaving sections it doesn't name in their places", () => {
		expect(arrangeSections(["scene", "layout", "note", "vault"], [])).toEqual(["scene", "layout", "note", "vault"]);
		expect(arrangeSections(["scene", "layout", "note", "vault"], ["vault", "scene"])).toEqual(["vault", "layout", "note", "scene"]);
		expect(arrangeSections(["scene", "dates", "note"], ["note", "gone", "scene", "note"])).toEqual(["note", "dates", "scene"]);
	});

	it("moves one section before or after another, keeping what isn't shown", () => {
		expect(movedSections(["a", "b", "c"], ["x"], "c", "a", false)).toEqual(["c", "a", "b", "x"]);
		expect(movedSections(["a", "b", "c"], [], "a", "b", true)).toEqual(["b", "a", "c"]);
		expect(movedSections(["a", "b"], ["b", "a"], "a", "nowhere", true)).toEqual(["a", "b"]);
	});
});
