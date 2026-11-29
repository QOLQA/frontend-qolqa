import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StateStorage } from "zustand/middleware";
import { createDebouncedJSONStorage } from "./debounced-json-storage";

/**
 * Contract of the debounced zustand `PersistStorage` helper used by the canvas
 * store: writes are coalesced into a single serialize + localStorage write per
 * burst, reads stay consistent with the pending value, and the page lifecycle
 * events flush immediately so unsaved canvas edits are never lost.
 */

const DELAY_MS = 300;

function createMemoryStorage() {
	const values = new Map<string, string>();
	const setItem = vi.fn((name: string, value: string) => {
		values.set(name, value);
	});
	const getItem = vi.fn((name: string): string | null => values.get(name) ?? null);
	const removeItem = vi.fn((name: string) => {
		values.delete(name);
	});
	const storage: StateStorage = { getItem, setItem, removeItem };

	return { storage, values, setItem, getItem, removeItem };
}

type Payload = { count: number };

describe("createDebouncedJSONStorage", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		localStorage.clear();
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.restoreAllMocks();
	});

	it("coalesces writes in the same window into one serialize and one underlying write with the last value", () => {
		const { storage, setItem } = createMemoryStorage();
		const stringify = vi.spyOn(JSON, "stringify");
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});

		debounced.setItem("canvas", { state: { count: 1 } });
		debounced.setItem("canvas", { state: { count: 2 } });
		debounced.setItem("canvas", { state: { count: 3 } });

		expect(setItem).not.toHaveBeenCalled();
		expect(stringify).not.toHaveBeenCalled();

		vi.advanceTimersByTime(DELAY_MS - 1);
		expect(setItem).not.toHaveBeenCalled();

		vi.advanceTimersByTime(1);
		expect(setItem).toHaveBeenCalledTimes(1);
		expect(setItem).toHaveBeenCalledWith("canvas", '{"state":{"count":3}}');
		expect(stringify).toHaveBeenCalledTimes(1);
	});

	it("restarts the window on every write so a long burst still writes once, at the end", () => {
		const { storage, setItem } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});

		debounced.setItem("canvas", { state: { count: 1 } });
		vi.advanceTimersByTime(DELAY_MS - 100);
		debounced.setItem("canvas", { state: { count: 2 } });

		vi.advanceTimersByTime(100);
		expect(setItem).not.toHaveBeenCalled();

		vi.advanceTimersByTime(DELAY_MS);
		expect(setItem).toHaveBeenCalledTimes(1);
		expect(setItem).toHaveBeenCalledWith("canvas", '{"state":{"count":2}}');
	});

	it("returns the pending value from getItem before the flush and the stored value after it", () => {
		const { storage, values } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});

		debounced.setItem("canvas", { state: { count: 7 } });

		expect(values.has("canvas")).toBe(false);
		expect(debounced.getItem("canvas")).toEqual({ state: { count: 7 } });

		vi.advanceTimersByTime(DELAY_MS);

		expect(debounced.getItem("canvas")).toEqual({ state: { count: 7 } });
		expect(values.get("canvas")).toBe('{"state":{"count":7}}');
	});

	it("flushes immediately on pagehide and on beforeunload", () => {
		const { storage, setItem } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});

		debounced.setItem("canvas", { state: { count: 1 } });
		window.dispatchEvent(new Event("pagehide"));

		expect(setItem).toHaveBeenCalledTimes(1);
		expect(setItem).toHaveBeenLastCalledWith(
			"canvas",
			'{"state":{"count":1}}'
		);

		debounced.setItem("canvas", { state: { count: 2 } });
		window.dispatchEvent(new Event("beforeunload"));

		expect(setItem).toHaveBeenCalledTimes(2);
		expect(setItem).toHaveBeenLastCalledWith(
			"canvas",
			'{"state":{"count":2}}'
		);

		vi.advanceTimersByTime(DELAY_MS);
		expect(setItem).toHaveBeenCalledTimes(2);
	});

	it("flushes on visibilitychange only when the document becomes hidden", () => {
		const { storage, setItem } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});
		const visibility = vi
			.spyOn(document, "visibilityState", "get")
			.mockReturnValue("visible");

		debounced.setItem("canvas", { state: { count: 1 } });
		window.dispatchEvent(new Event("visibilitychange"));
		expect(setItem).not.toHaveBeenCalled();

		visibility.mockReturnValue("hidden");
		window.dispatchEvent(new Event("visibilitychange"));

		expect(setItem).toHaveBeenCalledTimes(1);
		expect(setItem).toHaveBeenCalledWith("canvas", '{"state":{"count":1}}');
	});

	it("cancels a pending write when the item is removed", () => {
		const { storage, values, setItem, removeItem } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});
		values.set("canvas", '{"state":{"count":0}}');

		debounced.setItem("canvas", { state: { count: 1 } });
		debounced.removeItem("canvas");

		expect(removeItem).toHaveBeenCalledWith("canvas");
		expect(values.has("canvas")).toBe(false);

		vi.advanceTimersByTime(DELAY_MS);
		expect(setItem).not.toHaveBeenCalled();
		expect(debounced.getItem("canvas")).toBeNull();
	});

	it("returns null when nothing was persisted yet", () => {
		const { storage } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});

		expect(debounced.getItem("canvas")).toBeNull();
	});

	it("returns null instead of throwing when the stored value is not valid JSON", () => {
		const { storage, values } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});
		values.set("canvas", "{not json");

		expect(debounced.getItem("canvas")).toBeNull();
	});

	it("exposes flush() so a caller can write on demand without waiting", () => {
		const { storage, setItem } = createMemoryStorage();
		const debounced = createDebouncedJSONStorage<Payload>(() => storage, {
			delayMs: DELAY_MS,
		});

		debounced.setItem("canvas", { state: { count: 4 } });
		debounced.flush();

		expect(setItem).toHaveBeenCalledTimes(1);
		expect(setItem).toHaveBeenCalledWith("canvas", '{"state":{"count":4}}');

		debounced.flush();
		vi.advanceTimersByTime(DELAY_MS);
		expect(setItem).toHaveBeenCalledTimes(1);
	});

	it("degrades to a no-op when the storage cannot be resolved (server render)", () => {
		const debounced = createDebouncedJSONStorage<Payload>(
			() => {
				throw new ReferenceError("localStorage is not defined");
			},
			{ delayMs: DELAY_MS }
		);

		expect(debounced.getItem("canvas")).toBeNull();

		debounced.setItem("canvas", { state: { count: 1 } });
		expect(() => vi.advanceTimersByTime(DELAY_MS)).not.toThrow();
		expect(() => debounced.removeItem("canvas")).not.toThrow();
	});
});
