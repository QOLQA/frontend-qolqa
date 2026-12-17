import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { setTourStorageUser, tourStorage } from "./tour-storage";

describe("tour storage", () => {
	beforeEach(() => localStorage.clear());
	afterEach(() => setTourStorageUser(null));

	it("keeps each user's progress under their own key", () => {
		setTourStorageUser("ana");
		tourStorage.setItem("qolqa-tour", "ana-progress");
		setTourStorageUser("luis");
		tourStorage.setItem("qolqa-tour", "luis-progress");

		expect(tourStorage.getItem("qolqa-tour")).toBe("luis-progress");
		setTourStorageUser("ana");
		expect(tourStorage.getItem("qolqa-tour")).toBe("ana-progress");
	});

	it("reads nothing and writes nothing while no user is signed in", () => {
		setTourStorageUser("ana");
		tourStorage.setItem("qolqa-tour", "ana-progress");
		setTourStorageUser(null);

		expect(tourStorage.getItem("qolqa-tour")).toBeNull();
		tourStorage.setItem("qolqa-tour", "anonymous");
		tourStorage.removeItem("qolqa-tour");
		setTourStorageUser("ana");
		expect(tourStorage.getItem("qolqa-tour")).toBe("ana-progress");
	});
});
