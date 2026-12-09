"use client";

import type { ReactNode, MouseEvent, KeyboardEvent } from "react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { cn } from "@fsd/shared/lib/classnames";
import { createPortal } from "react-dom";
import { Button } from "./button";
import { ArrowLeft, X } from "lucide-react";
import { useTranslation } from "@fsd/shared/i18n/use-translation";

const subscribe = () => () => {};

interface ModalProps {
	title: string;
	children: ReactNode;
	onSubmit?: () => void | boolean | Promise<void | boolean>;
	open: boolean;
	setOpen: (open: boolean) => void;
	type?: "create" | "update" | "next" | "save" | "delete";
	showCloseButton?: boolean;
	onReturnPreviewsStep?: () => void;
	contentClassName?: string;
	/**
	 * Extra classes for the content wrapper that holds `children`. Use it with
	 * `contentClassName` to cap the dialog and scroll only its body, e.g.
	 * `contentClassName="max-h-[calc(100dvh-2rem)]"` plus
	 * `bodyClassName="min-h-0 overflow-y-auto"`.
	 */
	bodyClassName?: string;
	/** Anchor used by the guided tutorial (`data-tour`). */
	tourId?: string;
	/** Overrides the label derived from `type`. */
	submitLabel?: string;
	cancelLabel?: string;
	/** Disables both actions while an async submit is running. */
	isSubmitting?: boolean;
	/** Disables only the primary action, leaving cancel available. */
	submitDisabled?: boolean;
	/** Marks the dialog busy without disabling actions (e.g. an initial data load). */
	isBusy?: boolean;
	/** Use "alertdialog" for confirmations that interrupt the user's flow. */
	role?: "dialog" | "alertdialog";
}

export function Modal({
	title,
	children,
	onSubmit,
	open,
	setOpen,
	type = "create",
	showCloseButton = true,
	onReturnPreviewsStep,
	contentClassName,
	bodyClassName,
	tourId,
	submitLabel,
	cancelLabel,
	isSubmitting = false,
	submitDisabled = false,
	isBusy = false,
	role,
}: ModalProps) {
	const { t } = useTranslation();
	const dialogRef = useRef<HTMLDialogElement>(null);
	const isMounted = useSyncExternalStore(subscribe, () => true, () => false);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;

		if (open) {
			dialog.showModal();
		} else {
			dialog.close();
		}
	}, [open, isMounted]);

	const handleClose = () => {
		setOpen(false);
	};

	const handleBackdropClick = (e: MouseEvent<HTMLDialogElement>) => {
		const rect = e.currentTarget.getBoundingClientRect();
		const isInDialog =
			e.clientX >= rect.left &&
			e.clientX <= rect.right &&
			e.clientY >= rect.top &&
			e.clientY <= rect.bottom;
		if (!isInDialog) {
			handleClose();
		}
	};

	const handleSubmit = async () => {
		if (submitDisabled) return;

		const result = await onSubmit?.();
		if (result !== false) {
			handleClose();
		}
	};

	/** Enter in a text field triggers the primary action (Shift+Enter keeps new lines in textareas). */
	const handleKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
		const isTextField =
			e.target instanceof HTMLInputElement ||
			(e.target instanceof HTMLTextAreaElement && !e.shiftKey);
		if (e.key !== "Enter" || !isTextField || e.defaultPrevented || e.nativeEvent.isComposing) return;
		e.preventDefault();
		void handleSubmit();
	};

	if (!isMounted) return null;

	return createPortal(
		<dialog
			ref={dialogRef}
			onClick={handleBackdropClick}
			onKeyDown={handleKeyDown}
			role={role}
			aria-busy={isSubmitting || isBusy || undefined}
			className="backdrop:bg-black/80 backdrop:backdrop-blur-sm bg-transparent p-0 max-w-none max-h-none m-auto"
		>
			<div
				onClick={(e) => e.stopPropagation()}
				data-tour={tourId}
				className={cn(
					"w-[730px] bg-secondary-gray border-2 border-gray rounded-lg p-6 relative flex flex-col",
					contentClassName,
				)}
			>
				{/* Header */}
				<div className="relative flex shrink-0 items-center justify-center pb-5">
					{onReturnPreviewsStep && (
						<Button
							type="button"
							variant="ghost"
							size="icon"
							onClick={onReturnPreviewsStep}
							className="absolute left-0 top-0"
						>
							<ArrowLeft className="text-secondary-white size-[26px]" />
						</Button>
					)}
					<h2 className="text-white text-h3 font-semibold">{title}</h2>
					{showCloseButton && (
						<Button
							type="button"
							variant="ghost"
							size="icon"
							onClick={handleClose}
							aria-label="Close modal"
							className="absolute right-0 top-0"
						>
							<X className="text-secondary-white size-[26px]" />
						</Button>
					)}
				</div>

				{/* Separator */}
				<div className="w-full h-[2px] bg-gray shrink-0" />

				{/* Content — explicit top/bottom gap from divider and actions */}
				<div className={cn("pt-4 pb-4", bodyClassName)}>{children}</div>

				{/* Footer */}
				<div className="flex shrink-0 justify-end gap-4">
					<Button
						variant="danger"
						type="button"
						onClick={handleClose}
						disabled={isSubmitting}
						className="min-w-[6rem] cursor-pointer !text-h3"
					>
						{cancelLabel ?? t("common.cancel")}
					</Button>

					<Button
						variant="success"
						type="button"
						onClick={handleSubmit}
						disabled={isSubmitting || submitDisabled}
						className="min-w-[6rem] cursor-pointer !text-h3"
					>
						{submitLabel ??
							{
								create: t("common.create"),
								update: t("common.update"),
								next: t("common.next"),
								delete: t("common.delete"),
								save: t("common.save"),
							}[type]}
					</Button>
				</div>
			</div>
		</dialog>,
		document.body,
	);
}
