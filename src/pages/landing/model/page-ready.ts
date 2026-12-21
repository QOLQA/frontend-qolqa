let markReady: () => void = () => {};
const ready = new Promise<void>((resolve) => {
	markReady = resolve;
});

/** Called by the preloader when it starts leaving, so the hero intro plays in view */
export function markPageReady() {
	markReady();
}

/** Resolves once the preloader has finished loading (immediately after that) */
export function whenPageReady() {
	return ready;
}
