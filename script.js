
/* ==============================
   KEYSTROKE — TYPING ENGINE
================================= */

// ELEMENTS
const textDisplay = document.getElementById("text-display");
const typingInput = document.getElementById("typing-input");
const wordProgress = document.getElementById("word-progress");
const progressFill = document.getElementById("progress-fill");

const wpmDisplay = document.getElementById("wpm");
const accuracyDisplay = document.getElementById("accuracy");
const timerDisplay = document.getElementById("timer");
const restartBtn = document.getElementById("restart-btn");
const timeButtons = document.querySelectorAll(".time-btn");
const statusBadge = document.querySelector(".console-badge");


const resultsPanel = document.getElementById("results-panel");
const resultRetryBtn = document.getElementById("result-retry");

const finalWpm = document.getElementById("final-wpm");
const finalAccuracy = document.getElementById("final-accuracy");
const finalCharacters = document.getElementById("final-characters");
const finalErrors = document.getElementById("final-errors");


// PASSAGE

const passages = [
    "The quick brown fox jumps over the lazy dog. Great things are done by a series of small things brought together.",
    
    "Technology is best when it brings people together and makes everyday life simpler, faster, and more meaningful.",
    
    "Success is not built in a single day. It grows through patience, curiosity, practice, and the courage to keep learning.",
    
    "Every new skill begins with uncertainty. The more you practice, the more confident and capable you become.",
    
    "A creative mind explores possibilities, questions assumptions, and discovers solutions where others see obstacles.",
    
    "Small improvements repeated consistently can lead to remarkable results. Progress matters more than perfection.",
    
    "The future belongs to people who are willing to learn, adapt, think critically, and build something meaningful.",
    
    "Focus on the process rather than the outcome. Give your attention to the work and let improvement follow."
];

let passage = "";


let characters = [];
let selectedTime = 60;
let timeLeft = selectedTime;
let timerInterval = null;
let testStarted = false;
let testFinished = false;

function chooseRandomPassage() {
    let nextPassage;

    do {
        nextPassage = passages[Math.floor(Math.random() * passages.length)];
    } while (passages.length > 1 && nextPassage === passage);

    passage = nextPassage;
}



// RENDER PASSAGE
function renderPassage() {
    textDisplay.innerHTML = "";
    characters = [];

    for (let i = 0; i < passage.length; i++) {
        const span = document.createElement("span");

        span.classList.add("char");
        span.textContent = passage[i];

        textDisplay.appendChild(span);
        characters.push(span);
    }

    if (characters.length > 0) {
        characters[0].classList.add("current");
    }
}

// START TIMER
function startTimer() {
    if (testStarted || testFinished) return;

    testStarted = true;
    statusBadge.innerHTML = '<span class="status-dot"></span> RUNNING';

    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.textContent = timeLeft;

        updateStats();

        if (timeLeft <= 0) {
            finishTest();
        }
    }, 1000);
}

// CHECK TYPING
function checkTyping() {
    if (testFinished) return;

    let typedText = typingInput.value;

    // Prevent typing beyond the passage
    if (typedText.length > passage.length) {
        typedText = typedText.slice(0, passage.length);
        typingInput.value = typedText;
    }

    // Start timer on first character
    if (typedText.length > 0 && !testStarted) {
        startTimer();
    }

    let correctCharacters = 0;

    // Character feedback
    for (let i = 0; i < characters.length; i++) {
        characters[i].classList.remove(
            "correct",
            "incorrect",
            "current"
        );

        if (i < typedText.length) {
            if (typedText[i] === passage[i]) {
                characters[i].classList.add("correct");
                correctCharacters++;
            } else {
                characters[i].classList.add("incorrect");
            }
        }
    }

    // Current cursor
    if (typedText.length < characters.length) {
        characters[typedText.length].classList.add("current");
    }

    // Word counter
    const typedWords = typedText.trim() === ""
        ? 0
        : typedText.trim().split(/\s+/).length;

    const totalWords = passage.split(/\s+/).length;

    const displayedWords = Math.min(typedWords, totalWords);

    wordProgress.textContent =
        `WORDS ${String(displayedWords).padStart(2, "0")} / ${String(totalWords).padStart(2, "0")}`;

    // Progress bar (maximum 100%)
    const progress = Math.min(
        (typedText.length / passage.length) * 100,
        100
    );

    progressFill.style.width = `${progress}%`;

    updateStats();

    // Finish if passage is completed
    if (typedText.length === passage.length) {
        finishTest();
    }
}

// CALCULATE WPM AND ACCURACY
function updateStats() {
    const typedText = typingInput.value;
    let correctCharacters = 0;

    for (let i = 0; i < typedText.length; i++) {
        if (typedText[i] === passage[i]) {
            correctCharacters++;
        }
    }

    const incorrectCharacters = typedText.length - correctCharacters;

    // Accuracy
    const accuracy = typedText.length === 0
        ? 100
        : (correctCharacters / typedText.length) * 100;

    accuracyDisplay.textContent = accuracy.toFixed(1);

    // Time elapsed
    const elapsedTime = selectedTime - timeLeft;

    // WPM: correct characters / 5 / elapsed minutes
    const wpm = elapsedTime <= 0
        ? 0
        : Math.round((correctCharacters / 5) / (elapsedTime / 60));

    wpmDisplay.textContent = String(wpm).padStart(3, "0");
}

// FINISH TEST

function finishTest() {
    if (testFinished) return;

    testFinished = true;
    clearInterval(timerInterval);

    typingInput.disabled = true;

    statusBadge.innerHTML = '<span class="status-dot"></span> COMPLETE';

    // Get final typing data
    const typedText = typingInput.value;

    let correctCount = 0;

    for (let i = 0; i < typedText.length; i++) {
        if (typedText[i] === passage[i]) {
            correctCount++;
        }
    }

    const errorCount = typedText.length - correctCount;

    const finalAccuracyValue = typedText.length === 0
        ? 100
        : (correctCount / typedText.length) * 100;

    // Update the results screen
    finalWpm.textContent = wpmDisplay.textContent;
    finalAccuracy.textContent = finalAccuracyValue.toFixed(1) + "%";
    finalCharacters.textContent = String(typedText.length).padStart(3, "0");
    finalErrors.textContent = String(errorCount).padStart(3, "0");

    // Reveal the results panel
    resultsPanel.classList.add("show");
}


// RESET TEST
function restartTest() {
    clearInterval(timerInterval);
    resultsPanel.classList.remove("show");

    timerInterval = null;
    testStarted = false;
    testFinished = false;
    timeLeft = selectedTime;

    typingInput.value = "";
    typingInput.disabled = false;

    timerDisplay.textContent = timeLeft;
    wpmDisplay.textContent = "000";
    accuracyDisplay.textContent = "100.0";

    progressFill.style.width = "0%";

    statusBadge.innerHTML = '<span class="status-dot"></span> READY';

    chooseRandomPassage();
    renderPassage();
    checkTyping();
}

// TIME BUTTONS
timeButtons.forEach(button => {
    button.addEventListener("click", () => {
        selectedTime = Number(button.dataset.time);

        timeButtons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");

        restartTest();
    });
});

// EVENT LISTENERS
typingInput.addEventListener("input", checkTyping);

document.querySelector(".typing-panel").addEventListener("click", () => {
    if (!testFinished) {
        typingInput.focus();
    }
});

restartBtn.addEventListener("click", restartTest);
resultRetryBtn.addEventListener("click", restartTest);

// INITIALIZE
restartTest();
