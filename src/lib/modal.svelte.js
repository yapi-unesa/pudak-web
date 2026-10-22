class ModalStore {
	isOpen = $state(false);
	title = $state('Konfirmasi Hapus');
	message = $state('Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.');
	confirmText = $state('Hapus');
	cancelText = $state('Batal');
	danger = $state(true);
	onConfirm = $state(null);
	onCancel = $state(null);

	open({
		title = 'Konfirmasi Hapus',
		message = 'Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.',
		confirmText = 'Hapus',
		cancelText = 'Batal',
		danger = true,
		onConfirm = null,
		onCancel = null
	} = {}) {
		this.title = title;
		this.message = message;
		this.confirmText = confirmText;
		this.cancelText = cancelText;
		this.danger = danger;
		this.onConfirm = onConfirm;
		this.onCancel = onCancel;
		this.isOpen = true;
	}

	close() {
		this.isOpen = false;
		if (this.onCancel) {
			this.onCancel();
		}
	}

	handleConfirm() {
		if (this.onConfirm) {
			this.onConfirm();
		}
		this.isOpen = false;
	}
}

export const confirmModal = new ModalStore();
