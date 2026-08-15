/* =====================================================
   CYBER ESCAPE
   MAIN JAVASCRIPT
===================================================== */

"use strict";


/* =====================================================
   SHORTCUT
===================================================== */

const $ = (selector) =>
    document.querySelector(selector);


/* =====================================================
   SCREEN ELEMENTS
===================================================== */

const screens = {

    start:
        $("#startScreen"),

    game:
        $("#gameScreen"),

    complete:
        $("#completeScreen"),

    gameOver:
        $("#gameOverScreen"),

    win:
        $("#winScreen")

};


/* =====================================================
   GAME STATE
===================================================== */

const state = {

    levelIndex: 0,

    lives: 3,

    score: 0,

    hints: 3,

    timeLeft: 90,

    timerId: null,

    selectedEmail: null,

    selectedFiles: new Set(),

    soundOn: true,

    paused: false,

    levelLocked: false

};


/* =====================================================
   LEVEL DATA
===================================================== */

const levels = [

    {

        number: "01",

        title: "Authentication Breach",

        objective:
            "Recover the administrator password.",

        detail:
            "Study the three evidence cards and enter the correct password.",

        module:
            "SECURE LOGIN MODULE",

        heading:
            "Administrator Access",

        threat:
            "HIGH",

        time:
            90,

        hint:
            "Combine the pet name and the four-digit birth year. Use lowercase letters.",

        lesson:
            "Weak, predictable passwords can be guessed from personal information. Strong passwords should be long, unique, and difficult to connect to the user.",

        render:
            renderPasswordLevel

    },


    {

        number: "02",

        title: "Phishing Intercept",

        objective:
            "Identify the malicious email.",

        detail:
            "Inspect sender addresses, urgency, links, and attachment names.",

        module:
            "SECURE MAIL GATEWAY",

        heading:
            "Suspicious Message Review",

        threat:
            "ELEVATED",

        time:
            90,

        hint:
            "Look closely at the spelling of the company domain and the urgent request for credentials.",

        lesson:
            "Phishing messages often use look-alike domains, urgency, suspicious attachments, and requests for passwords or payment information.",

        render:
            renderPhishingLevel

    },


    {

        number: "03",

        title: "Malware Quarantine",

        objective:
            "Select every dangerous file.",

        detail:
            "Choose both files that should be quarantined, then run the scan.",

        module:
            "ENDPOINT PROTECTION",

        heading:
            "Threat File Analysis",

        threat:
            "CRITICAL",

        time:
            100,

        hint:
            "An unexpected .exe invoice and a .scr screen-saver file are high-risk choices.",

        lesson:
            "File extensions matter. Executable files such as .exe and .scr can run code and should never be opened when they arrive unexpectedly.",

        render:
            renderMalwareLevel

    },


    {

        number: "04",

        title: "Encryption Chamber",

        objective:
            "Decrypt the final access message.",

        detail:
            "Use a Caesar cipher and shift each letter backward by three.",

        module:
            "CRYPTOGRAPHIC ACCESS",

        heading:
            "Final Decryption",

        threat:
            "FINAL",

        time:
            110,

        hint:
            "K becomes H, H becomes E, and O becomes L. Apply the same backward shift to every letter.",

        lesson:
            "A Caesar cipher replaces each letter with another letter a fixed distance away. It is useful for learning, but it is not secure enough for real-world protection.",

        render:
            renderCipherLevel

    }

];


/* =====================================================
   DOM REFERENCES
===================================================== */

const els = {

    startButton:
        $("#startButton"),

    howToButton:
        $("#howToButton"),

    howToModal:
        $("#howToModal"),

    closeHowTo:
        $("#closeHowTo"),

    modalStartButton:
        $("#modalStartButton"),

    restartButton:
        null,

    soundButton:
        $("#soundButton"),

    hintButton:
        $("#hintButton"),

    pauseButton:
        $("#pauseButton"),

    pauseModal:
        $("#pauseModal"),

    resumeButton:
        $("#resumeButton"),

    levelNumber:
        $("#levelNumber"),

    levelTitle:
        $("#levelTitle"),

    levelObjective:
        $("#levelObjective"),

    objectiveDetail:
        $("#levelObjective"),

    moduleLabel:
        $("#moduleLabel"),

    puzzleHeading:
        $("#puzzleHeading"),

    threatText:
        $("#threatText"),

    progressBar:
        $("#progressBar"),

    progressText:
        $("#progressText"),

    timer:
        $("#timer"),

    score:
        $("#score"),

    hints:
        $("#hints"),

    livesContainer:
        $("#livesContainer"),

    levelContent:
        $("#levelContent"),

    feedbackLine:
        $("#feedbackLine"),

    feedbackText:
        $("#feedbackText"),

    miniTerminalText:
        $("#miniTerminalText"),

    lessonText:
        $("#lessonText"),

    timeBonus:
        $("#timeBonus"),

    levelScore:
        $("#levelScore"),

    totalScore:
        $("#totalScore"),

    nextLevelButton:
        $("#nextLevelButton"),

    failedLevel:
        $("#failedLevel"),

    failedScore:
        $("#failedScore"),

    retryButton:
        $("#retryButton"),

    finalScore:
        $("#finalScore"),

    finalLives:
        $("#finalLives"),

    rankText:
        $("#rankText"),

    playAgainButton:
        $("#playAgainButton"),

    toast:
        $("#toast")

};


/* =====================================================
   SCREEN SWITCHING
===================================================== */

function switchScreen(name) {

    Object.values(screens).forEach(
        (screen) => {

            screen.classList.remove(
                "screen--active"
            );

        }
    );

    screens[name].classList.add(
        "screen--active"
    );

}


/* =====================================================
   START GAME
===================================================== */

function startGame() {

    closeHowTo();

    closePause();

    state.levelIndex = 0;

    state.lives = 3;

    state.score = 0;

    state.hints = 3;

    state.selectedEmail = null;

    state.selectedFiles.clear();

    state.soundOn = true;

    state.paused = false;

    state.levelLocked = false;

    switchScreen("game");

    loadLevel();

}


/* =====================================================
   LOAD LEVEL
===================================================== */

function loadLevel() {

    clearInterval(
        state.timerId
    );

    state.levelLocked = false;

    state.paused = false;

    state.selectedEmail = null;

    state.selectedFiles.clear();

    const level =
        levels[state.levelIndex];

    state.timeLeft =
        level.time;

    els.levelNumber.textContent =
        level.number;

    els.levelTitle.textContent =
        level.title;

    els.levelObjective.textContent =
        level.objective;

    els.moduleLabel.textContent =
        level.module;

    els.puzzleHeading.textContent =
        level.heading;

    els.threatText.textContent =
        level.threat;

    const progress =
        Math.round(
            (state.levelIndex /
                levels.length) *
                100
        );

    els.progressBar.style.width =
        `${progress}%`;

    els.progressText.textContent =
        `${progress}%`;

    level.render();

    updateHUD();

    setFeedback(
        "Mission loaded. Review the evidence carefully.",
        "info"
    );

    els.miniTerminalText.textContent =
        `module ${level.number} online`;

    startTimer();

    playTone("start");

}


/* =====================================================
   TIMER
===================================================== */

function startTimer() {

    renderTimer();

    state.timerId =
        setInterval(
            () => {

                if (
                    state.levelLocked ||
                    state.paused
                ) {
                    return;
                }

                state.timeLeft--;

                renderTimer();

                if (
                    state.timeLeft <= 0
                ) {

                    clearInterval(
                        state.timerId
                    );

                    failGame(
                        "Countdown expired."
                    );

                }

            },
            1000
        );

}


/* =====================================================
   RENDER TIMER
===================================================== */

function renderTimer() {

    const minutes =
        Math.floor(
            state.timeLeft / 60
        );

    const seconds =
        state.timeLeft % 60;

    els.timer.textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    els.timer.classList.toggle(
        "timer-danger",
        state.timeLeft <= 20
    );

}


/* =====================================================
   HUD
===================================================== */

function updateHUD() {

    els.score.textContent =
        String(state.score)
            .padStart(4, "0");

    els.hints.textContent =
        String(state.hints)
            .padStart(2, "0");

    els.livesContainer.innerHTML = "";

    for (
        let i = 0;
        i < 3;
        i++
    ) {

        const shield =
            document.createElement(
                "div"
            );

        shield.className =
            `life-shield ${
                i >= state.lives
                    ? "life-shield--lost"
                    : ""
            }`;

        shield.textContent =
            "◆";

        els.livesContainer.appendChild(
            shield
        );

    }

}


/* =====================================================
   FEEDBACK
===================================================== */

function setFeedback(
    message,
    type = "info"
) {

    els.feedbackLine.className =
        "feedback-line";

    if (type === "error") {

        els.feedbackLine.classList.add(
            "feedback-line--error"
        );

    }

    if (type === "success") {

        els.feedbackLine.classList.add(
            "feedback-line--success"
        );

    }

    const icon =
        els.feedbackLine.querySelector(
            ".feedback-line__icon"
        );

    icon.textContent =
        type === "error"
            ? "!"
            : type === "success"
            ? "✓"
            : "i";

    els.feedbackText.textContent =
        message;

}


/* =====================================================
   TOAST
===================================================== */

function showToast(
    message,
    type = "info"
) {

    els.toast.textContent =
        message;

    els.toast.className =
        "toast toast--show";

    if (type === "error") {

        els.toast.classList.add(
            "toast--error"
        );

    }

    if (type === "success") {

        els.toast.classList.add(
            "toast--success"
        );

    }

    clearTimeout(
        showToast.timeout
    );

    showToast.timeout =
        setTimeout(
            () => {

                els.toast.className =
                    "toast";

            },
            2200
        );

}


/* =====================================================
   HINT
===================================================== */

function useHint() {

    if (
        state.levelLocked ||
        state.paused
    ) {
        return;
    }

    if (
        state.hints <= 0
    ) {

        showToast(
            "No hint tokens remaining.",
            "error"
        );

        return;
    }

    state.hints--;

    state.score =
        Math.max(
            0,
            state.score - 50
        );

    updateHUD();

    const hint =
        levels[state.levelIndex].hint;

    setFeedback(
        `INTEL: ${hint}`,
        "info"
    );

    els.miniTerminalText.textContent =
        "intel packet received";

    showToast(
        "Hint revealed. Score -50"
    );

    playTone("hint");

}


/* =====================================================
   WRONG ANSWER
===================================================== */

function handleWrong(
    message
) {

    if (
        state.levelLocked ||
        state.paused
    ) {
        return;
    }

    state.lives--;

    state.score =
        Math.max(
            0,
            state.score - 100
        );

    updateHUD();

    setFeedback(
        message,
        "error"
    );

    els.miniTerminalText.textContent =
        "security integrity damaged";

    showToast(
        "Incorrect decision. Integrity -1",
        "error"
    );

    playTone("wrong");

    document.body.animate(
        [
            {
                transform:
                    "translateX(0)"
            },

            {
                transform:
                    "translateX(-5px)"
            },

            {
                transform:
                    "translateX(5px)"
            },

            {
                transform:
                    "translateX(0)"
            }

        ],
        {
            duration: 220
        }
    );

    if (
        state.lives <= 0
    ) {

        failGame(
            "System integrity reached zero."
        );

    }

}


/* =====================================================
   COMPLETE LEVEL
===================================================== */

function completeLevel() {

    if (
        state.levelLocked
    ) {
        return;
    }

    state.levelLocked = true;

    clearInterval(
        state.timerId
    );

    const baseScore = 500;

    const timeBonus =
        state.timeLeft * 5;

    const gained =
        baseScore + timeBonus;

    state.score += gained;

    updateHUD();

    const level =
        levels[state.levelIndex];

    els.lessonText.textContent =
        `Security lesson: ${level.lesson}`;

    els.timeBonus.textContent =
        `+${timeBonus}`;

    els.levelScore.textContent =
        `+${gained}`;

    els.totalScore.textContent =
        state.score;

    const progress =
        Math.round(
            ((state.levelIndex + 1) /
                levels.length) *
                100
        );

    els.progressBar.style.width =
        `${progress}%`;

    els.progressText.textContent =
        `${progress}%`;

    setTimeout(
        () => {

            switchScreen(
                "complete"
            );

            playTone(
                "correct"
            );

        },
        400
    );

}


/* =====================================================
   NEXT LEVEL
===================================================== */

function nextLevel() {

    state.levelIndex++;

    if (
        state.levelIndex >=
        levels.length
    ) {

        showWinScreen();

        return;
    }

    switchScreen("game");

    loadLevel();

}


/* =====================================================
   GAME OVER
===================================================== */

function failGame(
    reason
) {

    if (
        state.levelLocked
    ) {
        return;
    }

    state.levelLocked = true;

    clearInterval(
        state.timerId
    );

    els.failedLevel.textContent =
        levels[
            state.levelIndex
        ].title;

    els.failedScore.textContent =
        state.score;

    setFeedback(
        reason,
        "error"
    );

    switchScreen(
        "gameOver"
    );

}


/* =====================================================
   WIN SCREEN
===================================================== */

function showWinScreen() {

    clearInterval(
        state.timerId
    );

    els.finalScore.textContent =
        state.score;

    els.finalLives.textContent =
        state.lives;

    let rank =
        "TRAINEE";

    if (
        state.score >= 3000
    ) {

        rank =
            "ELITE CYBER DEFENDER";

    } else if (
        state.score >= 2000
    ) {

        rank =
            "SECURITY SPECIALIST";

    } else if (
        state.score >= 1000
    ) {

        rank =
            "SECURITY ANALYST";

    }

    els.rankText.textContent =
        rank;

    switchScreen(
        "win"
    );

    playTone(
        "win"
    );

}


/* =====================================================
   PASSWORD LEVEL
===================================================== */

function renderPasswordLevel() {

    els.levelContent.innerHTML = `

        <div class="evidence-grid">

            <article class="evidence-card">

                <span class="evidence-card__label">
                    PET NAME
                </span>

                <strong>
                    Shadow
                </strong>

            </article>


            <article class="evidence-card">

                <span class="evidence-card__label">
                    BIRTH YEAR
                </span>

                <strong>
                    2004
                </strong>

            </article>


            <article class="evidence-card">

                <span class="evidence-card__label">
                    FAVORITE COLOR
                </span>

                <strong>
                    Blue
                </strong>

            </article>

        </div>


        <div class="terminal-card">

            <p class="terminal-title">
                &gt; PASSWORD RECOVERY
            </p>

            <div class="field">

                <label
                    for="passwordInput"
                >
                    ADMIN PASSWORD
                </label>

                <input
                    id="passwordInput"
                    type="password"
                    autocomplete="off"
                    placeholder="enter password"
                >

            </div>


            <div class="action-row">

                <button
                    id="loginButton"
                    class="button button--primary"
                >
                    AUTHENTICATE
                </button>

            </div>

        </div>

    `;


    const input =
        $("#passwordInput");


    $("#loginButton")
        .addEventListener(
            "click",
            () => {

                const answer =
                    input.value
                        .trim()
                        .toLowerCase();

                if (
                    answer ===
                    "shadow2004"
                ) {

                    setFeedback(
                        "ACCESS GRANTED. Administrator identity verified.",
                        "success"
                    );

                    els.miniTerminalText.textContent =
                        "authentication successful";

                    completeLevel();

                } else {

                    handleWrong(
                        "Authentication failed. Re-check the evidence cards."
                    );

                    input.select();

                }

            }
        );


    input.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key === "Enter"
            ) {

                $("#loginButton")
                    .click();

            }

        }
    );


    setTimeout(
        () => input.focus(),
        50
    );

}


/* =====================================================
   PHISHING LEVEL
===================================================== */

function renderPhishingLevel() {

    const emails = [

        {

            id: "mail-1",

            sender:
                "support@securebank.com",

            subject:
                "Monthly statement available",

            body:
                "Your monthly statement is ready. Sign in through the official banking application.",

            attachment:
                "none"

        },


        {

            id: "mail-2",

            sender:
                "security@secure-bannk.com",

            subject:
                "URGENT: Verify your account NOW",

            body:
                "Your account will be suspended. Send your password immediately to prevent closure.",

            attachment:
                "verify_account.exe"

        },


        {

            id: "mail-3",

            sender:
                "newsletter@techworld.com",

            subject:
                "Your weekly technology newsletter",

            body:
                "Here are this week's technology stories and product updates.",

            attachment:
                "newsletter.pdf"

        }

    ];


    els.levelContent.innerHTML = `

        <div class="email-list">

            ${emails.map(
                (email) => `

                <button
                    class="email-card"
                    data-email-id="${email.id}"
                >

                    <div class="email-card__top">

                        <strong>
                            ${escapeHTML(
                                email.subject
                            )}
                        </strong>

                        <span>
                            ${escapeHTML(
                                email.attachment
                            )}
                        </span>

                    </div>


                    <small>
                        ${escapeHTML(
                            email.sender
                        )}
                    </small>


                    <p>
                        ${escapeHTML(
                            email.body
                        )}
                    </p>

                </button>

            `
            ).join("")}

        </div>


        <div class="action-row">

            <button
                id="reportEmailButton"
                class="button button--primary"
            >
                REPORT PHISHING
            </button>

        </div>

    `;


    document
        .querySelectorAll(
            ".email-card"
        )
        .forEach(
            (card) => {

                card.addEventListener(
                    "click",
                    () => {

                        document
                            .querySelectorAll(
                                ".email-card"
                            )
                            .forEach(
                                (item) =>
                                    item.classList.remove(
                                        "email-card--selected"
                                    )
                            );

                        card.classList.add(
                            "email-card--selected"
                        );

                        state.selectedEmail =
                            card.dataset.emailId;

                        setFeedback(
                            "Email selected. Confirm whether it is the phishing message.",
                            "info"
                        );

                    }
                );

            }
        );


    $("#reportEmailButton")
        .addEventListener(
            "click",
            () => {

                if (
                    !state.selectedEmail
                ) {

                    showToast(
                        "Select an email first.",
                        "error"
                    );

                    return;
                }


                if (
                    state.selectedEmail ===
                    "mail-2"
                ) {

                    setFeedback(
                        "PHISHING DETECTED. Malicious domain and executable blocked.",
                        "success"
                    );

                    els.miniTerminalText.textContent =
                        "mail gateway quarantined threat";

                    completeLevel();

                } else {

                    handleWrong(
                        "That email does not contain the strongest phishing indicators."
                    );

                }

            }
        );

}


/* =====================================================
   MALWARE LEVEL
===================================================== */

function renderMalwareLevel() {

    const files = [

        {

            id: "file-1",

            name:
                "semester_notes.pdf",

            meta:
                "PDF document • 2.4 MB",

            tag:
                "DOCUMENT"

        },


        {

            id: "file-2",

            name:
                "invoice_payment.exe",

            meta:
                "Windows executable • 843 KB",

            tag:
                "EXECUTABLE"

        },


        {

            id: "file-3",

            name:
                "family_photo.jpg",

            meta:
                "JPEG image • 3.1 MB",

            tag:
                "IMAGE"

        },


        {

            id: "file-4",

            name:
                "system_update.scr",

            meta:
                "Screen saver executable • 629 KB",

            tag:
                "SCRIPT"

        }

    ];


    els.levelContent.innerHTML = `

        <div class="file-grid">

            ${files.map(
                (file) => `

                <button
                    class="file-card"
                    data-file-id="${file.id}"
                >

                    <div class="file-card__top">

                        <div>

                            <h3>
                                ${escapeHTML(
                                    file.name
                                )}
                            </h3>

                            <small>
                                ${escapeHTML(
                                    file.meta
                                )}
                            </small>

                        </div>


                        <span class="file-tag">
                            ${escapeHTML(
                                file.tag
                            )}
                        </span>

                    </div>


                    <p>
                        Click to mark this file for quarantine.
                    </p>

                </button>

            `
            ).join("")}

        </div>


        <p
            class="selection-counter"
            id="selectionCounter"
        >
            0 files selected
        </p>


        <div class="action-row">

            <button
                id="scanFilesButton"
                class="button button--primary"
            >
                RUN QUARANTINE SCAN
            </button>

        </div>

    `;


    const updateCounter =
        () => {

            const count =
                state.selectedFiles.size;

            $("#selectionCounter")
                .textContent =
                `${count} file${
                    count === 1
                        ? ""
                        : "s"
                } selected`;

        };


    document
        .querySelectorAll(
            ".file-card"
        )
        .forEach(
            (card) => {

                card.addEventListener(
                    "click",
                    () => {

                        const id =
                            card.dataset.fileId;

                        if (
                            state.selectedFiles
                                .has(id)
                        ) {

                            state.selectedFiles
                                .delete(id);

                            card.classList.remove(
                                "file-card--selected"
                            );

                        } else {

                            state.selectedFiles
                                .add(id);

                            card.classList.add(
                                "file-card--selected"
                            );

                        }

                        updateCounter();

                    }
                );

            }
        );


    $("#scanFilesButton")
        .addEventListener(
            "click",
            () => {

                const correct = [
                    "file-2",
                    "file-4"
                ];

                const selected =
                    [...state.selectedFiles]
                        .sort();

                const isCorrect =
                    selected.length ===
                        correct.length &&
                    selected.every(
                        (id, index) =>
                            id ===
                            correct[index]
                    );


                if (isCorrect) {

                    document
                        .querySelector(
                            '[data-file-id="file-2"]'
                        )
                        .classList.add(
                            "file-card--danger"
                        );

                    document
                        .querySelector(
                            '[data-file-id="file-4"]'
                        )
                        .classList.add(
                            "file-card--danger"
                        );

                    setFeedback(
                        "MALWARE QUARANTINED. Both executable threats were isolated.",
                        "success"
                    );

                    els.miniTerminalText.textContent =
                        "endpoint clean";

                    completeLevel();

                } else {

                    handleWrong(
                        "Incorrect quarantine set. Select only the dangerous executable files."
                    );

                }

            }
        );

}


/* =====================================================
   CIPHER LEVEL
===================================================== */

function renderCipherLevel() {

    const alphabet =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
            .split("");


    els.levelContent.innerHTML = `

        <div class="cipher-card">

            <small>
                INTERCEPTED MESSAGE // CAESAR SHIFT +3
            </small>

            <p class="cipher-text">
                DFFHVV JUDQWHG
            </p>

        </div>


        <div
            class="shift-guide"
            aria-label="Alphabet guide"
        >

            ${alphabet.map(
                (letter) =>
                    `<span>${letter}</span>`
            ).join("")}

        </div>


        <div class="cipher-terminal">

            <p class="terminal-title">
                &gt; DECRYPTION CONSOLE
            </p>

            <p>
                Instruction: shift every encrypted letter backward by 3.
            </p>


            <div class="field">

                <label
                    for="cipherInput"
                >
                    DECRYPTED MESSAGE
                </label>

                <input
                    id="cipherInput"
                    type="text"
                    autocomplete="off"
                    placeholder="type the plaintext"
                >

            </div>


            <div class="action-row">

                <button
                    id="decryptButton"
                    class="button button--primary"
                >
                    DECRYPT
                </button>

            </div>

        </div>

    `;


    const cipherInput =
        $("#cipherInput");


    $("#decryptButton")
        .addEventListener(
            "click",
            () => {

                const answer =
                    cipherInput.value
                        .trim()
                        .replace(
                            /\s+/g,
                            " "
                        )
                        .toUpperCase();

                if (
                    answer ===
                    "ACCESS GRANTED"
                ) {

                    setFeedback(
                        "DECRYPTION SUCCESSFUL. Final escape route unlocked.",
                        "success"
                    );

                    els.miniTerminalText.textContent =
                        "network restoration complete";

                    completeLevel();

                } else {

                    handleWrong(
                        "Decryption failed. Shift every letter backward by exactly three."
                    );

                    cipherInput.select();

                }

            }
        );


    cipherInput.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key === "Enter"
            ) {

                $("#decryptButton")
                    .click();

            }

        }
    );


    setTimeout(
        () => cipherInput.focus(),
        50
    );

}


/* =====================================================
   ESCAPE HTML
===================================================== */

function escapeHTML(
    value
) {

    return String(value)

        .replaceAll(
            "&",
            "&amp;"
        )

        .replaceAll(
            "<",
            "&lt;"
        )

        .replaceAll(
            ">",
            "&gt;"
        )

        .replaceAll(
            '"',
            "&quot;"
        )

        .replaceAll(
            "'",
            "&#039;"
        );

}


/* =====================================================
   HOW TO MODAL
===================================================== */

function openHowTo() {

    els.howToModal.classList.add(
        "modal--open"
    );

    els.howToModal.setAttribute(
        "aria-hidden",
        "false"
    );

}


function closeHowTo() {

    els.howToModal.classList.remove(
        "modal--open"
    );

    els.howToModal.setAttribute(
        "aria-hidden",
        "true"
    );

}


/* =====================================================
   PAUSE SYSTEM
===================================================== */

function togglePause() {

    if (
        state.levelLocked
    ) {
        return;
    }

    if (
        state.paused
    ) {

        closePause();

    } else {

        openPause();

    }

}


function openPause() {

    state.paused = true;

    els.pauseModal.classList.add(
        "modal--open"
    );

    els.pauseModal.setAttribute(
        "aria-hidden",
        "false"
    );

    els.pauseButton.textContent =
        "▶ RESUME";

}


function closePause() {

    state.paused = false;

    els.pauseModal.classList.remove(
        "modal--open"
    );

    els.pauseModal.setAttribute(
        "aria-hidden",
        "true"
    );

    els.pauseButton.textContent =
        "⏸ PAUSE";

}


/* =====================================================
   SOUND
===================================================== */

function playTone(
    type
) {

    if (
        !state.soundOn
    ) {
        return;
    }

    try {

        const AudioContext =
            window.AudioContext ||
            window.webkitAudioContext;

        const context =
            new AudioContext();

        const oscillator =
            context.createOscillator();

        const gain =
            context.createGain();


        const tones = {

            start:
                [310, 0.08],

            hint:
                [420, 0.08],

            correct:
                [660, 0.12],

            wrong:
                [140, 0.16],

            win:
                [780, 0.18]

        };


        const [
            frequency,
            duration
        ] =
            tones[type] ||
            tones.start;


        oscillator.frequency.value =
            frequency;

        oscillator.type =
            type === "wrong"
                ? "sawtooth"
                : "sine";


        gain.gain.setValueAtTime(
            0.05,
            context.currentTime
        );


        gain.gain.exponentialRampToValueAtTime(
            0.001,
            context.currentTime +
                duration
        );


        oscillator.connect(gain);

        gain.connect(
            context.destination
        );


        oscillator.start();

        oscillator.stop(
            context.currentTime +
                duration
        );


        oscillator.addEventListener(
            "ended",
            () => context.close()
        );

    } catch {

        // Audio is optional.

    }

}


function toggleSound() {

    state.soundOn =
        !state.soundOn;

    els.soundButton.textContent =
        state.soundOn
            ? "🔊 SOUND ON"
            : "🔇 SOUND OFF";

    showToast(
        state.soundOn
            ? "Sound enabled."
            : "Sound muted."
    );

    if (
        state.soundOn
    ) {

        playTone(
            "start"
        );

    }

}


/* =====================================================
   NETWORK BACKGROUND
===================================================== */

function initNetworkCanvas() {

    const canvas =
        $("#networkCanvas");

    const ctx =
        canvas.getContext(
            "2d"
        );

    let nodes = [];

    let animationId;


    function resize() {

        const ratio =
            window.devicePixelRatio ||
            1;

        canvas.width =
            window.innerWidth *
            ratio;

        canvas.height =
            window.innerHeight *
            ratio;

        canvas.style.width =
            `${window.innerWidth}px`;

        canvas.style.height =
            `${window.innerHeight}px`;

        ctx.setTransform(
            ratio,
            0,
            0,
            ratio,
            0,
            0
        );


        const count =
            Math.min(
                60,
                Math.max(
                    25,
                    Math.floor(
                        window.innerWidth /
                            25
                    )
                )
            );


        nodes =
            Array.from(
                {
                    length:
                        count
                },
                () => ({

                    x:
                        Math.random() *
                        window.innerWidth,

                    y:
                        Math.random() *
                        window.innerHeight,

                    vx:
                        (
                            Math.random() -
                            0.5
                        ) * 0.2,

                    vy:
                        (
                            Math.random() -
                            0.5
                        ) * 0.2

                })
            );

    }


    function draw() {

        ctx.clearRect(
            0,
            0,
            window.innerWidth,
            window.innerHeight
        );


        nodes.forEach(
            (node) => {

                node.x +=
                    node.vx;

                node.y +=
                    node.vy;


                if (
                    node.x < 0 ||
                    node.x >
                        window.innerWidth
                ) {

                    node.vx *= -1;

                }


                if (
                    node.y < 0 ||
                    node.y >
                        window.innerHeight
                ) {

                    node.vy *= -1;

                }


                ctx.beginPath();

                ctx.arc(
                    node.x,
                    node.y,
                    1.2,
                    0,
                    Math.PI * 2
                );

                ctx.fillStyle =
                    "rgba(75, 215, 255, 0.45)";

                ctx.fill();

            }
        );


        for (
            let i = 0;
            i < nodes.length;
            i++
        ) {

            for (
                let j = i + 1;
                j < nodes.length;
                j++
            ) {

                const dx =
                    nodes[i].x -
                    nodes[j].x;

                const dy =
                    nodes[i].y -
                    nodes[j].y;

                const distance =
                    Math.hypot(
                        dx,
                        dy
                    );


                if (
                    distance < 125
                ) {

                    ctx.beginPath();

                    ctx.moveTo(
                        nodes[i].x,
                        nodes[i].y
                    );

                    ctx.lineTo(
                        nodes[j].x,
                        nodes[j].y
                    );

                    ctx.strokeStyle =
                        `rgba(
                            75,
                            215,
                            255,
                            ${
                                0.12 *
                                (
                                    1 -
                                    distance /
                                        125
                                )
                            }
                        )`;

                    ctx.lineWidth =
                        0.7;

                    ctx.stroke();

                }

            }

        }


        animationId =
            requestAnimationFrame(
                draw
            );

    }


    resize();

    draw();


    window.addEventListener(
        "resize",
        resize
    );


    document.addEventListener(
        "visibilitychange",
        () => {

            if (
                document.hidden
            ) {

                cancelAnimationFrame(
                    animationId
                );

            } else {

                draw();

            }

        }
    );

}


/* =====================================================
   EVENT LISTENERS
===================================================== */

els.startButton
    .addEventListener(
        "click",
        startGame
    );


els.howToButton
    .addEventListener(
        "click",
        openHowTo
    );


els.closeHowTo
    .addEventListener(
        "click",
        closeHowTo
    );


els.modalStartButton
    .addEventListener(
        "click",
        startGame
    );


els.hintButton
    .addEventListener(
        "click",
        useHint
    );


els.soundButton
    .addEventListener(
        "click",
        toggleSound
    );


els.pauseButton
    .addEventListener(
        "click",
        togglePause
    );


els.resumeButton
    .addEventListener(
        "click",
        closePause
    );


els.nextLevelButton
    .addEventListener(
        "click",
        nextLevel
    );


els.retryButton
    .addEventListener(
        "click",
        startGame
    );


els.playAgainButton
    .addEventListener(
        "click",
        startGame
    );


els.howToModal
    .addEventListener(
        "click",
        (event) => {

            if (
                event.target ===
                els.howToModal
            ) {

                closeHowTo();

            }

        }
    );


els.pauseModal
    .addEventListener(
        "click",
        (event) => {

            if (
                event.target ===
                els.pauseModal
            ) {

                closePause();

            }

        }
    );


/* =====================================================
   KEYBOARD SHORTCUTS
===================================================== */

document.addEventListener(
    "keydown",
    (event) => {

        const key =
            event.key.toLowerCase();


        if (
            key === "escape"
        ) {

            if (
                els.howToModal.classList
                    .contains(
                        "modal--open"
                    )
            ) {

                closeHowTo();

            } else if (
                els.pauseModal.classList
                    .contains(
                        "modal--open"
                    )
            ) {

                closePause();

            }

            return;

        }


        if (
            screens.game.classList
                .contains(
                    "screen--active"
                ) === false
        ) {

            return;

        }


        if (
            key === "p"
        ) {

            togglePause();

        }


        if (
            key === "h"
        ) {

            useHint();

        }


        if (
            key === "m"
        ) {

            toggleSound();

        }

    }
);


/* =====================================================
   INITIALIZE
===================================================== */

initNetworkCanvas();

updateHUD();