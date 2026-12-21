/** Icon of the app's "duplicate version" button (features/version-management) */
export function DuplicateIcon({ className }: { className?: string }) {
	return (
		<svg
			width="28"
			height="28"
			viewBox="0 0 28 28"
			fill="currentColor"
			className={className}
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
		>
			<path d="M7 3.5C5.067 3.5 3.5 5.067 3.5 7V18.375C3.5 20.308 5.067 21.875 7 21.875H10.5V24.5C10.5 26.433 12.067 28 14 28H21C22.933 28 24.5 26.433 24.5 24.5V13.125C24.5 11.192 22.933 9.625 21 9.625H17.5V7C17.5 5.067 15.933 3.5 14 3.5H7ZM7 5.25H14C14.6213 5.25 15.125 5.75368 15.125 6.375V9.625H14C12.067 9.625 10.5 11.192 10.5 13.125V14.875H7C6.37868 14.875 5.875 14.3713 5.875 13.75V7C5.875 6.37868 6.37868 5.875 7 5.875V5.25ZM12.25 13.125H21C21.6213 13.125 22.125 13.6287 22.125 14.25V24.5C22.125 25.1213 21.6213 25.625 21 25.625H14C13.3787 25.625 12.875 25.1213 12.875 24.5V14.25C12.875 13.6287 13.3787 13.125 14 13.125H12.25Z" />
		</svg>
	);
}
