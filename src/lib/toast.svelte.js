import { browser } from '$app/environment';

/**
 * @typedef {Object} ToastItem
 * @property {string} id
 * @property {string} message
 * @property {'success' | 'error' | 'warning' | 'info'} type
 * @property {number} duration
 */

class ToastStore {
	/** @type {ToastItem[]} */
	items = $state([]);

	/**
	 * @param {string} message
	 * @param {'success' | 'error' | 'warning' | 'info'} type
	 * @param {number} [duration]
	 */
	add(message, type = 'success', duration = 3500) {
		const id = Math.random().toString(36).substring(2, 9);
		const newItem = { id, message, type, duration };
		this.items = [...this.items, newItem];

		if (duration > 0 && browser) {
			setTimeout(() => {
				this.remove(id);
			}, duration);
		}
		return id;
	}

	/**
	 * @param {string} id
	 */
	remove(id) {
		this.items = this.items.filter((item) => item.id !== id);
	}

	success(msg, duration = 3500) {
		return this.add(msg, 'success', duration);
	}

	error(msg, duration = 4500) {
		return this.add(msg, 'error', duration);
	}

	warning(msg, duration = 3500) {
		return this.add(msg, 'warning', duration);
	}

	info(msg, duration = 3000) {
		return this.add(msg, 'info', duration);
	}
}

export const toast = new ToastStore();
