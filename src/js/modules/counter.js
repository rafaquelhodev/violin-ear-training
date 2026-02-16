/**
 * Counter Module
 * A simple counter utility for managing counter state
 */

export class Counter {
    constructor(initialValue = 0) {
        this.value = initialValue;
        this.listeners = [];
    }

    /**
     * Increment the counter
     */
    increment() {
        this.value++;
        this.notifyListeners();
    }

    /**
     * Decrement the counter
     */
    decrement() {
        this.value--;
        this.notifyListeners();
    }

    /**
     * Reset the counter to initial value
     */
    reset() {
        this.value = 0;
        this.notifyListeners();
    }

    /**
     * Get the current value
     */
    getValue() {
        return this.value;
    }

    /**
     * Subscribe to counter changes
     */
    subscribe(listener) {
        this.listeners.push(listener);
    }

    /**
     * Notify all listeners of changes
     */
    notifyListeners() {
        this.listeners.forEach(listener => listener(this.value));
    }
}
