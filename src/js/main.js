import { Counter } from './modules/counter.js';
import { DOM } from './modules/dom-utils.js';
import { setupViolinGame } from './modules/violin-game.js';

// Demo button event
const demoButton = DOM.select('#demoButton');
DOM.addEventListener(demoButton, 'click', () => {
    alert('Hello from Vanilla JS Boilerplate!');
});

// Counter logic
const countDisplay = DOM.select('#count');
const incrementBtn = DOM.select('#incrementBtn');
const decrementBtn = DOM.select('#decrementBtn');
const resetBtn = DOM.select('#resetBtn');

const counter = new Counter(0);
counter.subscribe((value) => {
    DOM.setText(countDisplay, value);
});

DOM.addEventListener(incrementBtn, 'click', () => counter.increment());
DOM.addEventListener(decrementBtn, 'click', () => counter.decrement());
DOM.addEventListener(resetBtn, 'click', () => counter.reset());

// Initialize display
DOM.setText(countDisplay, counter.getValue());

// Initialize Violin Intonation Game
document.addEventListener('DOMContentLoaded', setupViolinGame);
