// Violin Intonation Game Module

let audioCtx;
let baseFreq = 493.88; // B4
let originalSequence = [];
let modifiedSequence = [];
let modificationType = null; // 'flat', 'sharp', or 'tune'
let currentMode = 'easy';
let affectedIndices = []; // Track affected indices globally

const CONFIG = {
    easy: { cents: {min: 20, max: 30}, noteCount: 3 },
    medium: { cents: {min: 10, max: 20}, noteCount: 4 },
    hard: { cents: {min: 5, max: 10}, noteCount: 5 },
}

function violinTone(freq, duration = 1.0, offset = 0) {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    let oscillator = audioCtx.createOscillator();
    let gainNode = audioCtx.createGain();
    oscillator.type = "sawtooth";
    // Vibrato
    let vibrato = audioCtx.createOscillator();
    let vibratoGain = audioCtx.createGain();
    vibrato.frequency.value = 5.5;
    vibratoGain.gain.value = 5;
    vibrato.connect(vibratoGain);
    vibratoGain.connect(oscillator.frequency);
    oscillator.frequency.value = freq;
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    // Bow envelope
    let now = audioCtx.currentTime + offset;
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(0.8, now + 0.2);
    gainNode.gain.linearRampToValueAtTime(0.7, now + duration - 0.3);
    gainNode.gain.linearRampToValueAtTime(0, now + duration);
    oscillator.start(now);
    vibrato.start(now);
    oscillator.stop(now + duration);
    vibrato.stop(now + duration);
}

function getRandomSequence(length) {
    // Generate a sequence of random violin notes (B4, A4, G4, D4, E5)
    const violinNotes = [293.66, 329.63, 392.00, 440.00, 493.88, 659.25]; // D4, E4, G4, A4, B4, E5
    return Array.from({ length }, () => {
        const idx = Math.floor(Math.random() * violinNotes.length);
        return violinNotes[idx];
    });
}

function getModifiedSequence(seq, type, centsRange) {
    // type: 'flat', 'sharp', 'tune'
    let indices = [];
    let n = Math.random() < 0.5 ? 1 : 2;
    while (indices.length < n) {
        let idx = Math.floor(Math.random() * seq.length);
        if (!indices.includes(idx)) indices.push(idx);
    }
    affectedIndices = indices; // Store globally for review answer
    let cents = 0;
    if (type === 'flat') {
        cents = -(
            centsRange.min + Math.random() * (centsRange.max - centsRange.min)
        );
    } else if (type === 'sharp') {
        cents = centsRange.min + Math.random() * (centsRange.max - centsRange.min);
    }
    return seq.map((freq, i) => indices.includes(i) ? freq * Math.pow(2, cents / 1200) : freq);
}

function playSequence(seq, cb) {
    let duration = 1.0, gap = 0.3;
    seq.forEach((freq, i) => {
        violinTone(freq, duration, i * (duration + gap));
    });
    // Call cb after sequence finishes
    if (cb) setTimeout(cb, seq.length * (duration + gap) * 1000 + 200);
}

function startGame() {
    // Get mode from selector
    const modeSelect = document.getElementById("modeSelect");
    currentMode = modeSelect ? modeSelect.value : 'easy';
    const config = CONFIG[currentMode];
    let len = config.noteCount;
    originalSequence = getRandomSequence(len);
    // 2. Randomly pick modification type
    let types = ['flat', 'sharp', 'tune'];
    modificationType = types[Math.floor(Math.random() * types.length)];
    modifiedSequence = getModifiedSequence(originalSequence, modificationType, config.cents);
    // 3. Play original, then modified
    document.getElementById("violinResult").innerText = "Listen to the original sequence...";

    document.getElementById("violinControls").style.display = "none";

    // setup replay buttons visibility
    document.getElementById("replayControls").style.display = "none";

    // Always hide the review button at the start
    const reviewBtn = document.getElementById("reviewAnswerBtn");
    if (reviewBtn) {
        reviewBtn.style.display = 'none';
    }

    playSequence(originalSequence, () => {
        document.getElementById("violinResult").innerText = "Now listen to the new version...";
        setTimeout(() => {
            playSequence(modifiedSequence, () => {
                document.getElementById("violinResult").innerText = "Was the new version more flat, sharp, or in tune?";
                document.getElementById("violinControls").style.display = "block";
                document.getElementById("replayControls").style.display = "flex";
            });
        }, 800);
    });
}

function checkAnswer(guess) {
    let correct = guess === modificationType;
    const reviewBtn = document.getElementById("reviewAnswerBtn");
    document.getElementById("violinControls").style.display = "none";
    document.getElementById("replayControls").style.display = "block"; // Always show replay controls after answer

    console.log("Modification type:", modificationType);
    if (modificationType === 'flat' || modificationType === 'sharp') {
        reviewBtn.style.display = 'inline-block';
    } else {
        reviewBtn.style.display = 'none';
    }

    if (correct) {
        document.getElementById("violinResult").innerText = "✅ Correct!";
    } else {
        document.getElementById("violinResult").innerText = `❌ Try again! (It was ${modificationType})`;
    }
}

// Add a button to listen to the original sequence again
// In setupViolinGame, add event listener for a new button with id 'replayOriginalBtn'
export function setupViolinGame() {
    const playBtn = document.getElementById("playNoteBtn");
    const flatBtn = document.getElementById("flatBtn");
    const tuneBtn = document.getElementById("tuneBtn");
    const sharpBtn = document.getElementById("sharpBtn");
    const replayOriginalBtn = document.getElementById("replayOriginalBtn");
    const replayModifiedBtn = document.getElementById("replayModifiedBtn");
    const reviewBtn = document.getElementById("reviewAnswerBtn");
    const modeSelect = document.getElementById("modeSelect");
    if (modeSelect) {
        modeSelect.addEventListener('change', (e) => {
            currentMode = e.target.value;
        });
    }
    if (!playBtn || !flatBtn || !tuneBtn || !sharpBtn) return;
    playBtn.addEventListener("click", startGame);
    flatBtn.addEventListener("click", () => checkAnswer("flat"));
    tuneBtn.addEventListener("click", () => checkAnswer("tune"));
    sharpBtn.addEventListener("click", () => checkAnswer("sharp"));
    replayOriginalBtn.addEventListener("click", () => {
        if (originalSequence.length > 0) {
            document.getElementById("violinResult").innerText = "Replaying original sequence...";
            playSequence(originalSequence, () => {
                document.getElementById("violinResult").innerText = "Was the new version more flat, sharp, or in tune?";
            });
        }
    });
    replayModifiedBtn.addEventListener("click", () => {
        if (modifiedSequence.length > 0) {
            document.getElementById("violinResult").innerText = "Replaying modified sequence...";
            playSequence(modifiedSequence, () => {
                document.getElementById("violinResult").innerText = "Was the new version more flat, sharp, or in tune?";
            });
        }
    });
    if (reviewBtn) {
        reviewBtn.addEventListener("click", () => {
            
            if (modificationType === 'tune') return;
            let i = 0;
            function playNext() {
                if (i >= affectedIndices.length) {
                    document.getElementById("violinResult").innerText = "Review finished.";
                    return;
                }
                const idx = affectedIndices[i];
                document.getElementById("violinResult").innerText = `Original note (${idx + 1})`;
                violinTone(originalSequence[idx], 1.0, 0);
                setTimeout(() => {
                    document.getElementById("violinResult").innerText = `${modificationType.charAt(0).toUpperCase() + modificationType.slice(1)} note (${idx + 1})`;
                    violinTone(modifiedSequence[idx], 1.0, 0);
                    setTimeout(() => {
                        i++;
                        playNext();
                    }, 1200);
                }, 1200);
            }
            playNext();
        });
    }
}
