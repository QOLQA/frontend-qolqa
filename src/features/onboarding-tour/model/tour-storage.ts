import type { StateStorage } from "zustand/middleware";

/**
 * localStorage scoped to the signed-in user, so two accounts on the same
 * browser never share (or overwrite) each other's tutorial progress. While no
 * user is bound, reads find nothing and writes are dropped.
 */
let boundUserId: string | null = null;

const scopedKey = (name: string) => `${name}:${boundUserId}`;

export const setTourStorageUser = (userId: string | null) => {
	boundUserId = userId;
};

export const tourStorage: StateStorage = {
	getItem: (name) => (boundUserId ? localStorage.getItem(scopedKey(name)) : null),
	setItem: (name, value) => {
		if (boundUserId) localStorage.setItem(scopedKey(name), value);
	},
	removeItem: (name) => {
		if (boundUserId) localStorage.removeItem(scopedKey(name));
	},
};
