"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { findStepIndex, getTourSteps } from "./tour-steps";
import { readTourSnapshot } from "./tour-snapshot";
import { setTourStorageUser, tourStorage } from "./tour-storage";
import type { TourContext, TourStatus, TourTrack } from "./types";

export type TourState = {
	status: TourStatus;
	track: TourTrack;
	stepIndex: number;
	projectId: string | null;
	ctx: TourContext;
	/**
	 * The example walkthrough ended with "learn to model from scratch": the
	 * projects page invites the user to the full tutorial again.
	 */
	isFullTourOffered: boolean;
	/**
	 * The signed-in user's saved progress has been loaded. Until then the
	 * status is only the default "idle", so nothing may be offered from it.
	 */
	isReady: boolean;
	start: (projectId: string, track?: TourTrack) => void;
	goTo: (index: number) => void;
	goToId: (id: string) => void;
	advance: (patch?: Partial<TourContext>) => void;
	patchCtx: (patch: Partial<TourContext>) => void;
	back: () => void;
	minimize: () => void;
	resume: () => void;
	dismiss: () => void;
	complete: () => void;
	/** Completes the current tour and invites the user to the full one. */
	offerFullTour: () => void;
	/** The user closed the renewed invitation to the full tutorial. */
	declineFullTour: () => void;
};

type TourData = Pick<
	TourState,
	"status" | "track" | "stepIndex" | "projectId" | "ctx" | "isFullTourOffered"
>;

const INITIAL_DATA: TourData = {
	status: "idle",
	track: "full",
	stepIndex: 0,
	projectId: null,
	ctx: {},
	isFullTourOffered: false,
};

const lastIndexOf = (track: TourTrack) => getTourSteps(track).length - 1;

const clampIndex = (index: number, track: TourTrack) =>
	Math.min(Math.max(index, 0), lastIndexOf(track));

export const useTourStore = create<TourState>()(
	persist(
		(set, get) => ({
			...INITIAL_DATA,
			isReady: false,
			start: (projectId, track = "full") =>
				set({
					status: "running",
					track,
					stepIndex: 0,
					projectId,
					ctx: { baseline: readTourSnapshot() },
					isFullTourOffered: false,
				}),
			goTo: (index) =>
				set((state) => ({
					stepIndex: clampIndex(index, state.track),
					ctx: { ...state.ctx, baseline: readTourSnapshot() },
				})),
			goToId: (id) => {
				const index = findStepIndex(id, get().track);
				if (index >= 0) get().goTo(index);
			},
			advance: (patch) => {
				const { stepIndex, track } = get();
				if (patch) set((state) => ({ ctx: { ...state.ctx, ...patch } }));
				if (stepIndex >= lastIndexOf(track)) {
					get().complete();
					return;
				}
				get().goTo(stepIndex + 1);
			},
			patchCtx: (patch) =>
				set((state) => ({ ctx: { ...state.ctx, ...patch } })),
			back: () => get().goTo(get().stepIndex - 1),
			minimize: () => set({ status: "minimized" }),
			resume: () => set({ status: "running" }),
			dismiss: () => set({ status: "dismissed" }),
			complete: () => set({ status: "completed", stepIndex: 0, ctx: {} }),
			offerFullTour: () => {
				get().complete();
				set({ isFullTourOffered: true });
			},
			declineFullTour: () => set({ isFullTourOffered: false }),
		}),
		{
			name: "qolqa-tour",
			storage: createJSONStorage(() => tourStorage),
			// Nothing to load until a user is bound (see bindTourStoreToUser).
			skipHydration: true,
			partialize: (state): TourData => ({
				status: state.status,
				track: state.track,
				stepIndex: state.stepIndex,
				projectId: state.projectId,
				ctx: state.ctx,
				isFullTourOffered: state.isFullTourOffered,
			}),
		},
	),
);

/**
 * Points the tutorial at the signed-in user's own saved progress. Call it
 * whenever the user changes (sign in, sign out, switch account).
 */
export function bindTourStoreToUser(userId: string | null) {
	// Unbind first: resetting must not overwrite anyone's saved progress.
	setTourStorageUser(null);
	useTourStore.setState({ ...INITIAL_DATA, isReady: false });
	if (!userId) return;
	setTourStorageUser(userId);
	void Promise.resolve(useTourStore.persist.rehydrate()).then(() =>
		useTourStore.setState({ isReady: true }),
	);
}
