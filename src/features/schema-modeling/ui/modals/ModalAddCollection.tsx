"use client";

import { useEffect, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Modal } from "@fsd/shared/ui/modal";
import { useTranslation } from "@fsd/shared/i18n/use-translation";

const schema = z.object({
	name: z.string().trim().min(4),
});
type FormValues = z.infer<typeof schema>;

interface ModalAddCollectionProps {
	onSubmit: (name: string) => void;
	open: boolean;
	setOpen: (open: boolean) => void;
}

export function ModalAddCollection({ onSubmit, open, setOpen }: ModalAddCollectionProps) {
	const { t } = useTranslation();
	const [isPending, startTransition] = useTransition();

	const {
		register,
		handleSubmit: rhfHandleSubmit,
		formState: { errors },
		reset,
	} = useForm<FormValues>({
		resolver: zodResolver(schema),
		defaultValues: { name: "" },
	});

	// `reset()` drops react-hook-form's field registry and the React Compiler memoizes
	// `register("name")` (its only dependency is the stable `register`), so a field left
	// mounted is never registered again and stops writing to the form values. The fields
	// are rendered only while the modal is open, so each open remounts them and their ref
	// re-registers them against the freshly reset form state.
	useEffect(() => {
		if (!open) reset();
	}, [open, reset]);

	const handleSubmit = async (): Promise<boolean> => {
		let submitted = false;
		await rhfHandleSubmit((data) => {
			submitted = true;
			startTransition(() => {
				onSubmit(data.name);
				reset();
			});
		})();
		return submitted;
	};

	return (
		<Modal
			title={t("modals.createCollection.title")}
			tourId="modal-add-collection"
			onSubmit={handleSubmit}
			open={open}
			setOpen={setOpen}
		>
			{open && (
				<>
					<div className="flex flex-col gap-1">
						<div className="flex justify-between items-center gap-4">
							<label htmlFor="collection-name" className="text-secondary-white shrink-0">
								{t("modals.createCollection.nameLabel")}
							</label>
							<input
								type="text"
								id="collection-name"
								{...register("name")}
								disabled={isPending}
								aria-describedby={errors.name ? "collection-name-error" : undefined}
								className="w-full py-2 px-5 border border-gray rounded-md bg-terciary-gray focus:ring-2 focus:ring-white dark:focus:ring-blue focus:outline-none text-white disabled:opacity-50 disabled:cursor-not-allowed"
							/>
						</div>
						{errors.name?.type === "too_small" && (
							<p id="collection-name-error" className="text-sm text-red-400 text-right">
								{t("modals.createCollection.nameTooShort")}
							</p>
						)}
					</div>
					{isPending && (
						<div className="mt-4 text-center text-sm text-gray-400">
							{t("modals.createCollection.creating")}
						</div>
					)}
				</>
			)}
		</Modal>
	);
}
