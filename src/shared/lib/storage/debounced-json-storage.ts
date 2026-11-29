import type {
	PersistStorage,
	StateStorage,
	StorageValue,
} from "zustand/middleware";

/**
 * zustand `PersistStorage` that coalesces bursts of writes into a single
 * serialization.
 *
 * The default `createJSONStorage` runs `JSON.stringify` and `storage.setItem`
 * synchronously on every store `set`. A store that persists a large graph (the
 * modeling canvas persists nodes, edges and every saved version) therefore pays
 * a full serialize + write on every drag frame. This storage keeps the latest
 * `StorageValue` in memory, re-schedules one flush per burst and serializes
 * only when that flush runs.
 *
 * Nothing is lost across page transitions: the pending value is flushed
 * immediately on `pagehide`, on `visibilitychange` when the document becomes
 * hidden, and on `beforeunload`.
 *
 * Reads stay consistent with writes: `getItem` returns the pending value when
 * one exists, so a rehydration that happens inside a window sees the latest
 * state instead of the last flushed snapshot.
 */

const DEFAULT_DELAY_MS = 300;

export type DebouncedJSONStorageOptions = {
	/** Quiet period before a pending write is flushed. */
	delayMs?: number;
};

export type DebouncedJSONStorage<S> = PersistStorage<S> & {
	/** Serializes and writes pending values right now. */
	flush: () => void;
	/** Drops pending values without writing them. */
	cancel: () => void;
};

export function createDebouncedJSONStorage<S>(
	getStorage: () => StateStorage,
	options?: DebouncedJSONStorageOptions
): DebouncedJSONStorage<S> {
	const delayMs = options?.delayMs ?? DEFAULT_DELAY_MS;
	const pending = new Map<string, StorageValue<S>>();
	let timer: ReturnType<typeof setTimeout> | null = null;
	let listeningForPageLifecycle = false;

	// `getStorage` throws when the storage does not exist (server render, or a
	// browser that blocks it), exactly like the `try/catch` inside
	// `createJSONStorage`. Resolving it lazily keeps the module importable in
	// any environment.
	const resolveStorage = (): StateStorage | null => {
		try {
			return getStorage();
		} catch {
			return null;
		}
	};

	const write = (name: string, value: StorageValue<S>): void => {
		const storage = resolveStorage();
		if (!storage) return;

		try {
			storage.setItem(name, JSON.stringify(value));
		} catch {
			// A full or blocked storage must not break the store action that
			// scheduled the write: only persistence is lost, the in-memory state
			// the user is editing stays intact.
		}
	};

	const clearTimer = (): void => {
		if (timer !== null) {
			clearTimeout(timer);
			timer = null;
		}
	};

	function flush(): void {
		clearTimer();
		if (pending.size === 0) return;

		const entries = Array.from(pending.entries());
		pending.clear();
		entries.forEach(([name, value]) => {
			write(name, value);
		});
	}

	const cancel = (): void => {
		clearTimer();
		pending.clear();
	};

	const scheduleFlush = (): void => {
		clearTimer();
		timer = setTimeout(() => {
			timer = null;
			flush();
		}, delayMs);
	};

	const flushWhenHidden = (): void => {
		if (typeof document !== "undefined" && document.visibilityState === "hidden") {
			flush();
		}
	};

	// Registered on the first write and only once per storage, so importing
	// this module during a server render never touches `window`.
	const listenForPageLifecycle = (): void => {
		if (listeningForPageLifecycle || typeof window === "undefined") return;

		listeningForPageLifecycle = true;
		window.addEventListener("pagehide", flush);
		window.addEventListener("beforeunload", flush);
		window.addEventListener("visibilitychange", flushWhenHidden);
	};

	return {
		getItem: (name) => {
			const pendingValue = pending.get(name);
			if (pendingValue !== undefined) return pendingValue;

			const storage = resolveStorage();
			if (!storage) return null;

			let raw: string | null;
			try {
				const stored = storage.getItem(name);
				// This storage is deliberately synchronous: zustand hydrates with it
				// during store creation.
				raw = typeof stored === "string" ? stored : null;
			} catch {
				return null;
			}
			if (raw === null) return null;

			try {
				return JSON.parse(raw) as StorageValue<S>;
			} catch {
				// Corrupted entry (manual edit, truncated write, other app
				// version): treat it as missing so the store hydrates its
				// defaults instead of failing.
				return null;
			}
		},
		setItem: (name, value) => {
			listenForPageLifecycle();
			pending.set(name, value);
			scheduleFlush();
		},
		removeItem: (name) => {
			pending.delete(name);
			if (pending.size === 0) clearTimer();

			const storage = resolveStorage();
			if (!storage) return;

			try {
				storage.removeItem(name);
			} catch {
				// Same as `write`: persistence failures stay local.
			}
		},
		flush,
		cancel,
	};
}
