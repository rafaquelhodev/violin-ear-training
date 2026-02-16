/**
 * DOM Utilities
 * Helper functions for DOM manipulation
 */

export const DOM = {
    /**
     * Select a single element by selector
     */
    select(selector) {
        return document.querySelector(selector);
    },

    /**
     * Select multiple elements by selector
     */
    selectAll(selector) {
        return document.querySelectorAll(selector);
    },

    /**
     * Add event listener to element
     */
    addEventListener(element, event, callback) {
        if (element) {
            element.addEventListener(event, callback);
        }
    },

    /**
     * Update element text content
     */
    setText(element, text) {
        if (element) {
            element.textContent = text;
        }
    },

    /**
     * Add class to element
     */
    addClass(element, className) {
        if (element) {
            element.classList.add(className);
        }
    },

    /**
     * Remove class from element
     */
    removeClass(element, className) {
        if (element) {
            element.classList.remove(className);
        }
    },

    /**
     * Toggle class on element
     */
    toggleClass(element, className) {
        if (element) {
            element.classList.toggle(className);
        }
    },

    /**
     * Check if element has class
     */
    hasClass(element, className) {
        return element ? element.classList.contains(className) : false;
    },
};
