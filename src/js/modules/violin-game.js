// Violin Intonation Game Module

let audioCtx;
let baseFreq = 493.88; // B4
let originalSequence = [];
let modifiedSequence = [];
let modificationType = null; // 'flat', 'sharp', or 'tune'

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

function getModifiedSequence(seq, type) {
    // type: 'flat', 'sharp', 'tune'
    let indices = [];
    let n = Math.random() < 0.5 ? 1 : 2;
    while (indices.length < n) {
        let idx = Math.floor(Math.random() * seq.length);
        if (!indices.includes(idx)) indices.push(idx);
    }
    let cents = type === 'flat' ? -20 : type === 'sharp' ? 20 : 0;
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
    // 1. Generate sequence length (3-5)
    let len = 3 + Math.floor(Math.random() * 3);
    originalSequence = getRandomSequence(len);
    // 2. Randomly pick modification type
    let types = ['flat', 'sharp', 'tune'];
    modificationType = types[Math.floor(Math.random() * types.length)];
    modifiedSequence = getModifiedSequence(originalSequence, modificationType);
    // 3. Play original, then modified
    document.getElementById("violinResult").innerText = "Listen to the original sequence...";

    document.getElementById("violinControls").style.display = "none";

    // setup replay buttons visibility
    document.getElementById("replayControls").style.display = "none";

    playSequence(originalSequence, () => {
        document.getElementById("violinResult").innerText = "Now listen to the new version...";
        setTimeout(() => {
            playSequence(modifiedSequence, () => {
                document.getElementById("violinResult").innerText = "Was the new version more flat, sharp, or in tune?";
                document.getElementById("violinControls").style.display = "block";
                document.getElementById("replayControls").style.display = "block";
            });
        }, 800);
    });
}

function checkAnswer(guess) {
    let correct = guess === modificationType;
    if (correct) {
        document.getElementById("violinResult").innerText = "✅ Correct!";
    } else {
        document.getElementById("violinResult").innerText = `❌ Try again! (It was ${modificationType})`;
    }
    document.getElementById("violinControls").style.display = "none";
}

// Add a button to listen to the original sequence again
// In setupViolinGame, add event listener for a new button with id 'replayOriginalBtn'
export function setupViolinGame() {
    const playBtn = document.getElementById("playNoteBtn");
    const flatBtn = document.getElementById("flatBtn");
    const tuneBtn = document.getElementById("tuneBtn");
    const sharpBtn = document.getElementById("sharpBtn");
    // let replayBtn = document.getElementById("replayOriginalBtn");
    // if (!replayBtn) {
    //     // Create the button if it doesn't exist
    //     replayBtn = document.createElement('button');
    //     replayBtn.id = 'replayOriginalBtn';
    //     replayBtn.className = 'btn btn-tertiary';
    //     replayBtn.textContent = '🔁 Listen to Original Again';
    //     const controls = document.getElementById("violinControls");
    //     if (controls) controls.appendChild(replayBtn);
    // }
    // let replayModifiedBtn = document.getElementById("replayModifiedBtn");
    // if (!replayModifiedBtn) {
    //     // Create the button if it doesn't exist
    //     replayModifiedBtn = document.createElement('button');
    //     replayModifiedBtn.id = 'replayModifiedBtn';
    //     replayModifiedBtn.className = 'btn btn-tertiary';
    //     replayModifiedBtn.textContent = '🔁 Listen to Modified Again';
    //     const controls = document.getElementById("violinControls");
    //     if (controls) controls.appendChild(replayModifiedBtn);
    // }
    if (!playBtn || !flatBtn || !tuneBtn || !sharpBtn) return;
    playBtn.addEventListener("click", startGame);
    flatBtn.addEventListener("click", () => checkAnswer("flat"));
    tuneBtn.addEventListener("click", () => checkAnswer("tune"));
    sharpBtn.addEventListener("click", () => checkAnswer("sharp"));
    // replayBtn.addEventListener("click", () => {
    //     if (originalSequence.length > 0) {
    //         document.getElementById("violinResult").innerText = "Replaying original sequence...";
    //         playSequence(originalSequence, () => {
    //             document.getElementById("violinResult").innerText = "Was the new version more flat, sharp, or in tune?";
    //         });
    //     }
    // });
    // replayModifiedBtn.addEventListener("click", () => {
    //     if (modifiedSequence.length > 0) {
    //         document.getElementById("violinResult").innerText = "Replaying modified sequence...";
    //         playSequence(modifiedSequence, () => {
    //             document.getElementById("violinResult").innerText = "Was the new version more flat, sharp, or in tune?";
    //         });
    //     }
    // });
}
