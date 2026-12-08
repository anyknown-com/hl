export function modalRef(dialog: HTMLDialogElement | null): void {
	if (dialog !== null) queueMicrotask(() => dialog.showModal())
}
