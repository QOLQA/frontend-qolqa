"use client";

import { TourProvider } from "@fsd/features/onboarding-tour";
import { useAuthContext } from "./AuthProvider";

/** Mounts the guided tutorial for the signed-in user (features stay unaware of auth). */
export function UserTourProvider() {
	const { user } = useAuthContext();
	return <TourProvider userId={user?.id ?? null} />;
}
